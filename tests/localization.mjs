import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const locales = {
  'pt-BR': ['Modo Foco', 'Configurações', 'Aba Explorar oculta'],
  es: ['Modo de concentración', 'Configuración', 'Pestaña Explorar oculta'],
  fr: ['Mode concentration', 'Paramètres', 'Onglet Explorer masqué'],
  de: ['Fokusmodus', 'Einstellungen', '„Entdecken“ ausgeblendet'],
  it: ['Modalità concentrazione', 'Impostazioni', 'Scheda Esplora nascosta'],
  en: ['Focus Mode', 'Settings', 'Explore hidden'],
};

function checkCatalogs() {
  let first;
  for (const language of Object.keys(locales)) {
    const code = language.replace('-', '_');
    const messages = JSON.parse(read('extension/_locales/' + code + '/messages.json'));
    const tokens = Object.fromEntries(Object.entries(messages).map(([key, { message }]) => {
      assert.ok(message.trim(), language + ' ' + key);
      assert.doesNotMatch(message, /[<>"&]/, 'UI text must be safe in double-quoted attributes');
      return [key, [...message.matchAll(/{\w+}/g)].map(m => m[0]).sort()];
    }));
    first ??= tokens;
    assert.deepEqual(tokens, first, language);
    assert.ok(messages.extensionDescription.message.length <= 132);
    const listing = read('docs/chrome-store/description-' + code + '.txt');
    assert.ok(listing.length <= 16000);
    assert.doesNotMatch(listing + JSON.stringify(messages), /open[ -]source|código aberto|código abierto|quelloffen|codice aperto/i);
    assert.ok(listing.includes(messages.focus.message));
    assert.ok(listing.includes(messages.settings.message));
  }
}

async function checkLayout(popup, screen) {
  const sizes = await popup.locator('#app').evaluate(app => {
    const { width, height } = app.getBoundingClientRect();
    // The switches deliberately expand their hit area with a pseudo-element.
    const clipped = [...app.querySelectorAll('button:not(.switch), .text, #summary, .focus h1, footer, .label-line')]
      .filter(el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
      .map(el => el.id || el.className);
    const heading = app.querySelector('.focus h1');
    if (heading && heading.clientHeight > 28) clipped.push('wrapped landscape heading');
    return { width, height, clipped };
  });
  assert.equal(sizes.width, 400, screen);
  assert.ok(sizes.height <= 600, screen + ' height: ' + sizes.height);
  assert.deepEqual(sizes.clipped, [], screen);
  assert.doesNotMatch(await popup.locator('#app').innerText(), /undefined|\{\w+\}|__MSG_|NaN/, screen);
}

export default async function (run, popup) {
  checkCatalogs();
  const detection = await popup.evaluate(() => [
    'pt-BR', 'pt-PT', 'en-GB', 'es-419', 'es-MX', 'fr-CA', 'de-AT', 'it-IT', 'ja-JP',
  ].map(locale => VELA.languageFor('auto', locale)));
  assert.deepEqual(detection, ['pt-BR', 'pt-BR', 'en', 'es', 'es', 'fr', 'de', 'it', 'en']);

  await run('instagram', '/explore/', { explore: true }, '<h1>Explore</h1>', async page => {
    const dialog = page.locator('#vela-blocked');
    await dialog.waitFor();
    await popup.bringToFront();
    await popup.locator('#scene').waitFor();
    await popup.evaluate(() => document.fonts.ready);
    await popup.click('#settings');
    const select = popup.locator('#language');
    assert.equal(await select.inputValue(), 'auto');
    assert.equal(await select.locator('option').count(), 7);
    for (const [language, [focus, settings, blocked]] of Object.entries(locales)) {
      await select.selectOption(language);
      await popup.locator('html[lang="' + language + '"] #language').waitFor();
      await page.getByRole('dialog', { name: 'VELA · ' + blocked, exact: true }).waitFor();
      assert.equal(await dialog.getAttribute('lang'), language);
      assert.equal(await popup.locator('#settings').getAttribute('aria-label'), settings);
      assert.equal(await select.inputValue(), language);
      await checkLayout(popup, language + ' settings');
      await popup.click('#reset');
      await checkLayout(popup, language + ' confirm');
      await popup.click('#cancel');
      await popup.click('#back');
      assert.equal(await popup.locator('h1').innerText(), focus);
      await checkLayout(popup, language + ' home');
      for (const id of ['instagram', 'youtube', 'tiktok', 'x', 'facebook', 'reddit']) {
        await popup.click('[data-site="' + id + '"]');
        await checkLayout(popup, language + ' ' + id);
        await popup.click('#back');
      }
      await popup.click('#about');
      await checkLayout(popup, language + ' about');
      await popup.click('#back');
      await popup.click('#settings');
    }
    await select.selectOption('pt-BR');
    await page.locator('#vela-blocked[lang="pt-BR"]').waitFor();
    await popup.reload();
    await popup.locator('html[lang="pt-BR"] #scene').waitFor();
    assert.equal(await popup.locator('h1').innerText(), 'Modo Foco');
    await popup.click('#settings');
    assert.equal(await select.inputValue(), 'pt-BR');
    await select.selectOption('auto');
    await page.locator('#vela-blocked[lang="en"]').waitFor();
    assert.equal(await select.inputValue(), 'auto');
    await select.selectOption('de');
    await popup.locator('html[lang="de"] #reset').click();
    await popup.click('#confirm');
    await popup.locator('html[lang="en"] #language').waitFor();
    assert.equal(await select.inputValue(), 'auto');
    await popup.click('#back');
    assert.equal(await popup.locator('#summary').innerText(), '8 active filters across 2 apps');
  });
}
