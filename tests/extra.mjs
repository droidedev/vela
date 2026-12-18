import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const boatMotion = popup => popup.locator('#scene .boat').evaluate(el => getComputedStyle(el).animationName);

async function checkEnglishPopup(popup) {
  const home = popup.url();
  assert.equal(await popup.locator('html').getAttribute('lang'), 'en');
  await popup.getByRole('switch', { name: 'Focus Mode', checked: true }).waitFor();
  assert.equal(await popup.locator('#summary').textContent(), '8 active filters across 2 apps');
  assert.equal(await popup.getByRole('status').textContent(), 'Saved locally');

  // Use the accessible names rather than internal IDs to navigate every site.
  const filters = {
    Instagram: 'Suggestions', YouTube: 'Related videos', TikTok: 'For You',
    X: 'Trends', Facebook: 'Home feed', Reddit: 'Suggested communities',
  };
  for (const [site, name] of Object.entries(filters)) {
    await popup.getByRole('button', { name: 'Configure ' + site, exact: true }).click();
    assert.ok(await popup.getByRole('switch', { name, exact: true }).isVisible(), site + ' — ' + name);
    await popup.getByRole('button', { name: 'Apps', exact: true }).click();
  }

  await popup.getByRole('button', { name: /^Open source/ }).click();
  const link = popup.getByRole('link', { name: /^View source code/ });
  const href = await link.getAttribute('href');
  await popup.goto(new URL(href, home).href);
  assert.equal(await popup.locator('html').getAttribute('lang'), 'en');
  assert.equal(await popup.locator('h1').textContent(), 'Source code');
  await popup.getByRole('navigation', { name: 'Files' }).getByRole('link', { name: 'manifest.json' }).waitFor();
  await popup.goto(home);
}

async function checkLandscape(url) {
  // Playwright's clock affects the whole context. Keep it off the shared
  // fixture tabs and use a non-integer UTC offset to catch UTC-based logic.
  const extension = fileURLToPath(new URL('../extension', import.meta.url));
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium', headless: true, chromiumSandbox: true, timezoneId: 'Asia/Kathmandu',
    args: ['--disable-extensions-except=' + extension, '--load-extension=' + extension,
      '--disable-background-networking', '--host-resolver-rules=MAP * ~NOTFOUND'],
  });
  try {
    const popup = context.pages()[0] || await context.newPage();
    popup.setDefaultTimeout(4000);
    const scene = popup.locator('#scene');
    const artwork = () => scene.evaluate(async el => {
      const sheet = new Image();
      sheet.src = getComputedStyle(el).backgroundImage.match(/url\("(.*)"\)/)[1];
      await sheet.decode();
      return [new URL(sheet.src).pathname, sheet.naturalWidth, sheet.naturalHeight];
    });
    const hour = hh => Date.parse('2026-03-05T' + hh + ':00:00+05:45');
    await popup.clock.install({ time: hour('00') });
    await popup.clock.pauseAt(hour('01'));
    const transitions = [
      ['05', 'night', 'dawn'], ['08', 'dawn', 'morning'], ['11', 'morning', 'noon'],
      ['16', 'noon', 'afternoon'], ['18', 'afternoon', 'sunset'], ['20', 'sunset', 'night'],
    ];
    for (const [hh, before, after] of transitions) {
      await popup.clock.setSystemTime(hour(hh) - 5000);
      await popup.goto(url);
      assert.equal(await scene.getAttribute('data-period'), before, 'Opened just before ' + hh + ':00 local');
      await popup.clock.runFor(6000);
      assert.equal(await scene.getAttribute('data-period'), after, 'Still open at ' + hh + ':00 local');
      const sheet = await artwork();
      assert.deepEqual(sheet, ['/assets/scenes/' + after + '.png', 182, 232]);
      if (after === 'noon') {
        await popup.click('#theme');
        assert.equal(await popup.locator('html.dark').count(), 1);
        assert.equal(await scene.getAttribute('data-period'), 'noon');
        assert.deepEqual(await artwork(), sheet, 'Dark UI should keep the daytime landscape');
      }
    }
    console.log('Verified all six local landscape transitions in an isolated popup.');
  } finally {
    await context.close();
  }
}

