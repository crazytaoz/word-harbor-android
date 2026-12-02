const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 try{
  const c=await browser.newContext({viewport:{width:960,height:540},offline:true,hasTouch:true}),page=await c.newPage(),
        failures=[],unexpected=[];
  page.on('pageerror',e=>failures.push(e.message));page.on('request',r=>{if(!r.url().startsWith('file:'))unexpected.push(r.url());});
  page.setDefaultTimeout(5000);
  await page.goto(pathToFileURL(path.resolve('prototypes/moon-reference/index.html')).href);
  const cdp=await c.newCDPSession(page),button=page.getByRole('button',{name:'移动月亮'}),tap=name=>page.getByRole('button',{name,exact:true}).tap();
  const box=await button.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
  for(const [type,points] of [['touchStart',[{x,y}]],['touchMove',[{x:x-63,y}]],['touchEnd',[]]]){
    await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
  }
  assert.equal(await page.locator('[data-moon-step="1"]').count(),1);
  // Let the swipe click suppression settle before an actual next tap.
  await page.waitForTimeout(140);
  for(let i=2;i<=8;i++){await button.tap();await page.locator('[data-moon-step="'+i+'"]').waitFor({state:'attached'});}
  assert.equal(await page.locator('[data-moon-shape="3"]').count(),1);
  await tap('去认字');
  for(const [i,w] of ['月','月光','月亮','月亮就像一条小船。'].entries()){
    await tap('点月亮');assert.equal(await page.locator('.preview-card span').nth(i).textContent(),w);
  }
  await tap('看镜子舞台');assert.equal(await page.locator('.moon-mirrors').count(),1);
  assert.match(await page.getByRole('status').textContent(),/略过跟读/);
  await tap('查看已确认的练习');
  for(const [i,[choices,reward]] of [['田口火月','red-helmet'],['口云月风','green-square'],['田雨月风','pink-bow']].entries()){
    assert.deepEqual(await page.locator('.preview-controls [data-char]').allTextContents(),choices.split(''));
    if(i===0){await tap('口');assert.equal(await page.locator('[data-moon-robot]').count(),0);}
    await tap('月');assert.equal(await page.locator('[data-moon-robot="'+reward+'"]').count(),1);
    await tap('继续');
  }
  assert.equal(await page.locator('.moon-write').count(),1);await tap('返回样稿开头');
  assert.equal(await page.locator('[data-moon-step="0"]').count(),1);
  assert.deepEqual(failures,[]);assert.deepEqual(unexpected,[]);
  console.log('PASS Moon work-in-progress: offline real swipe/taps, four verified recognition cards, mirrors marked unverified, three exact robot questions, writing preview');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
