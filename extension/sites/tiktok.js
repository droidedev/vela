(() => {
  const home = /^\/(?:foryou\/?)?$/i;
  const explore = /^\/explore(?:\/|$)/i;
  const suggested = /^(?:contas sugeridas|suggested accounts|vorgeschlagene konten|cuentas (?:sugeridas|recomendadas)|account (?:suggeriti|consigliati)|comptes (?:suggérés|recommandés))$/i;
  VELA.register('tiktok', {
    rules: {
      forYou: `
        [data-e2e="nav-foryou"], [data-e2e="nav-for-you"],
        :is(aside, nav, [data-e2e="nav-bar"]) a:is([href="/"],[href="/foryou"],[href="/foryou/"])
      `,
      explore: '[data-e2e="nav-explore"], a[href="/explore"], a[href="/explore/"]',
      suggestions: `
        [data-e2e="suggest-accounts"], [data-e2e="suggested-accounts"],
        [data-e2e="suggest-accounts-container"], [data-e2e="suggest-account"]
      `,
    },
    block({ url, on }) {
      if (on('forYou') && home.test(url.pathname)) return 'forYou';
      if (on('explore') && explore.test(url.pathname)) return 'explore';
      return null;
    },
    scan({ on, hide }) {
      if (!on('suggestions')) return;
      const labels = document.querySelectorAll(
        ':is(aside, nav, [data-e2e="nav-bar"]) :is(h2,h3,[role="heading"],p)'
      );
      for (const label of labels) {
        if (!suggested.test(label.textContent.trim().replace(/\s+/g, ' '))) continue;
        const section = label.closest('section') || label.parentElement;
        if (section.querySelector('a[href^="/@"]') &&
            !section.querySelector('a[href="/following"], [data-e2e="following-accounts"]')) {
          hide(section);
        }
      }
    },
  });
})();
