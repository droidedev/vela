import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const extension = resolve(fileURLToPath(new URL('../extension/', import.meta.url)));
const suites = ['instagram', 'youtube', 'social', 'extra', 'site-languages', 'localization'];
const requested = process.argv.slice(2).map(file => basename(file, '.mjs'));
for (const name of requested) assert(suites.includes(name), 'Unknown test suite: ' + name);

// An empty profile path gives Playwright a disposable profile. No personal
// accounts, existing browser tabs or live social sites take part in the tests.
const context = await chromium.launchPersistentContext('', {
  channel: 'chromium',
  chromiumSandbox: true,
  headless: true,
  locale: 'en-US',
  args: [
    '--disable-extensions-except=' + extension,
    '--load-extension=' + extension,
    '--disable-background-networking',
    '--host-resolver-rules=MAP * ~NOTFOUND',
  ],
});

try {
  context.setDefaultTimeout(8000);
  await context.route(/^https?:/, route => route.abort());
  const popup = context.pages()[0] || await context.newPage();
  await popup.goto('chrome://extensions/');
  const item = popup.locator('extensions-item').filter({ hasText: 'VELA' });
  const id = await item.getAttribute('id');
  assert.match(id, /^[a-p]{32}$/);

  const errors = [];
  context.on('weberror', event => errors.push(event.error().stack));
  context.on('console', msg => {
    if (msg.type() === 'error' && msg.location().url.startsWith('chrome-extension:')) {
      errors.push(msg.text());
    }
  });
  await popup.goto('chrome-extension://' + id + '/popup/index.html');

  // CSSStyleSheet.replaceSync silently discards invalid selector lists.
  // Check each list independently with Chromium's selector parser.
  const checked = await popup.evaluate(async () => {
    const adapters = {};
    const problems = [];
    VELA.register = (site, adapter) => { adapters[site] = adapter.rules || {}; };
    try {
      for (const entry of chrome.runtime.getManifest().content_scripts) {
        for (const path of entry.js.filter(file => file.startsWith('sites/'))) {
          await import(chrome.runtime.getURL(path));
        }
      }
    } finally {
      delete VELA.register;
    }
    let count = 0;
    for (const [site, rules] of Object.entries(adapters)) {
      for (const [key, css] of Object.entries(rules)) {
        count++;
        if (!(site + '.' + key in VELA.defaults)) problems.push('Unknown option: ' + site + '.' + key);
        try {
          document.querySelector(css);
        } catch (error) {
          problems.push(site + '.' + key + ': ' + error.message);
        }
      }
    }
    return { count, problems, sites: Object.keys(adapters).sort(), expected: Object.keys(VELA.sites).sort() };
  });
  assert.deepEqual(checked.sites, checked.expected);
  assert.deepEqual(checked.problems, []);
  console.log(`Validated ${checked.count} CSS rules across ${checked.sites.length} sites.`);

  let passed = 0;
  let failed = 0;
  async function run(site, path, options, html, check) {
    const url = new URL(path, site === 'x' ? 'https://x.com' : 'https://www.' + site + '.com');
    const label = `${url.host}${url.pathname} [${Object.keys(options).join(', ')}]`;
    const page = await context.newPage();
    try {
      await popup.evaluate(async ({ site, options }) => {
        const filters = VELA.sites[site].filters;
        const patch = { enabled: true, [site]: true };
        for (const key of Object.keys(options)) {
          if (!(key in filters)) throw new Error('Unknown filter: ' + site + '.' + key);
        }
        for (const key of Object.keys(filters)) patch[site + '.' + key] = options[key] ?? false;
        await chrome.storage.local.clear();
        await chrome.storage.local.set(patch);
      }, { site, options });

      // This one navigation is fulfilled locally. All other HTTP requests
      // hit the context-wide abort handler, including subresources.
      await page.route(url.href, route => route.fulfill({
        contentType: 'text/html; charset=utf-8',
        body: '<!doctype html><meta charset="utf-8">' + html,
      }), { times: 1 });
      await page.goto(url.href);
      await page.waitForTimeout(400);
      await check(page, assert, popup);
      assert.deepEqual(errors.splice(0), []);
      passed++;
      console.log('PASS', label);
    } catch (error) {
      failed++;
      console.error('FAIL', label, error, ...errors.splice(0));
    } finally {
      await page.close();
    }
  }

  for (const name of requested.length ? requested : suites) {
    try {
      await popup.evaluate(() => chrome.storage.local.clear());
      await popup.reload();
      const suite = await import('./' + name + '.mjs');
      await suite.default(run, popup);
      assert.deepEqual(errors.splice(0), []);
    } catch (error) {
      failed++;
      console.error('FAIL', name, error, ...errors.splice(0));
    }
  }
  console.log(`${passed} scenarios passed, ${failed} failures.`);
  if (failed) process.exitCode = 1;
} finally {
  await context.close();
}
