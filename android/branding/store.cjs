// Render the store feature graphic from the same local art and fonts as the app.
// Run with Node, sharp, Playwright and its Chromium installed.
const { readFileSync: read, mkdirSync, writeFileSync: write } = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const sharp = require('sharp');
const project = path.resolve(__dirname, '..');
const source = path.join(__dirname,'source');
const fonts = path.join(project,'app/src/main/res/font');
const store = path.join(project,'play/art');
const link = (file,mime) => 'data:'+mime+';base64,'+read(file).toString('base64');
const asset = name => link(path.join(source,name),name.endsWith('.svg')?'image/svg+xml':'image/png');
const font = name => link(path.join(fonts,name+'.ttf'),'font/ttf');
const feature = 'feature-1024x500.png';
const headline = 'Você escolhe o que ver';

async function build() {
  mkdirSync(store,{recursive:true});
  const browser = await chromium.launch({ channel:'chromium',headless:true,chromiumSandbox:true });
  try {
    const page = await browser.newPage({ viewport: {width:1024,height:500}, deviceScaleFactor:1,
      locale:'pt-BR', offline:true, colorScheme:'light' });
    await page.setContent(`<!doctype html>
      <html lang="pt-BR"><meta charset="UTF-8"><style>
        @font-face { font-family:Pixel; src:url(${font('pixel')}) format('truetype'); font-weight:400 700 }
        @font-face { font-family:DM; src:url(${font('dm')}) format('truetype'); font-weight:100 1000 }
        @font-face { font-family:Mono; src:url(${font('mono')}) format('truetype'); }
        html,body { margin:0; width:100%; height:100%; background:#98cbff }
        img { image-rendering:pixelated; display:block;position:absolute }
        #lake { bottom:0;left:0;width:1024px;height:432px }
        #sun { top:151px;left:690px;width:86px;height:86px }
        #boat { bottom:48px;left:591px;width:42px;height:45px }
        #logo { top:128px;left:137px;width:279px;height:72px }
        h1 { margin:0;position:absolute;left:136px;top:219px;letter-spacing:-.05em;
          font:700 45px/1.12 Pixel, monospace;color:#103951 }
        h1 span { color:#ed542c }
      </style><img id="lake" src="${asset('focus-wide.png')}" alt="">
      <img id="sun" src="${asset('focus-sun.svg')}" alt="">
      <img id="boat" src="${asset('focus-boat.png')}" alt="">
      <img id="logo" src="${asset('wordmark.svg')}" alt="VELA">
      <h1>${headline}<span>.</span></h1></html>`);
    const report = await page.evaluate(async () => {
      await Promise.all([...document.images].map(img=>img.decode()));
      const families=await Promise.all(['700 45px Pixel','500 16px DM','400 12px Mono']
        .map(descriptor=>document.fonts.load(descriptor,'Você escolhe o que ver. Foco, sugestões, vídeos, manhã, navegação.')));
      return { fonts:families.map(f=>f.length), textRight:document.querySelector('h1').getBoundingClientRect().right };
    });
    assert.deepEqual(report.fonts,[1,1,1]);
    assert(report.textRight < 650);
    const graphic=await page.screenshot({ animations:'disabled' });
    await sharp(graphic).removeAlpha().png({compressionLevel:9}).toFile(path.join(store,feature));
    const meta=await sharp(path.join(store,feature)).metadata();
    assert(meta.width===1024 && meta.height===500 && meta.channels===3 && meta.space==='srgb');
    write(path.join(store,'alt-pt-BR.txt'),[
      'icon-512.png',
      'Um pequeno veleiro cruza um lago entre montanhas, sob o sol, em pixel art.',
      '',
      feature,
      'VELA. '+headline+'. Um veleiro navega por um lago cercado por pinheiros e montanhas.',
      '',
      '01-modo-foco.png',
      'Paisagem diurna e lista dos seis aplicativos. O Modo Foco tem oito filtros ativos no Instagram e no YouTube.',
      '',
      '02-instagram.png',
      'Os filtros de Reels, Explorar e sugestões estão ligados. O feed inicial está liberado.',
      '',
      '03-tema-escuro.png',
      'Um veleiro sob a lua no tema escuro. Treze filtros ativos em quatro aplicativos.',
      '',
      '04-youtube.png',
      'Cinco opções do YouTube para ocultar Shorts, recomendações da página inicial, vídeos relacionados, miniaturas finais e sugestões na busca.',
      '',
      '05-ajustes.png',
      'Controles para desconectar a VELA, restaurar filtros, escolher a aparência e consultar a privacidade e as licenças.',
      ''
    ].join('\n'));
    console.log('Feature graphic and all three TrueType fonts checked.');
  } finally { await browser.close(); }
}
build().catch(err=>{console.error(err);process.exitCode=1});
