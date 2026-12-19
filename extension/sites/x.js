(() => {
  const forYou = /^(?:for you|para você|para ti|para vos|für dich|per te|pour vous)$/i;
  const suggestions = [
    /^(?:who to follow|you might like|quem seguir|talvez você curta|talvez goste|wem folgen\??|wem du folgen könntest|das könnte dir gefallen)$/i,
    /^(?:¿?a quién(?:es)? seguir\??|tal vez te guste|quizás? te guste|te podría gustar)$/i,
    /^(?:chi seguire\??|(?:potrebbe|potrebbero) (?:piacerti|interessarti)|ti potrebbe piacere)$/i,
    /^(?:qui suivre(?: \?|\?)?|suggestions(?: d['’]abonnement| de comptes)?|vous pourriez aimer|vous aimerez peut-être)$/i,
  ];
  const cell = '[data-testid="cellInnerDiv"]';

  function selectedForYou(column) {
    const active = column.querySelector('[role="tablist"] [role="tab"][aria-selected="true"]');
    return active && (forYou.test(active.textContent.trim()) || forYou.test(active.ariaLabel || ''));
  }

  function hideTimeline(column, hide) {
    // Keep the search box, typeahead, post composer and Following tab interactive.
    for (const item of column.querySelectorAll(`section[role="region"], ${cell}`)) {
      if (item.closest('[role="search"], [role="listbox"], [data-testid="typeaheadDropdown"]')) continue;
      if (item.querySelector('[role="tablist"], [role="search"], [data-testid="SearchBox_Search_Input"], [data-testid="tweetTextarea_0"]')) continue;
      hide(item);
    }
  }

  function hideFollowCards(column, hide) {
    for (const item of column.querySelectorAll(cell)) {
      if (item.querySelector('article, [data-testid="tweet"]')) continue;
      const heading = item.querySelector('h2, [role="heading"]')?.textContent.trim().replace(/\s+/g, ' ');
      if (item.querySelector('[data-testid="UserCell"], a[href^="/i/connect_people"]') ||
          (heading && suggestions.some(pattern => pattern.test(heading)))) {
        hide(item);
      }
    }
  }

  globalThis.VELA.register('x', {
    rules: {
      trends: `
        [data-testid="sidebarColumn"] section:has([data-testid="trend"]),
        [data-testid="sidebarColumn"] [data-testid="trend"]`,
      suggestions: `
        [data-testid="sidebarColumn"] aside:has([data-testid="UserCell"]),
        [data-testid="sidebarColumn"] [data-testid="UserCell"]`,
    },
    scan({ url, on, hide }) {
      const home = /^\/home\/?$/.test(url.pathname);
      const explore = /^\/explore(?:\/tabs\/for-you)?\/?$/.test(url.pathname) && !url.searchParams.has('q');
      if (!home && !explore) return;
      const column = document.querySelector('[data-testid="primaryColumn"]');
      if (!column) return;
      if ((explore && on('explore')) || (home && on('forYou') && selectedForYou(column))) {
        hideTimeline(column, hide);
      } else if (home && on('suggestions')) {
        hideFollowCards(column, hide);
      }
    },
  });
})();
