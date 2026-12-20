// Shared between the content script and the popup.
// Settings sync across the user's Chrome profiles; history stays on this device.

globalThis.SNUB = {
  DEFAULTS: {
    enabled: true,
    action: 'block', // 'block' | 'mute'
    confirm: false,
    hidePosts: true,
    hoverOnly: false,
    inLists: true,
  },
  HISTORY_LIMIT: 200,

  async getSettings() {
    const { settings } = await chrome.storage.sync.get('settings');
    return { ...SNUB.DEFAULTS, ...(settings || {}) };
  },

  async setSettings(patch) {
    const next = { ...(await SNUB.getSettings()), ...patch };
    await chrome.storage.sync.set({ settings: next });
    return next;
  },

  async getActivity() {
    const { history = [], totals = {} } = await chrome.storage.local.get(['history', 'totals']);
    return { history, totals: { block: 0, mute: 0, ...totals } };
  },

  t(key, subs) {
    return chrome.i18n.getMessage(key, subs) || key;
  },
};
