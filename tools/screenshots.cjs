const {chromium} = require('playwright');
const path = require('node:path');
(async () => {
  const dir = path.resolve('extension');
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium', chromiumSandbox: true, headless: true, deviceScaleFactor: 2,
    viewport: {width: 400, height: 600},
    args: ['--disable-extensions-except='+dir,'--load-extension='+dir]
  });
  try {
    const page = context.pages()[0];
    page.setDefaultTimeout(4000);
    page.on('pageerror', console.error);
    page.on('console', m => m.type()==='error' && console.log(m.text()));
    await page.goto('chrome://extensions');
    const id = await page.locator('extensions-item').filter({hasText:'VELA'}).getAttribute('id');
    // Keep the side-by-side previews reproducible, whatever the developer's local hour.
    await page.clock.setFixedTime(new Date(2026, 0, 1, 9));
    await page.goto('chrome-extension://'+id+'/popup/index.html');
    await page.waitForSelector('.app-row');
    const shot = async name => {
      await page.mouse.move(0,0);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      console.log(name, await page.locator('#app').boundingBox());
      await page.locator('#app').screenshot({path:'docs/'+name+'.png',animations:'disabled'});
    };
    await shot('popup');
    await page.click('[data-site="instagram"]');
    await shot('instagram');
    await page.click('#back');
    await page.click('[data-site="youtube"]');
    await shot('youtube');
    await page.click('#theme');
    await page.clock.setFixedTime(new Date(2026, 0, 1, 22));
    await page.click('#back');
    await shot('dark');
    await page.click('#settings');
    await shot('settings');
    await page.click('#reset');
    console.log('reset', await page.locator('#app').boundingBox());
    await page.click('#cancel');
    await page.click('#about');
    await shot('about');
    const sourceOpened = context.waitForEvent('page');
    await page.click('a[href="source.html"]');
    const source = await sourceOpened;
    await source.setViewportSize({width: 1100, height: 850});
    await source.locator('a[href="#sites/instagram.js"]').click();
    await source.locator('code').filter({hasText:'VELA.register'}).waitFor();
    await source.close();
    await page.goto(require('node:url').pathToFileURL(path.resolve('docs/preview.html')).href);
    await page.setViewportSize({width: 848, height: 619});
    await page.screenshot({path:'docs/preview.png',scale:'css'});

    // Render the live extension captures at the Chrome Web Store's 1280 × 800 size.
    await page.setViewportSize({width: 1280, height: 800});
    await page.addStyleTag({content: `
      body { margin: 0; height: 100vh; align-items: center; gap: 96px;
        background: linear-gradient(#b8dcff, #eaf6ff 58%, #c9ecfc) }
      body.focus { gap: 160px }
      body.focus::before, body.focus::after { content: ''; width: 50%; height: 100%;
        position: absolute; top: 0; image-rendering: pixelated; background: center/cover no-repeat }
      body.focus::before { left: 0; background-image: url(../extension/assets/day.png) }
      body.focus::after { right: 0; background-image: url(../extension/assets/night.png) }
      img { position: relative; z-index: 1; width: 480px; border-radius: 10px;
        box-shadow: 0 0 0 1px #23547b19, 0 12px 0 #10395129, 0 28px 66px #10395126 }
    `});
    for (const [file, left, right] of [
      ['01-focus-mode', 'popup', 'dark'], ['02-filters', 'instagram', 'youtube']
    ]) {
      await page.evaluate(async names => {
        document.body.classList.toggle('focus', names[0] === 'popup');
        await Promise.all([...document.images].map((image, i) => {
          image.src = names[i] + '.png';
          return image.decode();
        }));
        await Promise.all(['day', 'night'].map(name => {
          const bg = new Image();
          bg.src = '../extension/assets/' + name + '.png';
          return bg.decode();
        }));
      }, [left, right]);
      await page.screenshot({path: 'docs/chrome-store/' + file + '.png', scale: 'css'});
    }
  } finally { await context.close() }
})();
