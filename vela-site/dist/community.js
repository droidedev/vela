// Sample feeds use the preview's shared lightbox, navigation and toggle handlers.
window.velaFeeds.facebook = ({ icon, pic }) => {
  const photo = key => `<img src="${pic(key)}" alt="" loading="lazy">`;
  const open = (key, title) => `data-story="${key}" data-title="${title}"`;
  const status = (n, label) => `<div class="fb-status" data-off="${n}" hidden>${icon('check')}${label} hidden</div>`;
  const stories = [
    ['person1', 'beach', 'Olivia'], ['person4', 'guitar', 'Noah'], ['person5', 'flower', 'Nora'],
    ['person8', 'mountain', 'Leo'], ['person7', 'city', 'Eva'],
  ];
  const reels = [
    ['ocean', 'Right above the waves', '86K'], ['cat', 'Someone wants dinner', '1.2M'],
    ['food', 'Dinner for two', '19K'], ['forest', 'A walk in the woods', '48K'],
  ];
  const group = (key, title, caption) => `
    <button class="fb-row" ${open(key, title)}>${photo(key)}
      <span><strong>${title}</strong>${caption}</span>${icon('camera')}
    </button>`;
  const message = (avatar, author, key, caption) => `
    <button class="fb-row" ${open(key, author + ' · ' + caption)}>${photo(avatar)}
      <span><strong>${author}</strong>${caption}</span>${photo(key)}
    </button>`;
  const post = ({ author, avatar, age, key, caption, count, replies, suggested = false }) => `
    <article class="fb-card" data-hide="${suggested ? 1 : 2}">
      ${suggested ? '<div class="fb-label">Suggested for you</div>' : ''}
      <div class="fb-author">
        <button ${open(avatar, author)} aria-label="View ${author}’s profile photo">${photo(avatar)}</button>
        <div><strong>${author}</strong><small>${age} ·
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25">
            <circle cx="8" cy="8" r="6.5"/><ellipse cx="8" cy="8" rx="3" ry="6.5"/><path d="M1 8h14"/>
          </svg></small></div>
        ${suggested ? '<button data-like aria-pressed="false" class="fb-follow"><span>Follow</span><span>Following</span></button>' : ''}
      </div>
      <p>${caption}</p>
      <button class="fb-media" ${open(key, caption)} aria-label="View photo from ${author}">${photo(key)}</button>
      <div class="fb-reactions">
        <i>${icon('thumbs')}</i><i>${icon('heart')}</i>${count}
        <span>${replies.length} comments</span>
      </div>
      <div class="fb-actions">
        <button data-like aria-pressed="false">${icon('thumbs')} Like</button>
        <details><summary>${icon('comment')} Comments</summary>
          ${replies.map(([face, name, text]) => `<div class="fb-reply">${photo(face)}<span><strong>${name}</strong>${text}</span></div>`).join('')}
        </details>
        <button data-like aria-pressed="false">${icon('bookmark')}<span>Save</span><span>Saved</span></button>
      </div>
    </article>`;
  return `<div class="fb-app">
    <div class="fb-top">
      <button class="fb-wordmark" data-jump="fb-home" aria-label="Facebook home">facebook</button>
      <button class="fb-home" data-jump="fb-home" aria-label="Home">${icon('home')}</button>
      <button class="fb-groups" data-jump="fb-groups" aria-label="Your groups">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
          <circle cx="9" cy="8" r="4"/><path d="M2 20v-1a7 5 0 0 1 14 0v1Zm14-15a3.5 3.5 0 0 1 0 7m2 3q4 .6 4 5h-3"/>
        </svg>
      </button>
      <button class="fb-chat" data-jump="fb-messages" aria-label="Messenger">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1C5.7 1 1 5.5 1 11.6q0 5 4 8v3l3.6-1.6q1.6.6 3.4.6C18.4 21.6 23 17 23 11.6S18.4 1 12 1Z"/><path fill="white" d="m5 15 5-7 4 3 5-3-5 7-4-3Z"/></svg>
      </button>
      <button class="fb-user" ${open('person3', 'Your profile photo')} aria-label="View profile photo">${photo('person3')}</button>
    </div>
    <div class="fb-stack" id="fb-home">
      <div class="fb-stories" aria-label="Stories">
        ${stories.map(([avatar, key, name]) => `
          <button ${open(key, name + '’s story')} aria-label="${name}’s story">
            ${photo(key)}${photo(avatar)}<span>${name}</span>
          </button>`).join('')}
      </div>
      ${post({
        author: 'Maya Reed', avatar: 'person1', age: '24m', key: 'dog', count: '84',
        caption: 'He brought me a flower on our walk this morning.',
        replies: [['person4', 'Noah Kim', 'Please tell me you put it in a vase.'], ['person1', 'Maya Reed', 'It’s on my desk!']],
      })}
      ${status(2, 'Home feed')}
      <div class="fb-card" data-hide="0">
        <div class="fb-title">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <rect x="1" y="2" width="22" height="20" rx="5" fill="#ec336b"/>
            <path d="M1 9h22M7 2l4 7m3-7 4 7" stroke="white" stroke-width="2"/><path fill="white" d="M10 12v7l6-3.5Z"/>
          </svg>Reels
        </div>
        <div class="fb-reels">
          ${reels.map(([key, title, views]) => `
            <button ${open(key, title)} aria-label="${title}">${photo(key)}<span>${icon('play')}${views}</span></button>`).join('')}
        </div>
      </div>
      ${status(0, 'Reels')}
      ${post({
        author: 'Weekend Walks', avatar: 'forest', age: '2h', key: 'lake', count: '1.6K', suggested: true,
        caption: 'Three hours on the trail for this view. Would you make the hike?',
        replies: [['person5', 'Nora Bell', 'I’d stay until sunset.'], ['person6', 'Alex Moss', 'Adding this to our summer list.']],
      })}
      ${status(1, 'Suggested posts')}
      ${post({
        author: 'Nora Bell', avatar: 'person5', age: '4h', key: 'coffee', count: '36',
        caption: 'One flat white, two lattes and a whole year of catching up.',
        replies: [['person7', 'Eva Quinn', 'Same time next week?'], ['person5', 'Nora Bell', 'Already on the calendar.']],
      })}
      <div class="fb-card" id="fb-groups">
        <div class="fb-title">Your groups</div>
        ${group('camera', 'Film Photo Club', 'This week’s theme · Black and white')}
        ${group('road', 'Sunday Hikers', 'Next outing · The riverside trail')}
        ${group('food', 'The Supper Club', 'Photos from our last dinner')}
      </div>
      <div class="fb-card" id="fb-messages">
        <div class="fb-title">Messenger</div>
        ${message('person8', 'Leo Grant', 'beach', 'Look at that sky!')}
        ${message('person7', 'Eva Quinn', 'cat', 'Guess who’s back at my window?')}
        ${message('person4', 'Noah Kim', 'guitar', 'Found my old guitar!')}
      </div>
      <button class="fb-back" data-jump="fb-home">${icon('up')} Back to top</button>
    </div>
  </div>`;
};

