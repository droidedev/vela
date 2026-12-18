// Recreate Android resources from the artwork shipped with this Android project.
const { readFileSync: read, writeFileSync: write, copyFileSync: copy, mkdirSync } = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('sharp');

const android = path.resolve(__dirname, '..');
const source = path.join(__dirname, 'source');
const res = path.join(android, 'app/src/main/res');
const art = path.join(android, 'play/art');
const png = name => path.join(res, 'drawable-nodpi', name + '.png');
const readSvg = name => read(path.join(source, name), 'utf8');
const glyph = readSvg('wordmark.svg');
const reflexo = readSvg('03-reflexo.svg');
const svg = (source, scale) => sharp(Buffer.from(source), { density: scale * 72 }).png({ compressionLevel: 9 });
const dir = d => mkdirSync(d, { recursive: true });

// Keep the full-bleed horizon visible behind the silhouette under any launcher mask.
// One grid cell is 2.25dp in a 108dp layer. The middle 32 cells are the nominal 72dp crop.
// The sail and the sun remain within the 66dp circular safe zone.
function launcherPaths() {
  const sky = ['98cbff', '9fd0ff', 'a6d4ff', 'add9ff', 'b4ddff', 'c1e4ff', 'cdebff'];
  const background = [['#103951', 'M-8 -8h48v48h-48Z']];
  sky.forEach((value,i) => {
    const y = i * 2;
    background.push(['#' + value, i ? 'M-8 ' + y + 'h48v2h-48Z' : 'M-8 -8h48v10h-48Z']);
  });
  background.push(['#55bcec', 'M0 19h32v10H0Z']);
  const front = [];
  for (const [,color,commands] of reflexo.matchAll(/<path fill="(#[\da-f]{6})" d="([^"]+)"/g)) {
    let scene = '', boat = '';
    for (const segment of commands.match(/M[^Z]+Z/g)) {
      const [,x,y] = /^M(\d+) (\d+)/.exec(segment).map(Number);
      if (x >= 11 && x <= 16 && y >= 21 && y <= 26 &&
          ['#ffffff','#103951','#f67347'].includes(color)) boat += segment;
      else scene += segment;
    }
    if (scene) background.push([color, scene]);
    if (boat) front.push([color, boat]);
  }
  assert.equal(front.length, 3, 'Check the sail, pennant and hull layers');
  return { background, front };
}
const vector = paths =>
  '<vector xmlns:android="http://schemas.android.com/apk/res/android"\n' +
  '    android:width="108dp" android:height="108dp"\n' +
  '    android:viewportWidth="48" android:viewportHeight="48">\n' +
  '    <group android:translateX="8" android:translateY="8">\n' +
  paths.map(([fill,d])=>'        <path android:fillColor="'+fill+'" android:pathData="'+d+'" />').join('\n')+
  '\n    </group>\n</vector>\n';
const adaptive =
  '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n' +
  '    <background android:drawable="@drawable/vela_horizon" />\n' +
  '    <foreground android:drawable="@drawable/vela_sail" />\n' +
  '    <monochrome android:drawable="@drawable/vela_monochrome" />\n' +
  '</adaptive-icon>\n';
const monochrome = [['#ffffff',
  'M6 8h1V7h1V6h4v1h1v1h1v4h-1v1h-1v1H8v-1H7v-1H6Z' +
  'M4 20h3v-2h3v-1h4v-2h2v-2h2v-2h2V9h2v2h2v2h2v3h2v3h-6v-2h-2v-2h-2v2h-2v2h-2v2H4Z' +
  'M18 19h2v5h-6v-2h2v-1h2Z' +
  'M21 21h1v1h1v2h-2Z' +
  'M12 25h12v1h-2v1h-8v-1h-2Z' +
  'M6 23h6v1H6Z M9 26h2v1H9Z'
]];

async function build() {
  dir(art);
  for (const d of ['drawable','drawable-nodpi','mipmap-anydpi']) dir(path.join(res,d));
  for (const dark of [false,true]) {
    const mode = dark ? 'night' : 'day';
    const suffix = dark ? '_dark' : '';
    copy(path.join(source,mode+'.png'),png('focus_'+mode));
    await svg(dark ? glyph.replace('#103951','#ffffff') : glyph,16).toFile(png('wordmark'+suffix));
  }
  for(const name of ['instagram','youtube','tiktok','x','facebook','reddit']) {
    await svg(readSvg('apps/'+name+'.svg'),8).toFile(png('app_'+name));
  }
  const {background,front}=launcherPaths();
  for(const [name,paths] of [['horizon',background],['sail',front],['monochrome',monochrome]]) {
    write(path.join(res,'drawable','vela_'+name+'.xml'), vector(paths));
  }
  write(path.join(res,'mipmap-anydpi','ic_launcher.xml'),adaptive);
  for(const [density,size] of Object.entries({mdpi:48,hdpi:72,xhdpi:96,xxhdpi:144,xxxhdpi:192})) {
    const mip = path.join(res,'mipmap-'+density);
    dir(mip);
    await svg(reflexo,size/32).toFile(path.join(mip,'ic_launcher.png'));
  }
  const playSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" shape-rendering="crispEdges">' +
    [...background,...front].map(([fill,d])=>'<path fill="'+fill+'" d="'+d+'"/>').join('') + '</svg>';
  const file=path.join(art,'icon-512.png');
  await svg(playSvg,16).ensureAlpha().toFile(file);
  const meta=await sharp(file).metadata();
  assert(meta.width===512 && meta.height===512 && meta.channels===4 && meta.space==='srgb');
  assert(read(file).length < 1024*1024);
  assert((await sharp(file).stats()).isOpaque);
}
build().catch(err=>{console.error(err);process.exitCode=1});
