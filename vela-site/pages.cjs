// The generated pages in dist work as plain HTML, including from disk.
const fs = require('node:fs');
const path = require('node:path');
const output = path.join(__dirname, 'dist');
const version = '0.1.1';
const favicons = require('./favicons.json');
const word = '<img class="word" src="assets/wordmark.svg" width="124" height="32" alt="VELA">';
const svg=(p,color='currentColor',view=16)=>`<svg aria-hidden="true" focusable="false" class="pixel" viewBox="0 0 ${view} ${view}" fill="${color}" shape-rendering="crispEdges">${p}</svg>`;
const star=svg('<path d="M7 1h2v4h2v2h4v2h-4v2H9v4H7v-4H5V9H1V7h4V5h2Z"/>');
const heart=svg('<path d="M2 2h4v1h1v1h2V3h1V2h4v1h1v1h1v4h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H3v-1H2V9H1V8H0V4h1V3h1Z"/><path fill="#ffb5a3" d="M2 4h3v1H3v2H2Z"/>','#f35b50');
const code=svg('<path d="M3 4h1v2H3v1H2v2h1v1h1v2H3v-1H2v-1H1V9H0V7h1V6h1V5h1ZM9 2h2v2h-1v3H9v3H8v3H7v1H5v-2h1V9h1V6h1V3h1ZM12 4h1v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-1v-2h1V9h1V7h-1V6h-1Z"/>');
const phone=svg('<path fill-rule="evenodd" d="M4 0h8v1h1v14h-1v1H4v-1H3V1h1Zm1 2v10h6V2Zm2 11v1h2v-1Z"/>');
const close=svg('<path d="M2 2h2v1h1v1h1v1h1v1h2V5h1V4h1V3h1V2h2v2h-1v1h-1v1h-1v1h-1v2h1v1h1v1h1v1h1v2h-2v-1h-1v-1h-1v-1H9v-1H7v1H6v1H5v1H4v1H2v-2h1v-1h1v-1h1V9h1V7H5V6H4V5H3V4H2Z"/>');
const moon=svg('<path fill-rule="evenodd" d="M6 1h4v1H8v4h1v1h1v1h4V6h1v4h-1v2h-1v1h-1v1h-2v1H6v-1H4v-1H3v-1H2v-2H1V6h1V4h1V3h1V2h2ZM5 4v1H4v1H3v4h1v1h1v1h1v1h4v-1h1v-1h1v-1H9V9H8V8H7V7H6V4Z"/>');
const sun=svg('<path fill-rule="evenodd" d="M7 0h2v3H7ZM7 13h2v3H7ZM0 7h3v2H0ZM13 7h3v2h-3ZM2 2h2v2H2ZM12 2h2v2h-2ZM2 12h2v2H2ZM12 12h2v2h-2ZM6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1ZM6 6v4h4V6Z"/>');
const chrome=`<svg class="chrome" viewBox="0 0 32 32" aria-hidden="true">
 <circle cx="16" cy="16" r="15" fill="#fff"/><path d="M3 8.5a15 15 0 0 1 26.65 1.3H16a6.2 6.2 0 0 0-5.4 9.3Z" fill="#f45345"/>
 <path d="M3 8.5l7.6 10.6a6.2 6.2 0 0 0 10.8 0L14.6 31A15 15 0 0 1 3 8.5Z" fill="#39bb69"/>
 <path d="M29.65 9.8A15 15 0 0 1 14.6 31l6.8-11.9A6.2 6.2 0 0 0 16 9.8Z" fill="#ffca44"/>
 <circle cx="16" cy="16" r="6.8" fill="#fff"/><circle cx="16" cy="16" r="5.3" fill="#4191ff"/></svg>`;