export default async function (run, suitePopup) {
  await checkEnglishPopup(suitePopup);
  await run('instagram', '/explore/', { explore: true }, '<h1>Explore</h1>', async (page, assert, popup) => {
    const dialog = page.locator('#vela-blocked');
    await dialog.waitFor();
    assert.equal(await dialog.getAttribute('lang'), 'en');
    assert.equal(await dialog.getAttribute('aria-label'), 'VELA · Explore hidden');
    await popup.bringToFront();
    await popup.click('#brand');
    await popup.click('#theme');
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#vela-blocked')).colorScheme === 'dark');
    await popup.emulateMedia({ reducedMotion: 'no-preference' });
    assert.equal(await popup.locator('#scene.motion').count(), 1, 'Motion defaults to on');
    assert.equal(await boatMotion(popup), 'bob');
    try {
      await popup.emulateMedia({ reducedMotion: 'reduce' });
      assert.equal(await boatMotion(popup), 'none');
    } finally {
      await popup.emulateMedia({ reducedMotion: 'no-preference' });
    }
    assert.equal(await boatMotion(popup), 'bob', 'Reduced motion must not overwrite the saved choice');
    await popup.click('[data-switch="enabled"]');
    assert.equal(await popup.locator('#summary').textContent(), 'All filters paused');
    await dialog.waitFor({state:'detached'});
    await page.locator('h1').waitFor();
  });

  async function visit(page, path, blocked) {
    await page.evaluate(next => history.pushState({}, '', next), path);
    await page.locator('#vela-blocked').waitFor({ state: blocked ? 'visible' : 'detached' });
  }

  async function check(page, assert, hidden, visible) {
    for (const id of [...hidden, ...visible]) {
      const item = page.locator('#' + id);
      assert.equal(await item.count(), 1, 'Preserve #' + id);
      await item.waitFor({ state: visible.includes(id) ? 'visible' : 'hidden' });
    }
  }

  await run('tiktok', '/following', { forYou: true, explore: true, suggestions: true }, `
    <nav>
      <a id="home" href="/">Para você</a>
      <a id="explore" href="/explore">Explorar</a>
      <a id="following" href="/following">Seguindo</a>
      <a id="messages" href="/messages">Mensagens</a>
    </nav>
    <aside>
      <section id="suggestions"><h2>Contas sugeridas</h2><a href="/@ana">Ana</a></section>
      <div id="more" data-e2e="suggest-accounts">Suggested accounts</div>
      <div id="friends" data-e2e="following-accounts">Amigos</div>
    </aside>
    <main><a id="clip" href="/@ana/video/123">Vídeo escolhido</a></main>
  `, async (page, assert) => {
    await check(page, assert, ['home', 'explore', 'suggestions', 'more'], ['following', 'messages', 'friends', 'clip']);
    await visit(page, '/', true);
    await visit(page, '/messages', false);
    await visit(page, '/foryou/?lang=pt-BR', true);
    await visit(page, '/@ana/video/123', false);
    await visit(page, '/explore/trending', true);
    await visit(page, '/search?q=Ana', false);
    assert.equal(await page.locator('#clip').isVisible(), true);
  });

  await run('reddit', '/', { popular: true, suggestions: true }, `
    <nav><a id="popular" href="/r/popular/">Popular</a><a id="all" href="/r/all">All</a></nav>
    <shreddit-community-recommendations id="sidebar">More communities</shreddit-community-recommendations>
    <main>
      <article id="suggested"><shreddit-post is-recommended>Suggested</shreddit-post></article>
      <shreddit-post id="similar" recommendation-type="similar">Similar</shreddit-post>
      <shreddit-post id="pt"><span slot="feed-context">Porque você visitou r/filmes</span></shreddit-post>
      <shreddit-post id="organic" is-recommended="false" recommendation-type="organic">Normal</shreddit-post>
      <shreddit-post id="chosen" recommendation-type="subscribed">Recommended for you</shreddit-post>
    </main>
  `, async (page, assert) => {
    await check(page, assert, ['popular', 'all', 'sidebar', 'suggested', 'similar', 'pt'], ['organic', 'chosen']);
    await visit(page, '/r/popular/top/?t=day', true);
    await visit(page, '/r/popular/comments/abc/post/', false);
    await visit(page, '/r/all/', true);
    await visit(page, '/r/allthings/', false);
    assert.equal(await page.locator('#suggested').isVisible(), true);
  });

  await run('reddit', '/hot/', { feed: true }, `
    <nav><a id="popular" href="/r/popular/">Popular</a><input id="query"></nav>
    <main><shreddit-feed id="feed"><shreddit-post>Post</shreddit-post></shreddit-feed></main>
  `, async (page, assert) => {
    await check(page, assert, ['feed'], ['query', 'popular']);
    await visit(page, '/r/filmes/', false);
    await check(page, assert, [], ['feed']);
  });

  await run('instagram', '/', { reels: true, explore: true }, `
    <nav><a id="explore" href="/explore/">Explorar</a></nav>
    <main>
      <a id="story" href="/stories/ana/">Story</a>
      <article id="reel"><a href="/reel/123/">Reel</a></article>
      <article id="suggested"><header><span>Sugestão para você</span></header>Foto</article>
    </main>
  `, async (page, assert, popup) => {
    const sw = key => popup.locator('[data-switch="' + key + '"]');
    await page.bringToFront();
    const site = await popup.evaluate(async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      return chrome.tabs.sendMessage(tab.id, 'vela:site', { frameId: 0 });
    });
    assert.equal(site, 'instagram');
    // Reopen while the fixture is active. The popup should go straight to its filters.
    await popup.reload();
    await sw('instagram.reels').waitFor();
    await popup.bringToFront();
    await check(page, assert, ['reel', 'explore'], ['story', 'suggested']);
    await sw('instagram.reels').click();
    await sw('instagram.suggestions').click();
    await check(page, assert, ['suggested', 'explore'], ['reel', 'story']);
    await popup.locator('#back').click();
    await sw('enabled').click();
    await check(page, assert, [], ['suggested', 'explore', 'reel', 'story']);
    await popup.locator('[data-site="instagram"]').click();
    await popup.getByRole('button', { name: 'Resume Focus Mode' }).click();
    await check(page, assert, ['suggested', 'explore'], ['reel', 'story']);
    await sw('instagram').click();
    await check(page, assert, [], ['suggested', 'explore', 'reel', 'story']);
    await sw('instagram').click();
    await check(page, assert, ['suggested', 'explore'], ['reel', 'story']);
    assert.equal(await sw('instagram.reels').getAttribute('aria-checked'), 'false');
    assert.equal(await sw('instagram.suggestions').getAttribute('aria-checked'), 'true');
  });

  await run('youtube', '/watch?v=chosen', { related: true }, `
    <main id="player">Video</main><div id="related">Related</div>
    <a id="clip" href="/shorts/123">Short</a>
  `, async (page, assert, popup) => {
    const preferences = () => popup.evaluate(() => chrome.storage.local.get(['dark', 'autoOpen', 'motion']));
    const motion = popup.getByRole('switch', { name: 'Animate landscape' });
    const chosen = { dark: true, autoOpen: false, motion: false };
    await check(page, assert, ['related'], ['player', 'clip']);
    await popup.bringToFront();
    await popup.getByRole('button', { name: 'Use dark theme' }).click();
    await popup.getByRole('button', { name: 'Settings' }).click();
    await popup.getByRole('switch', { name: 'Show filters for this site' }).click();
    assert.equal(await motion.getAttribute('aria-checked'), 'true');
    await motion.click();
    assert.equal(await motion.getAttribute('aria-checked'), 'false');
    await page.bringToFront();
    await popup.reload();
    await popup.locator('[data-site="youtube"]').waitFor();
    await popup.bringToFront();
    assert.equal(await popup.locator('html.dark').count(), 1);
    assert.deepEqual(await preferences(), chosen);
    assert.equal(await popup.locator('#scene.motion').count(), 0);
    assert.equal(await boatMotion(popup), 'none');
    await popup.locator('#settings').click();
    assert.equal(await motion.getAttribute('aria-checked'), 'false');
    await popup.getByRole('button', { name: 'Restore defaults' }).click();
    await popup.getByRole('button', { name: 'Cancel' }).click();
    assert.deepEqual(await preferences(), chosen);
    await popup.locator('#reset').click();
    await popup.getByRole('button', { name: 'Restore', exact: true }).click();
    await check(page, assert, ['related', 'clip'], ['player']);
    assert.deepEqual(await preferences(), { dark: false, autoOpen: true, motion: true });
    assert.equal(await motion.getAttribute('aria-checked'), 'true');
    assert.equal(await popup.locator('html.dark').count(), 0);
    await popup.locator('#back').click();
    assert.equal(await popup.locator('#scene.motion').count(), 1);
    assert.equal(await boatMotion(popup), 'bob');
  });
  await checkLandscape(suitePopup.url());
}
