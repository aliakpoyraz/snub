'use strict';

const t = SNUB.t;
const $ = (sel) => document.querySelector(sel);
const X_TABS = ['https://x.com/*', 'https://twitter.com/*'];
const lang = chrome.i18n.getUILanguage();
const numberFormat = new Intl.NumberFormat(lang);
const relative = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });

let settings = { ...SNUB.DEFAULTS };
let activity = { history: [], totals: { block: 0, mute: 0 } };

// ---------------------------------------------------------------- text

document.documentElement.lang = lang;
for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
for (const el of document.querySelectorAll('[data-i18n-aria]')) {
  el.setAttribute('aria-label', t(el.dataset.i18nAria));
}

// Compact age like X's own timestamps: "now", "14 min", "3 hr", "2 days", then a date.
const unit = (u) => new Intl.NumberFormat(lang, { style: 'unit', unit: u, unitDisplay: 'short' });
const units = { minute: unit('minute'), hour: unit('hour'), day: unit('day') };
const dateFormat = new Intl.DateTimeFormat(lang, { month: 'short', day: 'numeric' });

function ago(at) {
  const minutes = Math.floor((Date.now() - at) / 60_000);
  if (minutes < 1) return relative.format(0, 'second');
  if (minutes < 60) return units.minute.format(minutes);
  if (minutes < 24 * 60) return units.hour.format(Math.floor(minutes / 60));
  if (minutes < 7 * 24 * 60) return units.day.format(Math.floor(minutes / (24 * 60)));
  return dateFormat.format(at);
}

// ---------------------------------------------------------------- render

function renderTally() {
  const { block, mute } = activity.totals;
  const startOfDay = new Date().setHours(0, 0, 0, 0);
  const today = activity.history.filter((e) => e.at >= startOfDay).length;

  $('#total').textContent = numberFormat.format(block + mute);
  document.body.classList.toggle('is-paused', !settings.enabled);

  const caption = settings.enabled
    ? [
        t('statBlocked', [numberFormat.format(block)]),
        mute ? t('statMuted', [numberFormat.format(mute)]) : null,
        t('statToday', [numberFormat.format(today)]),
      ]
        .filter(Boolean)
        .join(' · ')
    : t('pausedCaption');
  $('#caption').textContent = caption;
}

function avatarFor(entry) {
  const initial = document.createElement('span');
  initial.className = 'row__initial';
  initial.setAttribute('aria-hidden', 'true');
  initial.textContent = (entry.name || entry.handle).trim().charAt(0).toUpperCase();
  if (!entry.avatar || !/^https:\/\/pbs\.twimg\.com\//.test(entry.avatar)) return initial;

  const img = document.createElement('img');
  img.className = 'row__avatar';
  img.alt = '';
  img.loading = 'lazy';
  img.referrerPolicy = 'no-referrer';
  img.src = entry.avatar;
  img.addEventListener('error', () => img.replaceWith(initial), { once: true });
  return img;
}

function renderFeed() {
  const feed = $('#feed');
  feed.replaceChildren();
  $('#empty').hidden = activity.history.length > 0;

  for (const entry of activity.history) {
    const li = document.createElement('li');
    li.className = 'row';

    const text = document.createElement('span');
    const name = document.createElement('span');
    name.className = 'row__name';
    name.textContent = entry.name || entry.handle;
    const meta = document.createElement('span');
    meta.className = 'row__meta';
    meta.textContent = [`@${entry.handle}`, entry.action === 'mute' ? t('rowMuted') : null, ago(entry.at)]
      .filter(Boolean)
      .join(' · ');
    text.append(name, meta);

    const undo = document.createElement('button');
    undo.type = 'button';
    undo.className = 'row__undo';
    undo.textContent = t(entry.action === 'mute' ? 'rowUnmute' : 'rowUnblock');
    undo.setAttribute('aria-label', `${undo.textContent} @${entry.handle}`);
    undo.addEventListener('click', () => undoEntry(entry, undo));

    li.append(avatarFor(entry), text, undo);
    feed.append(li);
  }
}

function renderSettings() {
  $('#enabled').checked = settings.enabled;
  for (const radio of document.querySelectorAll('input[name="action"]')) {
    radio.checked = radio.value === settings.action;
  }
  for (const box of document.querySelectorAll('[data-setting]')) {
    box.checked = Boolean(settings[box.dataset.setting]);
  }
}

function render() {
  renderTally();
  renderFeed();
  renderSettings();
}

// ---------------------------------------------------------------- actions

function showNote(text) {
  const note = $('#undo-note');
  note.textContent = text;
  note.hidden = !text;
}

// Undo runs inside an open X tab, where the user's session lives.
async function undoEntry(entry, button) {
  button.disabled = true;
  showNote('');
  const tabs = await chrome.tabs.query({ url: X_TABS });
  for (const tab of tabs) {
    try {
      const res = await chrome.tabs.sendMessage(tab.id, { type: 'snub:undo', entry });
      if (res?.ok) return; // the list re-renders from storage
      if (res) {
        showNote(res.code === 'auth' ? t('errAuth') : t('errUndo', [entry.handle]));
        button.disabled = false;
        return;
      }
    } catch {
      // This tab was opened before Snub was installed; try the next one.
    }
  }
  chrome.tabs.create({ url: `https://x.com/${encodeURIComponent(entry.handle)}` });
  showNote(t('undoOpened'));
  button.disabled = false;
}

let clearArmed = false;
$('#clear').addEventListener('click', async (e) => {
  const button = e.currentTarget;
  if (!activity.history.length) return;
  if (!clearArmed) {
    clearArmed = true;
    button.textContent = t('clearConfirm', [numberFormat.format(activity.history.length)]);
    setTimeout(() => {
      clearArmed = false;
      button.textContent = t('clearHistory');
    }, 4000);
    return;
  }
  clearArmed = false;
  button.textContent = t('clearHistory');
  await chrome.storage.local.set({ history: [], totals: { block: 0, mute: 0 } });
});

$('#enabled').addEventListener('change', (e) => SNUB.setSettings({ enabled: e.target.checked }));
for (const radio of document.querySelectorAll('input[name="action"]')) {
  radio.addEventListener('change', () => SNUB.setSettings({ action: radio.value }));
}
for (const box of document.querySelectorAll('[data-setting]')) {
  box.addEventListener('change', () => SNUB.setSettings({ [box.dataset.setting]: box.checked }));
}

// ---------------------------------------------------------------- tabs

const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(tab) {
  for (const other of tabs) {
    const selected = other === tab;
    other.setAttribute('aria-selected', String(selected));
    other.tabIndex = selected ? 0 : -1;
    document.getElementById(other.getAttribute('aria-controls')).hidden = !selected;
  }
}
for (const tab of tabs) {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const next = tabs[(tabs.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    selectTab(next);
    next.focus();
  });
}
if (location.hash === '#settings') selectTab($('#tab-settings'));

// ---------------------------------------------------------------- data

chrome.storage.onChanged.addListener(async (changes, area) => {
  if (area === 'sync' && changes.settings) settings = await SNUB.getSettings();
  if (area === 'local' && (changes.history || changes.totals)) activity = await SNUB.getActivity();
  render();
});

Promise.all([SNUB.getSettings(), SNUB.getActivity()]).then(([s, a]) => {
  settings = s;
  activity = a;
  render();
  requestAnimationFrame(() => document.body.classList.add('is-ready'));
});
