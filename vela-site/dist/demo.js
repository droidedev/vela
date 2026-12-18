// No extension APIs or network requests to the illustrated social networks.
(() => {
  const sites = {
    instagram: ['Instagram', ['Reels','Explore','Suggested posts','Home feed'], 'Stories, messages, profiles, and search stay available.'],
    youtube: ['YouTube', ['Shorts','Home recommendations','Related videos','End screens','Extra search suggestions'], 'You can still search, watch your subscriptions, and read comments.'],
    tiktok: ['TikTok', ['For You','Explore','Suggested accounts'], 'Your Following feed, messages, and creator profiles stay available.'],
    x: ['X', ['For You','Trending topics','Who to follow','Explore'], 'You can still read posts from the people you follow and use search.'],
    facebook: ['Facebook', ['Reels','Suggested posts','Home feed'], 'Stories, messages, profiles, and groups stay available.'],
    reddit: ['Reddit', ['Popular and All','Community suggestions','Home feed'], 'You can still visit communities, search, and open conversations.']
  };
  const symbols = {
    instagram:['reels','explore','suggestions','home'], youtube:['shorts','home','related','endscreen','search'],
    tiktok:['forYou','explore','suggestions'], x:['forYou','trends','suggestions','explore'],
    facebook:['reels','suggestions','home'], reddit:['popular','suggestions','home']
  };
  const $ = id => document.getElementById(id);
  const controls = $('switches');
  const example = $('example');
  const viewer = $('viewer');
  const all = $('toggle-all');
  const compare = $('compare');
  const pic = name => 'assets/feed/' + name + '.webp';
  const choices = {};
  let active, lastFilter;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Never scroll the entire page when a link or filter points to part of a feed.
  function jump(node, pad = 52) {
    if (!node || node.hidden) return;
    const top = node.getBoundingClientRect().top - example.getBoundingClientRect().top + example.scrollTop;
    example.scrollTo({top: top - pad, behavior: 'instant'});
  }
  function applyFilters(index, original = false) {
    lastFilter = index;
    const selection = choices[active];
    const hidden = original ? new Set() : selection;
    const count = sites[active][1].length;
    for (const section of example.querySelectorAll('[data-hide]')) {
      section.hidden = hidden.has(Number(section.dataset.hide));
    }
    for (const section of example.querySelectorAll('[data-off]')) {
      section.hidden = !hidden.has(Number(section.dataset.off));
      // Only explain the most recent change. A fully filtered view stays clean.
      section.classList.toggle('quiet-change', Number(section.dataset.off) !== index);
    }
    for (const link of example.querySelectorAll('[data-jump]')) {
      link.hidden = Boolean($(link.dataset.jump).closest('[hidden]'));
    }
    [...controls.children].forEach((el,i) => el.setAttribute('aria-checked', String(selection.has(i))));
    all.textContent = selection.size === count ? 'Show all' : 'Hide all';
    compare.hidden = selection.size === 0;
    compare.textContent = original ? 'Apply VELA' : 'See original';
    compare.parentElement.classList.toggle('comparing', original);
    $('filter-info').textContent = hidden.size ? hidden.size + ' hidden' : original ? 'Original' : '';
    // Let the browser keep the current Instagram post in place, even when
    // filtering or restoring a whole group of sections above it.
    if (active === 'instagram') return;
    if (index === undefined) {
      example.scrollTop = 0;
      return;
    }
    // Focus the changed shelf even when it's originally below the fold.
    const section = example.querySelector('[data-hide="'+index+'"]');
    let target = example.querySelector('[data-frame="'+index+'"]') ||
      (hidden.has(index) ? example.querySelector('[data-off="'+index+'"]') || section.nextElementSibling : section);
    while (target?.hidden) target = target.nextElementSibling;
    if (!target) return;
    const bounds = example.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    const pad = active === 'tiktok' || active === 'x' ? 46 : 55;
    if (rect.top < bounds.top + pad - 3 || rect.top > bounds.bottom - Math.min(280,rect.height + 35)) jump(target,pad);
    if (!reduced.matches) target.animate([{opacity:.32},{opacity:1}], {duration:270});
  }

  function show(id) {
    active = id;
    const [name, filters, kept] = sites[id];
    for (const b of $('platforms').children) b.setAttribute('aria-pressed',String(b.dataset.site===id));
    $('site-title').textContent = 'Hide on ' + name;
    $('host').textContent = id + '.com';
    $('kept').textContent = kept;
    example.setAttribute('aria-label', name + ' demo feed');
    example.innerHTML = window.velaFeeds[id]({pic, icon: miniIcon});
    if (id === 'instagram') example.scrollTop = 0;
    controls.replaceChildren(...filters.map((label,i)=>{
      const b = document.createElement('button');
      b.setAttribute('role','switch');
      b.setAttribute('aria-controls','example');
      b.innerHTML = artwork.icon(symbols[id][i]) + label + '<i class="toggle"></i>';
      b.addEventListener('click',()=>{
        const hidden = choices[id];
        if (!hidden.delete(i)) hidden.add(i);
        applyFilters(i);
      });
      return b;
    }));
    applyFilters();
  }
  compare.addEventListener('click',()=>{
    applyFilters(lastFilter, !compare.parentElement.classList.contains('comparing'));
  });
  all.addEventListener('click',()=>{
    const indices = sites[active][1].keys();
    choices[active] = new Set(choices[active].size === sites[active][1].length ? [] : indices);
    applyFilters();
  });

  example.addEventListener('click',event=>{
    const button = event.target.closest('button');
    if (!button) return;
    const {jump: dest, like, story, title, comments} = button.dataset;
    if (dest) {
      const menu = button.closest('details');
      if (menu) menu.open = false;
      jump($(dest), ['x','tiktok'].includes(active) ? 46 : 54);
    } else if (like !== undefined) {
      button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed') !== 'true'));
    } else if (story) {
      const img = viewer.querySelector('img');
      img.src = pic(story);
      $('viewer-label').textContent = title;
      viewer.showModal();
      button.dataset.viewed = '';
    } else if (comments !== undefined) {
      const comment = button.closest('article').querySelector('.ig-comment');
      comment.hidden = !comment.hidden;
      button.setAttribute('aria-expanded',String(!comment.hidden));
    }
  });
  for (const [id,[name]] of Object.entries(sites)) {
    choices[id] = new Set();
    const b = document.createElement('button');
    b.dataset.site = id;
    b.innerHTML = artwork.logo(id) + name;
    b.addEventListener('click',()=>show(id));
    $('platforms').append(b);
  }
  show('instagram');
})();
