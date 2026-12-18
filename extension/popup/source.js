const manifest = chrome.runtime.getManifest();
const files = [
  'manifest.json',
  ...new Set(manifest.content_scripts.flatMap(entry => entry.js)),
  'popup/index.html', 'popup/popup.css', 'popup/popup.js', 'popup/icons.js',
  'popup/source.html', 'popup/source.css', 'popup/source.js', 'assets/mark.svg',
  'assets/wordmark.svg', 'LICENSE.txt', 'assets/OFL.txt', 'assets/OFL-pixelify.txt', 'assets/OFL-plex-mono.txt',
];

document.querySelector('.version').textContent = 'v' + manifest.version + ' · MIT';
chrome.storage.local.get({dark:false}).then(({dark}) => document.documentElement.classList.toggle('dark', dark));
for (const file of files) {
  const link = document.createElement('a');
  link.href = '#' + file;
  link.textContent = file;
  document.querySelector('nav').append(link);
}

async function readFile() {
  const hash = location.hash.slice(1);
  const file = files.includes(hash) ? hash : files[0];
  for (const link of document.querySelectorAll('nav a')) {
    if (link.textContent === file) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.querySelector('h2').textContent = file;
  const response = await fetch(chrome.runtime.getURL(file));
  const content = await response.text();
  if (hash !== location.hash.slice(1)) return;
  document.querySelector('code').textContent = content;
  document.querySelector('pre').scrollTo(0, 0);
}
window.addEventListener('hashchange', readFile);
readFile();
