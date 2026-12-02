'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const temp=await fs.mkdtemp(path.join(os.tmpdir(),'wordharbor-middle-test-'));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 try{
  const c=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true});
  const p=await c.newPage(),error=[],external=[];
  p.on('pageerror',msg=>error.push(msg.message));
  p.on('request',req=>{if(!req.url().startsWith('file:'))external.push(req.url());});
  const base=pathToFileURL(path.resolve('app/assets')+'/').href;
  const harness=path.join(temp,'bakery.html');
  await fs.writeFile(harness,'<!doctype html><meta charset="utf-8"><base href="'+base+'"><link rel="stylesheet" href="middle.css"><style>:root{--u:8px}body{margin:0}</style><main></main>'+
    '<script src="middle-data.js"></script><script src="middle-art.js"></script><script src="middle-play.js"></script>'+
    '<script>const board=document.querySelector("main");board.innerHTML=MiddleArt.bake();const state=MiddlePlay.fresh();window.stats=()=>({ms:state.ms,score:state.score});'+
    'MiddlePlay.mount(board.firstElementChild,state,{complete(){board.dataset.done="yes";},hidden:()=>false,feedback:()=>{}});</script>');
  await p.clock.install();
  await p.goto(pathToFileURL(harness).href);
  await p.clock.pauseAt(new Date(Date.now()+1000));
  const take=p.getByRole('button',{name:'点木签，穿过吐司中间'});
  const board=p.locator('#middle-bake');
  const state=()=>p.evaluate(()=>window.stats());
  const touch=async()=>{const r=await take.boundingBox();await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);};
  assert.ok(await take.isVisible());
  await touch();assert.equal(await board.getAttribute('data-result'),'miss');
  await p.clock.runFor(1900);
  while(!await take.evaluate(b=>b.classList.contains('is-ready'))){
   await p.clock.runFor(45);
   assert.ok((await state()).ms<3200,'first correct timing window must be reachable');
  }
  await touch();assert.equal((await state()).score,1);
  await touch();assert.equal((await state()).score,1,'same touch window cannot rescore');
  if(process.env.MIDDLE_BAKERY_SHOT)await p.screenshot({path:process.env.MIDDLE_BAKERY_SHOT});
  await p.clock.runFor(50000-(await state()).ms+100);
  assert.equal(await p.locator('.middle-bake-result').textContent(),'串好了 1 片吐司！');
  await p.clock.runFor(2350);
  assert.equal(await p.locator('main').getAttribute('data-done'),'yes');
  assert.deepEqual(error,[]);assert.deepEqual(external,[]);
  console.log('PASS isolated Middle bakery: offline touch miss, correct timing, single scoring, automatic round-end action.');
 }finally{await browser.close();await fs.rm(temp,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exitCode=1;});
