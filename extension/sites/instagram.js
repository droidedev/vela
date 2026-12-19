(() => {
  const postSelector = 'article, [role="article"]';
  const protectedContent = `
    [role="dialog"], [role="search"], [role="listbox"], [role="log"],
    [contenteditable="true"], [aria-label="Stories" i], [aria-label="Histórias" i],
    [aria-label="Historias" i], [aria-label="Storie" i], [aria-label="Histoires" i]
  `;
  const reelIcon = 'svg:is([aria-label="Reel" i], [aria-label="Reels" i], [aria-label="Réel" i], [aria-label="Réels" i], [aria-label="Clip" i])';
  const excluded = /^\/(?:direct|stories|accounts)(?:\/|$)/i;
  const labels = ':is(main, [role="main"], article, [role="article"], aside) :is(header, h2, h3, [role="heading"], span, div[dir="auto"])';

  function within(root, selector) {
    const items = root.querySelectorAll(selector);
    return root.matches?.(selector) ? [root, ...items] : items;
  }

  // Instagram reuses feed cards. Inspect a changed card as a unit, but
  // never rescan its scrolling parent when siblings are appended or removed.
  function collect({ records, dirty, url, on, marked }) {
    const home = url.pathname === '/';
    if (excluded.test(url.pathname) || (!home && !on('reels'))) return;
    const suggestions = home && on('suggestions');
    const seen = new Set();
    for (const change of records) {
      const el = change.target.nodeType === Node.ELEMENT_NODE ? change.target : change.target.parentElement;
      if (!el?.isConnected || dirty.has(el)) continue;
      if (change.type === 'characterData' && !suggestions) continue;
      if (change.type === 'attributes' && !['href','role','aria-label'].includes(change.attributeName)) continue;
      if (change.type !== 'childList') {
        if (seen.has(el)) continue;
        seen.add(el);
      }
      const post = home && el.closest(postSelector);
      const unit = post || el.closest(marked) ||
        (suggestions && el.closest('aside, [role="complementary"]')) ||
        el.closest('a, [role="tab"]');
      if (unit) {
        dirty.add(unit);
      } else if (change.type !== 'childList' || (suggestions && el.matches(labels) && !el.firstElementChild)) {
        dirty.add(el);
      } else {
        for (const node of change.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE && node.isConnected) dirty.add(node);
        }
      }
    }
  }

  function isReel(path) {
    // Both /reel/ID/ and /author/reel/ID/ are used as permalinks.
    return /^\/(?:share\/)?reels?(?:\/|$)/i.test(path) ||
      /^\/(?!(?:stories|direct|explore|p|accounts)\/)[\w.]+\/reels?(?:\/|$)/i.test(path);
  }

  function hideReels(root, home, hide) {
    for (const marker of within(root, `a[href*="/reel" i], ${reelIcon}`)) {
      if (marker.closest(protectedContent)) continue;
      const link = marker.closest('a, [role="tab"]');
      // Photo posts can link to the same soundtrack pages as Reels.
      if (/^\/reels\/audio\//i.test(link?.pathname)) continue;
      if (marker === link && (!/^(?:www\.|m\.)?instagram\.com$/i.test(link.hostname) || !isReel(link.pathname))) continue;

      // Profile grids can wrap many tiles in a single article.
      const post = home && marker.closest(postSelector);
      if (post || link) hide(post || link);
    }
  }

  const suggested = [
    /^(?:(?:sugest(?:ão|ões)|sugerid[oa]s?) para (?:você|ti)|(?:publicaç(?:ão|ões)|posts?|contas?) sugerid[oa]s?)$/i,
    /^(?:suggested (?:for you|posts?|accounts)|recommended for you)$/i,
    /^(?:vorschläge für dich|für dich vorgeschlagen|vorgeschlagene beiträge|empfehlungen für dich)$/i,
    /^(?:(?:sugerencias?|(?:sugerid|recomendad)[oa]s?|recomendaciones) para (?:ti|vos)|(?:publicaciones|cuentas) sugeridas)$/i,
    /^(?:(?:suggerimenti|suggerit[oaie]|consigliat[oaie]) per te|(?:post|account) suggeriti)$/i,
    /^(?:(?:suggestions?|suggérée?s?|recommandée?s?) pour (?:vous|toi)|publications suggérées|comptes suggérés)$/i,
    /^(?:because you follow|porque (?:você segue|segues)|weil du .+ folgst)\b/i,
    /^(?:porque sigues a|perché segui|parce que (?:vous suivez|tu suis))\s+\S/i,
  ];

  // Find the smallest box containing the heading and the account list.
  // Never climb past the sidebar into the feed, Stories or an account switcher.
  function hideAccounts(label, hide) {
    for (let box = label.parentElement; box && !box.matches('main, [role="main"], body'); box = box.parentElement) {
      if (box.querySelector('article, [role="article"], nav, [role="navigation"], a[href^="/stories/"], a[href="/"]')) return;
      const profile = box.querySelector('a[href^="/"]:not([href^="/explore/"])');
      if ((profile && (label.compareDocumentPosition(profile) & Node.DOCUMENT_POSITION_FOLLOWING)) ||
          [...box.querySelectorAll('button, [role="button"]')].some(
            button => /^(?:follow|seguir|folgen|segui|suivre|s['’]abonner)$/i.test(button.textContent.trim())
          )) {
        hide(box);
        return;
      }
    }
  }

  function hideSuggestions(root, hide) {
    for (const all of within(root, 'a[href^="/explore/people"]')) {
      if (!all.closest(`${protectedContent}, ${postSelector}, nav, [role="navigation"]`)) {
        hideAccounts(all, hide);
      }
    }
    for (const label of within(root, labels)) {
      if (label.firstElementChild) continue;
      const text = (label.getAttribute('aria-label') || label.textContent).trim().replace(/\s+/g, ' ');
      if (!text || !suggested.some(pattern => pattern.test(text))) continue;
      if (label.closest(`${protectedContent}, figcaption, blockquote, [role="comment"]`)) continue;
      const post = label.closest(postSelector);
      if (post) {
        // A caption or comment after the media can quote a suggestion label.
        const media = post.querySelector('video, img:not(header img, a img, button img, [role="link"] img, [role="button"] img)');
        if (media && (media.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
        hide(post);
      } else {
        hideAccounts(label, hide);
      }
    }
  }

  globalThis.VELA.register('instagram', {
    collect,
    rules: {
      reels: `
        a:is([href="/reels/"], [href="/reels"], [href^="/reels/?"], [href^="/reels?"]),
        :is(nav, [role="navigation"]) :is(a, button, [role="link"], [role="button"]):has(
          svg:is([aria-label="Reels" i], [aria-label="Réels" i])
        )
      `,
      explore: `
        a:is([href="/explore/"], [href="/explore"], [href^="/explore/?"], [href^="/explore?"]),
        :is(nav, [role="navigation"]) :is(a, button, [role="link"], [role="button"]):has(
          svg:is([aria-label="Explore" i], [aria-label="Explorar" i], [aria-label="Entdecken" i],
            [aria-label="Esplora" i], [aria-label="Explorer" i], [aria-label="Découvrir" i])
        )
      `
    },
    block({ url, on }) {
      if (on('reels') && isReel(url.pathname)) return 'reels';
      if (on('explore') && /^\/explore\/?$/i.test(url.pathname)) return 'explore';
      return null;
    },
    scan({ root, url, on, hide }) {
      if (excluded.test(url.pathname)) return;
      const home = url.pathname === '/';
      if (home && on('feed')) {
        for (const post of within(root, postSelector)) {
          if (!post.closest(protectedContent)) hide(post);
        }
        if (root.matches?.(postSelector)) return;
      }
      if (on('reels')) hideReels(root, home, hide);
      if (home && on('suggestions')) hideSuggestions(root, hide);
    }
  });
})();