const apple='<svg class="store" viewBox="0 0 32 32" aria-hidden="true" fill="currentColor"><path d="M22 1c.3 3.2-2.5 6.8-5.9 6.8C15.9 4.5 18.7 1.4 22 1ZM27.3 11c-4.8 3.3-4.1 9.7 1 11.6-1.6 4.4-4.2 8-7 8-2.1 0-3.1-1.2-5.7-1.2-2.2 0-3.2 1.2-5.2 1.2-3.4 0-8.3-8-8.3-14 0-4.8 3.1-8.4 7.5-8.4 2.8 0 4.3 1.5 6.2 1.5 1.8 0 3.5-1.6 6-1.6 2 0 4.1.9 5.5 2.9Z"/></svg>';
const play='<svg class="store" viewBox="0 0 32 32" aria-hidden="true"><path fill="#2395eb" d="M3 2v28l15-14Z"/><path fill="#26b368" d="M3 2l15 14 4-5L6 2Q4 1 3 2"/><path fill="#eb4948" d="m3 30 15-14 4 5L6 30q-2 1-3 0"/><path fill="#f9bd25" d="m18 16 4-5 7 4q2 1 0 2l-7 4Z"/></svg>';
const btn=(text,action,symbol,minor='')=>`<button class="btn ${minor}" data-show="${action}">${symbol}${text}</button>`;
const get=btn('Get Chrome extension','install',chrome);
const stores=`<div class="stores">
 <div>${apple}<span><small>Coming soon</small>App Store</span></div>
 <div>${play}<span><small>Coming soon</small>Google Play</span></div></div>`;
const tagline=(text)=>`<span class="overline">${star}${text}${star}</span>`;
const nav=(page)=>`<header class="top wrap">
  <a class="brand" href="index.html" aria-label="VELA home">${word}</a>
  <nav id="nav" aria-label="Main"><a href="${page==='home'?'':'index.html'}#features">How it works</a><a href="source.html">Open source</a><a href="${page==='home'?'':'index.html'}#faq">FAQ</a><a href="manifesto.html"${page==='manifesto'?' aria-current="page"':''}>VELA Manifesto</a></nav>
  <div class="nav-actions">
    <button class="theme" aria-label="Switch to night mode">${moon}${sun}</button>
    <a class="donate btn" href="donate.html">${heart} Donate</a>
    <button class="menu" aria-expanded="false" aria-controls="nav" aria-label="Menu">${svg('<path d="M1 2h14v2H1zm0 5h14v2H1zm0 5h14v2H1z"/>')}${close}</button>
  </div>
</header>`;
const sceneArt=(focus=false)=>`<div class="scene" aria-hidden="true"><div class="lake"></div><div class="lake night"></div>
  <div class="boat"><img src="assets/${focus?'focus-boat':'sailboat'}.png" width="${focus?14:40}" height="${focus?15:48}" alt=""><i></i></div>
  <i class="glints"></i></div>`;
const scene=sceneArt();
const dialog=(id,title,content)=>`<dialog id="${id}" aria-labelledby="${id}-title"><div class="sheet"><button class="close" aria-label="Close">${close}</button><h2 id="${id}-title">${title}</h2>${content}</div></dialog>`;
const dialogs=
  dialog('install','Get VELA for Chrome',`
    <p>Install the free extension manually in desktop Chrome. The controls are currently in Portuguese.</p>
    <a class="btn" href="VELA-${version}.zip" download>${chrome}Download VELA (.zip)</a>
    <ol><li>Unzip the file and keep the folder on your computer.</li>
    <li>Open <button class="copy" data-copy="chrome://extensions" aria-label="Copy chrome extensions address">chrome://extensions</button> in Chrome and turn on <strong>Developer mode</strong>.</li>
    <li>Choose <strong>Load unpacked</strong> and select the folder containing <code>manifest.json</code>.</li>
    <li>Pin VELA in your Extensions menu and refresh any open social tabs.</li></ol>
    <small>v${version} · Chrome 110+ · <a href="source.html">View source</a></small><span role="status" class="feedback"></span>`)+
  dialog('mobile', 'Get the app',`<p>VELA for iPhone and Android is coming soon. The Chrome extension is available today.</p>${stores}
    <p class="quiet">All features will be free on mobile, too.</p>`);
