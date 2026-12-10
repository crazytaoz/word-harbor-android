'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
const {setup,seed,assertTarget,get,goLast,configs,pkey,akey,cleanup}=require('./map-touch-fixture.cjs');
const keys=['kai-stone-guide','kai-board-guide','kai-latch-guide','kai-han','kai-write-guide'];
const marks='wordharbor.manual-lessons.v1', done={high:4,done:true,started:true};
const scene=(p,value)=>p.waitForFunction(v=>document.querySelector('#stage')?.dataset.scene===v,value);
const gem=(p,id)=>p.locator('button[data-lesson="'+id+'"]');
const btn=(p,id)=>p.locator('#'+id).tap();
const raw=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
async function capture(context){
 await context.addInitScript(()=>{
  window.kaiClips=[];window.kaiTouches=[];window.kaiSignals=[];
  const Original=window.Audio, playing=new Set();
  let id=0;
  window.Audio=function(url){
   const a=new Original(url),key=String(url).split('/').pop().replace(/\.mp3$/,'');
   if(!key.startsWith('kai-'))return a;
   const uid=++id;
   const stage=()=>document.querySelector('[data-kai-id="stage"]');
   const log=(event,trust)=>{
    window.kaiClips.push({key,id:uid,event,trust,at:performance.now(),time:a.currentTime,
     duration:a.duration,rate:a.playbackRate,phase:stage()?.dataset.phase,door:stage()?.dataset.door,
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
   const target=e.target.closest('[data-kai-id="rec-latch-button"],[data-toy-choice]');
   if(target)window.kaiTouches.push({name,trust:e.isTrusted,at:performance.now(),id:target.getAttribute('data-kai-id')||'choice'});
  },true);
  if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=()=>{window.kaiSignals.push('mic');throw Error('mic');};
  window.addEventListener('message',()=>window.kaiSignals.push('message'));
 });
}
async function cue(p,key,event='playing',after=0,id=null){
 const args=[key,event,after,id];
 const match=([key,event,after,id])=>window.kaiClips.find(r=>r.key===key&&r.event===event&&r.trust&&r.at>after&&(id===null||id===r.id));
 await p.waitForFunction(match,args,{timeout:16000});
 return p.evaluate(match,args);
}
const full=async(p,row)=>{
 const ending=await cue(p,row.key,'ended',row.at,row.id);
 assert(ending.time>=ending.duration-.05&&ending.duration>1&&ending.rate===1);
 return ending;
};
async function settings(p){
 await btn(p,'map-settings-open');await btn(p,'map-progress-settings');
 return p.locator('[data-map-progress-lesson="67"]');
}
async function leaveSettings(p){
 await btn(p,'map-progress-back');await btn(p,'map-settings-back');await goLast(p);
}
async function run(browser,width,height){
 const c=await browser.newContext({...configs,viewport:{width,height}});
 try{
  await capture(c);
  const v={...seed(width===640?67:66,true),[akey(60)]:{last:4,best:5},[akey(65)]:{last:0,best:0,total:5}};
  const {page:p,errors,unexpected}=await setup(c,true,v,{readyTimeout:26000});
  const scope=id=>'[data-kai-id="'+id+'"]',by=id=>p.locator(scope(id)), stage=by('stage');
  const attr=k=>stage.getAttribute('data-'+k);
  const wait=(key,value)=>p.waitForFunction(([sel,key,value])=>document.querySelector(sel)?.getAttribute('data-'+key)===value,
   [scope('stage'),key,value],{timeout:14000});
  const phase=value=>wait('phase',value);
  const gray=async()=>{assert.equal(await gem(p,69).count(),0);assert.equal(await p.locator('[data-node="69"] > span').count(),1);};
  await goLast(p);await gray();
  if(width===823){
   assert.equal(await gem(p,68).count(),0);
   const tile=await settings(p);await tile.tap();await btn(p,'map-progress-mark');await leaveSettings(p);
   assert.deepEqual(await get(p,marks),[67]);assert.equal(await get(p,pkey(67)),null);
  }
  await assertTarget(p,68);await goLast(p);
  const before=await raw(p);
  await gem(p,68).tap();await scene(p,'kai-course');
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
  async function cave(cueKey,door){
   await wait('door',String(door));await phase('trace');
   assert.equal(await attr('strokes'),'0');assert(await unique());
   const start=await cue(p,cueKey);
   assert.equal(start.phase,'trace');assert.equal(start.door,String(door));
   const guides=[];
   for(let i=1;i<=4;i++){
    guides.push(await by('stroke'+i).evaluate(path=>{
     const l=path.getTotalLength(),n=Math.ceil(l/15),m=path.ownerSVGElement.getScreenCTM();
     return Array.from({length:n+1},(_,i)=>{
      const q=path.getPointAtLength(i*l/n).matrixTransform(m);return{x:q.x,y:q.y,id:1};
     });
    }));
   }
   await drift(guides[0],'touchCancel');assert.equal(await attr('strokes'),'0');
   for(const [i,g] of guides.entries()){
    await drift(g);assert.equal(await attr('strokes'),String(i+1));
   }
   assert.equal(await attr('total'),String(4*door));
   const same=await p.evaluate(id=>window.kaiClips.some(c=>c.id===id&&c.event==='pause-call'),start.id);
   assert(same,'valid drawing stopped the same prompt owner');
  }
  await cave('kai-stone-guide',1);await cave('kai-board-guide',2);
  await phase('rec-latch');assert(await unique());
  const hit=await fit(by('rec-latch-button'));assert(hit.inside&&hit.hits.every(Boolean),JSON.stringify(hit));
  const latch=await cue(p,'kai-latch-guide');
  await touch('touchStart',[await point(478,240)]);
  const latchEof=await full(p,latch);assert.equal(await attr('phase'),'rec-latch');
  await touch('touchEnd');await phase('rec-jiggle');
  const latchTouches=await p.evaluate(()=>window.kaiTouches.filter(t=>t.id==='rec-latch-button'));
  assert.deepEqual(latchTouches.map(x=>[x.name,x.trust]),[['touchstart',true],['touchend',true]]);
  assert(latchTouches[0].at<latchEof.at&&latchEof.at<latchTouches[1].at);
  await phase('read-opening');assert(await unique());
  await by('kai-read-next').tap();await phase('practice-question');
  const answers=by('practice').locator('[data-toy-choice]');
  assert.deepEqual(await answers.evaluateAll(list=>list.map(n=>n.getAttribute('aria-label'))),['坐','多','站','开']);
  assert.equal(await attr('answer-ready'),'false');
  assert.equal(await by('kai-text-answer').textContent(),'');
  const first=await cue(p,'kai-han'), correct=await point(661,382);
  await touch('touchStart',[correct]);
  const sample=await p.waitForFunction(id=>window.kaiClips.find(x=>x.id===id&&x.event==='timeupdate'&&x.trust&&x.time>.60&&x.time<1.21),
   first.id,{timeout:4000}).then(h=>h.jsonValue());
  assert.equal(sample.ready,'false');
  const firstEof=await full(p,first);await wait('answer-ready','true');
  await touch('touchEnd');assert.equal(await attr('toys'),'0');
  // Replay via trusted keyboard while the physical finger remains down. Its old permission must die.
  await touch('touchStart',[correct]);
  await by('kai-replay').press('Enter');await wait('answer-ready','false');
  const replay=await cue(p,'kai-han','playing',firstEof.at);
  assert.notEqual(replay.id,first.id);
  await full(p,replay);await wait('answer-ready','true');
  await touch('touchEnd');assert.equal(await attr('toys'),'0');
  await tap(661,382);await phase('practice-picked');assert.equal(await attr('toys'),'1');
  const choose=async (index,x)=>{
   await wait('question',String(index));await phase('practice-question');await tap(x,382);await phase('practice-picked');
  };
  await choose(1,325);await choose(2,661);
  await phase('writing');assert(await unique());assert.equal(await attr('written'),'0');assert.equal(await attr('total'),'8');
  const w=by('writing-overlay'),trace=w.locator('#trace'),writing=await cue(p,'kai-write-guide');
  const lines=await trace.locator('.outline').evaluateAll(nodes=>nodes.map(n=>
   n.getAttribute('d').match(/-?\d+(?:\.\d+)?/g).reduce((pairs,value,i)=>{
    if(i%2)pairs.at(-1).push(+value);else pairs.push([+value]);return pairs;
   },[])));
  assert.equal(lines.length,4);
  function subdivide(points){
   const result=[points[0]];
   for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],count=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/6);
    for(let j=1;j<=count;j++)result.push({x:a.x+(b.x-a.x)*j/count,y:a.y+(b.y-a.y)*j/count,id:1});}
   return result;
  }
  await drift(subdivide(await coords(trace,lines[0])), 'touchCancel');
  assert.equal(await w.getAttribute('data-stroke'),'0');
  for(let i=0;i<4;i++){
   await drift(subdivide(await coords(trace,lines[i])));
   assert.equal(await w.getAttribute('data-stroke'),String(i+1));
  }
  assert(await p.evaluate(id=>window.kaiClips.some(c=>c.id===id&&c.event==='pause-call'),writing.id));
  await phase('local-complete');assert.deepEqual(await raw(p),before);
  const claim=by('kai-finish'),endFit=await fit(claim);
  assert(endFit.inside&&endFit.hits.every(Boolean),JSON.stringify(endFit));
  await claim.tap();await scene(p,'map');await goLast(p);await gray();
  assert.deepEqual(await get(p,pkey(68)),done);
  const after=await raw(p);
  assert.deepEqual(after,{...before,[pkey(68)]:JSON.stringify(done)});
  if(width===823){
   const tile=await settings(p);await tile.tap();await btn(p,'map-progress-undo');await leaveSettings(p);
   assert.deepEqual(await get(p,marks),[]);assert.equal(await gem(p,68).count(),0);
   assert.deepEqual(await get(p,pkey(68)),done);
   assert.deepEqual(await get(p,akey(65)),{last:0,best:0,total:5});
  }
  const clips=await p.evaluate(()=>window.kaiClips);
  const active=clips.filter(c=>c.event==='playing');
  assert.deepEqual(active.map(x=>x.key),[...keys.slice(0,4),'kai-han',keys[4]]);
  assert(active.every(x=>x.active===1&&x.trust&&x.rate===1));
  assert(active.every(x=>clips.some(c=>c.event==='play-call'&&c.id===x.id&&c.time===0)));
  assert.deepEqual(await p.evaluate(()=>window.kaiSignals),[]);
  assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);
  console.log(JSON.stringify({width,height,seeded67:width===640,manual67:width===823,hit,endFit,
   clips:active.map(({key,id,phase})=>[key,id,phase]),latchEof:Math.round(latchEof.at),latchTouches,
   firstMidGapSecs:sample.time,firstTrueEofSecs:firstEof.time,onlySaved:68,guanGray:true}));
  await cdp.detach();
 }finally{await c.close();}
}
(async()=>{
 const threshold=Number(process.env.KAI_GUARD_KIB||3565158), start=Number(process.env.KAI_START_KIB||3984589);
 const mem=()=>Number(fs.readFileSync('/proc/meminfo','utf8').match(/^MemAvailable:\s+(\d+)/m)?.[1]);
 let lowest=mem(),parked=false,watch,browser;
 try{
  if(!(lowest>=start)){console.error('PARKED before Chromium '+lowest+' (<'+start+')');process.exitCode=2;return;}
  browser=await chromium.launch(configs);
  watch=setInterval(()=>{
   const n=mem();lowest=Math.min(lowest,n);
   if(!parked&&!(n>=threshold)){parked=true;console.error('PARKED own browser '+n+' (<'+threshold+')');void browser.close();}
  },300);
  for(const [w,h] of [[640,360],[823,393]])if(!process.env.KAI_WIDTH||String(w)===process.env.KAI_WIDTH)await run(browser,w,h);
  console.log('Minimum observed MemAvailable: '+lowest+' KiB; floor '+threshold);
 }finally{if(watch)clearInterval(watch);if(browser?.isConnected())await browser.close();cleanup();}
})().catch(e=>{console.error(e);process.exitCode=1;});
