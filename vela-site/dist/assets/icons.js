// Icons use integer coordinates. The brand marks are identifiers for the sites.
const artwork = (() => {
  const tile = 'M3 0h10v1h2v2h1v10h-1v2h-2v1H3v-1H1v-2H0V3h1V1h2Z';
  const circle = 'M5 0h6v1h2v1h1v1h1v2h1v6h-1v2h-1v1h-1v1h-2v1H5v-1H3v-1H2v-1H1v-2H0V5h1V3h1V2h1V1h2Z';
  const path = (d, fill = 'currentColor') => `<path fill="${fill}" fill-rule="evenodd" d="${d}"/>`;
  const logos = {
    instagram: `
      <defs><linearGradient id="ig" x1=".7" y1="0" x2=".3" y2="1">
        <stop stop-color="#793cf5"/><stop offset=".35" stop-color="#c62cba"/>
        <stop offset=".64" stop-color="#f42d61"/><stop offset="1" stop-color="#ffab31"/>
      </linearGradient></defs>
      ${path(tile,'url(#ig)')}
      ${path('M4 2h8v1h1v1h1v8h-1v1h-1v1H4v-1H3v-1H2V4h1V3h1ZM4 3.5V4h-.5v8H4v.5h8V12h.5V4H12v-.5Z M6 5h4v1h1v4h-1v1H6v-1H5V6h1Zm1 1v1H6v2h1v1h2V9h1V7H9V6ZM10.5 4h1.5v1.5h-1.5Z','#fff')}`,
    youtube: path('M2 2h12v1h1v1h1v8h-1v1h-1v1H2v-1H1v-1H0V4h1V3h1Z','#f32d38') +
      path('M6 5h1v1h2v1h2v2H9v1H7v1H6Z','#fff'),
    facebook: path(circle, '#1776f2') +
      path('M7 16v-6H5V8h2V5h1V4h1V3h4v2h-2v1h-1v2h3v1h-1v1h-2v6Z','#fff'),
    x: path(tile,'#111921') +
      path('M3 3h4v1h1v2h2V5h1V4h1V3h2v1h-1v1h-1v1h-1v1h-1v1h1v2h1v1h1v1h1v1H9v-1H8v-2H6v1H5v1H4v1H2v-1h1v-1h1v-1h1V9h1V8h1V7H6V6H5V5H4V4H3Zm2 1h1v1h1v2h1v1h1v2h1v1h1v1h-1v-1H9v-1H8V8H7V7H6V5H5Z','#fff'),
    tiktok: path(tile, '#111921') +
      path('M8 2h2v1H9v7H8v2H6v1H4v-1H2V8h1V7h1V6h3v1H5v1H4v3h3v-1h1Z','#4de3e6') +
      path('M9 4h3v1h2v3h-2V7h-1v5h-1v1H9v1H5v-1H4v-1h4v-1h1Z','#f04669') +
      path('M9 3h2v1h1v1h2v2h-2V6h-2v5H9v1H8v1H5v-1H4v-1H3V8h1V7h3v2H5v2h2v-1h1V3Z','#fff'),
    reddit: path(circle, '#f5551c') +
      path('M8 6V3h1V2h2v1h2v2h-2V4H9v2h2v1h2V6h1v1h1v2h-1v2h-1v1h-2v1H5v-1H3v-1H2V9H1V7h1V6h1v1h2V6ZM5 8v2h2V8ZM9 8v2h2V8ZM6 11v1h4v-1Z','#fff'),
  };
  const shapes = {
    moon: 'M6 1h4v1H8v4h1v1h1v1h4V6h1v4h-1v2h-1v1h-1v1h-2v1H6v-1H4v-1H3v-1H2v-2H1V6h1V4h1V3h1V2h2ZM5 4v1H4v1H3v4h1v1h1v1h1v1h4v-1h1v-1h1v-1H9V9H8V8H7V7H6V4Z',
    sun: 'M7 0h2v3H7ZM7 13h2v3H7ZM0 7h3v2H0ZM13 7h3v2h-3ZM2 2h2v2H2ZM12 2h2v2h-2ZM2 12h2v2H2ZM12 12h2v2h-2ZM6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1ZM6 6v4h4V6Z',
    settings: 'M6 0h4v2h2V1h2v1h1v2h-1v2h2v4h-2v2h1v2h-1v1h-2v-1h-2v2H6v-2H4v1H2v-1H1v-2h1v-2H0V6h2V4H1V2h1V1h2v1h2ZM7 2v2H4v3H2v2h2v3h3v2h2v-2h3V9h2V7h-2V4H9V2ZM7 5h2v1h1v1h1v2h-1v1H9v1H7v-1H6V9H5V7h1V6h1ZM7 7v2h2V7Z',
    next: 'M5 3h2v1h1v1h1v1h1v1h1v2h-1v1H9v1H8v1H7v1H5v-2h1v-1h1V9h1V7H7V6H6V5H5Z',
    back: 'M7 2h2v2H8v1H7v1H6v1h9v2H6v1h1v1h1v1h1v2H7v-1H6v-1H5v-1H4v-1H3V9H2V7h1V6h1V5h1V4h1V3h1Z',
    check: 'M13 3h2v2h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v1H5v-1H4v-1H3v-1H2V9H1V7h2v1h1v1h1v1h2V9h1V8h1V7h1V6h1V5h1V4h1Z',
    reels: 'M2 1h12v1h1v12h-1v1H2v-1H1V2h1ZM3 3v2h2V4H4V3Zm3 0v1h1v1h2V4H8V3Zm4 0v1h1v1h2V3ZM3 7v6h10V7Zm3 1h2v1h2v2H8v1H6Z',
    explore: circle + ' M5 2v1H3v2H2v6h1v2h2v1h6v-1h2v-2h1V5h-1V3h-2V2ZM10 5h1v2h-1v2H8v1H6v1H5V9h1V7h2V6h2Z',
    feed: 'M1 1h14v6H1Zm2 2v2h10V3ZM1 9h14v6H1Zm2 2v2h10v-2Z',
    suggestions: 'M6 3h2v3h1v1h1v1h3v2h-3v1H9v1H8v3H6v-3H5v-1H4v-1H1V8h3V7h1V6h1ZM12 0h1v2h2v1h-2v2h-1V3h-2V2h2ZM6 8v2h2V8Z',
    home: 'M7 1h2v1h1v1h1v1h1v1h1v1h1v1h1v2h-1v6H9v-4H7v4H2V9H1V7h1V6h1V5h1V4h1V3h1V2h1ZM7 4v1H6v1H5v1H4v6h1V9h6v4h1V7h-1V6h-1V5H9V4Z',
    related: 'M0 2h10v12H0Zm2 2v8h6V4Zm10-2h4v3h-4Zm0 5h4v2h-4Zm0 4h4v3h-4Z',
    endscreen: 'M0 2h16v12H0Zm2 2v8h12V4Zm2 2h3v4H4Zm5 0h3v4H9Z',
    search: 'M4 1h5v1h2v2h1v5h-1v1h1v1h1v1h1v1h1v2h-2v-1h-1v-1h-1v-1h-1v-1H9v1H4v-1H2V9H1V4h1V2h2ZM4 3v1H3v5h1v1h5V9h1V4H9V3Z',
    shorts: 'M8 1h4v1h1v1h1v3h-1v1h-1v2h1v1h1v2h-1v1h-2v1H8v1H4v-1H3v-1H2v-3h1V9h1V7H3V6H2V4h1V3h2V2h3ZM8 3v1H5v1H4v1h2v4H4v2h4v-1h3v-1h1V9h-2V5h2V3ZM7 6h1v1h1v2H8v1H7Z',
    trends: 'M9 2h6v6h-2V6h-1v1h-1v1h-1v1H9v1H7V9H6V8H5v1H4v1H3v1H2v1H0v-2h1V9h1V8h1V7h1V6h3v1h2V6h1V5h1V4H9Z',
    info: circle + ' M5 2v1H3v2H2v6h1v2h2v1h6v-1h2v-2h1V5h-1V3h-2V2ZM7 4h2v2H7ZM7 7h2v5H7Z',
    lock: 'M6 1h4v1h1v1h1v3h2v9H2V6h2V3h1V2h1Zm0 2v3h4V3ZM4 8v5h8V8Zm3 1h2v3H7Z',
    reset: 'M1 2h2v2h1V3h2V2h5v1h2v2h1v2h1v4h-1v2h-2v1h-2v1H6v-1H4v-1H3v-2h2v1h1v1h4v-1h2v-2h1V7h-1V5h-2V4H6v1H5v1h2v2H1Z',
    code: 'M3 4h1v2H3v1H2v2h1v1h1v2H3v-1H2v-1H1V9H0V7h1V6h1V5h1ZM9 2h2v2h-1v3H9v3H8v3H7v1H5v-2h1V9h1V6h1V3h1ZM12 4h1v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-1v-2h1V9h1V7h-1V6h-1Z',
  };
  shapes.forYou = shapes.home;
  shapes.popular = shapes.trends;
  const svg = (className, body) => `<svg class="${className}" viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges">${body}</svg>`;
  return { logo: id => svg('logo '+id, logos[id]), icon: name => svg('icon', path(shapes[name])) };
})();
