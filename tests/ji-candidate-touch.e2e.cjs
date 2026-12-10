'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
const {setup,seed,assertTarget,get,goLast,configs,pkey,akey,cleanup}=require('./map-touch-fixture.cjs');
const keys=['ji-egg-stack-guide','ji-rooster-guide','ji-nest-guide','ji-han','ji-write-guide'];
const marks='wordharbor.manual-lessons.v1', done={high:4,done:true,started:true};
const scene=(p,value)=>p.waitForFunction(v=>document.querySelector('#stage')?.dataset.scene===v,value);
const gem=(p,id)=>p.locator('button[data-lesson="'+id+'"]');
const btn=(p,id)=>p.locator('#'+id).tap();
const raw=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
async function capture(context){
 await context.addInitScript(()=>{
  window.jiClips=[];window.jiTouches=[];window.jiSignals=[];
  const Original=window.Audio, playing=new Set();
  let id=0;
  window.Audio=function(url){
   const a=new Original(url),key=String(url).split('/').pop().replace(/\.mp3$/,'');
   if(!key.startsWith('ji-'))return a;
   const uid=++id;
   const stage=()=>document.querySelector('[data-ji-id="stage"]');
   const log=(event,trust)=>{
    window.jiClips.push({key,id:uid,event,trust,at:performance.now(),time:a.currentTime,
     duration:a.duration,rate:a.playbackRate,phase:stage()?.dataset.phase,egg:stage()?.dataset.eggs,
     ready:stage()?.dataset.answerReady,active:playing.size});
   };
   const play=a.play.bind(a),pause=a.pause.bind(a);
   a.play=()=>{log('play-call',false);return play();};
   a.pause=()=>{playing.delete(uid);log('pause-call',false);return pause();};
   for(const event of ['playing','ended','pause','error'])a.addEventListener(event,e=>{
    if(event==='playing'&&e.isTrusted)playing.add(uid);else if(event!=='playing')playing.delete(uid);
    log(event,e.isTrusted);
   });
   a.addEventListener('timeupdate',e=>log('timeupdate',e.isTrusted));
   return a;
  };
  for(const name of ['touchstart','touchend'])document.addEventListener(name,e=>{
   const target=e.target.closest('[data-ji-id="rec-rooster-button"],[data-ship-choice]');
   if(target)window.jiTouches.push({name,trust:e.isTrusted,at:performance.now(),id:target.getAttribute('data-ji-id')||'choice'});
  },true);
  if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=()=>{window.jiSignals.push('mic');throw Error('mic');};
  window.addEventListener('message',()=>window.jiSignals.push('message'));
 });
}
async function cue(p,key,event='playing',after=0,id=null){
 const args=[key,event,after,id];
 const match=([key,event,after,id])=>window.jiClips.find(r=>r.key===key&&r.event===event&&r.trust&&r.at>after&&(id===null||id===r.id));
 await p.waitForFunction(match,args,{timeout:16000});
 return p.evaluate(match,args);
}
const full=async(p,row)=>{
 const ending=await cue(p,row.key,'ended',row.at,row.id);
 assert(ending.time>=ending.duration-.05&&ending.duration>.8&&ending.rate===1,JSON.stringify(ending));
 return ending;
};
async function settings(p){
 await btn(p,'map-settings-open');await btn(p,'map-progress-settings');
 return p.locator('[data-map-progress-lesson="69"]');
}
async function leaveSettings(p){
 await btn(p,'map-progress-back');await btn(p,'map-settings-back');await goLast(p);
}
async function run(browser,width,height){
 const c=await browser.newContext({...configs,viewport:{width,height}});
 try{
  await capture(c);
  const v={...seed(width===640?69:68,true),[akey(60)]:{last:4,best:5},[akey(65)]:{last:0,best:0,total:5}};
  const {page:p,errors,unexpected}=await setup(c,true,v,{readyTimeout:26000});
  const scope=id=>'[data-ji-id="'+id+'"]',by=id=>p.locator(scope(id)), stage=by('stage');
  const attr=k=>stage.getAttribute('data-'+k);
  const wait=(key,value)=>p.waitForFunction(([sel,key,value])=>document.querySelector(sel)?.getAttribute('data-'+key)===value,
   [scope('stage'),key,value],{timeout:14000});
  const phase=value=>wait('phase',value);
  const gray=async()=>{
   assert.equal(await p.locator('button[data-assessment="test-70"]').count(),0);
   assert.equal(await p.locator('[data-node="test-70"] > span').count(),1);
   assert.equal(await gem(p,71).count(),0);
   assert.equal(await p.locator('[data-node="71"] > span').count(),1);
  };
  await goLast(p);await gray();
  if(width===823){
   assert.equal(await gem(p,70).count(),0);
   const tile=await settings(p);await tile.tap();await btn(p,'map-progress-mark');await leaveSettings(p);
   assert.deepEqual(await get(p,marks),[69]);assert.equal(await get(p,pkey(69)),null);
  }
  await assertTarget(p,70);await goLast(p);
  const before=await raw(p);
  await gem(p,70).tap();await scene(p,'ji-course');
  assert.deepEqual(await raw(p),before,'entry writes nothing');
  const cdp=await c.newCDPSession(p);
  const touch=(type,points=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
  const coords=(selector,vertices)=>selector.evaluate((s,vertices)=>vertices.map(([x,y])=>{
   const pt=s.createSVGPoint();pt.x=x;pt.y=y;
   const t=pt.matrixTransform(s.getScreenCTM());return {x:t.x,y:t.y,id:1};
  }),vertices);
  const point=async(x,y)=>(await coords(by('scene'),[[x,y]]))[0];
  async function tap(x,y){await touch('touchStart',[await point(x,y)]);await touch('touchEnd');}
  async function drift(pts,finish='touchEnd'){
   await touch('touchStart',[pts[0]]);
   for(let i=1;i<pts.length;i++)await touch('touchMove',[pts[i]]);
   await touch(finish);
  }
  const unique=async()=>await stage.evaluate(s=>{
   const ids=[document.getElementById('stage').id,...Array.from(s.querySelectorAll('[id]'),n=>n.id)];
   return new Set(ids).size===ids.length;
  });
  const fit=async(locator,min=44)=>locator.evaluate((n,min)=>{
   const r=n.getBoundingClientRect(),button=n.closest('[role="button"]')||n;
   // The egg icon is a sibling within its SVG button and bubbles to the same owner.
   const hits=[[.5,.5],[.25,.25],[.75,.25],[.25,.75],[.75,.75]].map(([x,y])=>
    button.contains(document.elementFromPoint(r.left+x*r.width,r.top+y*r.height)));
   return {width:r.width,height:r.height,inside:r.width>=min&&r.height>=min&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,
    hits};
  },min);
  await phase('low-ready');assert(await unique());
  const frame=await stage.evaluate(n=>{
   const inner=n.getBoundingClientRect(),outer=document.getElementById('stage').getBoundingClientRect();
   return {width:inner.width,height:inner.height,outerWidth:outer.width,
    fits:inner.left>=outer.left-.25&&inner.top>=outer.top-.25&&inner.right<=outer.right+.25&&inner.bottom<=outer.bottom+.25};
  });
  assert(frame.fits&&Math.abs(frame.width-frame.outerWidth)<.25&&Math.abs(frame.height/frame.width-420/960)<.001,JSON.stringify(frame));
  const hit={},eggTarget=()=>by('egg-button'),eggPts=[838,270];
  hit.egg=await fit(eggTarget().locator('rect.egg-hit'));
  assert(hit.egg.inside&&hit.egg.hits.every(Boolean),JSON.stringify(hit.egg));
  const opening=await cue(p,keys[0]);assert.equal(opening.phase,'low-ready');
  await tap(653,283);await tap(537,277);assert.equal(await attr('eggs'),'0');
  await touch('touchStart',[await point(...eggPts)]);await touch('touchCancel');
  assert.equal(await attr('eggs'),'0');
  await tap(...eggPts);await phase('low-step');assert.equal(await attr('eggs'),'1');
  const stop=await p.waitForFunction(id=>window.jiClips.find(c=>c.id===id&&c.event==='pause-call'),opening.id,
   {timeout:2500}).then(h=>h.jsonValue());
  assert(stop.time<opening.duration-.1,JSON.stringify(stop));
  await phase('high-ready');assert.equal(await attr('eggs'),'0');
  await p.waitForTimeout(450);
  assert.equal(await p.evaluate(k=>window.jiClips.filter(c=>c.key===k&&c.event==='play-call').length,keys[0]),1);
  await by('ji-replay').tap();
  const replayEgg=await cue(p,keys[0],'playing',opening.at);
  assert.equal(replayEgg.phase,'high-ready');
  for(let n=1;n<=3;n++){
   await tap(...eggPts);
   assert.equal(await attr('eggs'),String(n));
   assert.equal(await by('egg-stack').locator('use').count(),n);
   assert.equal(await attr('phase'),n<3?'high-ready':'high-step');
   assert.equal(await p.evaluate(k=>window.jiClips.filter(c=>c.key===k&&c.event==='play-call').length,keys[0]),2);
  }
  await phase('rec-rooster');assert(await unique());
  const rooster=by('rec-rooster-button');
  hit.rooster=await fit(rooster.locator('rect.rec-control-hit'));
  assert(hit.rooster.inside&&hit.rooster.hits.every(Boolean));
  const r=await cue(p,keys[1]);assert.equal(r.phase,'rec-rooster');
  assert.deepEqual(await by('rec-cards').locator('text').allTextContents(),['鸡']);
  await touch('touchStart',[await point(660,255)]);
  const rEof=await full(p,r);assert.equal(await attr('phase'),'rec-rooster');
  await touch('touchEnd');await phase('rec-nest');
  const touches=await p.evaluate(()=>window.jiTouches.filter(t=>t.id==='rec-rooster-button'));
  assert.deepEqual(touches.map(t=>[t.name,t.trust]),[['touchstart',true],['touchend',true]]);
  assert(touches[0].at<rEof.at&&rEof.at<touches[1].at);
  hit.nest=await fit(by('rec-nest-button').locator('rect.rec-control-hit'));
  assert(hit.nest.inside&&hit.nest.hits.every(Boolean));
  assert.deepEqual(await by('rec-cards').locator('text').allTextContents(),['鸡','公鸡']);
  const nesting=await cue(p,keys[2]);assert.equal(nesting.phase,'rec-nest');
  await tap(660,255);assert.equal(await attr('phase'),'rec-nest','old rooster target is inert');
  await touch('touchStart',[await point(472,311)]);await touch('touchCancel');
  assert.equal(await attr('phase'),'rec-nest');
  await tap(472,311);await phase('rec-nest-open');
  assert.deepEqual(await by('rec-cards').locator('text').allTextContents(),['鸡','公鸡','鸡窝']);
  const nestStop=await p.evaluate(id=>window.jiClips.some(c=>c.id===id&&c.event==='pause-call'),nesting.id);
  assert(nestStop);
  await phase('rec-chicks');
  assert.deepEqual(await by('rec-cards').locator('text').allTextContents(),['鸡','公鸡','鸡窝','鸡窝旁有很多小鸡。']);
  assert.equal(await by('recognition').locator('[role="button"]').count(),0);
  await phase('read-card');assert(await unique());
  await by('ji-read-next').tap();await phase('practice-question');
  const answers=by('practice').locator('[data-ship-choice]');
  assert.deepEqual(await answers.evaluateAll(list=>list.map(n=>n.getAttribute('aria-label'))),['片','只','坐','鸡']);
  assert.equal(await attr('answer-ready'),'false');
  assert.equal(await by('ji-text-answer').textContent(),'');
  const first=await cue(p,'ji-han'), correct=await point(661,350);
  await touch('touchStart',[correct]);
  const sample=await p.waitForFunction(id=>window.jiClips.find(x=>x.id===id&&x.event==='timeupdate'&&x.trust&&x.time>.63&&x.time<1.04),
   first.id,{timeout:4000}).then(h=>h.jsonValue());
  assert.equal(sample.ready,'false');
  const firstEof=await full(p,first);await wait('answer-ready','true');
  await touch('touchEnd');assert.equal(await attr('aboard'),'0');
  // Replay via trusted keyboard while the physical finger remains down. Its old permission must die.
  await touch('touchStart',[correct]);
  await by('ji-replay').press('Enter');await wait('answer-ready','false');
  const replay=await cue(p,'ji-han','playing',firstEof.at);
  assert.notEqual(replay.id,first.id);
  await full(p,replay);await wait('answer-ready','true');
  await touch('touchEnd');assert.equal(await attr('aboard'),'0');
  await tap(661,350);await phase('practice-boarding');assert.equal(await attr('aboard'),'0');
  await phase('practice-onboard');assert.equal(await attr('aboard'),'1');
  const choose=async (index,x)=>{
   await wait('question',String(index));await phase('practice-question');await tap(x,350);await phase('practice-boarding');
   assert.equal(await attr('aboard'),String(index));
   await phase('practice-onboard');assert.equal(await attr('aboard'),String(index+1));
  };
  await choose(1,310);await choose(2,544);
  await phase('practice-complete');assert.equal(await attr('aboard'),'3');
  await phase('writing');assert(await unique());assert.equal(await attr('written'),'0');
  const w=by('writing-overlay'),trace=w.locator('#trace'),writing=await cue(p,keys[4]);
  const lines=await trace.locator('.outline').evaluateAll(nodes=>nodes.map(n=>
   n.getAttribute('d').match(/-?\d+(?:\.\d+)?/g).reduce((pairs,value,i)=>{
    if(i%2)pairs.at(-1).push(+value);else pairs.push([+value]);return pairs;
   },[])));
  assert.equal(lines.length,7);
  function subdivide(points){
   const result=[points[0]];
   for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],count=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/6);
    for(let j=1;j<=count;j++)result.push({x:a.x+(b.x-a.x)*j/count,y:a.y+(b.y-a.y)*j/count,id:1});}
   return result;
  }
  await drift(subdivide(await coords(trace,lines[0])), 'touchCancel');
  assert.equal(await w.getAttribute('data-stroke'),'0');
  for(let i=0;i<7;i++){
   await drift(subdivide(await coords(trace,lines[i])));
   assert.equal(await w.getAttribute('data-stroke'),String(i+1));
  }
  assert(await p.evaluate(id=>window.jiClips.some(c=>c.id===id&&c.event==='pause-call'),writing.id));
  await phase('writing-train');assert.equal(await by('ji-local-plus-one').count(),0);
  await phase('local-complete');assert.deepEqual(await raw(p),before);
  const claim=by('ji-finish'),endFit=await fit(claim);
  assert(endFit.inside&&endFit.hits.every(Boolean),JSON.stringify(endFit));
  await claim.tap();await scene(p,'map');await goLast(p);await gray();
  assert.deepEqual(await get(p,pkey(70)),done);
  const after=await raw(p);
  assert.deepEqual(after,{...before,[pkey(70)]:JSON.stringify(done)});
  if(width===823){
   const tile=await settings(p);await tile.tap();await btn(p,'map-progress-undo');await leaveSettings(p);
   assert.deepEqual(await get(p,marks),[]);assert.equal(await gem(p,70).count(),0);
   assert.deepEqual(await get(p,pkey(70)),done);
   assert.deepEqual(await get(p,akey(65)),{last:0,best:0,total:5});
  }
  const clips=await p.evaluate(()=>window.jiClips);
  const active=clips.filter(c=>c.event==='playing');
  assert.deepEqual(active.map(x=>x.key),[keys[0],...keys.slice(0,4),'ji-han',keys[4]]);
  assert(active.every(x=>x.active===1&&x.trust&&x.rate===1));
  assert(active.every(x=>clips.some(c=>c.event==='play-call'&&c.id===x.id&&c.time===0)));
  assert.deepEqual(await p.evaluate(()=>window.jiSignals),[]);
  assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);
  console.log(JSON.stringify({width,height,seeded69:width===640,manual69:width===823,frame,hit,endFit,
   eggEarlyStopMediaSecs:stop.time,eggDuration:opening.duration,highAuto:false,
   clips:active.map(({key,id,phase})=>[key,id,phase]),roosterDown:touches[0].at,roosterEof:rEof.at,roosterUp:touches[1].at,
   firstMidGapSecs:sample.time,firstTrueEofSecs:firstEof.time,onlySaved:70,test70Gray:true,diGray:true}));
  await cdp.detach();
 }finally{await c.close();}
}
(async()=>{
 const threshold=Number(process.env.JI_GUARD_KIB||3565158), start=Number(process.env.JI_START_KIB||3984589);
 const mem=()=>Number(fs.readFileSync('/proc/meminfo','utf8').match(/^MemAvailable:\s+(\d+)/m)?.[1]);
 let lowest=mem(),parked=false,watch,browser;
 try{
  const waitMs=Number(process.env.JI_WAIT_START_MS||0),deadline=Date.now()+waitMs;
  while(!(lowest>=start)&&Date.now()<deadline){
   await new Promise(r=>setTimeout(r,1800));lowest=mem();
  }
  if(!(lowest>=start)){console.error('PARKED before Chromium '+lowest+' (<'+start+')');process.exitCode=2;return;}
  console.log('Starting one Chromium at '+lowest+' KiB');
  browser=await chromium.launch(configs);
  watch=setInterval(()=>{
   const n=mem();lowest=Math.min(lowest,n);
   if(!parked&&!(n>=threshold)){parked=true;console.error('PARKED own browser '+n+' (<'+threshold+')');void browser.close();}
  },300);
  for(const [w,h] of [[640,360],[823,393]])if(!process.env.JI_WIDTH||String(w)===process.env.JI_WIDTH)await run(browser,w,h);
  console.log('Minimum observed MemAvailable: '+lowest+' KiB; floor '+threshold);
 }finally{if(watch)clearInterval(watch);if(browser?.isConnected())await browser.close();cleanup();}
})().catch(e=>{console.error(e);process.exitCode=1;});
