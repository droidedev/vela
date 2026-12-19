(() => {
  // Links in descriptions or comments don't turn their parent video into a Short.
  const shortLink = `a:is(
    [href="/shorts"], [href^="/shorts/"], [href^="/shorts?"],
    [href^="https://www.youtube.com/shorts/"], [href^="https://m.youtube.com/shorts/"],
    [href^="https://youtube.com/shorts/"]
  ):not(:is(#description, #description-text, #comments, #content-text,
    .metadata-snippet-text, yt-attributed-string) a)`;
  const shortCard = `ytm-shorts-lockup-view-model, ytm-shorts-lockup-view-model-v2,
    ytd-shorts-lockup-view-model, ytd-reel-item-renderer, ytm-reel-item-renderer`;
  const shortShelf = 'ytd-reel-shelf-renderer, ytm-reel-shelf-renderer, ytd-rich-shelf-renderer[is-shorts]';
  const shortPath = /^\/(?:shorts|feed\/(?:subscriptions\/)?shorts|(?:@[^/]+|(?:channel|c|user)\/[^/]+)\/shorts)(?:\/|$)/i;

  const related = `#related, ytd-watch-next-secondary-results-renderer,
    ytm-item-section-renderer[section-identifier="related-items"],
    ytm-item-section-renderer[data-content-type="related"]`;
  const widgets = `ytd-playlist-panel-renderer, ytm-playlist-panel-renderer,
    ytd-live-chat-frame, ytd-comments, #comments, #playlist, #chat`;

  // Search shelves can also be relevant (e.g. a channel's latest uploads).
  // Only test the section heading, never the text of individual results.
  const suggestionHeadings = [
    /^(?:para você|as pessoas também (?:assistiram|pesquisaram|pesquisam)|relacionad[ao]s? à sua pesquisa|pesquisas relacionadas|novidades para você|assistidos anteriormente|explorar mais)(?=\s|$|:)/i,
    /^(?:for you|people also (?:watched|search for)|related to your search|previously watched|new for you|channels new to you|explore more|searches related to|results for similar searches|from related searches)\b/i,
    /^(?:für dich|ähnliche suchanfragen|andere (?:nutzer )?(?:sahen auch|suchten auch nach|interessierten sich auch für)|neu für dich|bereits angesehen|mehr entdecken)\b/i,
    /^(?:para ti|relacionad[oa]s? con tu búsqueda|búsquedas relacionadas|novedades para ti|vistos anteriormente|explorar más)(?=$|\s*:)/i,
    /^(?:(?:otras personas|otros usuarios|los usuarios) también (?:vieron|han visto|buscan|buscaron)|la gente también busca)(?=$|\s*:)/i,
    /^(?:per te|correlat[oaie] alla tua ricerca|ricerche correlate|novità per te|guardati in precedenza|già guardati|esplora altro)(?=$|\s*:)/i,
    /^(?:gli utenti|altri utenti|le persone|altri) hanno (?:guardato|visto|cercato) anche(?=$|\s*:)/i,
    /^(?:pour vous|(?:en lien|en rapport) avec votre recherche|recherches associées|nouveautés pour vous|déjà regardées?|explorer plus)(?=$|\s*:)/i,
    /^(?:les (?:internautes|utilisateurs)|d['’]autres (?:personnes|utilisateurs|internautes)) ont (?:aussi|également) regardé(?=$|\s*:)/i,
    /^les internautes recherchent (?:aussi|également)(?=$|\s*:)/i,
  ];

  globalThis.VELA.register('youtube', {
    rules: {
      shorts: `
        ${shortLink}, ${shortCard}, ${shortShelf},
        yt-tab-shape[tab-title="Shorts" i],
        :is(yt-tab-shape, tp-yt-paper-tab, yt-chip-cloud-chip-renderer, ytm-chip-cloud-chip-renderer):is(
          [aria-label="Shorts" i], :has([aria-label="Shorts" i], a[href$="/shorts"], a[href$="/shorts/"])
        ),
        :is(ytd-rich-shelf-renderer, ytm-rich-shelf-renderer):has(${shortCard}),
        :is(ytd-rich-section-renderer, ytm-rich-section-renderer, grid-shelf-view-model):has(${shortShelf}, ${shortCard}),
        :is(ytd-guide-entry-renderer, ytd-mini-guide-entry-renderer, ytm-pivot-bar-item-renderer):has(
          ${shortLink}, [title="Shorts" i], .pivot-shorts, a[href="/feed/shorts"], a[href="/feed/subscriptions/shorts"]
        ),
        :is(ytd-rich-item-renderer, ytm-rich-item-renderer, ytd-video-renderer, ytd-grid-video-renderer,
          ytd-compact-video-renderer, ytm-compact-video-renderer, yt-lockup-view-model, ytm-media-item,
          ytm-video-with-context-renderer, ytd-playlist-video-renderer, ytd-notification-renderer):has(
            ${shortLink}, ${shortCard}, [overlay-style="SHORTS"], [data-style="SHORTS"], badge-shape[aria-label="Shorts" i]
        )`,
      home: `ytd-browse[page-subtype="home"],
        ytm-browse[tab-identifier="FEwhat_to_watch"], ytm-browse[tab-identifier="FEhome"]`,
      related: `
        :is(${related}):not(:has(${widgets})),
        :is(${related}) :is(ytd-compact-video-renderer, yt-lockup-view-model, ytm-compact-video-renderer,
          ytm-video-with-context-renderer, ytd-compact-radio-renderer, ytd-compact-playlist-renderer,
          ytd-reel-shelf-renderer, ytm-reel-shelf-renderer):not(:is(${widgets}) *)`,
      endscreen: `
        .ytp-ce-element, .ytp-videowall-still, .ytp-modern-videowall-still,
        .ytp-endscreen-next, .ytp-endscreen-previous, .ytp-fullscreen-grid-stills-container,
        .ytp-pause-overlay, .ytp-autonav-endscreen-video-info, .ytp-autonav-endscreen-upnext-thumbnail`,
      search: `:is(ytd-search, ytm-search) :is(ytd-search-refinement-card-renderer,
        ytm-search-refinement-card-renderer, ytd-search-suggestion-renderer, ytm-search-suggestion-renderer)`,
    },

    block({ url, on }) {
      return on('shorts') && shortPath.test(url.pathname) ? 'shorts' : null;
    },

    scan({ url, on, hide }) {
      if (on('home') && url.pathname === '/') {
        // Before page-subtype is assigned, and on mobile layouts without an ID.
        for (const grid of document.querySelectorAll('ytd-rich-grid-renderer, ytm-rich-grid-renderer')) {
          if (!grid.closest('ytd-browse[page-subtype], ytm-browse[tab-identifier]')) hide(grid);
        }
      }

      if (on('shorts')) {
        const tabs = document.querySelectorAll(
          'yt-tab-shape, tp-yt-paper-tab, yt-chip-cloud-chip-renderer, ytm-chip-cloud-chip-renderer, .ytChipShapeHost'
        );
        for (const tab of tabs) {
          if (/^shorts$/i.test(tab.textContent.trim())) hide(tab);
        }
      }

      if (!on('search') || !/^\/results\/?$/.test(url.pathname)) return;
      const shelves = document.querySelectorAll(`
        ytd-shelf-renderer, ytm-shelf-renderer, ytd-horizontal-card-list-renderer,
        ytm-horizontal-card-list-renderer, grid-shelf-view-model
      `);
      for (const shelf of shelves) {
        const heading = shelf.querySelector('#title, h2, [role="heading"], yt-section-header-view-model');
        const label = (heading?.textContent || shelf.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ');
        if (suggestionHeadings.some(pattern => pattern.test(label))) hide(shelf);
      }
    },
  });
})();
