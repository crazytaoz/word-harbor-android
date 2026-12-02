const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
  try {
    const page=await browser.newPage({viewport:{width:1024,height:576},hasTouch:true,isMobile:true,offline:true});
    const errors=[],network=[];
    page.on('pageerror',error=>errors.push(String(error)));
    page.on('request',req=>{if(!req.url().startsWith('file:'))network.push(req.url());});
    await page.goto(pathToFileURL(path.resolve('prototypes/soil-worksite/index.html')).href);
    const f=page.getByRole('button',{name:'前进'}),soil=page.getByRole('button',{name:'装土'});
    const status=()=>page.getByRole('status').textContent();
    for(let i=0;i<3;i++){
      await f.tap();assert.match(await status(),/装土/);
      await f.tap();assert.match(await status(),/还要/);
      await soil.tap();assert.equal(await page.locator('svg.dug').count(),1);
      await soil.tap();await f.tap();assert.match(await status(),/倒进/);
      await f.tap();assert.equal(await page.locator('g.dirt').count(),1);
      await f.tap();assert.match(await status(),/填好了/);await f.tap();
      assert.equal(await page.locator('#progress').textContent(),(i+1)+'／4');
    }
    assert.equal(await soil.isVisible(),false);assert.match(await status(),/推土/);
    await f.tap();assert.match(await status(),/推土/);
    await f.tap();assert.match(await status(),/坑填好了/);
    await f.tap();assert.equal(await f.isVisible(),false);
    assert.equal(await page.locator('#progress').textContent(),'4／4');
    if(process.env.TEST_SCREENSHOT)await page.screenshot({path:process.env.TEST_SCREENSHOT});
    await page.getByRole('button',{name:'再玩一次'}).tap();assert.equal(await page.locator('#progress').textContent(),'0／4');
    assert.match(await status(),/开到土堆边/);
    assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
    console.log('PASS EP28: offline touchscreen prototype, 3 loading rounds plus push-only finale, completion and reset');
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