window.velaFeeds.reddit = ({ icon, pic }) => {
  const logo = `<svg viewBox="0 0 32 32" aria-hidden="true">
    <path d="M1 30V16a15 15 0 1 1 15 15H1Z" fill="#ff4500"/>
    <path d="m16 14 1.5-7 6 1.6" fill="none" stroke="white" stroke-width="1.7" stroke-linecap="round"/>
    <g fill="white"><circle cx="24" cy="8.5" r="2.4"/><circle cx="7" cy="16" r="3.3"/><circle cx="25" cy="16" r="3.3"/><ellipse cx="16" cy="19" rx="10.6" ry="7.5"/></g>
    <g fill="#ff4500"><circle cx="12" cy="18.5" r="1.8"/><circle cx="20" cy="18.5" r="1.8"/><path d="M12.5 22q3.5 4.5 7 0Z"/></g>
  </svg>`;
  const photo = key => `<img src="${pic(key)}" alt="" loading="lazy">`;
  const open = (key, title) => `data-story="${key}" data-title="${title}"`;
  const status = (n, label) => `<div class="rd-status" data-off="${n}" hidden>${icon('check')}${label} hidden</div>`;
  const highlight = (type, key, title, community) => `
    <button ${open(key, title)}>${photo(key)}
      <span>${icon(type === 'Popular' ? 'compass' : 'grid')}${type}</span>
      <strong>${title}</strong><small>r/${community}</small>
    </button>`;
  const community = (name, image, description, join = false) => `
    <div class="rd-row">
      <button ${open(image, 'r/' + name)}>${photo(image)}<span><strong>r/${name}</strong>${description}</span></button>
      ${join ? '<button class="rd-join" data-like aria-pressed="false"><span>Join</span><span>Joined</span></button>' : ''}
    </div>`;
  const post = ({ sub, avatar, age, title, key, votes, flair, author, reply }) => `
    <article class="rd-post" data-hide="2">
      <div class="rd-author">${photo(avatar)}<strong>r/${sub}</strong> · ${age} ago</div>
      <h3>${title}</h3>
      <span class="rd-flair">${flair}</span>
      <button class="rd-media" ${open(key, title)} aria-label="Open photo · ${title}">${photo(key)}</button>
      <div class="rd-actions">
        <button data-like aria-pressed="false" aria-label="Upvote · ${votes} votes">${icon('up')}${votes}</button>
        <details><summary aria-label="View comment">${icon('comment')} 1</summary>
          <div class="rd-comment"><strong>u/${author}</strong>${reply}</div>
        </details>
        <button data-like aria-pressed="false">${icon('bookmark')}<span>Save</span><span>Saved</span></button>
      </div>
    </article>`;
  return `<div class="rd-app">
    <div class="rd-top">
      <button class="rd-wordmark" data-jump="rd-home" aria-label="Reddit home">${logo}reddit</button>
      <button class="rd-communities" data-jump="rd-communities" aria-label="Your communities">${icon('grid')}<span>Communities</span></button>
      <button class="rd-history" data-jump="rd-history" aria-label="Recent posts">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5v5h5m-5 0a9 9 0 1 1 1 7m8-10v5l4 2"/></svg>
      </button>
      <button class="rd-user" ${open('person6', 'Your profile photo')} aria-label="View profile photo">${photo('person6')}</button>
    </div>
    <div class="rd-content" id="rd-home">
      <div class="rd-highlights" data-hide="0">
        ${highlight('Popular', 'city', 'Rain in the city', 'streetphotography')}
        ${highlight('All', 'beach', 'Before the rush', 'Beach')}
      </div>
      ${status(0, 'Popular and All')}
      ${post({
        sub: 'itookapicture', avatar: 'camera', age: '2 hr.', key: 'lake', votes: '2.4K', flair: 'Landscape',
        title: 'ITAP of a lakeside cabin just before the fog lifted',
        author: 'f22andbehere', reply: 'That sliver of light catching the roof is perfect.',
      })}
      ${status(2, 'Home feed')}
      <div class="rd-list" data-hide="1">
        <h3>Communities you may like</h3>
        ${community('analog', 'city', '2.4M members', true)}
        ${community('naturepics', 'mountain', '346K members', true)}
        ${community('Coffee', 'coffee', '1.9M members', true)}
      </div>
      ${status(1, 'Community suggestions')}
      ${post({
        sub: 'cats', avatar: 'cat', age: '3 hr.', key: 'cat', votes: '624', flair: 'Cat picture',
        title: 'Dinner is two minutes late and I’ve been summoned',
        author: 'catastrophic', reply: 'That’s fourteen minutes in cat time.',
      })}
      ${post({
        sub: 'hiking', avatar: 'mountain', age: '6 hr.', key: 'forest', votes: '389', flair: 'Trip report',
        title: 'Finally walked the whole loop behind my grandparents’ house',
        author: 'leftmyboots', reply: 'That little patch of sunshine looks like a good place for lunch.',
      })}
      <div class="rd-list" id="rd-communities">
        <h3>Your communities</h3>
        ${community('itookapicture', 'camera', 'Weekly photo thread')}
        ${community('cats', 'cat', 'Pet photos')}
        ${community('hiking', 'forest', 'Trail reports')}
      </div>
      <div class="rd-list rd-recent" id="rd-history">
        <h3>Recent posts</h3>
        ${community('Guitar', 'guitar', 'Picked up an acoustic for the first time in years')}
        ${community('gardening', 'flower', 'The poppies are finally out!')}
        ${community('ocean', 'ocean', 'The view from my board')}
      </div>
      <button class="rd-back" data-jump="rd-home">${icon('up')} Back to top</button>
    </div>
  </div>`;
};
