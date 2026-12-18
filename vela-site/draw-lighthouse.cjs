// VELA lakeshore sprite. Each character paints a single opaque pixel.
const path = require('node:path');
const sharp = require('sharp');

const width = 39, height = 38;
const pixels = Buffer.alloc(width * height * 4);
const palette = {
  N: '103951', D: '35547a', B: '6687b0', b: '9fbfdd', c: 'd3e6ee',
  w: 'fff6d8', W: 'fffef2', A: '55bcec', a: '90d9f9',
  M: '873748', r: 'c34041', R: 'eb5540', H: 'ff8852', Y: 'ffcd5b',
};

function row(x, y, line) {
  for (const key of line) {
    if (key !== '.') {
      if (!palette[key] || x < 0 || x >= width || y < 0 || y >= height) {
        throw Error(`Invalid pixel '${key}' at (${x}, ${y})`);
      }
      const offset = (y * width + x) * 4;
      pixels.writeUIntBE(parseInt(palette[key], 16), offset, 3);
      pixels[offset + 3] = 255;
    }
    x++;
  }
}

function stamp(x, y, rows) {
  rows.forEach((line, i) => row(x, y + i, line));
}

// The shaded side of the round tower is wider near its foot.
for (let y = 15; y < height; y++) {
  const radius = 5 + Math.floor((y - 15) / 6);
  const white = 'NB' + 'b'.repeat(radius - 4) + 'cc' + 'w'.repeat(radius - 1) + 'WN';
  const red = 'NM' + 'r'.repeat(radius - 4) + 'RR' + 'R'.repeat(radius - 1) + 'HN';
  row(29 - radius, y, y >= 22 && y < 27 ? red : white);
}

// Slate foundation, round-headed doorway and tower windows.
stamp(20, 35, [
  'NDBBbbbccccccccccWN',
  'NDDDBBBBbbbbbbbbbbN',
  'NNNNNNNNNNNNNNNNNNN',
]);
stamp(28, 31, [
  '.NNN.',
  'NDBBN',
  'NDDDN',
  'NDDYN',
  'NDDDN',
  'NDDDN',
]);
stamp(29, 28, ['NNN', 'NAa']);
stamp(28, 17, ['.N.', 'NAN', 'NaN', 'DBB']);

// Weathered red cap, glass and sunlit lantern, and the iron gallery.
stamp(21, 0, [
  '........N',
  '........N',
  '.......NNN',
  '......NrRHN',
  '....NNrRRHHNN',
  '..NNMrrRRRRHHNN',
  '.NMrrrRRRRRRHHHN',
  '.NNNNNNNNNNNNNNN',
  '...NDANYYYNAaN',
  '...NAaNYWYNaWN',
  'NNNNaaNWWWNaaNNNN',
  'N.NNAaNYWYNaaNN.N',
  'N.NNDDNYYYNDDNN.N',
  'NNNNNNNNNNNNNNNNN',
  '.NDBBBBBbbcccwwN',
  '..NNNNNNNNNNNNN',
  '...NDBBbbbbbcN',
]);

// The keeper's cottage sits in front of the western wall.
stamp(0, 20, [
  '......NNNN',
  '......NrHN',
  '......NrRN',
  '.....NNNNNNNNNNNNN',
  '....NrRRRRRRRRRRHHN',
  '...NrRrrRRrrRRRRNHHN',
  '..NrRrrRRrrRRrrNwNHHN',
  '.NrRrrRRrrRRrrNcwWNHHN',
  'NMrrrMrrrMrrrNcwwWWNHHN',
  'NNNNNNNNNNNNNcwwNwWWNNNN',
  '.NDBBBBBBBBNcwwNANwwwN',
  '.NBbbbbbbbcNcwwwbwwwWN',
  '.NBNNNbNNNcNcNNNwNNNWN',
  '.NBNAAcNAAcNcNAawNAaWN',
  '.NBNabcNabcNcNaWwNaWWN',
  '.NBDDDBDDDcNcBBBwBBBWN',
  '.NDBBBBBBBBNbbbbbbbbBN',
  '.NNNNNNNNNNNNNNNNNNNNN',
]);

sharp(pixels, { raw: { width, height, channels: 4 } })
  .png({ palette: true, colors: 16, dither: 0 })
  .toFile(path.join(__dirname, 'dist', 'assets', 'lighthouse.png'));
