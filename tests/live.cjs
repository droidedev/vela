// Optional smoke test using only public pages in a temporary profile.
const {chromium} = require('playwright');
const path = require('node:path');
(async () => {
  const dir = path.resolve('extension');
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium', chromiumSandbox: true, headless: true, locale:'en-US',
    args: ['--disable-extensions-except='+dir,'--load-extension='+dir]
  });
  try {
    const popup = context.pages()[0];
    popup.setDefaultTimeout(5000);
    await popup.goto('chrome://extensions');
    const id = await popup.locator('extensions-item').filter({hasText:'VELA'}).getAttribute('id');
    await popup.goto('chrome-extension://'+id+'/popup/index.html');
    console.log('ID',id);
    const check = async (url,selectors,shot) => {
      const page = await context.newPage();
      try {
        page.on('pageerror', err => {if(err.stack?.includes(id))console.error(err.stack)});
        page.on('console', m=> {if(m.location().url.includes(id))console.log('EXT', m.text())});
        const resp = await page.goto(url,{waitUntil:'domcontentloaded',timeout:20000});
        await page.waitForTimeout(3600);
        const metrics = () => page.evaluate(sels=>sels.map(selector=>{
          const nodes=[...document.querySelectorAll(selector)];
          return [selector,nodes.length,nodes.filter(x=>x.getClientRects().length!==0).length];
        }),selectors);
        console.log('URL',url,resp.status(),page.url().slice(0,100),await page.title(),await metrics());
        if (shot && (await page.locator('#vela-blocked').count())) {
          await page.screenshot({path:'docs/'+shot+'.png'});
        }
        await popup.evaluate(()=>chrome.storage.local.set({enabled:false}));
        await page.waitForTimeout(350);
        console.log('paused',await metrics());
        await popup.evaluate(()=>chrome.storage.local.set({enabled:true}));
        await page.waitForTimeout(500);
        console.log('resumed',await metrics());
      } finally {await page.close();}
    };
    await check('https://www.youtube.com/',['input[name=search_query]','ytd-browse[page-subtype="home"]','ytd-rich-grid-renderer']);
    await check('https://www.youtube.com/results?search_query=javascript',['input[name=search_query]','ytd-video-renderer','a[href^="/shorts/"]','ytm-shorts-lockup-view-model','ytd-reel-shelf-renderer']);
    await check('https://www.youtube.com/watch?v=jNQXAC9IVRw',['#movie_player','#comments','#related','ytd-watch-next-secondary-results-renderer']);
    await check('https://www.youtube.com/shorts/abc',['#vela-blocked','body'],'block');
    await check('https://www.instagram.com/explore/',['#vela-blocked','body'],'explore');
  } finally {await context.close()}
})();
