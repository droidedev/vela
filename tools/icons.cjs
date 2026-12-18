const sharp = require('sharp');
const fs = require('node:fs');
const path = require('node:path');

const assets = path.resolve(__dirname, '../extension/assets');
const source = fs.readFileSync(path.join(assets, 'mark.svg'), 'utf8');

// Optical reductions of the 64 × 64 Panorama artwork. At toolbar scale
// simplify the mountain, keep a circular sun and give the boat a whole hull.
const toolbar = [
  '...aaaaaaaaaa...',
  '.bbbbbbbbbbbbbb.',
  '.ccccccccSSccWc.',
  'dddBdBddSSSSddWW',
  'eeeeBeeeSSSSeeee',
  'fffffffffSSffWWf',
  'ggWgggggggggWmmn',
  'WWWhhWhhhhhnmmmn',
  'llllWlllhhnmmttF',
  'rrrlllhmttttorvF',
  'vvrrro^^^^**orrF',
  'Fvv^^~~~W~~^^vFH',
  'Fvvvo~~WWR**~FHH',
  '.Hvo^^HHHH~~vFH.',
  '.HFooo~~~**~FFH.',
  '...Hoooo~~~FH...',
];
const palette = {
  a:'98cbff', b:'9fcfff', c:'a5d4ff', d:'acd8ff', e:'afdaff',
  f:'bee2ff', g:'c9e9ff', h:'d7eefa', l:'b5d7ee', n:'8ab7ea',
  m:'649cd9', t:'417ba7', r:'4ba490', v:'2b887c', F:'0f444c',
  o:'5ca865', H:'103951', B:'396c98', S:'fffecc', W:'ffffff',
  R:'f67347', '~':'55bcec', '^':'90d9f9', '*':'eefdf5',
};

function finishSmallIcon(data, size) {
  function draw(x, y, row) {
    for (const [i, key] of [...row].entries()) {
      if (key === ' ') continue;
      const rgba = key === '.' ? 0 : parseInt(palette[key] + 'ff', 16);
      data.writeUInt32BE(rgba, (y * size + x + i) * 4);
    }
  }
  if (size === 16) {
    toolbar.forEach((row, y) => draw(0, y, row));
    return;
  }
  // Snap the birds, pennant and reflected highlights to the smaller grids.
  const bird = (x, y) => {
    draw(x, y, 'B B');
    draw(x + 1, y + 1, 'B');
  };
  if (size === 32) {
    draw(6, 8, 'e');
    draw(9, 6, 'd');
    draw(12, 9, 'e');
    bird(5, 8);
    bird(9, 6);
    draw(19, 21, '**');
    draw(18, 23, '**');
    draw(19, 25, '**');
    draw(19, 27, '*');
    draw(20, 29, '**');
    draw(15, 22, 'RR');
    draw(14, 25, 'WWRR');
  } else if (size === 48) {
    draw(13, 9, 'dddd');
    draw(8, 13, 'ee');
    bird(13, 9);
    bird(8, 13);
    bird(18, 13);
    draw(24, 33, 'RR');
    draw(21, 40, 'HHHHHH');
  }
}

async function build() {
  // Rasterize once at the SVG's native resolution before nearest-neighbor
  // sampling. This also keeps each artwork pixel exactly 2 × 2 at 128 px.
  const master = await sharp(Buffer.from(source)).png().toBuffer();
  for (const size of [16, 32, 48, 128]) {
    const data = await sharp(master).resize(size, size, {kernel:'nearest'})
      .ensureAlpha().raw().toBuffer();
    if (size < 64) finishSmallIcon(data, size);
    await sharp(data, {raw: {width:size, height:size, channels:4}})
      .png().toFile(path.join(assets, 'vela' + size + '.png'));
  }

  if (!process.argv.includes('--lockups')) return;
  const letters = fs.readFileSync(path.join(assets, 'wordmark.svg'), 'utf8');
  const symbol = source.replace(/<svg [^>]+>/, '<svg width="48" height="48" viewBox="0 0 64 64" shape-rendering="crispEdges">');
  for (const dark of [false, true]) {
    const file = path.resolve(__dirname, '../docs/VELA' + (dark ? '-dark' : ''));
    const lockup = '<svg xmlns="http://www.w3.org/2000/svg" width="182" height="48" viewBox="0 0 182 48">'
      + symbol
      + letters.replace('<svg ', '<svg x="58" y="8" width="124" height="32" ')
        .replace('#103951', dark ? '#f7fafc' : '#103951')
      + '</svg>';
    fs.writeFileSync(file + '.svg', lockup);
    await sharp(Buffer.from(lockup), {density:288}).png().toFile(file + '.png');
  }
}

build().catch(error => { console.error(error); process.exitCode = 1; });
