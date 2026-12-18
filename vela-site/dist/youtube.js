// Static sample data. The preview controller owns the switches and buttons.
window.velaFeeds.youtube = ({ icon, pic }) => {
  const wordmark = `<svg class="yt-wordmark" aria-hidden="true" viewBox="0 0 89 20">
    <path fill="#f03" d="M1 4Q1.5 1 5 .8Q14-.1 23 .8Q26.5 1 27 4Q28 10 27 16Q26.5 19 23 19.2Q14 20.1 5 19.2Q1.5 19 1 16Q0 10 1 4"/>
    <path fill="white" d="M11 5.5V14.5L19 10Z"/>
    <g fill="currentColor" fill-rule="evenodd">
      <path d="M31 2H34L36 10L37.8 2H40.7L37.4 13V18.4H34.5V13Z"/>
      <path d="M39 10.7Q39 6 43 6T47 10.7V14Q47 18.7 43 18.7T39 14ZM41.8 10V14.8Q41.8 16.7 43 16.7T44.2 14.8V10Q44.2 8 43 8T41.8 10"/>
      <path id="yt-letter-u" d="M48 6.3H50.8V15Q50.8 17.4 53 15.7V6.3H55.8V18.4H53.4L53.2 17.1Q52 18.7 50.4 18.7Q48 18.7 48 15.2Z"/>
      <path d="M55.2 2H64.8V4.4H61.5V18.4H58.5V4.4H55.2Z"/>
      <use href="#yt-letter-u" x="15.3"/>
      <path d="M72.5 1.6H75.3V7.5Q76.3 6 77.8 6Q80.5 6 80.5 10.5V14Q80.5 18.7 77.5 18.7Q76 18.7 75 17.3L74.8 18.4H72.5ZM75.3 9V15.7Q77.7 17.8 77.7 14.1V10.5Q77.7 7 75.3 9"/>
      <path d="M81.5 10.7Q81.5 6 85.3 6T89 10.7V13H84.2V15Q84.2 16.8 85.3 16.8T86.5 14.5H89Q89 18.7 85.3 18.7T81.5 14ZM84.2 11.2H86.4V10Q86.4 8 85.3 8T84.2 10Z"/>
    </g></svg>`;
  const shortsMark = `<svg class="yt-shorts-mark" aria-hidden="true" viewBox="0 0 20 24">
    <path fill="#f03" d="M3 5L12 1C18-2 22 6 16 9L14 10C21 10 21 17 17 19L8 23C2 26-2 18 4 15L6 14C0 14-1 7 3 5Z"/>
    <path fill="white" d="M8 8.5V15.5L14 12Z"/></svg>`;
  const photo = key => `<img src="${pic(key)}" loading="lazy" alt="">`;
  const portrait = n => `<span class="yt-face">${photo('person' + n)}</span>`;
  const open = (photo, title) => `data-story="${photo}" data-title="${title}"`;
  const status = (n, text) => `<div class="yt-status" data-off="${n}" hidden>${icon('check')}${text}</div>`;
  const jump = (id, label) => `<button data-jump="yt-${id}">${label}</button>`;
  const video = (image, name, duration, creator, avatar, stats, art = '') => `
    <button class="yt-video" ${open(image, name)}>
      <span class="yt-frame">${photo(image)}${art}<span class="yt-time">${duration}</span></span>
      <span class="yt-meta">${portrait(avatar)}
        <span class="yt-copy"><strong>${name}</strong><span>${creator}</span><span>${stats}</span></span>
      </span>
    </button>`;
  const short = (key, title, views) => `
    <button class="yt-short" ${open(key, title)}>
      <span class="yt-frame">${photo(key)}</span><strong>${title}</strong><span>${views} views</span>
    </button>`;

  return `<div class="yt-app">
    <div class="yt-top">
      <details class="yt-menu">
        <summary aria-label="YouTube navigation">${icon('menu')}</summary>
        <div>${jump('home','Home')}${jump('subscriptions','Subscriptions')}${jump('watch','Watching')}${jump('search','Search')}</div>
      </details>
      <button class="yt-logo" aria-label="YouTube home" data-jump="yt-home">${wordmark}</button>
      <button class="yt-search" aria-label="View search results for film photography" data-jump="yt-search">
        <span>Search</span><span>${icon('search')}</span>
      </button>
      <button class="yt-bell" data-jump="yt-subscriptions" aria-label="New from your subscriptions">${icon('bell')}</button>
      <button ${open('person6', 'Your profile photo')} aria-label="View profile photo">${portrait(6)}</button>
    </div>
    <div class="yt-body" id="yt-home">
      <div class="yt-chips">
        ${jump('home','All')}${jump('watch','Travel')}${jump('search','Photography')}
        ${jump('music','Music')}${jump('cooking','Cooking')}${jump('subscriptions','Recently uploaded')}
      </div>
      <div class="yt-grid" data-hide="1">
        ${video('mountain', 'Seven days in the Swiss Alps', '24:08', 'The Long Way', 1, '1.2M views · 3 days ago', '<span class="yt-alps">THE ALPS</span>')}
        ${video('desk', 'Inside our new creative studio', '12:41', 'Alex Park', 3, '342K views · 1 week ago', '<span class="yt-desk">studio<br>reset.</span>')}
      </div>
      ${status(1, 'Home recommendations hidden')}
      <div class="yt-block" data-hide="0">
        <div class="yt-title">${shortsMark}Shorts</div>
        <div class="yt-shorts">
          ${short('ocean', 'Under the waves', '2.1M')}
          ${short('coffee', 'The perfect pour', '618K')}
          ${short('dog', 'Wait for it…', '4.3M')}
          ${short('city', 'A city in motion', '951K')}
        </div>
      </div>
      ${status(0, 'Shorts hidden')}

      <div class="yt-block" id="yt-watch">
        <div class="yt-player" data-frame="3">
          <button class="yt-play" ${open('lake', 'Sunrise by the lake')} aria-label="View Sunrise by the lake">
            ${photo('lake')}<span>${icon('play')} 11:22 / 11:38</span>
          </button>
          <div class="yt-end" data-hide="3">
            <button ${open('beach', 'Island hopping')}>${photo('beach')}<span class="yt-time">8:47</span><strong>Island hopping</strong></button>
            <button ${open('night', 'Under the stars')}>${photo('night')}<span class="yt-time">15:09</span><strong>Under the stars</strong></button>
          </div>
        </div>
        <div class="yt-title">Sunrise by the lake · A quiet morning in 4K</div>
        <div class="yt-creator">
          ${portrait(2)}<span><strong>Olivia Chen</strong>82K subscribers</span>
          <button data-like aria-pressed="false" class="yt-subscribe"><span>Subscribe</span><span>Subscribed</span></button>
          <button data-like aria-pressed="false" aria-label="Like this video">${icon('thumbs')}<span>8.6K</span></button>
          <button data-like aria-pressed="false" aria-label="Save to playlist">${icon('bookmark')}</button>
        </div>
        ${status(3, 'End screens hidden')}
        <details class="yt-comments">
          <summary>Comments <span>203</span> ${icon('down')}</summary>
          <div>${portrait(5)}<span><strong>@riverwalks</strong>That reflection at 4:12 is unreal!</span></div>
          <div>${portrait(2)}<span><strong>@oliviachen</strong>I waited all week for a morning like this.</span></div>
        </details>
      </div>
      <div class="yt-block yt-list" data-hide="2">
        <div class="yt-title">Related videos</div>
        ${video('forest', 'Rain sounds in a pine forest', '1:02:36', 'Still Places', 7, '931K views · 8 months ago')}
        ${video('road', 'The most scenic drives in Europe', '18:53', 'Open Roads', 4, '78K views · 3 days ago')}
      </div>
      ${status(2, 'Related videos hidden')}

      <div class="yt-block yt-list" id="yt-search">
        <div class="yt-title">${icon('search')}film photography</div>
        ${video('camera', 'How to shoot your first roll of film', '14:29', 'Photo School', 5, '582K views · 1 year ago')}
      </div>
      <div class="yt-block" data-hide="4">
        <div class="yt-title">People also watched</div>
        <div class="yt-grid">
          ${video('cat', 'Pet photography at home', '6:10', 'Sophie Lee', 6, '127K views · 1 month ago')}
          ${video('flower', 'The hidden world of macro', '21:32', 'Field Notes', 1, '421K views · 4 months ago')}
        </div>
      </div>
      ${status(4, 'Extra search suggestions hidden')}
      <div class="yt-block yt-list">
        ${video('city', '35mm street photography in natural light', '16:07', 'Frames by Eli', 7, '95K views · 6 days ago')}
      </div>

      <div class="yt-block" id="yt-subscriptions">
        <div class="yt-title">${icon('video')}Subscriptions</div>
        <div class="yt-grid">
          <div id="yt-music">${video('guitar', 'Acoustic sessions, live from home', '38:26', 'Indie Radio', 8, '18K views · 2 hours ago')}</div>
          <div id="yt-cooking">${video('food', 'A simple dinner for two', '9:54', 'Tess Cooks', 3, '42K views · 4 hours ago')}</div>
        </div>
      </div>
      <button class="yt-back" data-jump="yt-home">${icon('up')} Back to top</button>
    </div>
  </div>`;
};
