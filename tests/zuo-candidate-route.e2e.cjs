'use strict';

const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {setup,seed,assertTarget,get,goLast,configs,pkey,akey,cleanup}=require('./map-touch-fixture.cjs');
const {playZhan}=require('./zhan-scoped-host-touch.e2e.cjs');
const fs=require('node:fs');
const {cleanupZhiFixture}=require('./zhi-map-touch.e2e.cjs');
const zhan=pkey(66), zuo=pkey(67), mark='wordharbor.manual-lessons.v1';
const done={high:4,done:true,started:true};
const scene=(p,expected)=>p.waitForFunction(scene=>document.querySelector('#stage')?.dataset.scene===scene,expected);
const btn=(p,id)=>p.locator('#'+id).tap();
const gem=(p,id)=>p.locator('button[data-lesson="'+id+'"]');
const settings=async p=>{await btn(p,'map-settings-open');await btn(p,'map-progress-settings');};
const leave=async p=>{await btn(p,'map-progress-back');await btn(p,'map-settings-back');await goLast(p);};
const tile=(p,id)=>p.locator('[data-map-progress-lesson="'+id+'"]');
const snap=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().filter(k=>
 k!=='wordharbor.lesson.67').map(k=>[k,localStorage.getItem(k)])));
const keys=['zuo-jump-guide','zuo-sit-guide','zuo-soil-guide','zuo-car-guide','zuo-han'];
const since=p=>p.evaluate(()=>window.clips.length);
async function heard(p,key,event,from=0,id=null){
 await p.waitForFunction(([key,event,from,id])=>window.clips.slice(from).some(x=>
  x.key===key&&x.event===event&&x.trust&&(id===null||x.id===id)),[key,event,from,id],{timeout:19000});
 return p.evaluate(([key,event,from,id])=>window.clips.slice(from).find(x=>
  x.key===key&&x.event===event&&x.trust&&(id===null||x.id===id)),[key,event,from,id]);
}
async function capture(context){
 await context.addInitScript(()=>{
  window.clips=[];window.signals=[];
  const NativeAudio=window.Audio, active=new Set();let id=0;
  window.Audio=function(url){
   const key=String(url).split('/').pop().replace(/\.mp3$/,'');
   const a=new NativeAudio(url),own=++id;
   const log=(event,trust)=>window.clips.push({id:own,key,event,trust,rate:a.playbackRate,
    at:performance.now(),point:a.currentTime,duration:a.duration,multiple:active.size,
    phase:document.querySelector('[data-zuo-id="stage"]')?.dataset.phase,
    range:document.querySelector('[data-zuo-id="stage"]')?.dataset.range,
    target:!!document.querySelector('[data-zuo-id="rec-soil-button"],[data-zuo-id="rec-car-button"]')});
   const play=a.play.bind(a),pause=a.pause.bind(a);
   a.play=()=>{log('play-call',false);return play();};
   a.pause=()=>{active.delete(own);log('pause-call',false);return pause();};
   log('new',false);
   for(const event of ['playing','ended','error','pause'])a.addEventListener(event,e=>{
    if(event==='playing'&&e.isTrusted)active.add(own);
    if(event!=='playing')active.delete(own);
    log(event,e.isTrusted);
   });
   return a;
  };
  if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=()=>{window.signals.push('mic');throw Error('mic');};
  window.addEventListener('message',()=>window.signals.push('message'));
 });
}
async function full(p,start){
 const finish=await heard(p,start.key,'ended',0,start.id);
 assert(finish.point>=finish.duration-.05&&finish.duration>0&&finish.rate===1,JSON.stringify(finish));
 return finish;
}
async function stopOrder(p,start,phase){
 const stop=await p.evaluate(id=>window.clips.find(x=>x.id===id&&x.event==='pause-call'),start.id);
 assert(stop&&stop.phase===phase&&stop.at>=start.at,JSON.stringify({start,stop,phase}));
 return stop;
}


