'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
const {setup,seed,assertTarget,get,goLast,configs,pkey,akey,cleanup}=require('./map-touch-fixture.cjs');
const keys=['guan-castle-doors-guide','guan-car-door-guide','guan-car-window-guide','guan-car-headlight-guide','guan-han','guan-write-guide'];
const marks='wordharbor.manual-lessons.v1', done={high:4,done:true,started:true};
const scene=(p,value)=>p.waitForFunction(v=>document.querySelector('#stage')?.dataset.scene===v,value);
const gem=(p,id)=>p.locator('button[data-lesson="'+id+'"]');
const btn=(p,id)=>p.locator('#'+id).tap();
const raw=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
async function capture(context){
 await context.addInitScript(()=>{
  window.guanClips=[];window.guanTouches=[];window.guanSignals=[];
  const Original=window.Audio, playing=new Set();
  let id=0;
  window.Audio=function(url){
   const a=new Original(url),key=String(url).split('/').pop().replace(/\.mp3$/,'');
   if(!key.startsWith('guan-'))return a;
   const uid=++id;
   const stage=()=>document.querySelector('[data-guan-id="stage"]');
   const log=(event,trust)=>{
    window.guanClips.push({key,id:uid,event,trust,at:performance.now(),time:a.currentTime,
     duration:a.duration,rate:a.playbackRate,phase:stage()?.dataset.phase,left:stage()?.dataset.left,right:stage()?.dataset.right,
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
   const target=e.target.closest('[data-guan-id="rec-control-window"],[data-train-choice]');
   if(target)window.guanTouches.push({name,trust:e.isTrusted,at:performance.now(),id:target.getAttribute('data-guan-id')||'choice'});
  },true);
  if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=()=>{window.guanSignals.push('mic');throw Error('mic');};
  window.addEventListener('message',()=>window.guanSignals.push('message'));
 });
}
async function cue(p,key,event='playing',after=0,id=null){
 const args=[key,event,after,id];
 const match=([key,event,after,id])=>window.guanClips.find(r=>r.key===key&&r.event===event&&r.trust&&r.at>after&&(id===null||id===r.id));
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
 return p.locator('[data-map-progress-lesson="68"]');
}
async function leaveSettings(p){
 await btn(p,'map-progress-back');await btn(p,'map-settings-back');await goLast(p);
}
async function run(browser,width,height){
 const c=await browser.newContext({...configs,viewport:{width,height}});
 try{
  await capture(c);
  const v={...seed(width===640?68:67,true),[akey(60)]:{last:4,best:5},[akey(65)]:{last:0,best:0,total:5}};
  const {page:p,errors,unexpected}=await setup(c,true,v,{readyTimeout:26000});
  const scope=id=>'[data-guan-id="'+id+'"]',by=id=>p.locator(scope(id)), stage=by('stage');
  const attr=k=>stage.getAttribute('data-'+k);
  const wait=(key,value)=>p.waitForFunction(([sel,key,value])=>document.querySelector(sel)?.getAttribute('data-'+key)===value,
   [scope('stage'),key,value],{timeout:14000});
  const phase=value=>wait('phase',value);
  const gray=async()=>{assert.equal(await gem(p,70).count(),0);assert.equal(await p.locator('[data-node="70"] > span').count(),1);};
  await goLast(p);await gray();
  if(width===823){
   assert.equal(await gem(p,69).count(),0);
   const tile=await settings(p);await tile.tap();await btn(p,'map-progress-mark');await leaveSettings(p);
   assert.deepEqual(await get(p,marks),[68]);assert.equal(await get(p,pkey(68)),null);
  }
  await assertTarget(p,69);await goLast(p);
  const before=await raw(p);
  await gem(p,69).tap();await scene(p,'guan-course');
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
   const r=n.getBoundingClientRect();
   const hits=[[.5,.5],[.25,.25],[.75,.25],[.25,.75],[.75,.75]].map(([x,y])=>
    n.contains(document.elementFromPoint(r.left+x*r.width,r.top+y*r.height)));
   return {width:r.width,height:r.height,inside:r.width>=min&&r.height>=min&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,
    hits};
  },min);
  await phase('doors');assert(await unique());
  const opening=await cue(p,keys[0]);assert.equal(opening.phase,'doors');
  const paths={left:[[356,228],[380,228],[411,228],[454,228],[468,228]],
   right:[[624,228],[604,228],[572,228],[535,228],[515,228]]};
  const sides=width===640?['right','left']:['left','right'];
  const firstPath=await coords(by('scene'),paths[sides[0]]),secondPath=await coords(by('scene'),paths[sides[1]]);
  await drift(firstPath.slice(0,1),'touchCancel');assert.equal(await attr(sides[0]),'0');
  await touch('touchStart',[firstPath[0]]);
  const dragStart=await attr('dragging');
  assert.equal(dragStart,sides[0],JSON.stringify(await p.evaluate(pt=>{
   const n=document.elementFromPoint(pt.x,pt.y);
   return {pt,element:n?.outerHTML.slice(0,340),path:n?.parentElement?.outerHTML.slice(0,175)};
  },firstPath[0])));
  await touch('touchMove',[firstPath[1]]);await touch('touchMove',[firstPath[2]]);
  // Music should already have stopped on this real inward movement, not on lift or after 4.8s.
  const stop=await p.waitForFunction(id=>window.guanClips.find(c=>c.id===id&&c.event==='pause-call'),opening.id,
   {timeout:2000}).then(h=>h.jsonValue());
  assert.equal(await attr(sides[0]),'0');assert.equal(await attr('phase'),'doors');
  assert(stop.time<opening.duration-1&&stop.phase==='doors',JSON.stringify(stop));
  for(const q of firstPath.slice(3))await touch('touchMove',[q]);
  await touch('touchEnd');assert.equal(await attr(sides[0]),'1');assert.equal(await attr(sides[1]),'0');
  await drift(secondPath);await phase('lock');
  assert.equal(await attr('right'),'1');assert.equal(await attr('left'),'1');
  assert.equal(await by('shield').getAttribute('transform'),'translate(-41 -19) rotate(-12)');
  assert.equal(await by('latching').locator('.hit').count(),0);
  const hit={}, partKeys=['door','window','light'],timings={};
  for(const [i,pre] of ['rec-car','rec-door','rec-window'].entries()){
   await phase(pre);assert(await unique());
   const part=partKeys[i],target=by('rec-control-'+part);
   hit[part]=await fit(target.locator('rect.car-control-hit'));
   assert(hit[part].inside&&hit[part].hits.every(Boolean),JSON.stringify(hit[part]));
   const active=await cue(p,keys[i+1]);assert.equal(active.phase,pre);
   assert.equal(await by('rec-headlight').getAttribute('data-state'),'on');
   await tap(793,264);assert.equal(await attr('phase'),pre,'panda is inert');
   if(i===1){
    await tap(518,270);assert.equal(await attr('phase'),pre,'old door target is inert');
    await touch('touchStart',[await point(548,202)]);
    const windowEof=await full(p,active);assert.equal(await attr('phase'),pre);
    await touch('touchEnd');await phase('rec-window');
    const windowTouches=await p.evaluate(()=>window.guanTouches.filter(t=>t.id==='rec-control-window'));
    assert.deepEqual(windowTouches.map(x=>[x.name,x.trust]),[['touchstart',true],['touchend',true]]);
    assert(windowTouches[0].at<windowEof.at&&windowEof.at<windowTouches[1].at);
    Object.assign(timings,{windowDown:windowTouches[0].at,windowEof:windowEof.at,windowUp:windowTouches[1].at});
   }else{
    const [x,y]=[[518,270],null,[704,241]][i];
    await tap(x,y);await phase(i===0?'rec-door':'rec-lights');
   }
  }
  assert.equal(await by('rec-headlight').getAttribute('data-state'),'off');
  assert.equal(await by('rec-headlight-rays').count(),0);
  await phase('read-card');assert(await unique());
  await by('guan-read-next').tap();await phase('practice-question');
  const answers=by('practice').locator('[data-train-choice]');
  assert.deepEqual(await answers.evaluateAll(list=>list.map(n=>n.getAttribute('aria-label'))),['多','打','关','白']);
  assert.equal(await attr('answer-ready'),'false');
  assert.equal(await by('guan-text-answer').textContent(),'');
  const first=await cue(p,'guan-han'), correct=await point(544,350);
  await touch('touchStart',[correct]);
  const sample=await p.waitForFunction(id=>window.guanClips.find(x=>x.id===id&&x.event==='timeupdate'&&x.trust&&x.time>.45&&x.time<.82),
   first.id,{timeout:4000}).then(h=>h.jsonValue());
  assert.equal(sample.ready,'false');
  const firstEof=await full(p,first);await wait('answer-ready','true');
  await touch('touchEnd');assert.equal(await attr('cars'),'0');
  // Replay via trusted keyboard while the physical finger remains down. Its old permission must die.
  await touch('touchStart',[correct]);
  await by('guan-replay').press('Enter');await wait('answer-ready','false');
  const replay=await cue(p,'guan-han','playing',firstEof.at);
  assert.notEqual(replay.id,first.id);
  await full(p,replay);await wait('answer-ready','true');
  await touch('touchEnd');assert.equal(await attr('cars'),'0');
  await tap(544,350);await phase('practice-joining');assert.equal(await attr('cars'),'1');
  const choose=async (index,x)=>{
   await wait('question',String(index));await phase('practice-question');await tap(x,350);await phase('practice-joining');
  };
  await choose(1,310);await choose(2,427);
  await phase('writing');assert(await unique());assert.equal(await attr('written'),'0');
  const w=by('writing-overlay'),trace=w.locator('#trace'),writing=await cue(p,'guan-write-guide');
  const lines=await trace.locator('.outline').evaluateAll(nodes=>nodes.map(n=>
   n.getAttribute('d').match(/-?\d+(?:\.\d+)?/g).reduce((pairs,value,i)=>{
    if(i%2)pairs.at(-1).push(+value);else pairs.push([+value]);return pairs;
   },[])));
  assert.equal(lines.length,6);
  function subdivide(points){
   const result=[points[0]];
   for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],count=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/6);
    for(let j=1;j<=count;j++)result.push({x:a.x+(b.x-a.x)*j/count,y:a.y+(b.y-a.y)*j/count,id:1});}
   return result;
  }
  await drift(subdivide(await coords(trace,lines[0])), 'touchCancel');
  assert.equal(await w.getAttribute('data-stroke'),'0');
  for(let i=0;i<6;i++){
   await drift(subdivide(await coords(trace,lines[i])));
   assert.equal(await w.getAttribute('data-stroke'),String(i+1));
  }
  assert(await p.evaluate(id=>window.guanClips.some(c=>c.id===id&&c.event==='pause-call'),writing.id));
  await phase('local-complete');assert.deepEqual(await raw(p),before);
  const claim=by('guan-finish'),endFit=await fit(claim);
  assert(endFit.inside&&endFit.hits.every(Boolean),JSON.stringify(endFit));
  await claim.tap();await scene(p,'map');await goLast(p);await gray();
  assert.deepEqual(await get(p,pkey(69)),done);
  const after=await raw(p);
  assert.deepEqual(after,{...before,[pkey(69)]:JSON.stringify(done)});
  if(width===823){
   const tile=await settings(p);await tile.tap();await btn(p,'map-progress-undo');await leaveSettings(p);
   assert.deepEqual(await get(p,marks),[]);assert.equal(await gem(p,69).count(),0);
   assert.deepEqual(await get(p,pkey(69)),done);
   assert.deepEqual(await get(p,akey(65)),{last:0,best:0,total:5});
  }
  const clips=await p.evaluate(()=>window.guanClips);
  const active=clips.filter(c=>c.event==='playing');
  assert.deepEqual(active.map(x=>x.key),[...keys.slice(0,5),'guan-han',keys[5]]);
  assert(active.every(x=>x.active===1&&x.trust&&x.rate===1));
  assert(active.every(x=>clips.some(c=>c.event==='play-call'&&c.id===x.id&&c.time===0)));
  assert.deepEqual(await p.evaluate(()=>window.guanSignals),[]);
  assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);
  console.log(JSON.stringify({width,height,seeded68:width===640,manual68:width===823,hit,endFit,
   doorOrder:sides,castleEarlyStopMediaSecs:stop.time,castleDuration:opening.duration,
   clips:active.map(({key,id,phase})=>[key,id,phase]),...timings,firstMidGapSecs:sample.time,
   firstTrueEofSecs:firstEof.time,onlySaved:69,jiGray:true}));
  await cdp.detach();
 }finally{await c.close();}
}
(async()=>{
 const threshold=Number(process.env.GUAN_GUARD_KIB||3565158), start=Number(process.env.GUAN_START_KIB||3984589);
 const mem=()=>Number(fs.readFileSync('/proc/meminfo','utf8').match(/^MemAvailable:\s+(\d+)/m)?.[1]);
 let lowest=mem(),parked=false,watch,browser;
 try{
  if(!(lowest>=start)){console.error('PARKED before Chromium '+lowest+' (<'+start+')');process.exitCode=2;return;}
  browser=await chromium.launch(configs);
  watch=setInterval(()=>{
   const n=mem();lowest=Math.min(lowest,n);
   if(!parked&&!(n>=threshold)){parked=true;console.error('PARKED own browser '+n+' (<'+threshold+')');void browser.close();}
  },300);
  for(const [w,h] of [[640,360],[823,393]])if(!process.env.GUAN_WIDTH||String(w)===process.env.GUAN_WIDTH)await run(browser,w,h);
  console.log('Minimum observed MemAvailable: '+lowest+' KiB; floor '+threshold);
 }finally{if(watch)clearInterval(watch);if(browser?.isConnected())await browser.close();cleanup();}
})().catch(e=>{console.error(e);process.exitCode=1;});
