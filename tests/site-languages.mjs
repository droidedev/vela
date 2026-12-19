// Mix site languages on each page. Detection must never depend on the popup locale.
export default async function (run) {
  function check(hidden, visible) {
    return async (page, assert) => {
      for (const id of [...hidden, ...visible]) {
        const element = page.locator('#' + id);
        assert.equal(await element.count(), 1, 'Keep #' + id + ' in the document');
        assert.equal(await element.isVisible(), visible.includes(id), 'Visibility of #' + id);
      }
    };
  }

  await run('instagram', '/', { suggestions: true, explore: true, reels: true }, `
    <nav>
      <button id="esplora"><svg aria-label="Esplora"></svg></button>
      <button id="explorer"><svg aria-label="Explorer"></svg></button>
      <button id="inbox"><svg aria-label="Messages"></svg></button>
    </nav>
    <main>
      <article id="es"><span>Sugerencias para ti</span></article>
      <article id="it"><span>Post suggeriti</span></article>
      <article id="fr"><span>Suggéré pour vous</span></article>
      <article id="porque"><span>Porque sigues a Ana</span></article>
      <article id="perche"><span>Perché segui Ana</span></article>
      <article id="parce"><span>Parce que vous suivez Ana</span></article>
      <article id="caption"><video></video><span>Sugerencias para ti</span></article>
      <article id="comment"><blockquote><span>Post suggeriti</span></blockquote></article>
      <div aria-label="Historias"><a id="story" href="/reel/1/">Ana</a></div>
    </main>
    <aside>
      <section id="accounts-it"><h2>Suggerimenti per te</h2><button>Segui</button></section>
      <section id="accounts-fr"><h2>Suggestions pour vous</h2><button>S’abonner</button></section>
    </aside>
  `, check(['es', 'it', 'fr', 'porque', 'perche', 'parce', 'esplora', 'explorer', 'accounts-it', 'accounts-fr'],
    ['caption', 'comment', 'story', 'inbox']));

  await run('youtube', '/results?search_query=vela', { search: true }, `
    <ytd-search>
      <ytd-shelf-renderer id="es"><h2>Otras personas también vieron</h2></ytd-shelf-renderer>
      <ytm-shelf-renderer id="it"><h2>Altri utenti hanno guardato anche</h2></ytm-shelf-renderer>
      <grid-shelf-view-model id="fr"><h2>D’autres personnes ont également regardé</h2></grid-shelf-view-model>
      <ytd-shelf-renderer id="related"><h2>Recherches associées : voile</h2></ytd-shelf-renderer>
      <ytd-video-renderer id="result"><h2>Per te</h2></ytd-video-renderer>
      <ytd-shelf-renderer id="channel"><h2>Para ti y para mí</h2></ytd-shelf-renderer>
    </ytd-search>
  `, check(['es', 'it', 'fr', 'related'], ['result', 'channel']));

  await run('facebook', '/', { suggestions: true, reels: true }, `
    <div role="feed">
      <article id="es"><h2>Personas que quizá conozcas</h2></article>
      <article id="it"><h2>Persone che potresti conoscere</h2></article>
      <article id="fr"><span aria-label="Vous connaissez peut-être">Ana</span></article>
      <article id="message"><div data-ad-preview="message"><span dir="auto">Suggéré pour vous</span></div></article>
      <article id="stories" aria-label="Storie"><a href="/reel/1/">Ana</a></article>
    </div>
  `, check(['es', 'it', 'fr'], ['message', 'stories']));

  await run('tiktok', '/following', { suggestions: true }, `
    <aside>
      <section id="es"><h2>Cuentas recomendadas</h2><a href="/@ana">Ana</a></section>
      <section id="it"><h2>Account suggeriti</h2><a href="/@anna">Anna</a></section>
      <section id="fr"><h2>Comptes suggérés</h2><a href="/@anne">Anne</a></section>
      <section id="following"><h2>Comptes suggérés</h2><a href="/@ana">Ana</a><a href="/following">Suivis</a></section>
    </aside>
    <main id="post"><h2>Cuentas sugeridas</h2><a href="/@ana">Ana</a></main>
  `, check(['es', 'it', 'fr'], ['following', 'post']));

  await run('reddit', '/', { suggestions: true }, `
    <article id="es"><shreddit-post><span slot="feed-context">Porque has visitado r/vela</span></shreddit-post></article>
    <article id="it"><shreddit-post><span slot="recommendation-reason">Simile a r/vela</span></shreddit-post></article>
    <article id="fr"><shreddit-post><span data-testid="recommendation-reason">Populaire près de chez vous</span></shreddit-post></article>
    <article id="title"><shreddit-post><h2>Recomendado para ti</h2></shreddit-post></article>
    <article id="organic"><shreddit-post><span slot="feed-context">Simile al mio post</span></shreddit-post></article>
  `, check(['es', 'it', 'fr'], ['title', 'organic']));

  await run('x', '/home', { suggestions: true, forYou: true }, `
    <main data-testid="primaryColumn">
      <nav role="tablist"><button role="tab" aria-selected="true">Seguidos</button></nav>
      <div data-testid="cellInnerDiv" id="es"><h2>A quién seguir</h2></div>
      <div data-testid="cellInnerDiv" id="it"><h2>Chi seguire</h2></div>
      <div data-testid="cellInnerDiv" id="fr"><h2>Qui suivre</h2></div>
      <div data-testid="cellInnerDiv" id="post"><article><h2>Qui suivre</h2></article></div>
    </main>
  `, async (page, assert) => {
    await check(['es', 'it', 'fr'], ['post'])(page, assert);
    for (const title of ['Para ti', 'Per te', 'Pour vous']) {
      await page.getByRole('tab').evaluate((tab, text) => { tab.textContent = text; }, title);
      await page.locator('#post').waitFor({ state: 'hidden' });
      await page.getByRole('tab').evaluate(tab => { tab.textContent = 'Seguidos'; });
      await page.locator('#post').waitFor({ state: 'visible' });
    }
  });
}
