'use strict';
// Each viewport gets its own serial context in one low-priority offline browser.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
const {setup,seed,assertTarget,get,goLast,configs,pkey,akey,cleanup}=require('./map-touch-fixture.cjs');
const floor=Number(process.env.ZUO_GUARD_KIB||3565158);
const free=()=>Number(fs.readFileSync('/proc/meminfo','utf8').match(/^MemAvailable:\s+(\d+)/m)?.[1]);
const attachFixture=async p=>{
 const source=fs.readFileSync(path.resolve(__dirname,'../app/assets/game.js'),'utf8');
 const anchor='prepareCue:voice.prepare,disposeCue:voice.dispose,';
 assert.equal(source.split(anchor).length,2);
 const fixtureSource=source.replace(anchor,`
        prepareCue:(key,receive)=>{
          const log=window.__primerCueLog||(window.__primerCueLog=[]);
          log.push({key,kind:'request'});
          if(window.__primerCueMode==='unavailable'){receive({type:'unavailable',isTrusted:true});return;}
          if(window.__primerCueMode==='error'){
            const broken=new Audio('data:audio/mpeg;base64,');
            const failure=e=>{log.push({key,kind:'error',trusted:e.isTrusted});receive(e);};
            broken.addEventListener('error',failure);
            broken.load();
            return ()=>{broken.removeEventListener('error',failure);log.push({key,kind:'stop'});};
          }
          window.__primerStale=receive; // A transport stub, no clip or sound.
          return ()=>{log.push({key,kind:'stop'});};
        },disposeCue:voice.dispose,`);
 await p.route('**/game.js',r=>r.fulfill({contentType:'text/javascript; charset=utf-8',body:fixtureSource}));
 await p.reload();
 await p.waitForFunction(()=>window.wordHarborReady===true);
};

