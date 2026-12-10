'use strict';

const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {setup,seed,assertTarget,get,goLast,configs,pkey,akey,cleanup}=require('./map-touch-fixture.cjs');
const {capture,playZhan}=require('./zhan-scoped-host-touch.e2e.cjs');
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

async function playZuo(p,c,width){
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
 await wait('practice-ready');
 const arrow=by('action'), cue=by('practice-cue');
 assert(await fitting(arrow));
 assert.equal(await arrow.textContent(),'↑');
 assert.equal(await by('start-run').isVisible(),false,'the silent route does not require reading a start label');
 assert.equal(await attr('opening-cue'),'unavailable','this candidate has no new audio transport');
 assert.equal(await cue.isVisible(),true);assert.equal(await cue.evaluate(n=>getComputedStyle(n).pointerEvents),'none');
 const [hintBox,buttonBox]=await Promise.all([cue.boundingBox(),arrow.boundingBox()]);
 assert(hintBox.x+hintBox.width<buttonBox.x,'gesture art stays clear of the actual purple arrow');
 assert.equal(await attr('range'),'900');
 await cancel(arrow);
 await arrow.evaluate(n=>n.click());
 await p.evaluate(()=>window.wordHarborPauseAudio());
 await p.waitForTimeout(330);
 await p.evaluate(()=>window.wordHarborResumeAudio());
 await p.waitForTimeout(2350); // Longer than the old first hazard deadline.
 assert.equal(await attr('phase'),'practice-ready');assert.equal(await attr('range'),'900');
 assert.equal(await attr('jumps'),'0');assert.equal(await get(p,zuo),null);
 await stage.evaluate(s=>{
  window.primerStates=[];
  const observer=new MutationObserver(()=>{
   window.primerStates.push({phase:s.dataset.primer,range:s.dataset.range,
    jumps:s.dataset.jumps,hearts:s.dataset.hearts,
    reduced:s.querySelector('[data-zuo-id="practice-ghost"]').getAttribute('visibility')==='visible'});
   if(s.dataset.primer==='run')observer.disconnect();
  });
  observer.observe(s,{attributes:true,attributeFilter:['data-primer']});
 });
 await arrow.tap();
 await wait('run');
 assert.equal(await attr('launched'),'true');assert.equal(await attr('launch-reason'),'landed');
 assert.equal(await cue.isVisible(),false);assert(await fitting(arrow));
 assert.deepEqual(await p.evaluate(()=>window.primerStates),[
  {phase:'practice-jump',range:'900',jumps:'0',hearts:'3',reduced:width===640},
  {phase:'run',range:'900',jumps:'0',hearts:'3',reduced:false}
 ]);
 assert.equal(await get(p,zuo),null);
 await by('action').tap();
 await p.waitForFunction(selector=>document.querySelector(selector)?.dataset.jumps==='1',scope('stage'),{timeout:5000});
 for(let i=0;i<3;i++){
  await wait('seat-ready');
  assert.equal(await attr('seats'),String(i));assert.equal(await attr('hearts'),'3');
  assert.equal(await by('action').textContent(),'坐');
  await cancel(by('action'));assert.equal(await attr('phase'),'seat-ready');
  await by('action').tap();await wait('seated');
  assert.equal(await attr('seats'),String(i+1));
  assert.equal(await by('combined').getAttribute('visibility'),'visible');
 }
 await wait('rec-soil');assert.equal(await attr('ribbon'),'split');
 assert.equal(await attr('hearts'),'3','visual splashes do not infer heart loss');
 assert.equal(await attr('splashes'),'1');
 await tap(810,118);await tap(480,209,'touchCancel');assert.equal(await attr('phase'),'rec-soil');
 await tap(480,209);await wait('rec-sit');assert.equal(await by('rec-big-zuo').textContent(),'坐');
 await wait('rec-car');await tap(535,271,'touchCancel');assert.equal(await attr('phase'),'rec-car');
 await tap(535,271);await wait('rec-passengers');assert.equal(await attr('inside'),'2');
 await wait('rec-complete');
 assert.deepEqual(await by('rec-cards').locator('text').allTextContents(),['坐','坐下','坐车','我们坐车回家了。']);
 await wait('read-opening');
 await p.waitForTimeout(3500);
 assert.equal(await attr('phase'),'read-opening','the read picture cannot grade or skip forward automatically');
 assert(await fitting(by('continue-read')));await by('continue-read').tap();
 await wait('practice-question');
 assert.equal(await attr('quiz-cue'),'unavailable');assert.equal(await attr('answer-ready'),'false');
 assert.equal(await by('text-answer').isVisible(),false);
 assert.equal(await by('listen').isVisible(),false);
 assert.doesNotMatch(await by('practice-cue').textContent(),/找「坐」|文字提示：坐/);
 await tap(310,375);assert.equal(await attr('phase'),'practice-question');
 assert(await fitting(by('text-help')));await by('text-help').tap();
 assert.equal(await by('text-answer').textContent(),'文字提示：坐。');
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
 console.log(width+': actual ready/start, jump/seats, 土/car, 3 questions, seven real strokes and genuine claim.');
}

(async()=>{
 const browser=await chromium.launch(configs);
 try{
  for(const [width,height] of [[640,360],[823,393]].filter(v=>!process.env.ZUO_WIDTH||String(v[0])===process.env.ZUO_WIDTH)){
   const c=await browser.newContext({...configs,viewport:{width,height},reducedMotion:width===640?'reduce':'no-preference'});
   await capture(c);
   const v={...seed(65,true),[akey(60)]:{best:5,last:4},[akey(65)]:{last:0,best:0,total:5}};
   const {page:p,unexpected,errors}=await setup(c,true,v,{readyTimeout:24000});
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
   if(width===640)await btn(p,'start');else await gem(p,67).tap();
   await scene(p,'zuo-course');await playZuo(p,c,width);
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
   assert.equal(await p.evaluate(()=>window.clips.some(a=>a.key.startsWith('zuo-'))),false);
   assert.deepEqual(await p.evaluate(()=>window.signals),[]);
   assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[]);
   await c.close();
  }
 }finally{await browser.close();cleanup();cleanupZhiFixture();}
})().catch(err=>{console.error(err);process.exitCode=1;});