const questions=[
  ['Is VELA really free forever?', 'Yes. Every filter is free, including new ones we add later. There’s no paid tier, trial, or subscription. Donations are entirely optional.'],
  ['Can I still see Stories and send messages?', 'Yes. You can hide Reels, Explore, and suggested posts while keeping Instagram Stories, profiles, search, and direct messages. Each filter has its own switch.'],
  ['What can VELA see?', 'VELA reads the layout and labels on supported websites to hide the sections you choose. Your preferences stay in your browser. VELA has no analytics, accounts, or servers collecting your browsing activity.'],
  ['How do I install it?', 'The extension is available as a ZIP for desktop Chrome. Unzip it, turn on Developer mode in the Chrome extensions menu, then use Load unpacked. <button data-show="install" class="inline">Open the installation guide</button>'],
  ['Does VELA work on my phone?', 'The iPhone and Android apps are coming soon. Right now, VELA works on the six supported websites in desktop Chrome.'],
  ['What if a recommendation slips through?', 'Sites change their layouts frequently. Some filters depend on labels in English, Portuguese, or German, so a new layout or language may affect what gets hidden. You can pause any filter from the extension.']
];
const footer=`<footer><div class="wrap"><a href="index.html" class="brand" aria-label="VELA home">${word}</a>
   <span>Free forever. Open source.</span><nav aria-label="Footer"><button data-show="install">Get Chrome extension</button><button data-show="mobile">Get the app</button><a href="source.html">Source code</a><a href="LICENSE.txt">MIT license</a><a href="manifesto.html">VELA Manifesto</a><a href="donate.html">Donate</a></nav>
</div></footer>`;
function write(name,title,content,scripts=''){
  const html=`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#95d3ff">
  <title>${title}</title>
  <meta name="description" content="Hide Reels, Shorts, and algorithmic feeds while keeping the parts of social media you love. VELA is 100% open source and free forever.">
  <link rel="icon" type="image/png" sizes="16x16" href="${favicons[16]}">
  <link rel="icon" type="image/png" sizes="32x32" href="${favicons[32]}">
  <link rel="preload" href="assets/pixelify.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="style.css">${name==='home'?['demo','instagram','youtube','social','community'].map(sheet=>'\n  <link rel="stylesheet" href="'+sheet+'.css">').join(''):''}
  <script src="theme.js"></script>
  <script defer src="app.js"></script>
  ${scripts}
</head>
<body class="${name}">
  <a href="#main" class="skip">Skip to content</a>
  ${content}
  ${footer}
  ${dialogs}
</body>
</html>`;
  fs.writeFileSync(path.join(output,name==='home'?'index.html':name+'.html'),html);
}
write('home','VELA — Navigate the internet freely.',`
  <div class="hero">
    ${sceneArt(true)}
    ${nav('home')}
    <div class="intro" id="main">
      ${tagline('100% open source <b>·</b> Free forever')}
      <h1>Navigate the<br>internet freely<span>.</span></h1>
      <p>Hide Reels, Shorts, and endless recommendations.<br class="desktop"> Keep your messages, Stories, and the people you follow.</p>
      <div class="actions">${get}${btn('Get the app','mobile',phone,'light')}</div>
    </div>
  </div>
  <main>
    <section class="demo wrap" id="features">
      <div class="center">
        ${tagline('How it works')}
        <h2>Choose what stays.</h2>
        <p>Pick a site, scroll through the preview, and switch off the distractions.</p>
      </div>
      <div id="platforms" role="group" aria-label="Try a website"></div>
      <div class="sandbox">
        <div class="filters">
          <div class="filter-head"><h3 id="site-title"></h3><button id="toggle-all" class="inline" aria-controls="example">Hide all</button></div>
          <div id="switches" role="group" aria-labelledby="site-title"></div>
          <p id="kept"></p>
        </div>
        <div class="preview">
          <div class="bar">
            <span class="window-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span id="filter-info" role="status"></span><span id="host"></span>
            <button id="compare" aria-controls="example" hidden>See original</button>
          </div>
          <div id="example" tabindex="0" role="region"></div>
        </div>
      </div>
      <p class="sample-note">Interactive demo with sample posts. Your accounts and extension settings stay the same.</p>
      <dialog id="viewer" aria-labelledby="viewer-label">
        <div><img alt=""><strong id="viewer-label"></strong><button class="close" aria-label="Close preview">${close}</button></div>
      </dialog>
    </section>
    <section class="promise"><div class="wrap split">
      <div><span class="mini">${code} Open by design</span><h2>Every feature.<br>Free forever.</h2></div>
      <div><p>Some tools charge a monthly fee just to hide a feed. We think choosing what you see online should be free.</p>
      <p>Every VELA filter is free today and will stay free. The entire extension is open source under the MIT license. Read the code, change it, or build your own version.</p>
      <a class="btn" href="source.html">${code}Explore the code</a><a href="manifesto.html" class="inline">Read our manifesto</a></div>
    </div></section>
    <section class="wrap split faq" id="faq"><div><span class="mini">FAQ</span><h2>Good to know.</h2></div>
      <div>${questions.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
    </section>
    <section class="support center">
      <img class="tiny-boat" src="assets/focus-boat.png" width="56" height="60" alt="">
      <h2>Keep VELA sailing.</h2>
      <p>Donations help us maintain filters and build for more devices. Giving is always optional.</p>
      <a class="btn" href="donate.html">${heart} Donate to our project</a>
    </section>
  </main>`, ['assets/icons','assets/mini-icons','instagram','youtube','social','community','demo'].map(file=>'<script defer src="'+file+'.js"></script>').join('\n  '));
