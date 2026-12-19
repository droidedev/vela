const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const extension = path.resolve('extension');
const store = path.resolve('docs/chrome-store');
const languages = { en: 'en-US', pt_BR: 'pt-BR', es: 'es-ES', it: 'it-IT', fr: 'fr-FR', de: 'de-DE' };
const dataURL = png => 'data:image/png;base64,' + png.toString('base64');

async function capture(code, locale) {
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium', chromiumSandbox: true, headless: true, deviceScaleFactor: 2,
    locale, viewport: { width: 400, height: 600 },
    args: ['--lang=' + locale, '--disable-extensions-except=' + extension, '--load-extension=' + extension,
      '--disable-background-networking', '--host-resolver-rules=MAP * ~NOTFOUND']
  });
  const dir = path.join(store, code);
  const messages = require(path.join(extension, '_locales', code, 'messages.json'));
  try {
    const page = context.pages()[0];
    const errors = [];
    context.on('weberror', event => errors.push(event.error().stack));
    page.setDefaultTimeout(6000);
    await page.goto('chrome://extensions');
    const id = await page.locator('extensions-item').filter({ hasText: 'VELA' }).getAttribute('id');
    await page.clock.setFixedTime(new Date(2026, 0, 1, 9));
    await page.goto('chrome-extension://' + id + '/popup/index.html');
    await page.waitForSelector('.app-row');
    assert.equal(await page.locator('html').getAttribute('lang'), code.replace('_', '-'));
    assert.equal(await page.locator('h1').innerText(), messages.focus.message);
    const manifest = await page.evaluate(() => chrome.runtime.getManifest());
    assert.equal(manifest.description, messages.extensionDescription.message);
    assert.equal(manifest.action.default_title, messages.actionTitle.message);
    const images = {};
    async function shot(name) {
      await page.mouse.move(0, 0);
      await page.evaluate(() => document.fonts.ready);
      const app = page.locator('#app');
      const { height } = await app.boundingBox();
      assert.ok(height <= 600, code + ' ' + name + ' overflow: ' + height);
      const png = await app.screenshot({ animations: 'disabled' });
      images[name] = dataURL(png);
      if (code === 'en') fs.writeFileSync('docs/' + name + '.png', png);
    }
    await shot('popup');
    const example = await context.newPage();
    await example.setViewportSize({ width: 1280, height: 720 });
    const explore = 'https://www.instagram.com/explore/';
    await example.route(explore, route => route.fulfill({ contentType: 'text/html', body: '<main></main>' }));
    await example.goto(explore);
    await example.locator('#vela-blocked[open]').waitFor({ timeout: 5000 });
    assert.equal(await example.locator('#vela-blocked').getAttribute('lang'), code.replace('_', '-'));
    if (code === 'en') await example.screenshot({ path: 'docs/explore.png', scale: 'css' });
    await example.close();
    for (const site of ['instagram', 'youtube']) {
      await page.click('[data-site="' + site + '"]');
      await shot(site);
      await page.click('#back');
    }
    await page.clock.setFixedTime(new Date(2026, 0, 1, 22));
    await page.click('#theme');
    // Re-enter the overview to update the scene after advancing the clock.
    await page.click('#brand');
    await shot('dark');
    await page.click('#settings');
    assert.equal(await page.locator('#language').inputValue(), 'auto');
    await shot('settings');
    await page.click('#about');
    await shot('about');
    await page.goto(pathToFileURL(path.resolve('docs/preview.html')).href);
    if (code === 'en') {
      await page.setViewportSize({ width: 848, height: 619 });
      await page.screenshot({ path: 'docs/preview.png', scale: 'css' });
    }
    // Place real UI captures on the day and night artwork at the store size.
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.addStyleTag({ content: `
      body { margin: 0; height: 100vh; align-items: center; gap: 96px;
        background: linear-gradient(#b8dcff, #eaf6ff 58%, #c9ecfc) }
      body.focus { gap: 160px }
      body.focus::before, body.focus::after { content: ''; width: 50%; height: 100%;
        position: absolute; top: 0; image-rendering: pixelated; background: center/cover no-repeat }
      body.focus::before { left: 0; background-image: url(../extension/assets/day.png) }
      body.focus::after { right: 0; background-image: url(../extension/assets/night.png) }
      img { position: relative; z-index: 1; width: 480px; border-radius: 10px;
        box-shadow: 0 0 0 1px #23547b19, 0 12px 0 #10395129, 0 28px 66px #10395126 }
    ` });
    for (const [file, left, right] of [
      ['01-focus-mode', 'popup', 'dark'], ['02-filters', 'instagram', 'youtube']
    ]) {
      await page.evaluate(async ({ focus, urls }) => {
        document.body.classList.toggle('focus', focus);
        await Promise.all([...document.images].map((image, i) => {
          image.src = urls[i];
          return image.decode();
        }));
        await Promise.all(['day', 'night'].map(name => {
          const bg = new Image();
          bg.src = '../extension/assets/' + name + '.png';
          return bg.decode();
        }));
      }, { focus: left === 'popup', urls: [images[left], images[right]] });
      await page.screenshot({ path: path.join(dir, file + '.png'), scale: 'css' });
    }
    assert.deepEqual(errors, []);
    console.log(code, manifest.version, messages.focus.message);
  } finally {
    await context.close();
  }
}

(async () => {
  for (const [code, locale] of Object.entries(languages)) await capture(code, locale);
})();