async function run(browser,width,height){
 const c=await browser.newContext({...configs,viewport:{width,height},reducedMotion:width===640?'reduce':'no-preference'});
 try{
  const v={...seed(66,true),[akey(60)]:{best:5,last:4},[akey(65)]:{last:0,best:0,total:5},
   'wordharbor.muted':width===640};
  const {page:p,unexpected,errors}=await setup(c,true,v,{readyTimeout:24000});
  const scope=id=>'[data-zuo-id="'+id+'"]', by=id=>p.locator(scope(id)), stage=by('stage'), arrow=by('action'), cue=by('jump-primer-art');
  const attr=name=>stage.getAttribute('data-'+name);
  const phase=name=>p.waitForFunction(([selector,name])=>document.querySelector(selector)?.dataset.phase===name,[scope('stage'),name]);
  const home=()=>p.locator('#zuo-host-home').tap();
  async function enter(){
   await assertTarget(p,67);await goLast(p);
   await p.locator('button[data-lesson="67"]').tap();
   await stage.waitFor();
  }
  async function waitMap(){
   await p.waitForFunction(()=>document.querySelector('#stage')?.dataset.scene==='map');
   assert.equal(await stage.count(),0);
   assert.equal(await get(p,pkey(67)),null);
  }
  async function ready(){
   await phase('practice-ready');
   assert.equal(await attr('range'),'900');assert.equal(await attr('jumps'),'0');
   assert.equal(await attr('hearts'),'3');
   assert.equal(await arrow.isEnabled(),true);assert.equal(await arrow.textContent(),'↑');
   assert.equal(await by('start-run').isVisible(),false,'the visual fallback uses no text start control');
   assert(await cue.isVisible());
   return p.evaluate(([cueSelector,arrowSelector])=>{
    const hint=document.querySelector(cueSelector), input=document.querySelector(arrowSelector);
    const h=hint.getBoundingClientRect(),a=input.getBoundingClientRect();
    const probes=[[.5,.5],[.22,.5],[.78,.5],[.5,.22],[.5,.78]].map(([x,y])=>
     input.contains(document.elementFromPoint(a.left+a.width*x,a.top+a.height*y)));
    return {gap:Number((a.left-h.right).toFixed(2)),hot:[a.width,a.height],probes,
     passThrough:[hint,...hint.querySelectorAll('svg,path')].every(e=>getComputedStyle(e).pointerEvents==='none')};
   },[scope('jump-primer-art'),scope('action')]);
  }
  if(width===823){await attachFixture(p);await p.evaluate(()=>{window.__primerCueMode='unavailable';});}
  await enter();
  const geometry=await ready();
  assert(geometry.gap>0&&geometry.passThrough&&geometry.probes.every(Boolean)&&geometry.hot.every(x=>x>=44),JSON.stringify(geometry));
  if(width===640)assert.equal(await get(p,'wordharbor.muted'),true);
  assert.equal(await attr('opening-cue'),'unavailable');
  const cdp=await c.newCDPSession(p);
  const box=await arrow.boundingBox();
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2,id:1}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
  await cdp.detach();
  await arrow.evaluate(n=>n.click());
  await p.waitForTimeout(2220);
  assert.equal(await attr('phase'),'practice-ready');
  assert.equal(await attr('range'),'900','nothing advances while a child looks at the visual hint');

  async function evidence(){
   await stage.evaluate(s=>{
    const array=window.__primerStates=[],startPose=s.querySelector('[data-zuo-id="a"]').getAttribute('transform');
    let practice=null,ran=null;
    const obs=new MutationObserver(()=>{
     const d=s.dataset,runner=s.querySelector('[data-zuo-id="a"]');
     if(d.primer==='practice-jump'){
      if(!practice){practice={phase:d.primer,at:performance.now(),range:d.range,jumps:d.jumps,hearts:d.hearts,
        ghost:s.querySelector('[data-zuo-id="practice-ghost"]').getAttribute('visibility')==='visible',moved:false,drift:false};array.push(practice);}
      if(runner.getAttribute('transform')!==startPose)practice.moved=true;
      if(d.range!=='900')practice.drift=true;
     }
     if(d.primer==='run'&&!ran){
      ran={phase:d.primer,at:performance.now(),range:d.range,jumps:d.jumps,hearts:d.hearts};
      array.push(ran);
     }
     if(ran&&Number(d.range)<=523){array.push({phase:'first-hazard',at:performance.now(),range:d.range});obs.disconnect();}
    });
    obs.observe(s,{attributes:true,attributeFilter:['data-primer','data-range']});
   });
   await arrow.tap();
   await phase('run');
   assert.equal(await attr('launch-reason'),'landed');
   assert.equal(await cue.isVisible(),false);
   await p.waitForFunction(()=>window.__primerStates?.some(s=>s.phase==='first-hazard'),null,{timeout:8500});
   const [practice,ran,hazard]=await p.evaluate(()=>window.__primerStates);
   for(const step of [practice,ran])assert.deepEqual([step.range,step.jumps,step.hearts],['900','0','3']);
   assert.equal(practice.drift,false);
   assert.equal(practice.ghost,width===640);
   assert.equal(practice.moved,width!==640);
   const elapsed=Math.round(hazard.at-ran.at), demo=Math.round(ran.at-practice.at);
   assert(elapsed>=2080&&elapsed<6500,JSON.stringify({elapsed,demo,practice,ran,hazard}));
   assert(demo>=(width===640?400:900),JSON.stringify({elapsed,demo}));
   assert.equal(await get(p,pkey(67)),null);
   return {demoMs:demo,fullHazardMs:elapsed,ghost:practice.ghost,actorsMoved:practice.moved};
  }
  const clean=await evidence();
  await home();await waitMap();
  await enter();await ready();await arrow.tap();await phase('practice-jump');
  if(width===640)await home();else await p.evaluate(()=>window.wordHarborBack());
  await waitMap();
  await p.waitForTimeout(1200);await waitMap(); // No late landing can restore the scene or grant progress.
  await enter();await ready();await home();await waitMap();
  let extra=null;
  if(width===823){
   await p.evaluate(()=>{window.__primerCueMode='pending';});
   await enter();await phase('ready');assert.equal(await attr('opening-cue'),'pending');
   await by('start-run').tap();await ready();
   await p.evaluate(()=>{window.__primerStale({type:'playing',isTrusted:true});window.__primerStale({type:'ended',isTrusted:true});});
   assert.equal(await attr('phase'),'practice-ready','stale stub callback never turns skipping into the heard route');
   const stopped=await p.evaluate(()=>window.__primerCueLog.filter(e=>e.kind==='stop').length);
   assert.equal(stopped,1);
   extra=await evidence();
   await home();await waitMap();
   await p.evaluate(()=>{window.__primerCueMode='error';});
   await enter();await ready();
   await p.waitForFunction(()=>window.__primerCueLog.some(e=>e.kind==='error'&&e.trusted===true));
   assert.equal(await attr('opening-cue'),'unavailable');
   await arrow.tap();await phase('run');assert.equal(await attr('launch-reason'),'landed');
   await home();await waitMap();
  }
  assert.equal(await get(p,'wordharbor.stars'),null);
  assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({width,height,geometry,clean,back:width===640?'physical return':'native Back bridge',extra,media:width===640?'muted, no clip':'no clip; pending stub; actual decoder error on an empty data URI'}));
 }finally{await c.close();}
}

(async()=>{
 let browser,watch,minimum=free(),stopped=false;
 function guard(){
  const avail=free();minimum=Math.min(minimum,avail);
  if(!stopped&&avail<floor){
   stopped=true;console.error('PARKED one Chromium at '+avail+' KiB below '+floor+' KiB floor');
   if(browser)void browser.close();
  }
  return !stopped;
 }
 try{
  if(!guard()){process.exitCode=2;return;}
  browser=await chromium.launch(configs);watch=setInterval(guard,300);
  for(const [w,h] of [[640,360],[823,393]].filter(v=>!process.env.ZUO_WIDTH||String(v[0])===process.env.ZUO_WIDTH)){
   if(!guard()){process.exitCode=2;break;}
   await run(browser,w,h);
  }
  console.log('Minimum observed MemAvailable: '+minimum+' KiB; guard floor: '+floor+' KiB; one browser, serial contexts.');
 }finally{if(watch)clearInterval(watch);if(browser)await browser.close();cleanup();}
})().catch(err=>{console.error(err);process.exitCode=1;});
