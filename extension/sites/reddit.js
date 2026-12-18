(() => {
  const home = /^\/(?:best\/?|hot\/?|new\/?|rising\/?|top\/?)?$/i;
  // Do not match comments, user posts, or a community named r/allthings.
  const popular = /^\/r\/(?:all|popular)(?:\/(?:hot|new|top|rising|controversial|best))?\/?$/i;
  const recommended = /^(?:because you|similar to|popular near you|recommended for you|you may like|porque você|semelhante a|popular perto de você|recomendad[oa] para você|weil du|ähnlich wie|beliebt in deiner nähe)(?=\s|$|[.,:…!?])/i;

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
          const source = article.querySelector('[slot="recommendation-reason"], [data-testid="recommendation-reason"], [slot="feed-context"]');
          const type = post.getAttribute('recommendation-type');
          if (post.hasAttribute('is-recommended') && post.getAttribute('is-recommended') !== 'false' ||
              type && !/^(?:none|subscribed|organic)$/i.test(type) ||
              source && recommended.test(source.textContent.trim())) hide(article);
        }
      }
    },
  });
})();
