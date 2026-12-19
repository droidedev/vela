(() => {
  const postSelector = [
    '[data-pagelet^="FeedUnit_"]',
    '[role="feed"] [role="article"]',
    '[role="feed"] article',
    '[role="main"] [role="article"]',
  ].join(',');
  const userContent = [
    '[data-ad-preview="message"]',
    '[data-ad-comet-preview="message"]',
    '[data-ad-rendering-role="story_message"]',
    '[data-testid="post_message"]',
    '[contenteditable="true"]',
    '[role="comment"]',
    'blockquote',
  ].join(',');
  const stories = '[data-pagelet^="Stories"], [aria-label="Stories" i], [aria-label="Histórias" i], ' +
    '[aria-label="Historias" i], [aria-label="Storie" i], [aria-label="Histoires" i]';
  const suggested = [
    /^(?:suggested for you|people you may know|suggested (?:groups|pages))$/i,
    /^(?:sugest(?:ão|ões) para (?:você|ti)|sugerid[oa]s? para (?:você|ti|vos)|pessoas que (?:você talvez conheça|talvez conheças)|grupos sugeridos|páginas sugeridas)$/i,
    /^(?:für dich vorgeschlagen|vorschläge für dich|personen, die du kennen könntest)$/i,
    /^(?:sugerencias? para (?:ti|vos)|personas que (?:(?:quizás?|tal vez) conozcas|podrías conocer)|sugerencias de amistad)$/i,
    /^(?:(?:suggerimenti|suggerit[oaie]) per te|persone che potresti conoscere|gruppi suggeriti|pagine suggerite)$/i,
    /^(?:(?:suggestions?|suggérée?s?) pour (?:vous|toi)|(?:personnes que )?vous connaissez peut-être|suggestions d['’]amis|groupes suggérés|pages suggérées)$/i,
  ];

  function isReel(path) {
    return /^\/(?:reels?|watch\/reels|share\/r)(?:\/|$)/i.test(path);
  }

  function hideReels(hide, home) {
    for (const link of document.querySelectorAll('a[href*="/reel" i], a[href*="/share/r/"]')) {
      if (!/(^|\.)facebook\.com$/i.test(link.hostname) || !isReel(link.pathname)) continue;
      if (link.closest(userContent) || link.closest(stories)) continue;
      if (link.closest('[role="dialog"], [role="complementary"], [role="log"]')) continue;
      const post = home && link.closest(postSelector);
      hide(post || link);
    }
  }

  function hideSuggestions(hide) {
    for (const post of document.querySelectorAll(postSelector)) {
      // Facebook also marks individual comments as articles.
      if (post.parentElement?.closest(postSelector)) continue;
      const labels = post.querySelectorAll(
        ':scope > span, span[dir="auto"], span[aria-label], [role="heading"], h2, h3, h4'
      );
      for (const label of labels) {
        const text = (label.getAttribute('aria-label') || label.textContent).trim().replace(/\s+/g, ' ');
        if (!suggested.some(pattern => pattern.test(text))) continue;
        if (label.closest(userContent) || label.closest(stories)) continue;
        const article = label.closest('[role="article"], article');
        if (article?.parentElement?.closest('[role="article"], article')) continue;
        hide(post);
        break;
      }
    }
  }

  globalThis.VELA.register('facebook', {
    block({ url, on }) {
      return on('reels') && isReel(url.pathname) ? 'reels' : null;
    },
    scan({ url, on, hide }) {
      const home = /^\/(?:home(?:\.php)?\/?)?$/.test(url.pathname);
      if (on('reels') && !/^\/(?:messages|stories)(?:\/|$)/.test(url.pathname)) {
        hideReels(hide, home);
      }
      if (!home) return;
      if (on('feed')) {
        for (const item of document.querySelectorAll(`[role="feed"], ${postSelector}`)) {
          if (item.closest(stories) || item.querySelector(stories)) continue;
          if (item.closest('[role="dialog"], [role="log"], [role="complementary"]')) continue;
          hide(item);
        }
      } else if (on('suggestions')) {
        hideSuggestions(hide);
      }
    },
  });
})();
