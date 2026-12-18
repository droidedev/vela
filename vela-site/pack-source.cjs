'use strict';

const { createHash } = require('node:crypto');
const { copyFileSync, readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');
const dist = join(__dirname, 'dist');
const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

// Keep the same reading order as the extension's source viewer.
// Only these public text files belong in the site bundle.
const files = [
  'manifest.json', 'catalog.js', 'content.js',
  'sites/instagram.js', 'sites/youtube.js', 'sites/facebook.js',
  'sites/x.js', 'sites/tiktok.js', 'sites/reddit.js',
  'popup/index.html', 'popup/popup.css', 'popup/popup.js', 'popup/icons.js',
  'popup/source.html', 'popup/source.css', 'popup/source.js',
  'assets/mark.svg', 'assets/wordmark.svg',
  'LICENSE.txt', 'assets/OFL.txt', 'assets/OFL-pixelify.txt', 'assets/OFL-plex-mono.txt',
];
const source = Object.fromEntries(files.map(file => [
  file, utf8.decode(readFileSync(join(root, 'extension', file))),
]));

const { version } = JSON.parse(source['manifest.json']);
if (!/^\d+(?:\.\d+){0,3}$/.test(version)) throw new Error('Invalid extension version');
const zip = 'VELA-' + version + '.zip';
const digest = dir => createHash('sha256').update(readFileSync(join(dir, zip))).digest('hex');
const sha256 = digest(root);
if (digest(dist) !== sha256) throw new Error('The site download differs from ' + zip);
// Older pages still reference this path. New pages use a new URL whenever
// the corresponding PNG changes, including in browsers with a favicon cache.
copyFileSync(join(root, 'extension', 'assets', 'vela32.png'), join(dist, 'assets', 'vela32.png'));
const icons = [16, 32, 48, 128].map(size => ({
  size, png: readFileSync(join(root, 'extension', 'assets', 'vela' + size + '.png')),
}));
const favicons = {};
for (const { size, png } of icons) {
  if (size > 32) continue;
  const hash = createHash('sha256').update(png).digest('hex').slice(0, 12);
  const file = 'assets/vela-panorama-' + size + '-' + hash + '.png';
  writeFileSync(join(dist, file), png);
  favicons[size] = file;
}
writeFileSync(join(__dirname, 'favicons.json'), JSON.stringify(favicons, null, 2) + '\n');

// For clients requesting /favicon.ico directly, wrap the same pixel art in
// an ICO directory with four PNG entries. No resampling or interpolation.
const directory = Buffer.alloc(6 + 16 * icons.length);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(icons.length, 4);
let offset = directory.length;
icons.forEach(({ size, png }, i) => {
  const entry = 6 + 16 * i;
  directory[entry] = directory[entry + 1] = size;
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(png.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += png.length;
});
writeFileSync(join(dist, 'favicon.ico'), Buffer.concat([directory, ...icons.map(icon => icon.png)]));

// Preserve the original text even if the script is later embedded in HTML.
const json = JSON.stringify(source, null, 2).replace(/[<\u2028\u2029]/g,
  ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0'));
writeFileSync(join(dist, 'source-files.js'), 'window.velaSource = ' + json + ';\n');
console.log(files.length + ' source files. ' + zip + ' SHA-256 ' + sha256);
