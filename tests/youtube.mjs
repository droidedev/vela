export default async function youtubeTests(run) {
  async function check(page, assert, hidden, visible) {
    for (const id of [...hidden, ...visible]) {
      const element = page.locator('#' + id);
      assert.equal(await element.count(), 1, 'Keep #' + id + ' in the document');
      assert.equal(await element.isVisible(), visible.includes(id), 'Visibility of #' + id);
    }
  }

  await run('youtube', '/', { home: true }, `
    <header><input id="search"><a id="sub-link" href="/feed/subscriptions">Subscriptions</a></header>
    <ytd-browse page-subtype="home"><div id="home">Suggested</div></ytd-browse>
    <ytm-browse tab-identifier="FEwhat_to_watch"><div id="mobile">Suggested</div></ytm-browse>
    <ytd-browse page-subtype="subscriptions"><ytd-rich-grid-renderer id="subs">Active</ytd-rich-grid-renderer></ytd-browse>
    <ytm-rich-grid-renderer id="unmarked">Mobile grid</ytm-rich-grid-renderer>
  `, async (page, assert) => {
    await check(page, assert, ['home', 'mobile', 'unmarked'], ['subs', 'sub-link', 'search']);
    await page.evaluate(() => history.pushState({}, '', '/feed/subscriptions'));
    await page.waitForTimeout(500);
    await check(page, assert, [], ['subs', 'unmarked']);
  });

  await run('youtube', '/feed/subscriptions', { shorts: true }, `
    <ytd-guide-entry-renderer id="nav"><a title="Shorts">Shorts</a></ytd-guide-entry-renderer>
    <ytm-pivot-bar-item-renderer id="bottom"><button class="pivot-shorts">Shorts</button></ytm-pivot-bar-item-renderer>
    <yt-tab-shape id="tab" tab-title="Shorts">Vídeos curtos</yt-tab-shape>
    <yt-chip-cloud-chip-renderer id="chip"><button>Shorts</button></yt-chip-cloud-chip-renderer>
    <ytd-rich-section-renderer id="shelf">Section <ytd-rich-shelf-renderer is-shorts>Shorts</ytd-rich-shelf-renderer></ytd-rich-section-renderer>
    <ytd-video-renderer id="result"><a href="/shorts/abc">Short</a> title</ytd-video-renderer>
    <yt-lockup-view-model id="lockup"><a href="https://www.youtube.com/shorts/123">Short</a> title</yt-lockup-view-model>
    <ytm-video-with-context-renderer id="badge">Video <span data-style="SHORTS">0:12</span></ytm-video-with-context-renderer>
    <grid-shelf-view-model id="grid">Shorts <ytm-shorts-lockup-view-model-v2>Clip</ytm-shorts-lockup-view-model-v2></grid-shelf-view-model>
    <ytd-video-renderer id="long"><a href="/watch?v=abc">Long</a><p id="description-text"><a href="/shorts/a">Excerpt</a></p></ytd-video-renderer>
    <a id="tag" href="/hashtag/shorts">Tag</a>
  `, async (page, assert) => {
    await check(page, assert, ['nav', 'bottom', 'tab', 'chip', 'shelf', 'result', 'lockup', 'badge', 'grid'], ['long', 'tag']);
    // YouTube recycles existing cards and inserts new ones during infinite scroll.
    await page.evaluate(() => {
      document.querySelector('#result a').setAttribute('href', '/watch?v=new');
      document.body.insertAdjacentHTML('beforeend', '<ytd-reel-shelf-renderer id="late">More</ytd-reel-shelf-renderer>');
    });
    await check(page, assert, ['late'], ['result']);
    await page.evaluate(() => history.pushState({}, '', '/@somebody/shorts'));
    await page.waitForSelector('#vela-blocked', { state: 'attached', timeout: 2000 });
    await page.evaluate(() => history.pushState({}, '', '/watch?v=abc'));
    await page.waitForSelector('#vela-blocked', { state: 'hidden', timeout: 2000 });
    await check(page, assert, ['late'], ['long']);
  });

  await run('youtube', '/shorts/abc?feature=share', { shorts: true }, '<video></video>', async (page, assert) => {
    assert.equal(await page.locator('#vela-blocked').count(), 1);
    assert.ok(await page.getByRole('dialog', { name: 'VELA · Shorts hidden' }).isVisible());
  });

  await run('youtube', '/watch?v=abc&list=xyz', { related: true, endscreen: true }, `
    <main>
      <button id="play">Play</button>
      <div id="thumb" class="ytp-modern-videowall-still">Next</div>
      <div id="endcard" class="ytp-ce-element">More</div>
      <button id="cancel" class="ytp-autonav-endscreen-cancel-button">Cancel</button>
      <ytd-comments id="comments">Comment</ytd-comments>
    </main>
    <div id="secondary">
      <ytd-live-chat-frame id="chat">Live</ytd-live-chat-frame>
      <div id="related">
        <ytd-playlist-panel-renderer><yt-lockup-view-model id="list">Chosen playlist</yt-lockup-view-model></ytd-playlist-panel-renderer>
        <ytd-watch-next-secondary-results-renderer id="more">Suggested</ytd-watch-next-secondary-results-renderer>
        <yt-lockup-view-model id="recommendation">Similar</yt-lockup-view-model>
      </div>
    </div>
    <ytm-item-section-renderer section-identifier="related-items" id="related-mobile">Similar</ytm-item-section-renderer>
  `, async (page, assert) => {
    await check(page, assert, ['thumb', 'endcard', 'more', 'recommendation', 'related-mobile'], ['play', 'cancel', 'comments', 'chat', 'list']);
  });

  await run('youtube', '/results?search_query=shorts', { search: true }, `
    <ytd-search>
      <ytd-video-renderer id="normal">People also watched</ytd-video-renderer>
      <ytd-shelf-renderer id="pt"><span id="title">Para você</span> Other</ytd-shelf-renderer>
      <ytm-horizontal-card-list-renderer id="de"><h2>Ähnliche Suchanfragen</h2> Other</ytm-horizontal-card-list-renderer>
      <grid-shelf-view-model id="en"><div role="heading">People also watched</div> Other</grid-shelf-view-model>
      <ytd-shelf-renderer id="channel"><h2>Latest from channel</h2> Relevant</ytd-shelf-renderer>
      <ytd-reel-shelf-renderer id="clips"><a href="/shorts/123">Shorts</a></ytd-reel-shelf-renderer>
    </ytd-search>
  `, async (page, assert) => {
    await check(page, assert, ['pt', 'de', 'en'], ['normal', 'channel', 'clips']);
  });
}
