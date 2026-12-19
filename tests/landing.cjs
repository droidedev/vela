// Run with node tests/landing.cjs and Playwright's Chromium installed.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { createServer } = require('node:http');
const { once } = require('node:events');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const site = path.join(root, 'vela-site', 'dist');
const extension = path.join(root, 'extension');
const archive = 'VELA-' + require('../extension/manifest.json').version + '.zip';
const pages = ['index.html', 'donate.html', 'manifesto.html'];
const filterCounts = { instagram: 4, youtube: 5, tiktok: 3, x: 4, facebook: 3, reddit: 3 };
const types = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css',
  png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2', zip: 'application/zip',
  ico: 'image/x-icon', txt: 'text/plain; charset=utf-8',
};
const files = dir => fs.readdirSync(dir, { recursive: true })
  .filter(name => fs.statSync(path.join(dir, name)).isFile())
  .map(name => name.replaceAll('\\', '/'));

// Snapshot the build on a private loopback port. Chromium downloads links
// outside Playwright's request interception, so serve real bytes here too.
async function main() {
  const build = new Map(files(site).map(name => ['/' + name, fs.readFileSync(path.join(site, name))]));
  const server = createServer((req, res) => {
    const file = new URL(req.url, 'http://127.0.0.1').pathname;
    if (!build.has(file)) return res.writeHead(404).end();
    res.setHeader('content-type', types[file.split('.').pop()] || 'application/octet-stream');
    res.end(build.get(file));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  let browser;
  try {
    browser = await chromium.launch({
      channel: 'chromium', headless: true, chromiumSandbox: true,
      args: ['--disable-background-networking', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'],
    });
    const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
    page.setDefaultTimeout(4000);
    const errors = [];
    await page.route(/^https?:/, route => {
      if (new URL(route.request().url()).origin === origin) return route.continue();
      errors.push('External request: ' + route.request().url());
      return route.abort();
    });
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', r => { if (!r.ok()) errors.push(r.status() + ' ' + r.url()); });
    // Verify copy actions without changing the user's system clipboard.
    await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async value => { window.copiedText = value; } },
    }));
    const $ = selector => page.locator(selector);
    async function open(file = 'index.html') {
      await page.goto(origin + '/' + file);
      await page.evaluate(() => document.fonts.ready);
    }
    async function download(selector) {
      const [item] = await Promise.all([page.waitForEvent('download'), $(selector).click()]);
      assert.equal(item.suggestedFilename(), archive);
      assert.equal(await item.failure(), null);
      const downloaded = fs.readFileSync(await item.path());
      assert(downloaded.equals(build.get('/' + archive)), 'Downloaded ZIP differs from the site bundle');
      // The local release archive is ignored by Git and absent in a fresh clone.
      const release = path.join(root, archive);
      if (fs.existsSync(release)) assert(downloaded.equals(fs.readFileSync(release)), 'ZIP differs from build');
    }
    async function test(name, fn) {
      try {
        await fn();
        console.log('PASS', name);
      } catch (error) {
        console.error('FAIL', name, error);
        process.exitCode = 1;
      }
    }

    await test('Theme, install guide, Chrome download and mobile availability', async () => {
      await open();
      await $('.theme').click();
      await page.reload();
      assert.equal(await $('html').getAttribute('data-theme'), 'night');
      assert.match(await $('.theme').getAttribute('aria-label'), /day/i);
      await $('.theme').click();
      assert.equal(await $('html').getAttribute('data-theme'), 'day');
      await $('.hero [data-show=install]').click();
      await $('#install[open] [data-copy]').click();
      assert.equal(await page.evaluate(() => window.copiedText), 'chrome://extensions');
      await download('#install a[download]');
      await $('#install .close').click();
      await $('.hero [data-show=mobile]').click();
      const stores = await $('#mobile[open] .stores>div').allTextContents();
      assert.equal(stores.length, 2);
      for (const name of ['App Store', 'Google Play']) {
        assert(stores.some(text => text.includes(name) && /coming soon/i.test(text)), name);
      }
      assert.equal(await $('#mobile .stores a').count(), 0);
      await $('#mobile .close').click();
      assert.equal(await $('dialog[open]').count(), 0);
    });

    const preview = $('#example');
    const controls = $('#switches [role=switch]');
    const toggleAll = $('#toggle-all');
    async function selectSite(id) {
      const tab = $('#platforms [data-site=' + id + ']');
      await tab.click();
      assert.equal(await tab.getAttribute('aria-pressed'), 'true', id);
      assert((await $('#host').textContent()).includes(id + '.com'), id);
    }

    // One filter may hide several nonadjacent sections. Check every section
    // and its optional replacement, including switches that were left alone.
    async function checkFilters(id, hidden) {
      const count = filterCounts[id];
      const state = await page.evaluate(() => ({
        checked: [...document.querySelectorAll('#switches [role=switch]')].map(el => el.getAttribute('aria-checked')),
        sections: [...document.querySelectorAll('#example [data-hide], #example [data-off]')].map(el => ({
          index: Number(el.dataset.hide ?? el.dataset.off),
          replacement: el.hasAttribute('data-off'),
          hidden: el.hidden,
        })),
      }));
      const expected = Array.from({ length: count }, (_, n) => String(hidden.includes(n)));
      assert.deepEqual(state.checked, expected, id + ' switches');
      const indices = state.sections.filter(s => !s.replacement).map(s => s.index);
      assert.deepEqual([...new Set(indices)].sort(), expected.map((_, n) => n), id + ' filter coverage');
      for (const section of state.sections) {
        const { index, replacement } = section;
        assert(index >= 0 && index < count, id + ' unexpected filter ' + index);
        assert.equal(section.hidden, replacement !== hidden.includes(index),
          id + ' ' + (replacement ? 'data-off' : 'data-hide') + '=' + index);
      }
    }

    await test('All 22 filters start off and independently hide and restore the correct sections', async () => {
      await open();
      await $('#nav a[href="#features"]').click();
      assert.equal(await $('#platforms button').count(), 6);
      await checkFilters('instagram', []);
      for (const [id, count] of Object.entries(filterCounts)) {
        await selectSite(id);
        await checkFilters(id, []);
        for (let n = 0; n < count; n++) {
          await controls.nth(n).click();
          await checkFilters(id, [n]);
          await controls.nth(n).click();
          await checkFilters(id, []);
        }
      }
    });

    await test('Hide all and Show all apply only to the current app and preserve individual choices', async () => {
      await open();
      await selectSite('youtube');
      await controls.nth(1).click();
      await controls.nth(3).click();
      await selectSite('facebook');
      await checkFilters('facebook', []);
      assert.match(await toggleAll.innerText(), /hide all/i);
      await toggleAll.click();
      await checkFilters('facebook', [0, 1, 2]);
      await selectSite('youtube');
      await checkFilters('youtube', [1, 3]);
      await selectSite('facebook');
      await checkFilters('facebook', [0, 1, 2]);
      assert.match(await toggleAll.innerText(), /show all/i);
      await toggleAll.click();
      await checkFilters('facebook', []);
      assert.match(await toggleAll.innerText(), /hide all/i);
      await selectSite('youtube');
      await checkFilters('youtube', [1, 3]);
    });

    await test('See original and Apply VELA preserve preferences and keep the player in view', async () => {
      await open();
      for (const id of Object.keys(filterCounts)) {
        await selectSite(id);
        const index = id === 'youtube' ? 3 : 0;
        const control = controls.nth(index);
        const target = $('#example [data-hide="' + index + '"]').first();
        assert(!await $('#compare').isVisible());
        await control.click();
        for (const original of [true, false]) {
          await $('#compare').click();
          assert.equal(await control.getAttribute('aria-checked'), 'true');
          assert.equal(await target.isVisible(), original, id);
          if (id === 'youtube') {
            assert(await $('.yt-player').evaluate(player => {
              const {top, bottom} = player.getBoundingClientRect();
              return top >= document.querySelector('.yt-top').getBoundingClientRect().bottom - 1
                && bottom <= document.getElementById('example').getBoundingClientRect().bottom;
            }));
          }
        }
        await checkFilters(id, [index]);
      }
    });

    await test('Instagram keeps the reader’s place through filters, comparisons and comments', async () => {
      await open();
      await selectSite('instagram');
      const scrollTop = () => preview.evaluate(feed => feed.scrollTop);
      await controls.nth(1).click(); // Explore is below the fold.
      assert.equal(await scrollTop(), 0);
      await controls.nth(1).click();

      const posts = $('#example .ig-post[data-hide="3"]');
      assert(await posts.count() >= 5, 'The sample needs several posts from followed accounts');
      const post = posts.nth(2);
      await post.evaluate(article => {
        const feed = article.closest('#example');
        feed.scrollTop += article.getBoundingClientRect().top - feed.getBoundingClientRect().top + 60;
      });
      const position = () => post.evaluate(article =>
        article.getBoundingClientRect().top - article.closest('#example').getBoundingClientRect().top);
      const start = await position();
      // Reels is above this post. Its removal changes scrollTop, not the
      // position of the article being read within the preview.
      for (const button of [controls.nth(0), $('#compare'), $('#compare'), controls.nth(0)]) {
        await button.click();
        assert(Math.abs(await position() - start) <= 1, 'Visible post moved after ' + await button.innerText());
      }

      const comments = post.locator('[data-comments]');
      await comments.evaluate(button => {
        const feed = button.closest('#example');
        feed.scrollTop += button.getBoundingClientRect().bottom - feed.getBoundingClientRect().bottom + 10;
      });
      const before = await scrollTop();
      await comments.click();
      assert(await post.locator('.ig-comment').isVisible());
      assert.equal(await scrollTop(), before, 'Revealing a comment should not scroll to it');
    });

    await test('Instagram wheel scrolling continues on the page at either boundary', async () => {
      await open();
      await selectSite('instagram');
      await preview.hover();
      const start = await page.evaluate(() => window.scrollY);
      await page.mouse.wheel(0, 200);
      await page.waitForFunction(() => document.getElementById('example').scrollTop > 0);
      assert.equal(await page.evaluate(() => window.scrollY), start);
      for (const [target, delta] of [['ig-activity', 75], ['ig-story', -75]]) {
        await $('#example .ig-top [data-jump="' + target + '"]').click();
        assert(await preview.evaluate((feed, down) => down
          ? feed.scrollHeight - feed.clientHeight - feed.scrollTop <= 1
          : feed.scrollTop === 0, delta > 0), 'Manual jump to ' + target);
        await preview.hover();
        const before = await page.evaluate(() => window.scrollY);
        // A fractional last pixel can take the first wheel step on a phone.
        await page.mouse.wheel(0, delta);
        await page.mouse.wheel(0, delta);
        await page.waitForFunction(([y, direction]) => (window.scrollY - y) * direction > 0, [before, delta]);
      }
    });

    await test('Scrollable feeds, local photos and keyboard navigation', async () => {
      await open();
      const photos = new Set();
      for (const id of Object.keys(filterCounts)) {
        await selectSite(id);
        const feed = await preview.evaluate(el => ({
          scrollable: el.scrollHeight > el.clientHeight && ['auto', 'scroll'].includes(getComputedStyle(el).overflowY),
          tabIndex: el.tabIndex,
          images: [...el.querySelectorAll('img')].map(img => img.src),
          brokenJumps: [...el.querySelectorAll('[data-jump]')].map(b => b.dataset.jump)
            .filter(target => !el.contains(document.getElementById(target))),
        }));
        assert(feed.scrollable && feed.tabIndex >= 0, id + ' should have a focusable scrolling feed');
        assert.deepEqual(feed.brokenJumps, [], id + ' jump targets');
        assert(feed.images.length > 0, id + ' feed images');
        for (const url of feed.images) {
          assert.equal(new URL(url).origin, origin, id + ' external image');
          if (url.endsWith('.webp')) photos.add(url);
        }
      }
      assert(photos.size > 0);
      // Decode each unique photo, even when its lazy-loaded card is below the fold.
      await page.evaluate(urls => Promise.all(urls.map(url => {
        const image = new Image();
        image.src = url;
        return image.decode();
      })), [...photos]);
      await selectSite('youtube');
      await preview.focus();
      await page.keyboard.press('End');
      await page.waitForFunction(() => document.getElementById('example').scrollTop > 0);
      await page.keyboard.press('Home');
      await page.waitForFunction(() => document.getElementById('example').scrollTop === 0);
      await $('#example .yt-search[data-jump]').click();
      await page.waitForFunction(() => {
        const region = document.getElementById('example');
        const bounds = region.getBoundingClientRect();
        const target = document.getElementById('yt-search').getBoundingClientRect();
        return region.scrollTop > 0 && target.top >= bounds.top && target.top < bounds.bottom;
      });
    });

    await test('Reactions, media viewer and Escape in the feed', async () => {
      await open();
      await selectSite('facebook');
      const reaction = $('#example button[data-like]:visible').first();
      assert.equal(await reaction.getAttribute('aria-pressed'), 'false');
      for (const pressed of ['true', 'false']) {
        await reaction.click();
        assert.equal(await reaction.getAttribute('aria-pressed'), pressed);
      }
      // Stories stay available even when every distracting Facebook section is hidden.
      await toggleAll.click();
      await $('#example .fb-stories button[data-story]').first().click();
      assert(await $('#viewer').evaluate(el => el instanceof HTMLDialogElement && el.open));
      await $('#viewer img').first().evaluate(img => img.decode());
      await page.keyboard.press('Escape');
      await $('#viewer').waitFor({ state: 'hidden' });
      await checkFilters('facebook', [0, 1, 2]);
    });

    await test('Manifesto follows FAQ on every page and links to the demo', async () => {
      for (const file of pages) {
        await open(file);
        const link = $('#nav a[href$="#faq"] + a[href="manifesto.html"]');
        assert.equal(await link.count(), 1, file + ' manifesto navigation order');
        assert.equal((await link.innerText()).trim(), 'VELA Manifesto');
        await link.click();
        await page.waitForURL('**/manifesto.html');
        assert(await $('h1').isVisible());
      }
      await $('main a[href="index.html#features"]').first().click();
      await page.waitForURL('**/index.html#features');
      assert(await $('#example').isVisible());
    });

    await test('FAQ answers and installation shortcut', async () => {
      await open();
      await $('#nav a[href="#faq"]').click();
      const questions = await $('#faq details').all();
      assert(questions.length >= 6);
      for (const question of questions) {
        const summary = question.locator('summary');
        await summary.click();
        assert(await question.locator('p').isVisible());
        await summary.click();
        assert(!await question.locator('p').isVisible());
      }
      await $('#faq details:has([data-show]) summary').click();
      await $('#faq [data-show=install]').click();
      assert(await $('#install').isVisible());
      await page.keyboard.press('Escape');
      await $('#install').waitFor({ state: 'hidden' });
    });

    await test('Donation notice, sharing and demo navigation', async () => {
      await open();
      await $('.top a.donate').click();
      await page.waitForURL('**/donate.html');
      assert.match(await $('.notice').innerText(), /coming soon/i);
      await $('a[href="#help"]').click();
      await $('[data-share]').click();
      const message = await page.evaluate(() => window.copiedText);
      assert.match(message, /VELA/);
      assert.match(message, /free forever/i);
      assert.match(message, /doesn’t collect your data/i);
      assert.match(await $('#help .feedback').innerText(), /copied/i);
      await $('#help a[href="index.html#features"]').click();
      await page.waitForURL('**/index.html#features');
    });

    await test('Privacy, supported languages and current download across the site', async () => {
      for (const file of pages) {
        await open(file);
        assert.doesNotMatch(await $('body').textContent(), /open[ -]source|source code/i);
        const description = await $('meta[name="description"]').getAttribute('content');
        assert.match(description, /free forever/i);
        assert.match(description, /don’t collect your data/i);
        assert.equal(await $('#install a[download]').getAttribute('href'), archive);
        assert.match(await $('#install').textContent(), /Settings → Language/);
        await $('#nav a[href$="#privacy"]').click();
        await page.waitForURL('**/index.html#privacy');
        assert.match(await $('#privacy').innerText(), /don’t collect your data/i);
      }
      const answer = await $('#faq details:has-text("change the language") p').textContent();
      for (const language of ['Brazilian Portuguese', 'English', 'Spanish', 'Italian', 'French', 'German']) {
        assert(answer.includes(language), language);
      }
      assert.match(answer, /automatically/);
      assert.match(answer, /Settings → Language/);
      assert(build.get('/LICENSE.txt').equals(fs.readFileSync(path.join(extension, 'LICENSE.txt'))));
    });

    await test('Mobile menu and navigation', async () => {
      await page.setViewportSize({ width: 390, height: 844 });
      await open();
      assert(!await $('#nav').isVisible());
      await $('.menu').click();
      assert.equal(await $('.menu').getAttribute('aria-expanded'), 'true');
      assert(await $('#nav').isVisible());
      await page.keyboard.press('Escape');
      assert(!await $('#nav').isVisible());
      await $('.menu').click();
      await $('#nav a[href="#faq"]').click();
      await page.waitForURL('**/index.html#faq');
      assert(!await $('#nav').isVisible());
      await $('.menu').click();
      await $('#nav a[href="#privacy"]').click();
      await page.waitForURL('**/index.html#privacy');
      assert(!await $('#nav').isVisible());
      await $('.top .brand').click();
      await page.waitForURL('**/index.html');
      await $('.menu').click();
      await $('#nav a[href="manifesto.html"]').click();
      await page.waitForURL('**/manifesto.html');
      assert(!await $('#nav').isVisible());
    });

    await test('All six feeds fit a narrow phone and remain usable after hiding distractions', async () => {
      await page.setViewportSize({ width: 360, height: 800 });
      await open();
      for (const [id, count] of Object.entries(filterCounts)) {
        await selectSite(id);
        for (const hide of [false, true]) {
          if (hide) await toggleAll.click();
          await checkFilters(id, hide ? Array.from({ length: count }, (_, n) => n) : []);
          const layout = await preview.evaluate(el => ({
            overflow: el.scrollWidth - el.clientWidth,
            content: [...el.querySelectorAll('button[data-story]')].some(b => b.getClientRects().length > 0),
          }));
          assert(layout.overflow <= 1, id + ' overflows by ' + layout.overflow + 'px');
          assert(layout.content, id + ' should keep accessible content');
        }
      }
    });

    await test('Panorama is the tab icon and site headers show only the wordmark', async () => {
      const sizes = [16, 32, 48, 128];
      const icons = new Map(sizes.map(size =>
        [size, fs.readFileSync(path.join(extension, 'assets', 'vela' + size + '.png'))]));
      const ico = build.get('/favicon.ico');
      assert(ico, 'Missing /favicon.ico');
      // ICO header followed by one 16-byte directory entry per image, in any order.
      assert.deepEqual([...ico.subarray(0, 6)], [0, 0, 1, 0, sizes.length, 0]);
      const records = [];
      for (let i = 0; i < sizes.length; i++) {
        const entry = 6 + 16 * i;
        const size = ico[entry];
        const length = ico.readUInt32LE(entry + 8);
        const offset = ico.readUInt32LE(entry + 12);
        assert.equal(ico[entry + 1], size, 'ICO height must match width');
        assert(offset >= 6 + 16 * sizes.length && offset + length <= ico.length, 'Invalid ICO image bounds');
        assert(icons.get(size)?.equals(ico.subarray(offset, offset + length)), 'ICO PNG mismatch at ' + size);
        records.push(size);
      }
      assert.deepEqual(records.sort((a, b) => a - b), sizes);

      for (const file of pages) {
        await open(file);
        const modes = new Set();
        for (let i = 0; i < 2; i++) {
          const mode = await $('html').getAttribute('data-theme') || 'day';
          modes.add(mode);
          for (const size of [16, 32]) {
            const png = icons.get(size);
            const hash = createHash('sha256').update(png).digest('hex').slice(0, 12);
            const link = $(`link[rel="icon"][sizes="${size}x${size}"]`);
            const href = await link.getAttribute('href');
            assert.equal(href, `assets/vela-panorama-${size}-${hash}.png`, file + ' ' + mode);
            assert(build.get('/' + href)?.equals(png), file + ' ' + mode + ' PNG mismatch at ' + size);
          }
          assert.equal(await $('.top .brand > *').count(), 1);
          assert.equal(await $('.top .brand img').getAttribute('src'), 'assets/wordmark.svg');
          assert.equal(await $('body img[src*="vela16"], body img[src*="vela32"], body img[src*="panorama"], .focus-mark').count(), 0);
          await $('.theme').click();
        }
        assert.deepEqual(modes, new Set(['day', 'night']), file + ' favicon themes');
      }
    });

    await test('Footer dialog links on all pages', async () => {
      for (const file of pages) {
        await open(file);
        for (const id of ['install', 'mobile']) {
          await $('footer [data-show=' + id + ']').click();
          assert(await $('#' + id).isVisible());
          await page.mouse.click(2, 2);
          await $('#' + id).waitFor({ state: 'hidden' });
        }
      }
    });

    await test('Home artwork loads in both themes and keeps the intro and actions clear', async () => {
      const sizes = [[320, 568], [390, 844], [768, 1024], [1024, 768], [1440, 900],
        [1920, 1080], [2560, 1000]];
      await open();
      const night = () => $('html').evaluate(el => el.dataset.theme === 'night');
      const originalTheme = await night();
      const originalSize = page.viewportSize();
      try {
        for (const theme of ['day', 'night']) {
          if (await night() !== (theme === 'night')) await $('.theme').click();
          const lake = $('.home .scene .lake' + (theme === 'night' ? '.night' : ':not(.night)'));
          for (const [width, height] of sizes) {
            const label = theme + ' ' + width + '×' + height;
            await page.setViewportSize({ width, height });
            const src = await lake.evaluate(el => {
              const style = getComputedStyle(el);
              if (!el.getClientRects().length || Number(style.opacity) === 0) return null;
              return style.backgroundImage.match(/url\("([^"]*focus-[^"]+)"\)/)?.[1];
            });
            assert(src, label + ' missing background');
            await page.evaluate(async url => {
              const image = new Image();
              image.src = url;
              await image.decode();
            }, src);
            const overlaps = await $('.home .intro').evaluate(el => {
              const a = el.getBoundingClientRect();
              return ['.home .top', '.home .boat'].filter(selector => {
                const b = document.querySelector(selector).getBoundingClientRect();
                return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
              });
            });
            assert.deepEqual(overlaps, [], label + ' intro overlap');
            // Trial clicks scroll below-the-fold buttons into view and hit-test
            // them without opening the installation or mobile dialogs.
            for (const id of ['install', 'mobile']) {
              await $('.home .actions [data-show=' + id + ']').click({ trial: true });
            }
          }
        }
      } finally {
        await page.setViewportSize(originalSize);
        if (await night() !== originalTheme) await $('.theme').click();
      }
    });

    await test('Responsive layouts and dialog widths', async () => {
      const sizes = [[320, 568], [360, 800], [390, 844], [430, 932], [620, 900], [760, 700],
        [761, 768], [768, 1024], [981, 780], [1024, 768], [1366, 768], [1440, 900], [2240, 900]];
      for (const file of pages) {
        await open(file);
        for (const [width, height] of sizes) {
          await page.setViewportSize({ width, height });
          const issues = await page.evaluate(() => {
            const rect = selector => document.querySelector(selector)?.getBoundingClientRect();
            const found = [];
            if (document.documentElement.scrollWidth > innerWidth) found.push('page overflow');
            if (rect('#nav').right > rect('.nav-actions').left) found.push('header controls overlap');
            if (rect('.intro')?.top < rect('.top').bottom) found.push('header above intro');
            return found;
          });
          for (const issue of issues) errors.push(file + ' ' + width + ': ' + issue);
          if (width === 320 && file === 'index.html') {
            for (const id of ['install', 'mobile']) {
              await $('.hero [data-show=' + id + ']').click();
              if (await $('dialog[open] .sheet').evaluate(el => el.scrollWidth > el.clientWidth)) {
                errors.push(id + ' dialog overflows at 320px');
              }
              await $('dialog[open] .close').click();
            }
          }
        }
      }
      assert.deepEqual(errors, []);
    });
  } finally {
    await browser?.close();
    server.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
