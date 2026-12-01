const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const c=await b.newContext({hasTouch:true,viewport:{width:960,height:540},offline:true}),p=await c.newPage();
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.setContent('<main style="position:absolute;inset:0"><div id="garden"></div></main>');
  const asset=f=>path.resolve('app/assets',f);
  await p.addStyleTag({path:asset('water.css')});
  for(const name of ['two.js','waterplay.js','water.js'])await p.addScriptTag({path:asset(name)});
  await p.evaluate(()=>{window.gardenBloom=0;window.gardenDone=false;window.gardenWin=false;
   WaterGardenView.mount(document.querySelector('#garden'),{art:WaterArt,hidden:()=>false,bloom:()=>gardenBloom++,finish:()=>gardenWin=true,next:()=>gardenDone=true});});
  const M=p.locator('#garden');
  assert.equal(await M.getAttribute('data-water-phase'),'ready');
  if(process.env.TEST_SCREENSHOTS)await p.screenshot({path:process.env.TEST_SCREENSHOTS+'/garden-start.png'});
  const cd=await c.newCDPSession(p);
  const event=(type,point)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  await event('touchStart',{x:255,y:176});
  await p.waitForFunction(()=>document.querySelector('[data-water-flower="0"]').dataset.growth==='2');
  await event('touchMove',{x:390,y:176});
  await p.waitForFunction(()=>+document.querySelector('[data-water-flower="1"]').dataset.growth>=1);
  assert.notEqual(await p.locator('[data-water-stream]').getAttribute('opacity'),'0');
  if(process.env.TEST_SCREENSHOTS)await p.screenshot({path:process.env.TEST_SCREENSHOTS+'/watering-swipe.png'});
  await event('touchEnd');
  for(let id=0;id<16;id++){
   const h=p.locator('[data-water-hit="'+id+'"]'),q=p.locator('[data-water-flower="'+id+'"]');
   let n=+await q.getAttribute('data-growth');
   while(n<3){await h.tap();const now=+await q.getAttribute('data-growth');assert.equal(now,n+1);n=now;}
  }
  assert.equal(await M.getAttribute('data-water-blooms'),'16');
  assert.equal(await p.locator('[data-water-fx]').getAttribute('visibility'),'visible');
  assert.equal(await p.evaluate(()=>gardenBloom),16);
  assert.equal(await p.evaluate(()=>gardenWin),true);
  if(process.env.TEST_SCREENSHOTS)await p.screenshot({path:process.env.TEST_SCREENSHOTS+'/garden-flowers.png'});
  await p.waitForFunction(()=>gardenDone===true);
  assert.deepEqual(errors,[]);
  console.log('PASS Water garden: genuine touch hold, swipe and taps; no duplicate growth, 16 blooms and automatic exit');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
