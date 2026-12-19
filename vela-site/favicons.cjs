'use strict';

const { createHash } = require('node:crypto');
const { copyFileSync, readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');
const dist = join(__dirname, 'dist');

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