async function crossOpeningEof(p,c,width){
 const scope=id=>'[data-zuo-id="'+id+'"]', by=id=>p.locator(scope(id)), stage=by('stage'), arrow=by('action');
 const wait=(data,value)=>p.waitForFunction(([selector,data,value])=>
  document.querySelector(selector)?.dataset[data]===value,[scope('stage'),data,value],{timeout:17000});
 const state=()=>stage.evaluate(n=>Object.fromEntries(['phase','primer','range','jumps','hearts','launchReason']
  .map(k=>[k,n.dataset[k]||null])));
 await assertTarget(p,67);await goLast(p);await gem(p,67).tap();await scene(p,'zuo-course');
 await wait('phase','ready');
 await arrow.evaluate(n=>{
  window.arrowEvents=[];
  for(const name of ['touchstart','touchend','touchcancel'])n.addEventListener(name,e=>
   window.arrowEvents.push({name,trust:e.isTrusted,at:performance.now()}),true);
 });
 const first=await heard(p,'zuo-jump-guide','playing');
 const r=await arrow.boundingBox();
 const cdp=await c.newCDPSession(p);
 try{
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});
  const ended=await full(p,first);await wait('primer','heard');
  assert.deepEqual(await state(),{phase:'ready',primer:'heard',range:'900',jumps:'0',hearts:'3',launchReason:null});
  assert.match(await by('start-run').textContent(),/开始跑/);
  const home=await snap(p);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await wait('phase','practice-jump');
  assert.deepEqual(await state(),{phase:'practice-jump',primer:'practice-jump',range:'900',jumps:'0',hearts:'3',launchReason:null});
  await wait('phase','run');
  assert.equal((await state()).launchReason,'landed');
  assert.equal((await state()).jumps,'0');
  const events=await p.evaluate(()=>window.arrowEvents);
  assert.deepEqual(events.map(x=>[x.name,x.trust]),[['touchstart',true],['touchend',true]]);
  assert(first.at<=events[0].at&&events[0].at<ended.at&&ended.at<events[1].at);
  assert.equal(await get(p,zuo),null);assert.deepEqual(await snap(p),home);
  await btn(p,'zuo-host-home');await scene(p,'map');
  console.log(JSON.stringify({width,id:first.id,playing:first.at,touchDown:events[0].at,
   ended:ended.at,touchUp:events[1].at,span:ended.duration,stationary:true,unscored:true}));
 }finally{await cdp.detach();}
}

async function locked(p){
 await goLast(p);
 assert.equal(await gem(p,67).count(),0);
 assert.equal(await p.locator('[data-node="67"] > span').count(),1);
 await p.evaluate(()=>{
  const fake=document.createElement('button');fake.dataset.lesson='67';
  document.querySelector('#stage').append(fake);fake.click();fake.remove();
 });
 await scene(p,'map');assert.equal(await get(p,zuo),null);
}

