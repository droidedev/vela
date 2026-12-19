// Shared by the popup and isolated content scripts. Keep preference keys stable
// across updates and independent of the language in which they are displayed.
(() => {
  const sites = {
    instagram: {
      name: 'Instagram', enabled: true,
      exits: { home: '/', messages: '/direct/inbox/' },
      filters: { reels: true, explore: true, suggestions: true, feed: false },
    },
    youtube: {
      name: 'YouTube', enabled: true,
      exits: { subscriptions: '/feed/subscriptions', home: '/' },
      filters: { shorts: true, home: true, related: true, endscreen: true, search: true },
    },
    tiktok: {
      name: 'TikTok',
      exits: { following: '/following', messages: '/messages' },
      filters: { forYou: true, explore: true, suggestions: true },
    },
    x: {
      name: 'X',
      filters: { forYou: true, trends: true, suggestions: true, explore: true },
    },
    facebook: {
      name: 'Facebook',
      exits: { home: '/', messages: '/messages/' },
      filters: { reels: true, suggestions: true, feed: false },
    },
    reddit: {
      name: 'Reddit',
      exits: { home: '/', messages: '/message/inbox/' },
      filters: { popular: true, suggestions: true, feed: false },
    },
  };

  const languages = {
    de: 'Deutsch', en: 'English', es: 'Español', fr: 'Français', it: 'Italiano', 'pt-BR': 'Português (Brasil)',
  };
  function languageFor(choice, uiLanguage = chrome.i18n.getUILanguage()) {
    if (Object.hasOwn(languages, choice)) return choice;
    const base = uiLanguage.toLowerCase().split(/[-_]/)[0];
    if (base === 'pt') return 'pt-BR';
    return Object.hasOwn(languages, base) ? base : 'en';
  }

  // A separate key per option keeps concurrent changes in other windows intact.
  const defaults = { enabled: true, autoOpen: true, dark: false, motion: true, language: 'auto' };
  for (const [id, site] of Object.entries(sites)) {
    defaults[id] = Boolean(site.enabled);
    for (const [key, active] of Object.entries(site.filters)) defaults[id + '.' + key] = active;
  }
  globalThis.VELA = { sites, defaults, languages, languageFor };
})();