write('donate','Donate to VELA',`
  <div class="hero">
    ${scene}
    ${nav('donate')}
    <main class="intro" id="main">
      ${tagline('Donate to our project')}
      <h1>Keep VELA<br>sailing<span>.</span></h1>
      <p>Even a small gift will help us maintain filters and build our mobile apps. Giving is optional. Every feature stays free.</p>
      <div class="notice">${heart} Donations coming soon</div>
      <a class="inline" href="#help">Other ways to help</a>
    </main>
  </div>
  <section class="wrap split faq" id="help"><div><span class="mini">Get involved</span><h2>Help for free.</h2></div>
    <div><h3>Tell a friend</h3><p>Know someone who wants to keep their messages and skip the feed? Share VELA with them.</p>
      <button class="inline" data-share>Copy project link</button><span class="feedback" role="status"></span>
      <hr><h3>Build on the code</h3><p>Try a new filter, translate the controls, or adapt VELA for a site you use.</p>
      <a class="inline" href="source.html">Browse the source code</a></div>
  </section>`);
write('source','VELA — Open source',`
  ${nav('source')}
  <main class="wrap" id="main">
    <span class="mini">${code} VELA v${version}</span>
    <h1>100% open source<span>.</span></h1>
    <p>Read the extension’s code below or download the complete extension, including images and fonts. Released under the <a class="inline" href="LICENSE.txt">MIT license</a>.</p>
    <a href="VELA-${version}.zip" download class="btn">${code} Download source (.zip)</a>
    <section class="inspector" aria-label="Extension source files">
      <nav id="files" aria-label="Files"></nav>
      <div><div class="filebar"><h2 id="filename"></h2><button class="inline" id="copy-code">Copy code</button></div>
        <pre tabindex="0"><code></code></pre></div>
    </section>
  </main>`, '<script defer src="source-files.js"></script><script defer src="source.js"></script>');
write('manifesto','VELA Manifesto — Navigate the internet freely.',`
  <div class="manifesto-sky">
    ${scene}
    ${nav('manifesto')}
    <h1 id="main">VELA Manifesto<span>.</span></h1>
  </div>
  <main class="letter">
    <p class="lead">Everyone deserves freedom from brainrot.</p>
    <p>You open Instagram to reply to a friend. Twenty minutes later, you’re watching a raccoon wash a grape. Your friend is still waiting for a reply.</p>
    <p>You should be able to send that message and get on with your day without having to fight your way through an endless feed.</p>
    <h2>Who picked the next video?</h2>
    <p>You chose the first one. An algorithm picked the next thirty. By the time you think about stopping, the next one is already playing.</p>
    <p>We made VELA so you can keep the parts you came for. Leave Stories on. Hide Reels. Look up a guitar lesson on YouTube and close the tab when you know the chords. If you feel like exploring tomorrow, flip a switch.</p>
    <h2>Free means forever.</h2>
    <p>Some tools ask for a monthly subscription to hide a feed. Others put the filters you want in a more expensive plan. Those little charges add up, year after year.</p>
    <p>Every VELA filter is free. Every filter we build in the future will be free, too. <a class="inline" href="donate.html">Donations</a> are voluntary. Nobody gets extra features for paying.</p>
    <p>The extension is <a class="inline" href="source.html">100% open source</a>. You can read every line, change how a filter works, or take the code and build something better.</p>
    <div class="sign-off">${star} ${star} ${star}</div>
    <p class="lead">Go wherever you like.<br>Stay as long as you meant to.</p>
    <a class="btn" href="index.html#features">Try the filters ${svg('<path d="M8 2h2v2h2v2h2v1h1v2h-1v1h-2v2h-2v2H8v-3h2V9H1V7h9V5H8Z"/>')}</a>
  </main>`);