async function playZuo(p,c,width,entryFrom){
 const scope=id=>'[data-zuo-id="'+id+'"]', by=id=>p.locator(scope(id)), stage=by('stage'), svg=by('scene');
 const wait=(expected)=>p.waitForFunction(([selector,expected])=>
  document.querySelector(selector)?.dataset.phase===expected,[scope('stage'),expected],{timeout:18000});
 const attr=key=>stage.getAttribute('data-'+key);
 const cdp=await c.newCDPSession(p);
 const touch=(type,p=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:p});
 const pts=(surface,vertices)=>surface.evaluate((s,vertices)=>vertices.map(([x,y])=>{
  const p=s.createSVGPoint();p.x=x;p.y=y;
  const q=p.matrixTransform(s.getScreenCTM());return {x:q.x,y:q.y,id:1};
 }),vertices);
 const tap=async(x,y,end='touchEnd')=>{await touch('touchStart',await pts(svg,[[x,y]]));await touch(end);};
 const cancel=async n=>{
  const r=await n.boundingBox();
  await touch('touchStart',[{x:r.x+r.width/2,y:r.y+r.height/2,id:1}]);await touch('touchCancel');
 };
 const fitting=async n=>n.evaluate(e=>{
  const b=e.getBoundingClientRect();
  return b.width>=44&&b.height>=44&&b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight&&
   [[.5,.5],[.22,.5],[.78,.5],[.5,.22],[.5,.78]].every(([fx,fy])=>
    e.contains(document.elementFromPoint(b.left+b.width*fx,b.top+b.height*fy)));
 });
 const fitsNext=async id=>{
  const ui=by(id), speaker=by('guide-replay');
  assert(await speaker.isVisible());
  const [a,b]=await Promise.all([speaker.boundingBox(),ui.boundingBox()]);
  assert(a.width>=44&&a.height>=44);
  assert(a.x+a.width<=b.x||b.x+b.width<=a.x||a.y+a.height<=b.y||b.y+b.height<=a.y,JSON.stringify({id,a,b}));
 };
 await wait('ready');
 const arrow=by('action'), cue=by('jump-primer-art');
 assert(await fitting(arrow));await fitsNext('action');
 assert.equal(await attr('range'),'900');assert.equal(await attr('jumps'),'0');
 const first=await heard(p,'zuo-jump-guide','playing',entryFrom);
 assert.equal(first.phase,'ready');assert.equal(first.range,'900');
 assert.equal(await cue.evaluate(n=>getComputedStyle(n).pointerEvents),'none');
 await cancel(arrow);assert.equal(await attr('range'),'900');
 await stage.evaluate(s=>{
  window.__zuoFrames=[];
  const obs=new MutationObserver(()=>{
   const {phase,range,jumps,hearts,launchReason}=s.dataset;
   if(!window.__zuoFrames.some(f=>f.phase===phase)&&['practice-jump','run'].includes(phase)){
    window.__zuoFrames.push({phase,range,jumps,hearts,launchReason,at:performance.now()});
   }
   if(phase==='run'&&Number(range)<=523){
    window.__zuoFrames.push({phase:'first-hazard',range,at:performance.now()});obs.disconnect();
   }
  });
  obs.observe(s,{attributes:true,attributeFilter:['data-phase','data-range']});
 });
 if(width===640){
  await full(p,first);
  await p.waitForFunction(()=>document.querySelector('[data-zuo-id="stage"]').dataset.openingCue==='heard');
  assert.equal(await attr('phase'),'ready','true EOF enables ▶ but never starts motion');
  assert.equal(await attr('range'),'900');
  const before=await since(p);await by('guide-replay').tap();
  const second=await heard(p,'zuo-jump-guide','playing',before);
  assert.notEqual(second.id,first.id);assert.equal(await attr('primer'),'waiting');
  await full(p,second);assert.equal(await attr('phase'),'ready');
  assert.equal(await attr('range'),'900');await by('start-run').tap();
 }else{
  await arrow.tap();await wait('practice-jump');await stopOrder(p,first,'ready');
  assert.equal(await attr('range'),'900');assert.equal(await attr('jumps'),'0');
 }
 await wait('run');
 assert.equal(await attr('launch-reason'),width===640?'heard':'landed');
 assert.equal(await cue.isVisible(),false);assert(await fitting(arrow));
 assert.equal(await get(p,zuo),null);
 await arrow.tap();
 await p.waitForFunction(selector=>document.querySelector(selector)?.dataset.jumps==='1',scope('stage'),{timeout:5000});
 await p.waitForFunction(()=>window.__zuoFrames.some(x=>x.phase==='first-hazard'));
 const movement=await p.evaluate(()=>window.__zuoFrames);
 const run=movement.find(x=>x.phase==='run'),hazard=movement.find(x=>x.phase==='first-hazard');
 const firstGap=Math.round(hazard.at-run.at);
 assert.deepEqual([run.range,run.jumps,run.hearts],['900','0','3']);
 assert(firstGap>=2080&&firstGap<6500,JSON.stringify({firstGap,movement}));
 if(width===823)assert.deepEqual(movement.filter(x=>x.phase==='practice-jump').map(x=>[x.range,x.jumps,x.hearts]),[['900','0','3']]);
 for(let i=0;i<3;i++){
  await wait('seat-ready');
  assert.equal(await attr('seats'),String(i));assert.equal(await attr('hearts'),'3');
  assert.equal(await by('action').textContent(),'坐');
  await cancel(by('action'));assert.equal(await attr('phase'),'seat-ready');
  await fitsNext('action');
  if(i===0){
   const sit=await heard(p,'zuo-sit-guide','playing',entryFrom);
   assert.equal(sit.phase,'seat-ready');
   if(width===640)await full(p,sit);
  }else assert.equal(await attr('guide-state'),'idle','only the first seat narrates automatically');
  await by('action').tap();await wait('seated');
  assert.equal(await attr('seats'),String(i+1));
  assert.equal(await by('combined').getAttribute('visibility'),'visible');
 }
 await wait('rec-soil');assert.equal(await attr('ribbon'),'split');
 assert.equal(await attr('hearts'),'3','visual splashes do not infer heart loss');
 assert.equal(await attr('splashes'),'1');
 await fitsNext('rec-soil-button');
 const soil=await heard(p,'zuo-soil-guide','playing',entryFrom);
 assert.equal(soil.phase,'rec-soil');assert(soil.target);
 if(width===640){
  await full(p,soil);await tap(810,118);await tap(480,209,'touchCancel');assert.equal(await attr('phase'),'rec-soil');
 }
 await tap(480,209);await wait('rec-sit');assert.equal(await by('rec-big-zuo').textContent(),'坐');
 const soilStopped=await stopOrder(p,soil,'rec-soil');
 await wait('rec-car');await fitsNext('rec-car-button');
 const car=await heard(p,'zuo-car-guide','playing',entryFrom);
 assert.equal(car.phase,'rec-car');assert(car.target);assert(car.at>=soilStopped.at);
 if(width===640)await full(p,car);
 await tap(535,271,'touchCancel');assert.equal(await attr('phase'),'rec-car');
 await tap(535,271);await wait('rec-passengers');assert.equal(await attr('inside'),'2');
 await wait('rec-complete');
 assert.deepEqual(await by('rec-cards').locator('text').allTextContents(),['坐','坐下','坐车','我们坐车回家了。']);
 await wait('read-opening');
 await p.waitForTimeout(3500);
 assert.equal(await attr('phase'),'read-opening','the read picture cannot grade or skip forward automatically');
 assert(await fitting(by('continue-read')));await by('continue-read').tap();
 await wait('practice-question');
 assert.equal(await attr('answer-ready'),'false');
 assert.equal(await by('text-answer').isVisible(),false);
 assert(await fitting(by('listen')));assert(await fitting(by('text-help')));
 assert.doesNotMatch(await by('practice-cue').textContent(),/找「坐」|文字提示：坐/);
 const cards=by('practice').locator('[data-juice-choice]');
 const area=await by('listen-controls').boundingBox();
 for(const b of await cards.all()){
  const bb=await b.boundingBox();assert(area.y+area.height<bb.y,'listen/help do not cover the real cards');
 }
 const han=await heard(p,'zuo-han','playing',entryFrom);
 await tap(310,375);assert.equal(await attr('phase'),'practice-question');
 await full(p,han);
 await p.waitForFunction(()=>document.querySelector('[data-zuo-id="stage"]').dataset.answerReady==='true');
 const from=await since(p);await by('listen').tap();
 const replay=await heard(p,'zuo-han','playing',from);
 assert.notEqual(replay.id,han.id);assert.equal(await attr('answer-ready'),'false');
 await tap(310,375);assert.equal(await attr('phase'),'practice-question');
 await full(p,replay);
 await p.waitForFunction(()=>document.querySelector('[data-zuo-id="stage"]').dataset.answerReady==='true');
 assert.equal(await by('text-answer').isVisible(),false);
 const choices=by('practice').locator('[data-juice-choice]');
 for(const [i,[words,right]] of [['坐 站 片 多',0],['厂 白 只 坐',3],['片 多 坐 鱼',2]].entries()){
  await wait('practice-question');assert.equal(await attr('question'),String(i));
  assert.deepEqual(await choices.evaluateAll(n=>n.map(x=>x.getAttribute('aria-label'))),words.split(' '));
  await tap(310+117*((right+1)%4),375);assert.equal(await attr('phase'),'practice-question');
  await tap(310+117*right,375);await wait('practice-juice');
 }
 await wait('writing');
 const pad=by('writing-overlay'), trace=pad.locator('#trace');
 const paths=await trace.locator('path.outline').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('d')
  .match(/-?\d+(?:\.\d+)?/g).reduce((a,v,i)=>{if(i%2)a[a.length-1].push(+v);else a.push([+v]);return a;},[])));
 async function draw(points,kind='touchEnd'){
  const screen=await pts(trace,points);await touch('touchStart',[screen[0]]);
  for(let i=1;i<screen.length;i++){
   const a=screen[i-1],b=screen[i],n=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/5);
   for(let j=1;j<=n;j++)await touch('touchMove',[{x:a.x+(b.x-a.x)*j/n,y:a.y+(b.y-a.y)*j/n,id:1}]);
  }
  await touch(kind);
 }
 assert.equal(paths.length,7);
 await draw(paths[6]);await draw(paths[0].slice().reverse());await draw(paths[0],'touchCancel');
 assert.equal(await pad.getAttribute('data-stroke'),'0');
 for(const [i,line] of paths.entries()){
  await draw(line);assert.equal(await pad.getAttribute('data-stroke'),String(i+1));
 }
 await wait('writing-reward');assert.equal(await by('finish').isVisible(),false);
 assert.equal(await get(p,zuo),null);
 await wait('claim');
 await by('finish').evaluate(n=>n.click());assert.equal(await get(p,zuo),null);
 assert(await fitting(by('finish')));await by('finish').tap();await scene(p,'map');
 assert.deepEqual(await get(p,zuo),done);
 await assertTarget(p,68);
 assert(await p.locator('#start').isDisabled());assert.equal(await gem(p,68).count(),0);
 await cdp.detach();
 const clips=await p.evaluate(from=>window.clips.slice(from),entryFrom);
 const actual=clips.filter(x=>keys.includes(x.key)&&x.event==='playing');
 assert(keys.every(k=>actual.some(x=>x.key===k&&x.trust)));
 assert(actual.every(x=>x.multiple===1&&x.rate===1));
 assert(actual.every(x=>clips.some(y=>y.id===x.id&&y.event==='play-call'&&y.point===0)));
 assert.equal(actual.filter(x=>x.key==='zuo-sit-guide').length,1);
 if(width===640)assert(keys.every(k=>clips.some(x=>x.key===k&&x.event==='ended'&&x.trust)));
 if(width===823)assert(!clips.some(x=>x.id===first.id&&x.event==='ended'));
 console.log(JSON.stringify({width,firstGap,starts:actual.map(({key,id,phase})=>[key,id,phase]),
  full:clips.filter(x=>keys.includes(x.key)&&x.event==='ended'&&x.trust).map(x=>x.key),
  unscored:'practice and microphone absent',actualCommit:true}));
}

