// Runs in Chrome's isolated world, only on the site matched by the manifest.
(() => {
  const { sites, defaults, languageFor } = VELA;
  // Keep the dialog available synchronously at document_start. No network
  // calls or web-accessible locale files are needed on the visited site.
  const dialogs = {
    en: {
      reels: 'Reels hidden', explore: 'Explore hidden', shorts: 'Shorts hidden',
      forYou: 'For You hidden', popular: 'Popular and All hidden',
      help: 'To view this page, open VELA and adjust your {site} filters.',
      home: 'Home', messages: 'Messages', subscriptions: 'Subscriptions', following: 'Following',
    },
    'pt-BR': {
      reels: 'Reels ocultos', explore: 'Aba Explorar oculta', shorts: 'Shorts ocultos',
      forYou: 'Feed Para você oculto', popular: 'Popular e Tudo ocultos',
      help: 'Para ver esta página, abra a VELA e ajuste os filtros do {site}.',
      home: 'Início', messages: 'Mensagens', subscriptions: 'Inscrições', following: 'Seguindo',
    },
    es: {
      reels: 'Reels ocultos', explore: 'Pestaña Explorar oculta', shorts: 'Shorts ocultos',
      forYou: 'Sección Para ti oculta', popular: 'Popular y Todo ocultos',
      help: 'Para ver esta página, abre VELA y ajusta los filtros de {site}.',
      home: 'Inicio', messages: 'Mensajes', subscriptions: 'Suscripciones', following: 'Siguiendo',
    },
    it: {
      reels: 'Reel nascosti', explore: 'Scheda Esplora nascosta', shorts: 'Shorts nascosti',
      forYou: 'Sezione Per te nascosta', popular: 'Popolari e Tutto nascosti',
      help: 'Per vedere questa pagina, apri VELA e modifica i filtri di {site}.',
      home: 'Home', messages: 'Messaggi', subscriptions: 'Iscrizioni', following: 'Seguiti',
    },
    fr: {
      reels: 'Reels masqués', explore: 'Onglet Explorer masqué', shorts: 'Shorts masqués',
      forYou: 'Fil Pour toi masqué', popular: 'Populaires et Tout masqués',
      help: 'Pour voir cette page, ouvrez VELA et ajustez les filtres pour {site}.',
      home: 'Accueil', messages: 'Messages', subscriptions: 'Abonnements', following: 'Abonnements',
    },
    de: {
      reels: 'Reels ausgeblendet', explore: '„Entdecken“ ausgeblendet', shorts: 'Shorts ausgeblendet',
      forYou: '„Für dich“ ausgeblendet', popular: '„Beliebt“ und „Alle“ ausgeblendet',
      help: 'Öffne VELA und passe die Filter für {site} an, um diese Seite zu sehen.',
      home: 'Startseite', messages: 'Nachrichten', subscriptions: 'Abos', following: 'Folge ich',
    },
  };
  const marker = 'data-vela-hidden';
  const marked = '[' + marker + ']';
  const baseStyle = marked + ' { display:none !important }';
  const overlayStyle = dark => `
    html:has(> #vela-blocked[open]) { overflow:hidden !important }
    html:has(> #vela-blocked[open]) > body { display:none !important }
    html > dialog#vela-blocked[open] {
      all:initial !important; color-scheme:${dark ? 'dark' : 'light'} !important;
      position:fixed !important; inset:0 !important; display:grid !important;
      place-content:safe center !important;
      width:100% !important; height:100% !important; overflow:auto !important;
      --vela-ink:${dark ? '#e7f5fc' : '#103951'};
      --vela-copy:${dark ? '#b1ccdc' : '#42657b'};
      --vela-button:${dark ? '#24465b' : '#dfedf5'};
      --vela-focus:${dark ? '#90c8ed' : '#427da8'};
      --vela-logo:${dark ? 'brightness(0) invert(1)' : 'none'};
    }
    html > dialog#vela-blocked[open], #vela-blocked::backdrop {
      background:${dark ? '#0c2332' : '#f7fafc'} !important;
    }`;

  function createBlock(site, reason, language) {
    const labels = dialogs[language];
    const dialog = document.createElement('dialog');
    dialog.id = 'vela-blocked';
    dialog.lang = language;
    const heading = labels[reason];
    dialog.setAttribute('aria-label', 'VELA · ' + heading);
    dialog.addEventListener('cancel', event => event.preventDefault());
    const container = document.createElement('div');
    container.tabIndex = -1;
    dialog.append(container);
    const shadow = container.attachShadow({ mode: 'closed' });
    const theme = new CSSStyleSheet();
    theme.replaceSync(`
      :host { all:initial; display:block; font:15px/1.6 ui-monospace,Consolas,monospace;
              padding:24px; text-align:center; color:var(--vela-ink) }
      header, nav { display:flex; justify-content:center; align-items:center; gap:12px }
      img:last-child { filter:var(--vela-logo) }
      h1 { font-size:clamp(24px,4vw,36px); line-height:1.2; letter-spacing:-.05em; margin:24px 0 12px }
      p { color:var(--vela-copy); margin:0 auto 26px; max-width:46ch; text-wrap:balance }
      nav { flex-wrap:wrap; gap:16px }
      a { --fill:var(--vela-button); background:var(--fill); color:inherit;
          margin:4px; padding:7px 18px; font-weight:bold; text-decoration:none;
          box-shadow:0 0 0 2px var(--fill), 0 4px var(--fill), 0 -4px var(--fill),
                     4px 0 var(--fill), -4px 0 var(--fill);
          filter:drop-shadow(0 2px 0 #092d4433) }
      a:first-child { --fill:#115969; color:white }
      a:hover { filter:drop-shadow(0 2px 0 #092d4433) brightness(1.08) }
      a:focus-visible { outline:2px solid var(--vela-focus); outline-offset:8px }`);
    shadow.adoptedStyleSheets = [theme];
    const add = (tag, text) => {
      const element = document.createElement(tag);
      element.textContent = text;
      shadow.append(element);
      return element;
    };
    const logo = add('header', '');
    for (const [file, width, height, alt] of [['mark', 32, 32, ''], ['wordmark', 93, 24, 'VELA']]) {
      const image = document.createElement('img');
      Object.assign(image, { width, height, alt, src: chrome.runtime.getURL('assets/' + file + '.svg') });
      logo.append(image);
    }
    add('h1', heading);
    add('p', labels.help.replace('{site}', site.name));
    const nav = add('nav', '');
    for (const [title, path] of Object.entries(site.exits)) {
      const link = document.createElement('a');
      link.textContent = labels[title];
      link.href = new URL(path, location.origin).href;
      nav.append(link);
    }
    return dialog;
  }

  VELA.register = (id, adapter) => {
    const site = sites[id];
    const sheet = new CSSStyleSheet();
    let settings, active = false;
    let previousURL, url, timer, frame, overlay, reason;
    const dirty = new Set();
    let hidden = new Set();
    const on = key => active && settings[id + '.' + key];
    const rules = Object.entries(adapter.rules || {});

    chrome.runtime.onMessage.addListener((message, sender, respond) => {
      if (message === 'vela:site' && sender.id === chrome.runtime.id) respond(id);
    });

    function reconcile(next, root = document) {
      // Incremental adapters keep state on the nodes themselves. A recycled
      // card can be restored locally without retaining the rest of the feed.
      if (adapter.collect) {
        if (root.hasAttribute?.(marker) && !next.has(root)) root.removeAttribute(marker);
        for (const node of root.querySelectorAll(marked)) {
          if (!next.has(node)) node.removeAttribute(marker);
        }
      } else {
        for (const node of hidden) if (!next.has(node)) node.removeAttribute(marker);
        hidden = next;
      }
      for (const node of next) if (!node.hasAttribute(marker)) node.setAttribute(marker, '');
    }

    function showBlock(next) {
      const language = next && languageFor(settings.language);
      if (overlay && (reason !== next || overlay.lang !== language || !overlay.isConnected || !overlay.open)) {
        overlay.close();
        overlay.remove();
        overlay = null;
      }
      reason = next;
      if (reason && !overlay && document.documentElement) {
        overlay = createBlock(site, reason, language);
        document.documentElement.append(overlay);
        overlay.showModal();
      }
    }

    // Hiding a player alone does not silence it. Never pause visible videos,
    // such as Stories or a normal YouTube player with recommendations hidden.
    function pauseHidden(media) {
      if (!active || !(media instanceof HTMLMediaElement) || media.paused) return;
      if (reason || media.closest(marked) ||
          (rules.some(([key, css]) => on(key) && media.closest(css)) && !media.getClientRects().length)) {
        media.pause();
      }
    }

    function cancelPending() {
      clearTimeout(timer);
      if (frame != null) cancelAnimationFrame(frame);
      timer = frame = null;
      dirty.clear();
    }

    function filter(root) {
      const next = new Set();
      if (!reason) adapter.scan?.({ root, url, on, hide: node => next.add(node) });
      reconcile(next, root);
      if (root instanceof HTMLMediaElement) pauseHidden(root);
      for (const media of root.querySelectorAll('audio,video')) pauseHidden(media);
    }

    function scan() {
      cancelPending();
      if (!active) return;
      previousURL = location.href;
      url = new URL(previousURL);
      showBlock(adapter.block?.({ url, on }) || null);
      filter(document);
    }

    function flushChanges() {
      timer = frame = null;
      if (!active || previousURL !== location.href) return scan();
      // A batch can include a new post, its header and many caption edits.
      // Process the outer changed subtree once before the browser paints.
      for (const root of dirty) {
        if (!root.isConnected) continue;
        let parent = root.parentElement;
        while (parent && !dirty.has(parent)) parent = parent.parentElement;
        if (!parent) filter(root);
      }
      dirty.clear();
    }

    function schedule(records) {
      if (!active) return;
      if (previousURL !== location.href || (reason && (!overlay?.isConnected || !overlay.open))) {
        scan();
      } else if (adapter.collect) {
        if (reason || !Array.isArray(records)) return;
        adapter.collect({ records, dirty, url, on, marked });
        if (!dirty.size || frame != null || timer != null) return;
        if (document.hidden) timer = setTimeout(flushChanges, 32);
        else frame = requestAnimationFrame(flushChanges);
      } else if (!timer) {
        // Use a throttle, not a trailing debounce, on continuously updating feeds.
        timer = setTimeout(scan, 125);
      }
    }

    const observer = new MutationObserver(schedule);
    function apply() {
      active = settings.enabled && settings[id] && Object.keys(site.filters).some(key => settings[id + '.' + key]);
      if (!active) {
        observer.disconnect();
        cancelPending();
        showBlock(null);
        reconcile(new Set());
        if (document.adoptedStyleSheets.includes(sheet)) {
          document.adoptedStyleSheets = document.adoptedStyleSheets.filter(s => s !== sheet);
        }
        return;
      }
      const css = rules.filter(([key]) => on(key)).map(([, selectors]) =>
        selectors + ' { display:none !important }');
      sheet.replaceSync([baseStyle, overlayStyle(settings.dark), ...css].join('\n'));
      if (!document.adoptedStyleSheets.includes(sheet)) document.adoptedStyleSheets.push(sheet);
      observer.observe(document, {
        subtree: true, childList: true, characterData: true, attributes: true,
        attributeFilter: ['href', 'aria-label', 'aria-selected', 'role', 'data-e2e', 'page-subtype'],
      });
      scan();
    }

    document.addEventListener('play', event => pauseHidden(event.target), true);
    document.addEventListener('playing', event => pauseHidden(event.target), true);
    window.navigation?.addEventListener('currententrychange', schedule);
    window.addEventListener('popstate', schedule);
    window.addEventListener('pageshow', schedule);
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local' || !settings) return;
      let relevant = false;
      for (const [key, change] of Object.entries(changes)) {
        if (key === 'language' || key === 'enabled' || key === 'dark' || key === id || key.startsWith(id + '.')) {
          settings[key] = change.newValue ?? defaults[key];
          relevant = true;
        }
      }
      if (relevant) apply();
    });
    chrome.storage.local.get(defaults).then(initial => {
      settings = initial;
      apply();
    });
  };
})();
