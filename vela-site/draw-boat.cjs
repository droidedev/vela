// VELA's lake sprite. The keel sits flush with the last row of the image.
const path = require('node:path');
const sharp = require('sharp');
const width = 40, height = 48;
const pixels = Buffer.alloc(width * height * 4);
const ink = {
  N: '103951', O: '22597b', B: '427da8', A: '74accb', C: 'acd5e9',
  I: 'd1edff', S: 'e8f6ff', W: 'ffffff', V: 'fffef2', Y: 'fff4c9',
  H: 'f4d493', T: 'da9b67', R: 'c34339', F: 'f65c39', P: 'ff9861',
};
function dot(x, y, color) {
  if (!ink[color] || x < 0 || x >= width || y < 0 || y >= height) throw Error([x, y, color]);
  const i = 4 * (y * width + x);
  pixels.writeUIntBE(parseInt(ink[color], 16), i, 3);
  pixels[i + 3] = 255;
}
function row(x1, x2, y, color) {
  for (let x = x1; x <= x2; x++) dot(x, y, color);
}
function detail(x, y, rows) {
  rows.forEach((s, j) => [...s].forEach((c, i) => { if (c !== ' ') dot(x + i, y + j, c); }));
}

// Mast, forestay, pennant and its sunlit fold.
for (let y = 0; y <= 40; y++) dot(21, y, 'N');
for (let y = 7; y <= 38; y++) dot(21 + Math.round((y - 6) / 2), y, 'B');
for (let y = 34; y <= 40; y++) {
  dot(3 + Math.floor((y - 34) / 2), y, 'A');
  dot(25 + Math.floor((y - 34) / 2), y, 'A');
}
detail(22, 0, [
  ' FPPP',
  'FFFPFF   PPP',
  'FRFFFFRFFF',
  'RRR  RRR',
]);

// Mainsail. A bowed leech and cool folds on the shaded side.
for (let y = 5; y <= 33; y++) {
  const t = (y - 5) / 28;
  const edge = Math.round(20 - 17 * t - 2.4 * Math.sin(Math.PI * t));
  const fold = Math.round(4.5 * Math.sin(Math.PI * t * .88));
  row(edge, 20, y, 'W');
  row(edge, Math.min(20, edge + fold), y, 'S');
  row(edge, Math.min(20, edge + Math.floor(fold / 2)), y, 'I');
  if (y >= 17) dot(edge, y, 'C');
  if (y >= 8) dot(20, y, 'V');
}
detail(3, 29, [
  '            SSIIIC',
  '          SSSIIIIC',
  '        SSSIIIIIIC',
  '    SSSSIIIIICCCCA',
  'CIIIIIIICCCCCAAAAA',
  'BOOOOOOOOONNNNNNNN',
]);

// Sunlit jib, with a warmer shadow where the cloth curves toward the deck.
for (let y = 10; y <= 32; y++) {
  const front = 23 + Math.floor((y - 10) / 2);
  const aft = y < 26 ? 23 : y < 32 ? 24 : 25;
  row(aft, front, y, 'V');
  if (front > aft) row(aft, Math.min(front - 1, aft + Math.floor((y - 9) / 7)), y, 'Y');
  if (y >= 21) dot(aft, y, 'H');
  dot(front, y, 'W');
}
detail(25, 33, [
  'THHYYYYYVW',
  '   HHHYYYVW',
  '       HHYY',
  '          HW',
]);

// Small wheelhouse, windows, deck fittings, sheer and a two-tone hull.
detail(8, 36, [
  '     IIWWWWWWWW',
  '    AIIIIIWWWWWWV',
  '   AIIBNNSBNNSBNNY',
  '  ACIIOOOCBOOIBOOIY',
  ' BCCIIIISSWWWWWWWWVV',
]);
detail(0, 38, [
  '  AN  PF                             NN',
  '  NAAFWIF                         BNNNHY',
  '  NTTRFFRTA                THHNNNNHYYWW',
  'NNOOOOOOOOOOOOOONNNNNNNNNNNNNNHYYYWWWW',
  ' NCCCCCCCCCCIIIIIIIISSSSWWWWWWWWWWWWY',
  '  BIIIIIIIIIIIIIWWWWWWWWWBBWWBBWWWWV',
  '  OACCCCCIIIIIIIIIIIIIIIIIIIISSSSSS',
  '   NOOOOOOOOBBBBBBBBBBBBBBBBBBBBB',
  '    NNNNNNNNNNOOOOOOOOOOOOOOOON',
  '      NNNNNNNNNNNNNNNNNNNNNN',
]);

sharp(pixels, { raw: { width, height, channels: 4 } })
  .png({ compressionLevel: 9 })
  .toFile(path.join(__dirname, 'dist/assets/sailboat.png'));
