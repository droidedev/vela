export default async function (run) {
  await run('facebook', '/', { reels: true, suggestions: true }, `
    <nav><a id="reels" href="/reels/">Reels</a></nav>
    <div role="main">
      <div data-pagelet="Stories"><a id="story" href="/stories/1">Story</a></div>
      <div role="feed">
        <div data-pagelet="FeedUnit_0" id="pt"><span dir="auto">Sugestão para você</span></div>
        <div role="article" id="de"><h2>Für dich vorgeschlagen</h2></div>
        <div role="article" id="en"><h2>People you may know</h2></div>
        <div role="article" id="photo"><div data-ad-preview="message"><span dir="auto">Suggested for you</span></div></div>
        <div role="article" id="clip"><a href="https://www.facebook.com/reel/123">Reel</a></div>
        <div role="article" id="video"><a href="/watch/?v=123">Video</a></div>
      </div>
    </div>
    <div role="log"><a id="message" href="/reel/1">Reel compartilhado</a></div>
  `, async (page, assert) => {
    for (const id of ['pt', 'en', 'de', 'clip', 'reels']) {
      assert.equal(await page.locator('#' + id).isVisible(), false, id);
    }
    for (const id of ['photo', 'story', 'message', 'video']) {
      assert.equal(await page.locator('#' + id).isVisible(), true, id);
    }
    const visit = async (path, blocked) => {
      await page.evaluate(next => history.pushState({}, '', next), path);
      await page.waitForTimeout(500);
      assert.equal(await page.locator('#vela-blocked').isVisible(), blocked, path);
    };
    await visit('/reel/123?ref=share', true);
    await visit('/watch/?v=123', false);
    await visit('/share/r/abc/', true);
    await visit('/messages/t/123', false);
    assert.equal(await page.locator('#clip a').isVisible(), true);
  });

  await run('facebook', '/', { feed: true }, `
    <div role="main">
      <div role="feed">
        <div data-pagelet="Stories" id="stories">Stories</div>
        <div role="article" id="post">Post</div>
      </div>
      <div role="dialog"><div role="article" id="open">Post aberto</div></div>
    </div>
  `, async (page, assert) => {
    assert.equal(await page.locator('#post').isVisible(), false);
    assert.equal(await page.locator('#stories').isVisible(), true);
    assert.equal(await page.locator('#open').isVisible(), true);
    await page.evaluate(() => history.pushState({}, '', '/groups/123/'));
    await page.waitForTimeout(500);
    assert.equal(await page.locator('#post').isVisible(), true);
  });

  await run('x', '/home', { forYou: true, suggestions: true, trends: true }, `
    <main data-testid="primaryColumn">
      <nav role="tablist">
        <button role="tab" id="for-you" aria-selected="true">Para você</button>
        <button role="tab" id="following" aria-selected="false">Seguindo</button>
      </nav>
      <div data-testid="tweetTextarea_0" id="new">Postar</div>
      <section role="region">
        <div data-testid="cellInnerDiv" id="post"><article>Post</article></div>
        <div data-testid="cellInnerDiv" id="heading"><h2>Quem seguir</h2></div>
        <div data-testid="cellInnerDiv"><div data-testid="UserCell" id="user">Pessoa</div></div>
      </section>
    </main>
    <div data-testid="sidebarColumn">
      <input id="search" type="search">
      <aside id="follow"><div data-testid="UserCell">Ana</div></aside>
      <section id="trends"><div data-testid="trend">Trends</div></section>
    </div>
  `, async (page, assert) => {
    for (const id of ['post', 'follow', 'trends']) {
      assert.equal(await page.locator('#' + id).isVisible(), false, id);
    }
    for (const id of ['following', 'new', 'search']) {
      assert.equal(await page.locator('#' + id).isVisible(), true, id);
    }
    await page.evaluate(() => {
      document.querySelector('#for-you').setAttribute('aria-selected', 'false');
      document.querySelector('#following').setAttribute('aria-selected', 'true');
    });
    await page.waitForTimeout(500);
    assert.equal(await page.locator('#post').isVisible(), true);
    assert.equal(await page.locator('#heading').isVisible(), false);
    assert.equal(await page.locator('#user').isVisible(), false);
    await page.evaluate(() => history.pushState({}, '', '/search?q=Ana&f=user'));
    await page.waitForTimeout(500);
    assert.equal(await page.locator('#user').isVisible(), true);
  });

  await run('x', '/explore', { explore: true }, `
    <main data-testid="primaryColumn">
      <input type="search" id="query" data-testid="SearchBox_Search_Input">
      <div role="listbox"><div data-testid="cellInnerDiv" id="result">Ana</div></div>
      <section role="region"><div data-testid="cellInnerDiv" id="timeline">For You</div></section>
    </main>
  `, async (page, assert) => {
    assert.equal(await page.locator('#query').isVisible(), true);
    assert.equal(await page.locator('#result').isVisible(), true);
    assert.equal(await page.locator('#timeline').isVisible(), false);
    await page.evaluate(() => history.pushState({}, '', '/search?q=Ana'));
    await page.waitForTimeout(500);
    assert.equal(await page.locator('#timeline').isVisible(), true);
  });
}
