export default async function (run) {
  const filters = { reels: true, suggestions: true, explore: true };
  await run('instagram', '/', filters, `
    <nav>
      <a id="reels" href="/reels/">Reels</a>
      <a id="explore" href="/explore/">Explorar</a>
      <button id="search"><svg aria-label="Pesquisar"></svg></button>
      <a id="inbox" href="/direct/inbox/">Mensagens</a>
    </nav>
    <main>
      <a id="story" href="/stories/ana/">Story</a>
      <article id="photo"><a href="/reels/audio/23/">Trilha</a><img alt="Foto"><span>Suggested for you</span></article>
      <article id="carousel"><video></video><span>Uma publicação em vídeo</span></article>
      <article id="reel"><a href="/ana/reel/XYZ/">Assistir</a><video></video></article>
      <article id="icon"><svg aria-label="Reel"></svg><video></video></article>
      <article id="pt"><header><span>Sugestão para você</span></header><img alt="PT"></article>
      <article id="de"><span>Für dich vorgeschlagen</span><img alt="DE"></article>
      <article id="en"><span>Because you follow Ana</span><img alt="EN"></article>
    </main>
    <aside>
      <a id="switch" href="/me/">Minha conta</a>
      <section id="accounts">
        <div><span>Sugestões para você</span><a href="/explore/people/">Ver tudo</a></div>
        <div><a href="/joao/">João</a><button>Seguir</button></div>
      </section>
    </aside>
  `, async (page, assert) => {
    for (const id of ['reels', 'explore', 'reel', 'icon', 'pt', 'en', 'de', 'accounts']) {
      assert.equal(await page.locator('#' + id).isVisible(), false, id);
    }
    for (const id of ['photo', 'carousel', 'story', 'search', 'inbox', 'switch']) {
      assert.equal(await page.locator('#' + id).isVisible(), true, id);
    }
    await page.evaluate(() => {
      document.querySelector('#pt span').textContent = 'Ana';
      document.querySelector('main').insertAdjacentHTML('beforeend', '<article id="late"><span>Suggested for you</span></article>');
    });
    await page.waitForTimeout(500);
    assert.equal(await page.locator('#late').isVisible(), false);
    assert.equal(await page.locator('#pt').isVisible(), true);
  });

  await run('instagram', '/', { feed: true }, `
    <main>
      <a id="story" href="/stories/ana/">Story</a>
      <article id="post">Foto de Ana</article>
      <div role="dialog"><article id="dialog">Publicação aberta</article></div>
    </main>
    <nav><a id="reels" href="/reels/">Reels</a></nav>
  `, async (page, assert) => {
    assert.equal(await page.locator('#post').isVisible(), false);
    for (const id of ['story', 'dialog', 'reels']) {
      assert.equal(await page.locator('#' + id).isVisible(), true);
    }
    await page.evaluate(() => history.pushState({}, '', '/ana/'));
    await page.waitForTimeout(500);
    assert.equal(await page.locator('#post').isVisible(), true);
  });

  await run('instagram', '/ana/', { ...filters, feed: true }, `
    <main>
      <a id="tab" href="/ana/reels/">Reels</a>
      <article>
        <a id="photo" href="/ana/p/ABC/">Foto</a>
        <a id="reel" href="https://www.instagram.com/reel/ID/?foo=1">Reel</a>
      </article>
    </main>
  `, async (page, assert) => {
    assert.equal(await page.locator('#tab').isVisible(), false);
    assert.equal(await page.locator('#reel').isVisible(), false);
    assert.equal(await page.locator('#photo').isVisible(), true);
    const visit = async (path, blocked) => {
      await page.evaluate(next => history.pushState({}, '', next), path);
      await page.waitForTimeout(500);
      assert.equal(await page.locator('#vela-blocked').isVisible(), blocked, path);
    };
    await visit('/explore/?hl=pt-br', true);
    await visit('/explore/search/keyword/?q=gatos', false);
    await visit('/explore/tags/pets/', false);
    await visit('/reel/XYZ/', true);
    await visit('/stories/ana/123/', false);
    assert.equal(await page.locator('#reel').isVisible(), true);
    await visit('/ana/reels/', true);
    await visit('/direct/t/123/', false);
    assert.equal(await page.locator('#reel').isVisible(), true);
  });

  const posts = Array.from({ length: 64 }, (_, n) => `
    <article id="post-${n}">
      <header><span>Ana</span></header>
      <a href="/p/${n}/">Foto ${n}</a>
      <span class="caption">Legenda</span>
    </article>`).join('');

  await run('instagram', '/', filters, `
    <style>body { margin: 0 } article { height: 160px }</style>
    <main>
      <a id="stories" href="/stories/ana/">Stories</a>
      <article id="clip"><a href="/reel/1/">Reel</a></article>
      <article id="ad"><header><span>Sugestão para você</span></header></article>
      ${posts}
      <div id="end">Carregar mais</div>
    </main>
  `, async (page, assert) => {
    await page.bringToFront();
    await page.locator('#clip').waitFor({ state: 'hidden' });
    await page.locator('#ad').waitFor({ state: 'hidden' });
    const height = await page.evaluate(() => {
      // Keep references to the original browser events so cancellation is
      // checked after dispatch, including listeners installed by the extension.
      window.wheels = [];
      document.addEventListener('wheel', event => window.wheels.push(event), { passive: false });
      const end = document.getElementById('end');
      const loader = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        loader.disconnect();
        const batch = document.createElement('section');
        batch.innerHTML = '<article id="next-ad"><span>Suggested for you</span></article>' +
          '<article id="next-clip"><a href="/reel/2/">Reel</a></article>' +
          '<article><span>Outra foto de Ana</span></article>'.repeat(10) +
          '<article id="last">Última foto</article>';
        end.before(batch);
      });
      loader.observe(end);
      return document.scrollingElement.scrollHeight;
    });

    await page.mouse.move(160, 200);
    await page.mouse.wheel(0, 480);
    await page.waitForFunction(() => document.getElementById('post-0').getBoundingClientRect().bottom < 0);
    assert.equal(await page.locator('#last').count(), 0, 'No forced jump to the end');
    await page.mouse.wheel(0, height);
    await page.locator('#last').waitFor();
    await page.locator('#next-ad').waitFor({ state: 'hidden' });
    await page.locator('#next-clip').waitFor({ state: 'hidden' });
    assert.ok(await page.evaluate(() => document.getElementById('last').getBoundingClientRect().top > innerHeight));
    await page.mouse.wheel(0, height);
    await page.waitForFunction(() => {
      const last = document.getElementById('last').getBoundingClientRect();
      return last.height > 0 && last.top >= 0 && last.bottom <= innerHeight;
    });
    await page.mouse.wheel(0, -2 * height);
    await page.waitForFunction(() => scrollY === 0);
    assert.equal(await page.locator('#stories').isVisible(), true);
    assert.equal(await page.locator('article[id^="post-"]:visible').count(), 64);
    assert.equal(await page.locator('#clip:visible, #ad:visible').count(), 0, 'Previous blocks stay in effect');
    const directions = await page.evaluate(() => window.wheels.map(event =>
      event.isTrusted && !event.defaultPrevented ? Math.sign(event.deltaY) : 0));
    assert.deepEqual(directions, [1, 1, 1, -1], 'Native wheel events reach the feed in both directions');
  });

  await run('instagram', '/', { reels: true, suggestions: true }, `
    <main>
      ${posts}
      <article id="slot"><header><span>Ana</span></header>Foto</article>
      <article id="media"><a href="/p/abc/">Foto</a></article>
    </main>
  `, async (page, assert, popup) => {
    // Page scripts and extension scripts have separate DOM wrappers. Count
    // broad queries in VELA's isolated world only, never Playwright's locators.
    const cdp = await page.context().newCDPSession(page);
    const worlds = [];
    cdp.on('Runtime.executionContextCreated', ({ context }) => worlds.push(context));
    await cdp.send('Runtime.enable');
    const world = worlds.find(ctx => popup.url().startsWith(ctx.origin + '/'));
    assert.ok(world, 'VELA content script loaded');
    const evaluate = async expression => {
      const { result, exceptionDetails } = await cdp.send('Runtime.evaluate', {
        contextId: world.id, expression, returnByValue: true,
      });
      assert.ok(!exceptionDetails, result.description);
      return result.value;
    };
    const installProbe = () => {
      const scans = globalThis.wideQueries = [];
      const count = document.querySelectorAll('.caption').length;
      for (const root of [document, document.documentElement, document.body, document.querySelector('main')]) {
        const query = root.querySelectorAll;
        root.querySelectorAll = function (selector) {
          const matches = query.call(this, selector);
          if (matches.length >= count) scans.push(selector);
          return matches;
        };
      }
      document.querySelectorAll('article');
      return scans.pop();
    };
    assert.equal(await evaluate(`(${installProbe})()`), 'article', 'Probe sees a full feed query');

    // Force separate mutation batches without relying on fixed delays. Each
    // batch must finish filtering the same two recycled nodes before the next.
    for (const hidden of [true, false, true, false]) {
      await page.evaluate(hidden => {
        const caption = document.querySelector('#post-40 .caption').firstChild;
        for (let n = 0; n < 100; n++) caption.data = (hidden ? 'Legenda nova ' : 'Legenda anterior ') + n;
        document.querySelector('#slot span').firstChild.data = hidden ? 'Suggested for you' : 'Ana';
        document.querySelector('#media a').href = hidden ? '/reel/xyz/' : '/p/xyz/';
        if (hidden) {
          document.querySelector('main').insertAdjacentHTML('beforeend',
            '<article class="new"><header><span>Nora</span></header>Mais uma foto</article>');
        }
      }, hidden);
      for (const id of ['slot', 'media']) {
        await page.locator('#' + id).waitFor({ state: hidden ? 'hidden' : 'visible' });
      }
    }
    assert.equal(await page.locator('article.new:visible').count(), 2);
    assert.equal(await page.locator('#post-40').isVisible(), true);
    const scans = await evaluate('globalThis.wideQueries');
    await cdp.detach();
    assert.deepEqual(scans, [], 'Caption edits and new posts must not rescan the entire feed');
  });
}
