(() => {
  const { sites, defaults, languages, languageFor } = VELA;
  const { logo, icon } = artwork;
  const $ = sel => document.querySelector(sel);
  const view = $('#view');
  const version = chrome.runtime.getManifest().version;
  const keys = id => Object.keys(sites[id].filters).map(key => id + '.' + key);
  let prefs, screen = 'list', confirmation = false;
  const trail = [];

  // Chrome localizes the manifest. Read the same bundled messages for the
  // popup so an explicit language choice can override Chrome's UI language.
  let messages, requestedLanguage;
  const t = (key, values) => messages[key].message.replace(/{(\w+)}/g, (_, name) => values[name]);
  const siteLabel = (key, id) => t(key, { site: sites[id].name });
  function parentLabel() {
    const parent = trail.at(-1);
    return sites[parent]?.name || t(parent === 'settings' || parent === 'about' ? parent : 'apps');
  }
  async function localize() {
    const language = languageFor(prefs.language);
    if (language === requestedLanguage) return;
    requestedLanguage = language;
    const path = '_locales/' + language.replace('-', '_') + '/messages.json';
    const catalog = await (await fetch(chrome.runtime.getURL(path))).json();
    if (language !== requestedLanguage) return;
    messages = catalog;
    const focused = document.activeElement?.id;
    document.documentElement.lang = language;
    document.title = t('actionTitle');
    chrome.action.setTitle({ title: document.title });
    $('#brand').title = t('viewApps');
    $('#brand').setAttribute('aria-label', 'VELA · ' + t('viewApps'));
    $('#settings').title = t('settings');
    $('#settings').setAttribute('aria-label', t('settings'));
    $('#about').innerHTML = icon('info') + t('about') + ' <span class="version">v' + version + '</span>';
    saved();
    draw();
    if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
  }
  const selected = id => keys(id).filter(key => prefs[key]).length;
  const count = id => prefs[id] ? selected(id) : 0;
  const summary = count => t(count === 1 ? 'oneFilter' : 'manyFilters', { count });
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
        <div class="focus">${sw('enabled', t('focus'))}<h1>${t('focus')}</h1></div>
        <p id="summary" aria-live="polite"></p>
      </section>
      <h2 class="section-title">${t('apps')}</h2>
      <div class="panel apps">
        ${Object.entries(sites).map(([id, site]) => `
          <div class="app-row">
            <button class="open" data-site="${id}" aria-label="${siteLabel('configure', id)}">
              ${logo(id)}<span>${site.name}</span>
              <span class="count" id="count-${id}"></span>${icon('next')}
            </button>
            ${sw(id, siteLabel('siteFilters', id))}
          </div>`).join('')}
      </div>`;
  }

  function detail(id) {
    const site = sites[id];
    return `
      <div class="nav">${back(t('apps'))}<button id="resume">${t('resume')}</button></div>
      <section class="site-title">
        ${logo(id)}<h1>${site.name}</h1>${sw(id, siteLabel('siteFilters', id))}
      </section>
      <div class="label-line">
        <h2>${t('hide')}</h2>
        <button id="all"></button>
      </div>
      <div class="panel filters">
      ${Object.keys(site.filters).map(key => `
        <button class="filter" role="switch" aria-label="${t(id + '_' + key)}" aria-describedby="hint-${key}" data-switch="${id}.${key}">
          ${icon(key)}
          <span class="text">${t(id + '_' + key)}<small id="hint-${key}">${t(id + '_' + key + '_hint')}</small></span>
          <span class="switch"></span>
        </button>`).join('')}
      </div>
      <p class="note">${icon('info')}<span>${t(id + '_keep')}</span></p>`;
  }

  function option(key, symbol, label, hint) {
    return `
      <button class="filter" role="switch" aria-label="${t(label)}" data-switch="${key}"
        ${hint ? 'aria-describedby="hint-' + key + '"' : ''}>
        ${icon(symbol)}
        <span class="text">${t(label)}${hint ? `<small id="hint-${key}">${t(hint)}</small>` : ''}</span>
        <span class="switch"></span>
      </button>`;
  }

  function settings() {
    return `
      <div class="nav">${back(parentLabel())}</div>
      <h1 class="page-title">${t('settings')}</h1>
      <div class="panel filters">
        <label class="filter language" for="language">
          ${icon('language')}<span class="text">${t('language')}</span>
          <select id="language">
            <option value="auto">${t('automatic')} · ${languages[languageFor('auto')]}</option>
            ${Object.entries(languages).map(([code, name]) =>
              `<option value="${code}" lang="${code}">${name}</option>`).join('')}
          </select>
        </label>
        ${option('autoOpen', 'explore', 'autoOpen', 'autoOpenHint')}
        ${option('dark', 'moon', 'darkTheme')}
        ${option('motion', 'sun', 'motion', 'motionHint')}
      </div>
      <h2 class="section-title">${t('preferences')}</h2>
      <div class="panel filters">
        ${confirmation ? `
          <div class="confirm">
            <strong>${t('restoreQuestion')}</strong>
            <p>${t('restoreHint')}</p>
            <div><button id="cancel">${t('cancel')}</button><button id="confirm">${t('restore')}</button></div>
          </div>` : `
          <button class="filter" id="reset">${icon('reset')}
            <span class="text">${t('restoreDefaults')}</span>${icon('next')}
          </button>`}
      </div>
      <p class="note">${icon('lock')}<span>${t('localNote')}</span></p>`;
  }

  function about() {
    return `
      <div class="nav">${back(parentLabel())}</div>
      <section class="about">
        <img src="../assets/mark.svg" alt="" width="48" height="48">
        <h1>${t('about')}</h1>
        <span class="version">v${version}</span>
      </section>
      <div class="panel filters">
        <section class="filter">${icon('check')}
          <div class="text">${t('free')}<small>${t('freeHint')}</small></div>
        </section>
        <section class="filter">${icon('lock')}
          <div class="text">${t('privacy')}<small>${t('privacyHint')}</small></div>
        </section>
      </div>`;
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
    theme.title = t(prefs.dark ? 'useLight' : 'useDark');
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
      $('#summary').textContent = !prefs.enabled ? t('paused') :
        !total ? t('choose') : t(total === 1 ? 'summarySingle' :
          enabledSites === 1 ? 'summaryOneApp' : 'summaryMany', { count: total, apps: enabledSites });
    } else if (screen === 'settings') {
      $('#language').value = Object.hasOwn(languages, prefs.language) ? prefs.language : 'auto';
    } else if (sites[screen]) {
      $('#resume').hidden = prefs.enabled;
      $('#all').textContent = t(count(screen) === keys(screen).length ? 'deselectAll' : 'selectAll');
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
    $('#saved').innerHTML = icon('check') + t('saved');
  }

  function sync() {
    if (!messages || languageFor(prefs.language) !== document.documentElement.lang) return localize();
    requestedLanguage = document.documentElement.lang;
    update();
  }

  async function save(changes) {
    Object.assign(prefs, changes);
    sync();
    try {
      await chrome.storage.local.set(changes);
      saved();
    } catch {
      prefs = await chrome.storage.local.get(defaults);
      await sync();
      $('#saved').textContent = t('saveError');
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

  view.addEventListener('change', event => {
    if (event.target.id === 'language') save({ language: event.target.value });
  });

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
      if (requestedLanguage) sync();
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
    $('#about').onclick = () => screen === 'about' ? goBack() : go('about');
    await localize();
  }
  init();
})();
