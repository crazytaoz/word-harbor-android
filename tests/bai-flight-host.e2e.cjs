const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {setTimeout:wait}=require('node:timers/promises');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-gpu']});
 try{
  const context=await browser.newContext({viewport:{width:823,height:393},hasTouch:true,offline:true});
  const page=await context.newPage(), requests=[], errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('request',r=>requests.push(r.url()));
  await page.setContent('<main id="stage" style="width:100%;height:100vh"></main>');
  const assets=path.resolve(__dirname,'../app/assets');
  await page.addStyleTag({path:path.join(assets,'bai-flight-scene.css')});
  for(const name of ['state','art','scene']) await page.addScriptTag({path:path.join(assets,'bai-flight-'+name+'.js')});
  await page.evaluate(()=>{
   const real=BaiFlightState.create;
   // Instrument the test harness only; the bundled component exposes no test hooks.
   BaiFlightState.create=(cb)=>{
    const instance=real(cb);
    window.testState=instance.state;return instance;
   };
   const stage=document.querySelector('#stage');
   stage.innerHTML=BaiFlightScene.html();
   window.testDone=0;window.simulateHidden=false;
   window.disposeFlight=BaiFlightScene.mount(stage.firstElementChild,{
     hidden:()=>window.simulateHidden,done:()=>window.testDone++
   });
  });
  const canvas=await page.locator('canvas').boundingBox(), cdp=await context.newCDPSession(page);
  const fly=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[
   {id:1,x:canvas.x+x*canvas.width/1000,y:canvas.y+y*canvas.height/455}]});
  await fly('touchStart',500,233);
  const snap=()=>page.evaluate(()=>({at:testState.at,score:testState.score,target:testState.objects[0]}));
  await page.waitForFunction(()=>testState.phase==='flight');
  await page.evaluate(()=>window.simulateHidden=true);
  await page.waitForFunction(()=>testState.paused);
  const frozen=(await snap()).at;
  await wait(350);
  assert.equal((await snap()).at,frozen);
  await fly('touchEnd',0,0);
  await page.evaluate(()=>window.simulateHidden=false);
  await page.waitForFunction(()=>!testState.paused);
  const {x,y}=await page.evaluate(()=>({x:testState.cx,y:testState.cy}));
  await fly('touchStart',x,y);
  const deadline=Date.now()+65000;
  for(let s=await snap();s.score<10;s=await snap()){
   if(Date.now()>deadline)throw Error('Timed out collecting: score '+s.score);
   if(s.target)await fly('touchMove',s.target.x-14,s.target.y);
   await wait(60);
  }
  await fly('touchEnd',0,0);
  await page.waitForFunction(()=>testDone===1,{},{timeout:20000});
  assert.equal(await page.locator('[role="progressbar"]').getAttribute('aria-valuenow'),'10');
  await page.evaluate(()=>window.disposeFlight());
  assert.equal(await page.evaluate(()=>testDone),1);
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  console.log('PASS production flight component: offline touch collects ten, pause freezes, portal and stars give one host transition');
 } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