(async()=>{
 const floor=Number(process.env.ZUO_GUARD_KIB||3565158);
 const free=()=>Number(fs.readFileSync('/proc/meminfo','utf8').match(/^MemAvailable:\s+(\d+)/m)?.[1]);
 let minimum=free(),browser,watch,guarded=false;
 const guard=()=>{
  const now=free();minimum=Math.min(minimum,now);
  if(!guarded&&now<floor){
   guarded=true;console.error('PARKED own Chromium at '+now+' KiB below '+floor);
   if(browser)void browser.close();
  }
 };
 try{
  guard();if(guarded){process.exitCode=2;return;}
  browser=await chromium.launch(configs);watch=setInterval(guard,300);
  for(const [width,height] of [[823,393],[640,360]].filter(v=>!process.env.ZUO_WIDTH||String(v[0])===process.env.ZUO_WIDTH)){
   const c=await browser.newContext({...configs,viewport:{width,height},reducedMotion:width===640?'reduce':'no-preference'});
   await capture(c);
   const v={...seed(65,true),[akey(60)]:{best:5,last:4},[akey(65)]:{last:0,best:0,total:5}};
   const eofOnly=process.env.ZUO_EOF_TOUCH_ONLY==='1';
   if(eofOnly)v[zhan]=done; // Isolate only the gesture/EOF interaction in the real mounted course.
   const {page:p,unexpected,errors}=await setup(c,true,v,{readyTimeout:24000});
   if(eofOnly){
    await crossOpeningEof(p,c,width);assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[]);
    await c.close();continue;
   }
   await locked(p);
   if(width===640){
    await assertTarget(p,66);await gem(p,66).tap();
    await playZhan(p,c,{width,height,checkUnclaimed:async()=>assert.equal(await get(p,zhan),null),
     finish:async()=>{await scene(p,'map');assert.deepEqual(await get(p,zhan),done);await assertTarget(p,67);},
     remount:async()=>{await goLast(p);await gem(p,66).tap();await scene(p,'zhan-course');},
     exit:()=>btn(p,'zhan-host-home'),checkAfterExit:async()=>assert.deepEqual(await get(p,zhan),done)});
    assert.equal(await get(p,mark),null);
   }else{
    await settings(p);assert.equal(await tile(p,67).count(),0);
    await tile(p,66).tap();await btn(p,'map-progress-mark');await leave(p);assert(await gem(p,67).isEnabled());
    assert.equal(await get(p,zhan),null);
    await settings(p);await tile(p,66).tap();await btn(p,'map-progress-undo');await leave(p);await locked(p);
    assert.deepEqual(await get(p,mark),[]);
    await settings(p);await tile(p,66).tap();await btn(p,'map-progress-mark');await leave(p);
   }
   await assertTarget(p,67);await goLast(p);
   // Leave the first gated opening early, before touching anything irreversible.
   await gem(p,67).tap();await scene(p,'zuo-course');await btn(p,'zuo-host-home');
   assert.equal(await get(p,zuo),null);
   const before=await snap(p);
   const entryFrom=await since(p);
   if(width===640)await btn(p,'start');else await gem(p,67).tap();
   await scene(p,'zuo-course');await playZuo(p,c,width,entryFrom);
   assert.deepEqual(await snap(p),before,'one new lesson key only, with no reward or assessment write');
   await p.reload();assert.deepEqual(await get(p,zuo),done);
   if(width===823){
    await settings(p);await tile(p,66).tap();await btn(p,'map-progress-undo');await leave(p);
    assert.deepEqual(await get(p,mark),[]);
    assert.equal(await gem(p,67).count(),0,'undoing the only prerequisite relocks the route');
    assert.deepEqual(await get(p,zuo),done,'undo never deletes real 坐 completion');
    assert.deepEqual(await get(p,akey(65)),{last:0,best:0,total:5});
   }
   assert.equal(await get(p,'wordharbor.stars'),null);

   assert.deepEqual(await p.evaluate(()=>window.signals),[]);
   assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[]);
   await c.close();
  }
   console.log('Minimum observed MemAvailable: '+minimum+' KiB; guard floor: '+floor);
 }finally{if(watch)clearInterval(watch);if(browser)await browser.close();cleanup();cleanupZhiFixture();}
})().catch(err=>{console.error(err);process.exitCode=1;});
