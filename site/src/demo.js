// The hero timeline: the same button and toast as the extension, wired to a fake timeline.
// Nothing here talks to X.
(() => {
  const card = document.querySelector('[data-demo]');
  if (!card) return;
  const L = JSON.parse(card.dataset.demo);
  const count = card.querySelector('[data-count]');
  const empty = card.querySelector('[data-empty]');
  const toast = card.querySelector('.snub-toast');
  const toastText = toast.querySelector('.snub-toast__text');
  const undoBtn = toast.querySelector('.snub-toast__undo');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let snubbed = 0;
  let timer = 0;
  let last = null;

  const render = () => {
    count.textContent = L.count.replace('{n}', snubbed);
    count.hidden = snubbed === 0;
    const left = card.querySelectorAll('.post:not([data-gone])').length;
    empty.hidden = left > 0;
  };

  const hideToast = (ms) => {
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('snub-toast--in'), ms);
  };

  const showToast = (text) => {
    toastText.textContent = text;
    toast.classList.remove('snub-toast--in');
    void toast.offsetWidth;
    toast.classList.add('snub-toast--in');
    hideToast(6000);
  };

  const restore = (post) => {
    const btn = post.querySelector('.snub-btn');
    delete post.dataset.gone;
    delete btn.dataset.state;
    btn.removeAttribute('aria-disabled');
    btn.setAttribute('aria-label', L.label.replace('{h}', post.dataset.handle));
    snubbed -= 1;
    render();
  };

  card.addEventListener('click', (event) => {
    const btn = event.target.closest('.snub-btn');
    if (!btn || btn.dataset.state === 'done') return;
    const post = btn.closest('.post');
    const mute = event.shiftKey;
    btn.dataset.state = 'done';
    btn.setAttribute('aria-disabled', 'true');
    btn.setAttribute('aria-label', (mute ? L.mutedLabel : L.doneLabel).replace('{h}', post.dataset.handle));
    if (!reduced.matches) {
      btn.classList.add('snub-btn--drop');
      setTimeout(() => btn.classList.remove('snub-btn--drop'), 420);
    }
    snubbed += 1;
    last = post;
    showToast((mute ? L.muted : L.blocked).replace('{h}', post.dataset.handle));
    setTimeout(() => {
      if (btn.dataset.state !== 'done') return;
      post.dataset.gone = '';
      render();
    }, reduced.matches ? 0 : 520);
    render();
  });

  undoBtn.addEventListener('click', () => {
    if (!last) return;
    restore(last);
    last = null;
    hideToast(0);
  });
  toast.addEventListener('mouseenter', () => clearTimeout(timer));
  toast.addEventListener('mouseleave', () => hideToast(2500));

  card.querySelector('[data-reset]').addEventListener('click', () => {
    card.querySelectorAll('.post[data-gone]').forEach(restore);
    last = null;
    hideToast(0);
    card.querySelector('.snub-btn').focus();
  });

  render();
})();
