(() => {
  const { sites, defaults } = VELA;
  const { logo, icon } = artwork;
  const $ = sel => document.querySelector(sel);
  const view = $('#view');
  const version = chrome.runtime.getManifest().version;
  const keys = id => Object.keys(sites[id].filters).map(key => id + '.' + key);
  let prefs, screen = 'list';
  const trail = [];
  function parentLabel() {
    const parent = trail.at(-1);
    return sites[parent]?.name || ({ settings: 'Settings', about: 'About VELA' })[parent] || 'Apps';
  }
  let confirmation = false;
  const selected = id => keys(id).filter(key => prefs[key]).length;
  const count = id => prefs[id] ? selected(id) : 0;
  const summary = n => n === 1 ? '1 filter' : n + ' filters';
  const sw = (key, name) =>
    `<button role="switch" aria-label="${name}" data-switch="${key}" class="switch"></button>`;
  const back = name => `<button id="back" class="back">${icon('back')}${name}</button>`;

  // Use the device's wall clock, independently of the light/dark UI preference.
  const periods = [
    [5, 'night'], [8, 'dawn'], [11, 'morning'], [16, 'noon'],
    [18, 'afternoon'], [20, 'sunset'], [24, 'night']
  ];
  let sceneTimer;
  function syncScene() {
    clearTimeout(sceneTimer);
    const scene = $('#scene');
    if (!scene) return;
    const now = new Date();
    const [, period] = periods.find(([end]) => now.getHours() < end);
    if (scene.dataset.period !== period) scene.dataset.period = period;
    // Recheck local time on the minute, including after clock or time zone changes.
    if (!document.hidden) {
      sceneTimer = setTimeout(syncScene, 60000 - now.getSeconds() * 1000 - now.getMilliseconds());
    }
  }
  document.addEventListener('visibilitychange', syncScene);

  function overview() {
    return `
      <section id="scene">
        <div class="ambient" aria-hidden="true">
          <i class="stars"></i><i class="cloud"></i><i class="birds"></i>
          <i class="valley"></i><i class="water"></i><i class="boat"></i>
        </div>
        <div class="focus">${sw('enabled', 'Focus Mode')}<h1>Focus Mode</h1></div>
        <p id="summary" aria-live="polite"></p>
      </section>
      <h2 class="section-title">Apps</h2>
      <div class="panel apps">
        ${Object.entries(sites).map(([id, site]) => `
          <div class="app-row">
            <button class="open" data-site="${id}" aria-label="Configure ${site.name}">
              ${logo(id)}<span>${site.name}</span>
              <span class="count" id="count-${id}"></span>${icon('next')}
            </button>
            ${sw(id, site.name + ' filters')}
          </div>`).join('')}
      </div>`;
  }

  function detail(id) {
    const site = sites[id];
    return `
      <div class="nav">${back('Apps')}<button id="resume">Resume Focus Mode</button></div>
      <section class="site-title">
        ${logo(id)}<h1>${site.name}</h1>${sw(id, site.name + ' filters')}
      </section>
      <div class="label-line">
        <h2>What to hide</h2>
        <button id="all"></button>
      </div>
      <div class="panel filters">
      ${Object.entries(site.filters).map(([key,[title,hint]]) => `
        <button class="filter" role="switch" aria-label="${title}" aria-describedby="hint-${key}" data-switch="${id}.${key}">
          ${icon(key)}
          <span class="text">${title}<small id="hint-${key}">${hint}</small></span>
          <span class="switch"></span>
        </button>`).join('')}
      </div>
      <p class="note">${icon('info')}<span>${site.keep}</span></p>`;
  }

  function settings() {
    return `
      <div class="nav">${back(parentLabel())}</div>
      <h1 class="page-title">Settings</h1>
      <div class="panel filters">
        <button class="filter" role="switch" aria-label="Show filters for this site" data-switch="autoOpen">
          ${icon('explore')}<span class="text">Show filters for this site<small>On supported sites, click VELA to go straight to the site’s filters.</small></span>
          <span class="switch"></span>
        </button>
        <button class="filter" role="switch" aria-label="Dark theme" data-switch="dark">
          ${icon('moon')}<span class="text">Dark theme</span>
          <span class="switch"></span>
        </button>
        <button class="filter" role="switch" aria-label="Animate landscape" data-switch="motion">
          ${icon('sun')}<span class="text">Animate landscape<small>The light still changes with your local time when animation is off.</small></span>
          <span class="switch"></span>
        </button>
      </div>
      <h2 class="section-title">Your preferences</h2>
      <div class="panel filters">
        ${confirmation ? `
          <div class="confirm">
            <strong>Restore default settings?</strong>
            <p>This resets all your settings and turns on only the default Instagram and YouTube filters.</p>
            <div><button id="cancel">Cancel</button><button id="confirm">Restore</button></div>
          </div>` : `
          <button class="filter" id="reset">${icon('reset')}
            <span class="text">Restore defaults</span>${icon('next')}
          </button>`}
      </div>
      <p class="note">${icon('lock')}<span>Your settings stay in this browser. VELA never logs your browsing history or sends your data to a server.</span></p>`;
  }

  function about() {
    return `
      <div class="nav">${back(parentLabel())}</div>
      <section class="about">
        <img src="../assets/mark.svg" alt="" width="48" height="48">
        <h1 lang="en">navigate the internet freely.</h1>
        <span class="version">v${version} · MIT License</span>
        <p>Choose what you see on social media. VELA is open source and free forever. No ads. No account needed.</p>
      </section>
      <div class="panel filters">
        <a class="filter" href="source.html" target="_blank" rel="noopener">
          ${icon('code')}<span class="text">View source code<small>Explore the files installed in Chrome</small></span>${icon('next')}
        </a>
        <a class="filter" href="../LICENSE.txt" target="_blank" rel="noopener">
          ${icon('info')}<span class="text">MIT License</span>${icon('next')}
        </a>
      </div>
      <p class="note">${icon('lock')}<span>VELA checks supported pages on your device to hide the content you choose. We don’t collect your data.</span></p>`;
  }

  function draw() {
    view.innerHTML = screen === 'list' ? overview() :
      screen === 'settings' ? settings() : screen === 'about' ? about() : detail(screen);
    syncScene();
    update();
  }

  function update() {
    document.documentElement.classList.toggle('dark', prefs.dark);
    const theme = $('#theme');
    theme.innerHTML = icon(prefs.dark ? 'sun' : 'moon');
    theme.title = prefs.dark ? 'Use light theme' : 'Use dark theme';
    theme.setAttribute('aria-label', theme.title);
    $('#settings').classList.toggle('current', screen === 'settings');
    for (const element of view.querySelectorAll('[data-switch]')) {
      const key = element.dataset.switch;
      const checked = prefs[key] && (!key.includes('.') || prefs[key.split('.')[0]]);
      element.setAttribute('aria-checked', String(checked));
    }
    if (screen === 'list') {
      let total = 0, enabledSites = 0;
      for (const id of Object.keys(sites)) {
        const n = count(id);
        total += n;
        if (n) enabledSites++;
        $('#count-' + id).textContent = n ? summary(n) : '';
      }
      $('#scene').classList.toggle('paused', !prefs.enabled);
      $('#scene').classList.toggle('motion', prefs.motion);
      $('#summary').textContent = !prefs.enabled ? 'All filters paused' :
        !total ? 'Choose filters below' :
        total + (total === 1 ? ' active filter' : ' active filters') + (enabledSites === 1 ? ' in 1 app' : ' across ' + enabledSites + ' apps');
    } else if (sites[screen]) {
      $('#resume').hidden = prefs.enabled;
      $('#all').textContent = count(screen) === keys(screen).length ? 'Deselect all' : 'Select all';
    }
  }

  function go(to, focus) {
    if (to === 'list') trail.length = 0;
    else if (trail.includes(to)) trail.splice(trail.indexOf(to));
    else trail.push(screen);
    confirmation = false;
    screen = to;
    draw();
    $(focus || '#back')?.focus({ preventScroll: true });
  }

  function goBack() {
    if (screen === 'list') return;
    const from = screen;
    screen = trail.pop() || 'list';
    confirmation = false;
    draw();
    $(sites[from] ? '[data-site="' + from + '"]' : '#' + from)?.focus();
  }

  function saved() {
    $('#saved').innerHTML = icon('check') + 'Saved locally';
  }

  async function save(changes) {
    Object.assign(prefs, changes);
    update();
    try {
      await chrome.storage.local.set(changes);
      saved();
    } catch {
      $('#saved').textContent = 'Could not save';
      prefs = await chrome.storage.local.get(defaults);
      update();
    }
  }

  function toggle(key) {
    const [id, filter] = key.split('.');
    const patch = { [key]: !prefs[key] };
    if (filter) {
      // If the site is off, an explicit choice starts with only this filter.
      if (!prefs[id]) {
        for (const k of keys(id)) patch[k] = k === key;
        patch[id] = true;
      } else if (prefs[key] && selected(id) === 1) {
        patch[id] = false;
      }
    } else if (sites[id] && !prefs[id] && !selected(id)) {
      for (const k of keys(id)) patch[k] = defaults[k];
    }
    save(patch);
  }

  view.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.switch) return toggle(button.dataset.switch);
    if (button.dataset.site) return go(button.dataset.site);
    switch (button.id) {
      case 'back': return goBack();
      case 'resume': return save({ enabled: true });
      case 'all': {
        const check = count(screen) < keys(screen).length;
        const patch = { [screen]: check };
        for (const k of keys(screen)) patch[k] = check;
        return save(patch);
      }
      case 'reset':
      case 'cancel':
      case 'confirm':
        confirmation = button.id === 'reset';
        if (button.id === 'confirm') save({ ...defaults });
        draw();
        $(confirmation ? '#cancel' : '#reset').focus();
    }
  });

  async function init() {
    prefs = await chrome.storage.local.get(defaults);
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      for (const [k,v] of Object.entries(changes)) {
        if (Object.hasOwn(defaults, k)) prefs[k] = v.newValue ?? defaults[k];
      }
      update();
    });
    if (prefs.autoOpen) {
      try {
        // Only a supported tab running our content script can answer. No URL access.
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        const id = await chrome.tabs.sendMessage(tab.id, 'vela:site', { frameId: 0 });
        if (Object.hasOwn(sites, id)) {
          trail.push('list');
          screen = id;
        }
      } catch {
        // Other tabs and pages opened before installation use the list.
      }
    }
    $('#theme').onclick = () => toggle('dark');
    $('#settings').innerHTML = icon('settings');
    $('#settings').onclick = () => screen === 'settings' ? goBack() : go('settings');
    $('#brand').onclick = () => go('list', '[data-switch="enabled"]');
    $('#about').innerHTML = icon('code') + 'Open source <span class="version">v' + version + '</span>';
    $('#about').onclick = () => screen === 'about' ? goBack() : go('about');
    saved();
    draw();
  }
  init();
})();
