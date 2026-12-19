(() => {
  const home = /^\/(?:best\/?|hot\/?|new\/?|rising\/?|top\/?)?$/i;
  // Do not match comments, user posts, or a community named r/allthings.
  const popular = /^\/r\/(?:all|popular)(?:\/(?:hot|new|top|rising|controversial|best))?\/?$/i;
  const recommended = [
    /^(?:because you|similar to|popular near you|recommended for you|you may like)(?=\s|$|[.,:…!?])/i,
    /^(?:porque você|semelhante a|popular perto de você|recomendad[oa] para você)(?=\s|$|[.,:…!?])/i,
    /^(?:weil du|ähnlich wie|beliebt in deiner nähe)(?=\s|$|[.,:…!?])/i,
    /^(?:porque (?:has|visitaste|mostraste)|similar a|popular (?:cerca de ti|en tu zona)|recomendad[oa] para ti|puede que te guste)(?=\s|$|[.,:…!?])/i,
    /^(?:perché hai|simile a|popolare (?:vicino a te|nella tua zona)|consigliat[oa] per te|potrebbe piacerti)(?=\s|$|[.,:…!?])/i,
    /^(?:parce que (?:vous avez|tu as)|similaire à|populaire près de (?:chez )?(?:vous|toi)|recommandée? pour (?:vous|toi)|(?:vous pourriez|tu pourrais) aimer)(?=\s|$|[.,:…!?])/i,
  ];

  VELA.register('reddit', {
    rules: {
      popular: `
        :is(nav, aside, reddit-sidebar-nav, #left-sidebar) a:is(
          [href="/r/all/"], [href="/r/all"], [href="/r/popular/"], [href="/r/popular"]
        )
      `,
      suggestions: `
        shreddit-recent-communities-recommendations, shreddit-community-recommendations,
        shreddit-recommended-communities, faceplate-community-recommendations,
        shreddit-similar-communities
      `,
    },
    block({ url, on }) {
      return on('popular') && popular.test(url.pathname) ? 'popular' : null;
    },
    scan({ url, on, hide }) {
      if (!home.test(url.pathname)) return;
      if (on('feed')) {
        for (const item of document.querySelectorAll('shreddit-feed, main article, main shreddit-post')) hide(item);
      } else if (on('suggestions')) {
        for (const post of document.querySelectorAll('shreddit-post')) {
          const article = post.closest('article') || post;
          const reason = article.querySelector(
            '[slot="recommendation-reason"], [data-testid="recommendation-reason"], [slot="feed-context"]'
          )?.textContent.trim().replace(/\s+/g, ' ');
          const type = post.getAttribute('recommendation-type');
          if (post.hasAttribute('is-recommended') && post.getAttribute('is-recommended') !== 'false' ||
              type && !/^(?:none|subscribed|organic)$/i.test(type) ||
              reason && recommended.some(pattern => pattern.test(reason))) hide(article);
        }
      }
    },
  });
})();
