// Snub content script: adds a block/mute button to posts and people lists on X.
(() => {
  'use strict';
  if (globalThis.__snubLoaded) return;
  globalThis.__snubLoaded = true;

  const t = SNUB.t;

  // The public bearer token that X's own web app sends with every request.
  // Blocking goes through the same endpoint X's "Block" menu item uses, with
  // the signed-in user's session. Nothing is sent anywhere else.
  const BEARER =
    'AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA';

  const HANDLE_PATH = /^\/([A-Za-z0-9_]{1,15})$/;
  const RESERVED = new Set([
    'home', 'explore', 'notifications', 'messages', 'i', 'settings', 'search',
    'compose', 'login', 'logout', 'signup', 'tos', 'privacy', 'jobs', 'lists',
    'bookmarks', 'communities', 'premium', 'verified', 'grok', 'hashtag',
  ]);

  // X ships two markups: the current app (2026, Base UI) and the older one with data-testid.
  const SEL = {
    post: '[role="article"][data-href], article[data-testid="tweet"]',
    author: '[id$="-author"], [data-testid="User-Name"]',
  focalAuthor: '[data-anchor-to-hovered-child]',
    time: 'a[id$="-time"], [data-testid="User-Name"] a:has(> time)',
    embed: '[data-slot="embedded-tweet-frame"], div[role="link"][tabindex="0"]:has([data-testid="User-Name"])',
    cell: '[role="link"][data-href], [data-testid="UserCell"]',
    follow: 'button[data-slot="xds-button"], [data-testid$="-follow"], [data-testid$="-unfollow"]',
    profileLink: 'a[data-testid="AppTabBar_Profile_Link"], [data-app-frame-nav] a[href]',
    menuTrigger: '[data-testid="caret"], button[data-slot="xds-menu-trigger"][aria-haspopup="menu"]',
    blockItem: '[role="menu"] [data-testid="block"], [role="menu"] [role="menuitem"]:has([data-icon="icon-block"])',
    oldConfirm: '[data-testid="confirmationSheetConfirm"]',
    dialog: '[role="alertdialog"], [role="dialog"]',
    listItem: 'li[data-index], [data-testid="cellInnerDiv"]',
  };

  const ICON =
    '<svg class="snub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<circle cx="12" cy="12" r="8"/><path d="M6.4 6.4l11.2 11.2"/></svg>';

  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  let settings = { ...SNUB.DEFAULTS };
  let ownHandle = null;
  const done = new Map(); // handle (lowercase) -> 'block' | 'mute', this page only
  const gone = new Set(); // handles whose posts are hidden on this page
  const hosts = new WeakMap(); // button -> { host, author, kind }

  // ---------------------------------------------------------------- X API

  function snubError(code, status) {
    const err = new Error(`snub:${code}`);
    err.code = code;
    err.status = status;
    return err;
  }

  async function api(path, params) {
    const csrf = /(?:^|;\s*)ct0=([^;]+)/.exec(document.cookie)?.[1];
    if (!csrf) throw snubError('auth');
    let res;
    try {
      res = await fetch(`${location.origin}/i/api/1.1/${path}`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          authorization: `Bearer ${BEARER}`,
          'content-type': 'application/x-www-form-urlencoded',
          'x-csrf-token': csrf,
          'x-twitter-active-user': 'yes',
          'x-twitter-auth-type': 'OAuth2Session',
          'x-twitter-client-language': root.lang || 'en',
        },
        body: new URLSearchParams(params).toString(),
      });
    } catch {
      throw snubError('network');
    }
    if (res.status === 401) throw snubError('auth', 401);
    if (res.status === 429) throw snubError('rate', 429);
    if (!res.ok) throw snubError('http', res.status);
    return res.json().catch(() => ({}));
  }

  function toUser(u) {
    return {
      id: u?.id_str || null,
      handle: u?.screen_name || null,
      name: u?.name || null,
      avatar: u?.profile_image_url_https || null,
    };
  }

  // Fallback when the API call fails: open X's own menu and pick "Block".
  // Only if the menu item names the same account. Returns 'done', 'handoff'
  // (X is showing a confirmation the user finishes) or false.
  async function blockViaMenu(btn) {
    const info = hosts.get(btn);
    const trigger = info?.host.querySelector(SEL.menuTrigger);
    if (!trigger || trigger.closest(SEL.embed)) return false;

    root.classList.add('snub-automating');
    let reveal = false;
    try {
      trigger.click();
      const item = await waitFor(SEL.blockItem);
      if (!item || !item.textContent.toLowerCase().includes(`@${btn.dataset.handle}`)) {
        closeMenu();
        return false;
      }
      item.click();
      const confirm = await waitFor(`${SEL.oldConfirm}, ${SEL.dialog}`, 1500);
      if (!confirm) return 'done'; // no confirmation step
      if (confirm.matches(SEL.oldConfirm)) {
        confirm.click();
        return 'done';
      }
      reveal = true; // a dialog we do not know: let the user confirm it
      return 'handoff';
    } finally {
      if (reveal) root.classList.remove('snub-automating');
      else setTimeout(() => root.classList.remove('snub-automating'), 300);
    }
  }

  function closeMenu() {
    const target = document.activeElement || document.body;
    target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
  }

  function waitFor(selector, timeout = 2500) {
    return new Promise((resolve) => {
      const hit = document.querySelector(selector);
      if (hit) return resolve(hit);
      const obs = new MutationObserver(() => {
        const el = document.querySelector(selector);
        if (el) {
          obs.disconnect();
          clearTimeout(timer);
          resolve(el);
        }
      });
      obs.observe(document.body, { childList: true, subtree: true });
      const timer = setTimeout(() => {
        obs.disconnect();
        resolve(null);
      }, timeout);
    });
  }

  async function perform(action, btn) {
    const screenName = btn.dataset.screenName;
    const path = action === 'mute' ? 'mutes/users/create.json' : 'blocks/create.json';
    try {
      return toUser(await api(path, { screen_name: screenName }));
    } catch (err) {
      if (action !== 'block' || err.code === 'auth' || err.code === 'rate') throw err;
      const result = await blockViaMenu(btn);
      if (result === 'handoff') throw snubError('handoff');
      if (!result) throw err;
      return { handle: screenName };
    }
  }

  async function undoEntry(entry) {
    const path = entry.action === 'mute' ? 'mutes/users/destroy.json' : 'blocks/destroy.json';
    await api(path, entry.id ? { user_id: entry.id } : { screen_name: entry.handle });
    const key = entry.handle.toLowerCase();
    restoreHandle(key);
    await forget(entry).catch(() => {});
    chrome.storage.local.set({ undoSignal: { handle: key, at: Date.now() } }).catch(() => {});
  }

  // ---------------------------------------------------------------- history

  let storeQueue = Promise.resolve();
  function withStore(fn) {
    storeQueue = storeQueue.then(fn, fn);
    return storeQueue;
  }

  function record(entry) {
    return withStore(async () => {
      const { history, totals } = await SNUB.getActivity();
      history.unshift(entry);
      if (history.length > SNUB.HISTORY_LIMIT) history.length = SNUB.HISTORY_LIMIT;
      totals[entry.action] += 1;
      await chrome.storage.local.set({ history, totals });
    });
  }

  function forget(entry) {
    return withStore(async () => {
      const { history, totals } = await SNUB.getActivity();
      const i = history.findIndex((e) => e.at === entry.at && e.handle === entry.handle);
      if (i === -1) return;
      history.splice(i, 1);
      totals[entry.action] = Math.max(0, totals[entry.action] - 1);
      await chrome.storage.local.set({ history, totals });
    });
  }

  // ---------------------------------------------------------------- DOM helpers

  function handleFromPath(path) {
    const m = HANDLE_PATH.exec(path || '');
    return m && !RESERVED.has(m[1].toLowerCase()) ? m[1] : null;
  }

  function handleIn(el) {
    for (const a of el.querySelectorAll('a[href]')) {
      const handle = handleFromPath(a.getAttribute('href'));
      if (handle) return handle;
    }
    return null;
  }

  function getOwnHandle() {
    if (ownHandle) return ownHandle;
    for (const link of document.querySelectorAll(SEL.profileLink)) {
      const handle = handleFromPath(link.getAttribute('href'));
      if (handle) {
        ownHandle = handle.toLowerCase();
        for (const b of buttonsFor(ownHandle)) b.remove();
        break;
      }
    }
    return ownHandle;
  }

  // First match inside `scope` that is not inside a quoted post.
  function own(scope, selector) {
    for (const el of scope.querySelectorAll(selector)) {
      if (!el.closest(SEL.embed) || el.closest(SEL.embed) === scope) return el;
    }
    return null;
  }

  function buttonsFor(key) {
    return document.querySelectorAll(`.snub-btn[data-handle="${CSS.escape(key)}"]`);
  }

  function nameFromDom(btn) {
    const info = hosts.get(btn);
    const scope = info?.author || info?.host;
    if (!scope) return null;
    for (const a of scope.querySelectorAll('a[href]')) {
      const text = a.textContent.trim();
      if (text && !text.startsWith('@')) return text;
    }
    return null;
  }

  function avatarFromDom(btn) {
    const host = hosts.get(btn)?.host;
    return host?.querySelector('img[src*="/profile_images/"]')?.src || null;
  }

  // On a post's own page, keep the post you opened visible.
  function isFocal(post) {
    if (post.hasAttribute('data-snub-focal')) return true;
    const id = /\/status\/(\d+)/.exec(location.pathname)?.[1];
    if (!id) return false;
    const time = own(post, SEL.time);
    return Boolean(time?.getAttribute('href')?.endsWith(`/status/${id}`));
  }

  // ---------------------------------------------------------------- buttons

  function makeButton(handle, kind, info) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `snub-btn snub-btn--${kind}`;
    btn.dataset.handle = handle.toLowerCase();
    btn.dataset.screenName = handle;
    btn.innerHTML = ICON;
    hosts.set(btn, { ...info, kind });
    labelButton(btn);
    btn.addEventListener('click', onButtonClick);
    // Keep X from treating presses on the button as a click on the post.
    for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'auxclick']) {
      btn.addEventListener(type, (e) => e.stopPropagation());
    }
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') e.stopPropagation();
    });
    return btn;
  }

  function setLabel(btn, label) {
    btn.setAttribute('aria-label', label);
    btn.title = label;
  }

  function labelButton(btn) {
    const state = btn.dataset.state;
    if (state === 'done' || state === 'armed') return;
    setLabel(btn, t(settings.action === 'mute' ? 'btnTitleMute' : 'btnTitleBlock', [btn.dataset.screenName]));
  }

  function arm(btn, action) {
    btn.dataset.state = 'armed';
    btn.dataset.armedAction = action;
    setLabel(btn, t(action === 'mute' ? 'btnArmedMute' : 'btnArmedBlock', [btn.dataset.screenName]));
    clearTimeout(btn._snubTimer);
    btn._snubTimer = setTimeout(() => resetButton(btn), 3000);
  }

  function resetButton(btn) {
    clearTimeout(btn._snubTimer);
    delete btn.dataset.state;
    delete btn.dataset.armedAction;
    btn.removeAttribute('aria-disabled');
    labelButton(btn);
  }

  function markDone(btn, action, animate) {
    clearTimeout(btn._snubTimer);
    btn.dataset.state = 'done';
    btn.dataset.action = action;
    btn.setAttribute('aria-disabled', 'true');
    setLabel(btn, t(action === 'mute' ? 'btnDoneMute' : 'btnDoneBlock', [btn.dataset.screenName]));
    if (animate && !reducedMotion.matches) {
      btn.classList.add('snub-btn--drop');
      setTimeout(() => btn.classList.remove('snub-btn--drop'), 420);
    }
  }

  function onButtonClick(event) {
    event.preventDefault();
    event.stopPropagation();
    const btn = event.currentTarget;
    const state = btn.dataset.state;
    if (state === 'busy' || state === 'done') return;

    let action = event.shiftKey ? (settings.action === 'block' ? 'mute' : 'block') : settings.action;
    if (state === 'armed') {
      action = btn.dataset.armedAction;
    } else if (settings.confirm) {
      arm(btn, action);
      return;
    }
    run(btn, action);
  }

  async function run(btn, action) {
    const key = btn.dataset.handle;
    for (const b of buttonsFor(key)) {
      clearTimeout(b._snubTimer);
      b.dataset.state = 'busy';
    }

    try {
      const user = await perform(action, btn);
      const entry = {
        id: user.id,
        handle: user.handle || btn.dataset.screenName,
        name: user.name || nameFromDom(btn) || btn.dataset.screenName,
        avatar: user.avatar || avatarFromDom(btn),
        action,
        at: Date.now(),
      };
      done.set(key, action);
      for (const b of buttonsFor(key)) markDone(b, action, b === btn);
      if (settings.hidePosts) hideHandle(key);
      record(entry).catch(() => {});

      showToast({
        text: t(action === 'mute' ? 'toastMuted' : 'toastBlocked', [entry.handle]),
        onUndo: async () => {
          try {
            await undoEntry(entry);
            showToast({
              text: t(action === 'mute' ? 'toastUnmuted' : 'toastUnblocked', [entry.handle]),
            });
          } catch (err) {
            showToast({
              text: err.code === 'auth' ? t('errAuth') : t('errUndo', [entry.handle]),
              tone: 'error',
            });
          }
        },
      });
    } catch (err) {
      for (const b of buttonsFor(key)) resetButton(b);
      if (err.code === 'handoff') {
        showToast({ text: t('toastConfirmInX') });
        return;
      }
      const text =
        err.code === 'auth'
          ? t('errAuth')
          : err.code === 'rate'
            ? t('errRate')
            : t(action === 'mute' ? 'errMute' : 'errBlock', [btn.dataset.screenName]);
      showToast({ text, tone: 'error' });
    }
  }

  // ---------------------------------------------------------------- hiding posts
  // Data attributes rather than classes: X re-renders class names, not unknown attributes.

  function hideHandle(key) {
    gone.add(key);
    for (const post of document.querySelectorAll(`[data-snub-post="${CSS.escape(key)}"]`)) {
      hidePost(post, key, true);
    }
  }

  function hidePost(post, key, animate) {
    if (isFocal(post)) return;
    const item = post.closest(SEL.listItem) || post;
    if (item.dataset.snubGone) return;
    if (!animate || reducedMotion.matches) {
      item.dataset.snubGone = key;
      return;
    }
    item.dataset.snubLeaving = key;
    setTimeout(() => {
      if (item.dataset.snubLeaving !== key) return;
      delete item.dataset.snubLeaving;
      item.dataset.snubGone = key;
    }, 220);
  }

  function restoreHandle(key) {
    done.delete(key);
    gone.delete(key);
    for (const b of buttonsFor(key)) resetButton(b);
    const k = CSS.escape(key);
    for (const item of document.querySelectorAll(`[data-snub-gone="${k}"], [data-snub-leaving="${k}"]`)) {
      delete item.dataset.snubGone;
      delete item.dataset.snubLeaving;
    }
  }

  // ---------------------------------------------------------------- toast

  let toastEl = null;
  let toastTimer = 0;

  function showToast({ text, onUndo, tone }) {
    if (!toastEl || !toastEl.isConnected) {
      toastEl = document.createElement('div');
      toastEl.className = 'snub-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      toastEl.innerHTML =
        '<span class="snub-toast__mark" aria-hidden="true"></span>' +
        '<span class="snub-toast__text"></span>' +
        '<button type="button" class="snub-toast__undo"></button>';
      toastEl.addEventListener('mouseenter', () => clearTimeout(toastTimer));
      toastEl.addEventListener('mouseleave', () => hideToastIn(2500));
      toastEl.addEventListener('focusin', () => clearTimeout(toastTimer));
      document.body.append(toastEl);
    }
    toastEl.dataset.tone = tone || 'ok';
    toastEl.querySelector('.snub-toast__text').textContent = text;

    const undoBtn = toastEl.querySelector('.snub-toast__undo');
    undoBtn.hidden = !onUndo;
    undoBtn.disabled = false;
    undoBtn.textContent = t('toastUndo');
    undoBtn.onclick = onUndo
      ? (e) => {
          e.stopPropagation();
          undoBtn.disabled = true;
          onUndo();
        }
      : null;

    toastEl.classList.remove('snub-toast--in');
    void toastEl.offsetWidth; // restart the entrance transition
    toastEl.classList.add('snub-toast--in');
    hideToastIn(onUndo ? 6000 : 4000);
  }

  function hideToastIn(ms) {
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl?.classList.remove('snub-toast--in'), ms);
  }

  // ---------------------------------------------------------------- scanning

  function addToPost(post, focal = false) {
    if (post.dataset.snub === 'skip' || own(post, '.snub-btn')) return;
    const author = own(post, SEL.author) || (focal ? own(post, SEL.focalAuthor) : null);
    if (!author) return; // still rendering
    const handle =
      handleIn(author) || handleFromPath(/^\/[^/]+/.exec(post.dataset.href || '')?.[0]);
    if (!handle) {
      post.dataset.snub = 'skip';
      return;
    }
    const key = handle.toLowerCase();
    if (key === getOwnHandle()) {
      post.dataset.snub = 'skip';
      return;
    }
    post.dataset.snubPost = key;
    post.setAttribute('data-snub-host', '');
    if (focal) post.setAttribute('data-snub-focal', '');

    const btn = makeButton(handle, 'post', { host: post, author });
    const time = focal ? null : own(post, SEL.time);
    if (time && post.contains(time)) time.after(btn);
    else (nameRow(author) || author).append(btn); // ads and the opened post: end of the name row

    if (done.has(key)) markDone(btn, done.get(key), false);
    if (gone.has(key)) hidePost(post, key, false);
  }

  // The row that holds the display name (not the @handle row below it).
  function nameRow(author) {
    if (author.matches(SEL.author)) return author;
    for (const a of author.querySelectorAll('a[href]')) {
      const text = a.textContent.trim();
      if (text && !text.startsWith('@') && handleFromPath(a.getAttribute('href'))) return a.parentElement;
    }
    return null;
  }

  // On a post's own page X renders the post you opened without role="article" or data-href,
  // and its timestamp sits below the text. Find it through the link to its own status.
  function addToFocal() {
    const id = /^\/[^/]+\/status\/(\d+)/.exec(location.pathname)?.[1];
    if (!id) return;
    for (const link of document.querySelectorAll(`a[href$="/status/${id}"]`)) {
      if (link.closest(SEL.post) || link.closest(SEL.embed)) continue;
      const root = link.closest('[data-navigation-stop]');
      if (root) addToPost(root, true);
    }
  }

  function addToCell(cell) {
    if (cell.dataset.snub === 'skip' || cell.querySelector('.snub-btn')) return;
    const fromHref = cell.dataset.href !== undefined;
    if (fromHref && !HANDLE_PATH.test(cell.dataset.href)) return; // a quoted post, not a person
    const follow = cell.querySelector(SEL.follow);
    const handle = fromHref ? handleFromPath(cell.dataset.href) : handleIn(cell);
    if (!follow || !handle) return; // may still be loading; try again on the next pass
    const key = handle.toLowerCase();
    if (key === getOwnHandle()) {
      cell.dataset.snub = 'skip';
      return;
    }
    cell.setAttribute('data-snub-host', '');
    const btn = makeButton(handle, 'cell', { host: cell, author: null });
    (follow.parentElement || follow).before(btn);
    if (done.has(key)) markDone(btn, done.get(key), false);
  }

  function scan() {
    if (!settings.enabled) return;
    getOwnHandle();
    document.querySelectorAll(SEL.post).forEach((post) => addToPost(post));
    addToFocal();
    if (settings.inLists) document.querySelectorAll(SEL.cell).forEach(addToCell);
  }

  let scanQueued = false;
  function queueScan() {
    if (scanQueued) return;
    scanQueued = true;
    requestAnimationFrame(() => {
      scanQueued = false;
      scan();
    });
  }

  function applySettings() {
    root.classList.toggle('snub-off', !settings.enabled);
    root.classList.toggle('snub-hover-only', settings.hoverOnly);
    root.classList.toggle('snub-no-lists', !settings.inLists);
    document.querySelectorAll('.snub-btn').forEach(labelButton);
    queueScan();
  }

  // ---------------------------------------------------------------- wiring

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type !== 'snub:undo' || !msg.entry?.handle) return;
    undoEntry(msg.entry).then(
      () => sendResponse({ ok: true }),
      (err) => sendResponse({ ok: false, code: err.code || 'http' }),
    );
    return true;
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes.settings) {
      settings = { ...SNUB.DEFAULTS, ...(changes.settings.newValue || {}) };
      applySettings();
    }
    if (area === 'local' && changes.undoSignal?.newValue?.handle) {
      restoreHandle(changes.undoSignal.newValue.handle);
    }
  });

  new MutationObserver(queueScan).observe(document.body, { childList: true, subtree: true });

  SNUB.getSettings().then((s) => {
    settings = s;
    applySettings();
  });
})();
