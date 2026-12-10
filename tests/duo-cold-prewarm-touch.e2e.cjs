'use strict';

const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {setup,seed,get,configs,pkey,akey,allResults,assertTarget,cleanup}=require('./map-touch-fixture.cjs');
const phase=(p,name,timeout=14000)=>p.locator('#wh-duo-stage[data-phase="'+name+'"]').waitFor({state:'visible',timeout});
const tap=p=>p.locator('#start').tap();
const skip=p=>p.getByRole('button',{name:'开始／跳过',exact:true});
const events=p=>p.evaluate(()=>window.coldProbe.events);
function came(p,id,type,timeout=16000){
 return p.waitForFunction(([id,type])=>window.coldProbe.events.some(e=>
  e.id===id&&e.type===type&&(!['playing','canplay','ended','error'].includes(type)||e.trusted)),[id,type],{timeout});
}
async function fixture(browser,viewport,{delay=0,readyDelay=0,noIdle=false,idleNever=false,finished=63,muted=false}={}){
 const c=await browser.newContext({...configs,viewport,reducedMotion:'reduce'});
 await c.addInitScript(({delay,readyDelay,noIdle,idleNever})=>{
  if(noIdle||idleNever){window.requestIdleCallback=()=>1;window.cancelIdleCallback=()=>{};}
  if(noIdle){
   // Test-only: hold the map's bounded job so the true click takes the fast-entry route.
   const nativeTimeout=window.setTimeout.bind(window);
   window.setTimeout=(fn,ms,...rest)=>nativeTimeout(fn,ms===300?60000:ms,...rest);
  }
  const Native=window.Audio, probe=window.coldProbe={events:[],media:[]};
  const mark=(id,type,el,event)=>probe.events.push({id,type,when:performance.now(),
   state:el.readyState,time:el.currentTime,trusted:!!(event&&event.isTrusted)});
  window.Audio=function(src){
   if(!/\/duo-kitchen-guide\.mp3$/.test(String(src)))return new Native(src);
   const el=delay?new Native():new Native(src),id=probe.media.push(el);
   mark(id,'new',el);
   for(const name of ['canplay','playing','ended','error','abort','pause']){
    el.addEventListener(name,e=>mark(id,name,el,e));
   }
   const play=el.play.bind(el),pause=el.pause.bind(el),remove=el.removeAttribute.bind(el);
   let timer=null,readyTimer=null,retire=null;
   el.play=()=>{
    mark(id,'play-call',el);
    if(!delay)return play();
    return new Promise((ok,fail)=>{
     retire=fail;
     if(readyDelay)readyTimer=setTimeout(()=>{readyTimer=null;el.src=src;},readyDelay);
     timer=setTimeout(()=>{timer=null;retire=null;if(!readyDelay)el.src=src;play().then(ok,fail);},delay);
    });
   };
   el.pause=()=>{
    if(readyTimer!==null){clearTimeout(readyTimer);readyTimer=null;}
    if(timer!==null){clearTimeout(timer);timer=null;const reject=retire;retire=null;reject(new DOMException('fixture stopped','AbortError'));}
    return pause();
   };
   el.removeAttribute=(name)=>{
    if(name==='src')mark(id,'release',el);
    return remove(name);
   };
   return el;
  };
 },{delay,readyDelay,noIdle,idleNever});
 const old=seed(finished,true);old[akey(60)]=allResults;
 if(muted)old['wordharbor.muted']=true;
 const u=await setup(c,true,old,{readyTimeout:24000});
 const done=async()=>{
  assert.deepEqual(u.unexpected,[]);assert.deepEqual(u.errors,[]);await c.close();
 };
 return {...u,c,done};
}
async function readyToSkip(p){
 const button=skip(p);await button.waitFor({state:'visible'});
 const b=await button.boundingBox();
 assert(b.width>=44&&b.height>=44&&b.y>=0&&b.x>=0&&
  b.y+b.height<=p.viewportSize().height&&b.x+b.width<=p.viewportSize().width);
 assert(await button.evaluate(el=>{
  const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
 }),'the visible skip must actually receive a touch, not sit beneath an overlay');
}
(async()=>{
 const browser=await chromium.launch(configs); // Native user activation, no autoplay test override.
 const v=(width,height)=>({width,height});
 try{
 if(!process.env.DUO_PREWARM_ONLY){
  for(const [width,height] of [[640,360],[823,393]]){
   const {page:p,done}=await fixture(browser,v(width,height),{idleNever:width===823});
   await assertTarget(p,64);await came(p,1,'canplay'); // Real resource decode before any play request.
   assert.equal(await p.locator('#stage').getAttribute('data-scene'),'map');
   assert.equal(await p.locator('.duo-voice').count(),0);
   const warmed=await events(p);
   assert.equal(warmed.filter(x=>x.type==='new').length,1);
   assert(warmed.some(x=>x.type==='canplay'&&x.state>=3&&x.time===0));
   assert(!warmed.some(x=>x.type==='play-call'||x.type==='playing'||x.type==='ended'),'the map decoded but never played');
   await tap(p);await phase(p,'preroll');await readyToSkip(p);
   const root=p.locator('#wh-duo-stage');
   assert.equal(await root.getAttribute('data-preroll-audio-owner'),'map-prewarmed');
   assert.equal(await root.getAttribute('data-preroll-audio-construct'),'map');
   assert.equal(await root.getAttribute('data-preroll-map-schedule-state'),'held');
   if(width===823)assert.equal(await root.getAttribute('data-preroll-map-dispatch-via'),'bounded-task',
    'real idle starvation fixture must still silently warm on its bounded task');

   assert(Number(await root.getAttribute('data-preroll-initial-ready-state'))>=3);
   await came(p,1,'play-call');await came(p,1,'playing');
   const timeline=await events(p), call=timeline.find(x=>x.type==='play-call');
   assert.equal(timeline.filter(x=>x.type==='new').length,1);
   const intent=Number(await root.getAttribute('data-preroll-intent-at'));
   assert(intent>=Number(await root.getAttribute('data-preroll-map-warm-at'))&&call.when>=intent&&call.when-intent<100,
    JSON.stringify({intent,call}));
   assert.equal(await root.getAttribute('data-phase'),'preroll','true playback start is not completion');
   assert.equal(await p.locator('#wh-duo-dial-hand').getAttribute('transform'),'rotate(0)');
   if(width===823){
    await skip(p).tap();await came(p,1,'release');await phase(p,'play');
    assert.equal((await events(p)).some(x=>x.id===1&&x.type==='ended'),false,'skipping stops this very audio object');
   }else{
    await came(p,1,'ended');await phase(p,'play');
   }
   assert.equal(await root.getAttribute('data-preroll-exit'),width===640?'ended':'skip');
   await phase(p,'result',62000);
   assert.equal(await root.getAttribute('data-round-elapsed-ms'),'48000');
   assert.equal(await get(p,pkey(64)),null,'no state for abandoning a round');
   await p.locator('#duo-host-home').tap();
   await done();
   console.log(width+'×'+height+': real silent preload → same exact object → '+(width===640?'trusted EOF':'actual skip')+' → full 48000ms.');
  }
  {
   const {page:p,done}=await fixture(browser,v(640,360));
   await came(p,1,'canplay');
   await p.evaluate(()=>window.wordHarborPauseAudio());await came(p,1,'release');
   await p.waitForTimeout(300);
   assert.equal((await events(p)).filter(e=>e.type==='new').length,1,'hidden map is ineligible');
   await p.evaluate(()=>window.wordHarborResumeAudio());await came(p,2,'canplay');
   const mute=p.locator('#mute');
   await mute.tap();await came(p,2,'release');await p.waitForTimeout(300);
   assert.equal((await events(p)).filter(e=>e.type==='new').length,2,'muted map is ineligible');
   await mute.tap();await came(p,3,'canplay');
   await p.locator('#map-settings-open').tap();await came(p,3,'release');
   await p.waitForTimeout(300);
   assert.equal((await events(p)).filter(e=>e.type==='new').length,3,'ordinary settings owns no media');
   await p.locator('#map-settings-back').tap();await came(p,4,'canplay');
   assert(!(await events(p)).some(x=>x.type==='play-call'),'all four loads stayed silent');
   await done();
  }
  {
   const {page:p,done}=await fixture(browser,v(640,360),{finished:62});
   await assertTarget(p,63);await p.waitForTimeout(450);assert.deepEqual(await events(p),[]);
   await done();
  }
  for(const [delay,userSkips] of [[7500,false],[11500,true]]){
   const {page:p,done}=await fixture(browser,v(640,360),{delay,noIdle:true});
   await assertTarget(p,64);await tap(p);await phase(p,'preroll');
   await came(p,1,'play-call');await readyToSkip(p);
   const view=p.locator('#wh-duo-stage');
   assert.equal(await view.getAttribute('data-preroll-audio-owner'),'fresh');
   assert.equal(await view.getAttribute('data-preroll-audio-construct'),'entry');
   const entry=Number(await view.getAttribute('data-preroll-entry-at'));
   const made=Number(await view.getAttribute('data-preroll-entry-audio-at'));
   const mounted=Number(await view.getAttribute('data-preroll-mounted-at'));
   const initial=(await events(p)).find(e=>e.type==='new');
   assert(entry<=made&&made<=initial.when&&initial.when<mounted,JSON.stringify({entry,made,initial,mounted}));
   assert.equal(await view.getAttribute('data-preroll-map-schedule-state'),'scheduled','idle did not win the actual click');
   // Synthetic events cannot qualify playback or forge a natural ending.
   await p.evaluate(()=>{
    for(const ev of ['canplay','playing','ended'])window.coldProbe.media[0].dispatchEvent(new Event(ev));
   });
   assert.equal(await view.getAttribute('data-phase'),'preroll');
   if(userSkips){
    await skip(p).tap();await phase(p,'play');await came(p,1,'release');
    await p.waitForTimeout(delay+150);
    const media=await events(p);
    assert(!media.some(x=>x.type==='playing'&&x.trusted),'no late guide may intrude into an active kitchen');
    assert.equal(await view.getAttribute('data-preroll-exit'),'skip');
   }else{
    await came(p,1,'playing');await came(p,1,'ended');await phase(p,'play');
    const media=await events(p);
    assert(media.find(x=>x.type==='playing'&&x.trusted).when-media.find(x=>x.type==='play-call').when>=7200);
    assert.equal(await view.getAttribute('data-preroll-exit'),'ended');
   }
   await p.locator('#duo-host-home').tap();
   await done();
   console.log('640×360 fast map entry: '+(userSkips?'held audio canceled before its eventual arrival.':'simulated 7.5s decode safely completes from actual playback.'));
  }
 }
 if(process.env.DUO_PREWARM_ONLY!=='fast-entry'){
   const {page:p,done}=await fixture(browser,v(640,360),{readyDelay:6600,delay:9300,noIdle:true});
   await assertTarget(p,64);await tap(p);await phase(p,'preroll');
   await came(p,1,'play-call');await readyToSkip(p);
   await came(p,1,'canplay');await phase(p,'preroll');
   const root=p.locator('#wh-duo-stage');
   assert.equal(await root.getAttribute('data-preroll-audio-owner'),'fresh');
   assert(!(await events(p)).some(x=>x.type==='playing'&&x.trusted),'real readiness alone is not heard');
   await came(p,1,'playing');await came(p,1,'ended');await phase(p,'play');
   const proof=await events(p);
   const asked=proof.find(e=>e.type==='play-call'),ready=proof.find(e=>e.type==='canplay'&&e.trusted),
    playing=proof.find(e=>e.type==='playing'&&e.trusted);
   assert(ready.when-asked.when>6400&&ready.when-asked.when<9000);
   assert(playing.when-asked.when>9000&&playing.when-asked.when<ready.when-asked.when+3500);
   assert.equal(await root.getAttribute('data-preroll-exit'),'ended');
   assert(Number(await root.getAttribute('data-preroll-ready-foreground-ms'))>6400);
   await p.locator('#duo-host-home').tap();
   await done();
   console.log('640×360 staged pressure: real canplay extends the actual-call deadline, real delayed playing/ended opens the kitchen.');
 }
 if(process.env.DUO_PREWARM_ONLY==='fast-entry'){
  const {page:p,done}=await fixture(browser,v(640,360),{delay:700,noIdle:true});
  await assertTarget(p,64);assert.deepEqual(await events(p),[]);
  await tap(p);await phase(p,'preroll');await readyToSkip(p);
  await came(p,1,'play-call');
  const root=p.locator('#wh-duo-stage');
  assert.equal(await root.getAttribute('data-preroll-audio-construct'),'entry');
  assert.equal(await root.getAttribute('data-preroll-map-schedule-state'),'scheduled');
  const attrs=await root.evaluate(el=>({...el.dataset}));
  const timeline=await events(p), created=timeline.find(e=>e.type==='new'), play=timeline.find(e=>e.type==='play-call');
  assert(Number(attrs.prerollEntryAt)<=created.when&&created.when<Number(attrs.prerollMountedAt)&&
   Number(attrs.prerollMountedAt)<=Number(attrs.prerollIntentAt)&&Number(attrs.prerollIntentAt)<=play.when);
  await came(p,1,'playing');await came(p,1,'ended');await phase(p,'play');
  assert.equal(await root.getAttribute('data-preroll-exit'),'ended');
  assert.equal((await events(p)).filter(e=>e.type==='new').length,1);
  await p.locator('#duo-host-home').tap();await done();
  console.log('640×360 fast actual map click: no warm player; one fresh audio created before mounting, then true playing and ended.');
 }
 }finally{await browser.close();cleanup();}
})().catch(err=>{console.error(err);process.exitCode=1;});
