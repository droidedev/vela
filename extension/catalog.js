// Shared by the popup and the isolated content scripts. All settings are local.
(() => {
  const sites = {
    instagram: {
      name: 'Instagram',
      enabled: true,
      keep: 'You can still use Stories, messages, profiles, and search.',
      exits: [['Home', '/'], ['Messages', '/direct/inbox/']],
      filters: {
        reels: ['Reels', 'Feed videos, shortcuts, and links'],
        explore: ['Explore', 'Recommendations on the Explore tab'],
        suggestions: ['Suggestions', 'Suggested posts and accounts on Home'],
        feed: ['Home feed', 'Posts on Home. Stories stay visible.', false],
      },
    },
    youtube: {
      name: 'YouTube',
      enabled: true,
      keep: 'You can still search, browse subscriptions and playlists, and read comments.',
      exits: [['Subscriptions', '/feed/subscriptions'], ['Home', '/']],
      filters: {
        shorts: ['Shorts', 'The Shorts tab, videos, and links'],
        home: ['Home', 'Recommended videos on the homepage'],
        related: ['Related videos', 'Suggestions beside or below the video'],
        endscreen: ['End screens', 'Thumbnails during and after a video'],
        search: ['Search suggestions', 'Extra sections between search results'],
      },
    },
    tiktok: {
      name: 'TikTok',
      keep: 'You can still use Following, messages, and profiles, and open video links.',
      exits: [['Following', '/following'], ['Messages', '/messages']],
      filters: {
        forYou: ['For You', 'Feed of recommended videos'],
        explore: ['Explore', 'The Explore page and its shortcut'],
        suggestions: ['Suggested accounts', 'Profile suggestions in the sidebar'],
      },
    },
    x: {
      name: 'X',
      keep: 'Use the Following tab to see posts from accounts you follow.',
      filters: {
        forYou: ['For You', 'Recommended posts on the For You tab'],
        trends: ['Trends', 'Trending topics in the sidebar'],
        suggestions: ['Who to follow', 'Suggestions on Home and in the sidebar'],
        explore: ['Explore', 'Highlights. Search stays available.'],
      },
    },
    facebook: {
      name: 'Facebook',
      keep: 'You can still use Stories, messages, groups, and profiles.',
      exits: [['Home', '/'], ['Messages', '/messages/']],
      filters: {
        reels: ['Reels', 'Short videos, shortcuts, and links'],
        suggestions: ['Suggestions', 'Suggested posts, people, and pages'],
        feed: ['Home feed', 'All posts on Home', false],
      },
    },
    reddit: {
      name: 'Reddit',
      keep: 'You can still browse your subreddits, search, and chat.',
      exits: [['Home', '/'], ['Messages', '/message/inbox/']],
      filters: {
        popular: ['Popular and All', 'r/popular, r/all, and their shortcuts'],
        suggestions: ['Suggested communities', 'Recommended posts and sidebar links'],
        feed: ['Home feed', 'All posts on Home', false],
      },
    },
  };
  // A separate key per option keeps concurrent changes in other windows intact.
  const defaults = { enabled: true, autoOpen: true, dark: false, motion: true };
  for (const [id, site] of Object.entries(sites)) {
    defaults[id] = Boolean(site.enabled);
    for (const [key, filter] of Object.entries(site.filters)) {
      defaults[id + '.' + key] = filter[2] !== false;
    }
  }
  globalThis.VELA = { sites, defaults };
})();
