// Start the unpacked extension in a separate, disposable Chrome for Testing profile.
const path = require('node:path');
const assert = require('node:assert/strict');
const playwright = require.resolve('playwright', { paths: [__dirname, path.dirname(process.execPath)] });
const { chromium } = require(playwright);
const extension = path.resolve(__dirname, '../extension');
const verify = process.argv.includes('--verify');

async function start() {
  const browser = await chromium.launchPersistentContext('', {
    channel: 'chromium', headless: verify, chromiumSandbox: true, viewport: null,
    args: ['--disable-extensions-except=' + extension, '--load-extension=' + extension],
  });
  const tab = browser.pages()[0];
  try {
    tab.setDefaultTimeout(7500);
    await tab.goto('chrome://extensions/');
    const item = tab.locator('extensions-item').filter({ hasText: 'VELA' });
    const id = await item.getAttribute('id');
    await tab.goto('chrome-extension://' + id + '/popup/index.html');
    await tab.locator('#scene').waitFor();
    assert.equal(await tab.locator('[data-site]').count(), 6);
    if (verify) {
      console.log(await tab.title(), 'OK');
      await browser.close();
    }
  } catch (error) {
    await browser.close();
    throw error;
  }
}
start().catch(error => { console.error(error); process.exitCode = 1; });
