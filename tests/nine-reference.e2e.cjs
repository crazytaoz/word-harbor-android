const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 try{
  const c=await browser.newContext({viewport:{width:960,height:540},offline:true,hasTouch:true}),page=await c.newPage(),error=[],net=[];
  page.on('pageerror',e=>error.push(e.message));page.on('request',req=>{if(!req.url().startsWith('file:'))net.push(req.url());});
  page.setDefaultTimeout(5000);
  await page.goto(pathToFileURL(path.resolve('prototypes/nine-reference/index.html')).href);
  const tap=name=>page.getByRole('button',{name,exact:true}).tap();
  for(let i=0;i<9;i++){
   const tile=page.locator('[data-tile="'+i+'"]');
   const left=(4-Number(await tile.getAttribute('data-rotation')))%4;
   for(let j=0;j<left;j++)await tile.tap();
  }
  assert.equal(await page.locator('.nine-tile').count(),0);
  assert.equal(await page.locator('[data-racer]').count(),2);
  assert.equal(await page.locator('animateMotion').count(),2);
  await tap('去认字');
  for(const [i,w] of ['九','九个','九号','九号赛车开得真快。'].entries()){
   await tap('点赛车');assert.equal(await page.locator('.preview-card span').nth(i).textContent(),w);
  }
  await tap('看读关场景');assert.equal(await page.locator('.nine-read').count(),1);
  assert.match(await page.getByRole('status').textContent(),/没有显示/);
  await tap('查看已确认的练习');
  for(const [i,[choices,reward]] of [['五七九车','goose'],['九七五力','pig'],['七女九刀','cow']].entries()){
   assert.deepEqual(await page.locator('.preview-controls [data-char]').allTextContents(),choices.split(''));
   if(i===0){await tap('五');assert.equal(await page.locator('[data-nine-passenger]').count(),0);}
   await tap('九');assert.equal(await page.locator('[data-nine-passenger="'+reward+'"]').count(),1);await tap('继续');
  }
  await tap('看写字');assert.match(await page.getByRole('status').textContent(),/第一笔/);
  await tap('预览这一笔');assert.match(await page.getByRole('status').textContent(),/横折弯钩/);
  await tap('预览这一笔');await tap('再看样稿');
  assert.equal(await page.locator('.nine-tile').count(),9);assert.deepEqual(error,[]);assert.deepEqual(net,[]);
  console.log('PASS Nine reference: rotated nine track tiles, two racing motions, exact recognition and three passengers, two-stroke preview; missing reading clearly marked.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
