(() => {
  const feeds = window.velaFeeds ||= {};
  const shape = 'M14 2h5q.7 5.4 6 6v5q-3-.2-6-2v8a8.6 8.6 0 1 1-10-8.5v5a3.7 3.7 0 1 0 5 3.5Z';
  const note = `<svg aria-hidden="true" viewBox="0 0 28 30">
    <path d="${shape}" fill="#25f4ee"/><path d="${shape}" transform="translate(2 2)" fill="#fe2c55"/>
    <path d="${shape}" transform="translate(1 1)" fill="#111"/></svg>`;
  const xMark = '<svg viewBox="0 0 24 24" aria-label="X"><path fill="currentColor" fill-rule="evenodd" d="M1 2h6.9l5.2 7.1L19.2 2h2.5l-7.5 8.6L23 22h-6.9l-5.8-7.7L3.6 22H1.1l8-9.2ZM4.4 3.7 17 20.3h2.6L7 3.7Z"/></svg>';
  const views = '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M3 17V9m5 8V3m5 14V7m5 10v-6"/></svg>';

  function portrait(pic, image, name) {
    return `<button data-story="${image}" data-title="${name}" aria-label="View ${name}"><img src="${pic(image)}" alt=""></button>`;
  }
  function follow(name) {
    return `<button data-like aria-pressed="false" aria-label="Follow ${name}"><span>Follow</span><span>Following</span></button>`;
  }

  feeds.tiktok = ({ icon, pic }) => {
    const comments = {
      ocean: ['128', '@ivyblue', 'This just convinced me to take a day trip.'],
      city: ['49', '@walkabout', 'That little strip of sky between the buildings!'],
      dog: ['72', '@lucia', 'How does he always know? 😂'],
      road: ['83', '@milemarker', 'I can almost smell those trees.'],
    };
    function clip(image, person, user, caption, music, likes, saves, attrs = '') {
      const [count, author, reply] = comments[image];
      return `<article class="tt-clip" ${attrs}>
        <img class="tt-blur" alt="" src="${pic(image)}">
        <button class="tt-watch" data-story="${image}" data-title="@${user}" aria-label="Open clip from ${user}">
          <img alt="" src="${pic(image)}">
        </button>
        <button class="tt-motion" aria-label="Pause motion" aria-pressed="false">${icon('pause')}${icon('play')}</button>
        <div class="tt-caption">
          <strong>@${user}</strong>
          <p>${caption}</p>
          <span>${icon('music')} ${music}</span>
        </div>
        <div class="tt-actions">
          ${portrait(pic, person, user)}
          <button data-like aria-label="Like" aria-pressed="false">${icon('heart')}${likes}</button>
          <button class="tt-comments" aria-expanded="false" aria-label="Top comment" aria-controls="tt-reply-${image}">${icon('comment')}${count}</button>
          <button data-like class="tt-save" aria-label="Save" aria-pressed="false">${icon('bookmark')}${saves}</button>
          <span aria-hidden="true"><img src="${pic(image)}" alt=""></span>
        </div>
        <div class="tt-reply" id="tt-reply-${image}" hidden><b>${author}</b> ${reply}</div>
        <i class="tt-track"></i>
      </article>`;
    }
    const explore = [
      ['beach', 'Beach days', '12.3K'], ['camera', 'On film', '46.1K'], ['food', 'Street eats', '484K'],
    ];
    const people = [['person3', 'Lena', 'lenalikesfilm'], ['person4', 'Miles', 'milesout'], ['person7', 'Ana', 'anaeats']];
    return `<div class="tt-feed">
      <div class="tt-nav">
        <strong>${note}<span>TikTok</span></strong>
        <button data-jump="tt-for">For You</button>
        <button data-jump="tt-following">Following</button>
        <button data-jump="tt-explore" aria-label="Explore">${icon('compass')}<span>Explore</span></button>
      </div>
      ${clip('ocean', 'person2', 'sol.on.film', 'One last swim before the train home 🌊 #summer', 'On the coast · Sol', '42.7K', '3,095', 'id="tt-for" data-hide="0"')}
      ${clip('city', 'person5', 'nico.walks', 'No maps today. Just picking streets with good light. #citywalk', 'Sunday stroll · Nico', '8,424', '642', 'id="tt-following"')}
      <section class="tt-block" data-hide="1" id="tt-explore">
        <strong>Explore</strong>
        <div class="tt-grid">${explore.map(([image, name, count]) => `
          <button data-story="${image}" data-title="${name}">
            <img src="${pic(image)}" alt=""><b>${name}</b><span>${icon('play')}${count}</span>
          </button>`).join('')}</div>
      </section>
      <section class="tt-block" data-hide="2">
        <strong>Suggested accounts</strong>
        <div class="tt-people">${people.map(([image, name, handle]) => `
          <div>${portrait(pic, image, name)}<b>${name}</b><small>@${handle}</small>${follow(name)}</div>`).join('')}</div>
      </section>
      ${clip('dog', 'person8', 'jo.and.milo', 'He heard the treat bag from three rooms away. #dogsoftiktok', 'Original sound · Jo', '1,927', '114')}
      ${clip('road', 'person1', 'northwithjules', 'The long way home was worth it. #roadtrip', 'Golden hour · Jules', '6,132', '397')}
    </div>`;
  };

  feeds.x = ({ icon, pic }) => {
    const replies = {
      mountain: ['58', '@robcycles', 'Did you bring your bike on the ferry?'],
      lake: ['12', '@laneshoots', 'The reflection is perfect. Which film did you use?'],
      guitar: ['9', '@beaboats', 'Please keep the rain in the final mix.'],
      camera: ['14', '@nikkifo', 'A yellow filter for the skies, if you’re shooting black and white.'],
      coffee: ['3', '@maxreads', 'What are you reading?'],
    };
    function post(person, name, handle, age, copy, media, counts, attrs = '') {
      const [reposts, likes, impressions] = counts;
      const [count, author, reply] = replies[media];
      return `<article class="tw-post" ${attrs}>
        ${portrait(pic, person, name)}
        <div>
          <div class="tw-by"><strong>${name}</strong><i>${icon('check')}</i><span>@${handle}</span> · ${age}</div>
          <p>${copy}</p>
          ${media ? `<button class="tw-photo" aria-label="Open photo by ${name}" data-story="${media}" data-title="${name} · @${handle}"><img src="${pic(media)}" alt=""></button>` : ''}
          <div class="tw-actions">
            <button class="tw-comments" aria-label="Top reply" aria-expanded="false" aria-controls="tw-reply-${media}">${icon('comment')}${count}</button>
            <button data-like aria-label="Repost" aria-pressed="false">${icon('repeat')}${reposts}</button>
            <button data-like class="tw-heart" aria-label="Like" aria-pressed="false">${icon('heart')}${likes}</button>
            <span aria-label="Views">${views}${impressions}</span>
            <button data-like aria-label="Bookmark" aria-pressed="false">${icon('bookmark')}</button>
          </div>
          <div class="tw-reply" id="tw-reply-${media}" hidden><b>${author}</b> ${reply}</div>
        </div>
      </article>`;
    }
    const topics = [
      ['Music', '#BedroomSessions', '11.4K', 'tw-music'],
      ['Photography', '35mm', '8,409', 'tw-photo'],
      ['Lifestyle', 'Slow mornings', '2,408', 'tw-coffee'],
    ];
    const suggested = [['person2', 'Ash Parker', 'ashonair'], ['person5', 'Nora Lee', 'noramakes']];
    const discover = [
      ['night', 'Science', 'The best nights to catch the next meteor shower'],
      ['forest', 'Travel', 'Three quiet trails within an hour of the city'],
    ];
    return `<div class="tw-feed">
      <div class="tw-nav">
        ${xMark}
        <button data-jump="tw-for">For you</button>
        <button data-jump="tw-following">Following</button>
        <button data-jump="tw-explore" aria-label="Explore">${icon('search')}</button>
      </div>
      ${post('person3', 'June Patel', 'junetravels', '19m', 'Two trains, a ferry and a 5 am start. I’d do it all again for this view.', 'mountain', ['128', '3.2K', '42K'], 'data-hide="0" id="tw-for"')}
      ${post('person6', 'Eli Brooks', 'elishoots', '31m', 'First roll back from the lab. My favorite shot was the one I took while waiting for the light to change.', 'lake', ['34', '578', '9.8K'], 'id="tw-following"')}
      <section class="tw-block" data-hide="1">
        <strong>Trending now</strong>
        ${topics.map(([category, topic, count, target]) => `<button class="tw-trend" data-jump="${target}">
          <small>${category} · Trending</small><b>${topic}</b><small>${count} posts</small>
        </button>`).join('')}
      </section>
      ${post('person1', 'Lia Díaz', 'liaafterdark', '47m', 'Recorded the acoustic version on my bedroom floor. You can hear the rain in the last chorus. <span>#BedroomSessions</span>', 'guitar', ['13', '281', '3K'], 'id="tw-music"')}
      <section class="tw-block" data-hide="2">
        <strong>Who to follow</strong>
        ${suggested.map(([image, name, handle]) => `<div class="tw-suggest">
          ${portrait(pic, image, name)}<div><b>${name}</b><small>@${handle}</small></div>${follow(name)}
        </div>`).join('')}
      </section>
      ${post('person8', 'Max Ito', 'grainclub', '1h', 'Taking my little 35mm camera to the coast this weekend. One lens, two rolls. What would you pack?', 'camera', ['23', '492', '6K'], 'id="tw-photo"')}
      <section class="tw-block" data-hide="3" id="tw-explore">
        <strong>Explore</strong>
        ${discover.map(([image, topic, headline]) => `<button class="tw-discover" data-story="${image}" data-title="${headline}">
          <span><small>${topic} · Today</small><b>${headline}</b></span><img src="${pic(image)}" alt="">
        </button>`).join('')}
      </section>
      ${post('person7', 'Iris Bell', 'irisbell', '2h', 'A full hour with my coffee and a library book before anyone else woke up. More mornings like this please.', 'coffee', ['7', '109', '1.8K'], 'id="tw-coffee"')}
    </div>`;
  };

  const viewport = document.getElementById('example');
  if (!viewport) return;
  // Keep the tab indicator in sync when a switch hides the top post.
  function showCurrentTab() {
    const feed = viewport.querySelector('.tt-feed, .tw-feed');
    if (!feed) return;
    const bar = feed.firstElementChild;
    const edge = bar.getBoundingClientRect().bottom + 65;
    const top = [...feed.children].find(el => !el.hidden && el.getBoundingClientRect().bottom > edge);
    const active = top?.id.endsWith('-for') || top?.id.endsWith('-explore') ? top.id : 'following';
    for (const tab of bar.querySelectorAll('[data-jump]')) {
      if (tab.dataset.jump.endsWith(active)) tab.setAttribute('aria-current', 'location');
      else tab.removeAttribute('aria-current');
    }
  }
  viewport.addEventListener('scroll', showCurrentTab, { passive: true });
  new MutationObserver(showCurrentTab).observe(viewport, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'],
  });
  viewport.addEventListener('click', event => {
    const comments = event.target.closest('.tt-comments, .tw-comments');
    if (comments) {
      const reply = document.getElementById(comments.getAttribute('aria-controls'));
      reply.hidden = !reply.hidden;
      comments.setAttribute('aria-expanded', String(!reply.hidden));
      return;
    }
    const button = event.target.closest('.tt-motion');
    if (!button) return;
    const pause = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(pause));
    button.setAttribute('aria-label', pause ? 'Resume motion' : 'Pause motion');
  });
})();
