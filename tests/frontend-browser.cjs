// Optional real-browser regression suite. Start python3 -m http.server 8000
// at the repo root, install Playwright + Chromium in the test environment,
// then use: node tests/frontend-browser.cjs
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({headless:true});
  try {
    const page=await browser.newPage(), errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const base=process.env.BASE_URL||'http://localhost:8000';
    for(const width of [320,390,768,1440]){
      await page.setViewportSize({width,height:844});
      await page.goto(base+'/');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'homepage overflow '+width);
      await page.goto(base+'/app/#mode=list&country=NGA');
      await page.locator('#counts').waitFor();
      await page.waitForFunction(()=>document.querySelector('#counts').textContent.includes(' / '));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'explorer overflow '+width);
      assert.ok(await page.locator('.proj-card').count()>0);
      await page.locator('.proj-card').first().click();
      assert.ok(await page.locator('#projectDetail').isVisible());
      assert.ok(await page.locator('.evidence').count()>0);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#projectDetail').isVisible(),false);
      await page.locator('button[data-mode=table]').click();
      assert.ok(await page.locator('#tableView').isVisible());
      await page.locator('button[data-mode=list]').click();
      await page.locator('#reset').click();
      assert.ok((await page.locator('#counts').innerText()).match(/^(\d+) \/ \1 projects$/));
    }
    await page.goto(base+'/app/#view=countries');
    await page.locator('#countrySearch').fill('Nigeria');
    assert.equal(await page.locator('.country-grid .card:visible').count(),1);
    await page.goto(base+'/app/#view=orgs');
    await page.locator('#orgSearch').fill('Sinohydro');
    assert.ok(await page.locator('#orgsView tbody tr:visible').count()>0);
    // No-map path under blocked map CDN, not simulated project data.
    await page.route('**/maplibre-gl@*/**',r=>r.abort());
    await page.goto(base+'/app/?no-map=1');
    await page.locator('#mapStatus').waitFor({state:'visible'});
    assert.ok(await page.locator('.proj-card').count()>0);
    assert.deepEqual(errors,[]);
    console.log('Browser checks passed at 320/390/768/1440px, including map fallback.');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
