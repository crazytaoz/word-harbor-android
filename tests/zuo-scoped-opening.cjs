'use strict';
// Deterministic mounted regression for the safe opening, no browser or audio device.
// Its events are fixtures: these tests do not attest a recording or real native playback.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assets=path.resolve(__dirname,'../app/assets');
function fixture({audio=true,reducedMotion=false,muted=false,nativeTouch=false}={}){
 let time=0,id=0;
 const frames=new Map(), timers=new Map(), intervals=new Map(), known=new Map(), calls=[];
 function node(){
  const hooks={},attrs={};
  return {parentNode:null,hidden:true,disabled:false,dataset:{},textContent:'',classList:{add(){},remove(){}},
   addEventListener(name,fn){(hooks[name]??=[]).push(fn);},removeEventListener(){},
   fire(name,values={}){for(const fn of hooks[name]||[])fn({isTrusted:true,cancelable:true,preventDefault(){},...values});},
   getBoundingClientRect(){return {left:20,top:20,right:66,bottom:66};},
   setAttribute(key,v){attrs[key]=v;},setAttributeNS(_space,key,v){attrs[key]=v;},getAttribute:key=>attrs[key],
   appendChild(){},querySelector(){return null;}};
 }
 const doc=node();doc.hidden=false;doc.createElementNS=node;
 const root=node();root.ownerDocument=doc;
 Object.defineProperty(root,'innerHTML',{set(value){
  for(const [,key] of value.matchAll(/data-zuo-id="([\w-]+)"/g))known.set(key,node());
 }});
 root.querySelector=query=>known.get(query.match(/"([^"]+)"/)[1]);
 const ctx=vm.createContext({document:doc,navigator:{maxTouchPoints:nativeTouch?1:0},
  TouchEvent:nativeTouch?function TouchEvent(){}:undefined,performance:{now:()=>time},
  requestAnimationFrame:fn=>{frames.set(++id,fn);return id;},cancelAnimationFrame:i=>frames.delete(i),
  setTimeout:(fn,delay)=>{timers.set(++id,{fn,at:time+delay});return id;},clearTimeout:i=>timers.delete(i),
  setInterval:(fn,delay)=>{intervals.set(++id,{fn,at:time+delay,delay});return id;},clearInterval:i=>intervals.delete(i)});
 for(const f of ['zuo-cue-window.js','zuo-jump-primer.js','zuo-frame.js','zuo-course.js'])
  vm.runInContext(fs.readFileSync(path.join(assets,f),'utf8'),ctx,{filename:f});
 ctx.root=root;
 ctx.options={reducedMotion,muted:()=>muted,...(audio?{prepareCue:(key,receive)=>{
  const call={key,receive,stopped:0};calls.push(call);
  return ()=>{call.stopped++;call.receive({isTrusted:true,type:'ended'});};
 }}:{})};
 const course=vm.runInContext('ZuoCourseUi.mount(root,options)',ctx);
 function advance(ms){
  const final=time+ms;
  while(time<final){
   time=Math.min(time+16,final);
   for(const [i,t] of timers)if(t.at<=time){timers.delete(i);t.fn();}
   for(const [,t] of intervals)if(t.at<=time){t.at+=t.delay;t.fn();}
   const next=[...frames];frames.clear();
   for(const [,fn] of next)fn(time);
  }
 }
 return {doc,course,advance,frames,intervals,stage:known.get('stage'),begin:known.get('start-run'),calls,
  arrow:known.get('action'),cue:known.get('jump-primer-art'),ghost:known.get('practice-ghost'),runner:known.get('a'),replay:known.get('guide-replay')};
}
let f=fixture();
f.advance(1400);
assert.equal(f.stage.dataset.phase,'ready');assert.equal(f.stage.dataset.range,900);
assert.equal(f.calls[0].key,'zuo-jump-guide');
assert.equal(f.stage.dataset.openingCue,'pending');assert.match(f.begin.textContent,/跳过/);
f.advance(5000);
assert.equal(f.stage.dataset.range,900,'pending cannot move the first hazard');
f.calls[0].receive({type:'playing',isTrusted:true});
f.advance(2300);
assert.equal(f.stage.dataset.range,900,'the starting hazard remains outside while narration is playing');
f.calls[0].receive({type:'ended',isTrusted:true});
assert.equal(f.stage.dataset.openingCue,'heard');
f.advance(1000);assert.equal(f.stage.dataset.phase,'ready');assert.equal(f.stage.dataset.range,900);
f.replay.fire('click');assert.equal(f.stage.dataset.openingCue,'pending');assert.match(f.begin.textContent,/跳过/);
f.calls.at(-1).receive({type:'playing',isTrusted:true});f.calls.at(-1).receive({type:'ended',isTrusted:true});
assert.equal(f.stage.dataset.openingCue,'heard');
f.begin.fire('click',{isTrusted:false});assert.equal(f.stage.dataset.phase,'ready');
f.begin.fire('click');
assert.equal(f.stage.dataset.phase,'run');assert.equal(f.stage.dataset.range,900);
f.advance(1000);assert(f.stage.dataset.range<900);
f.course.close();assert.equal(f.frames.size,0);assert.equal(f.intervals.size,0);
function stationary(f,phase){
 assert.equal(f.stage.dataset.phase,phase);
 assert.equal(f.stage.dataset.range,900);
 assert.equal(f.stage.dataset.jumps,0);
 assert.equal(f.stage.dataset.hearts,3);
 assert.equal(f.stage.dataset.seats,0);
 assert.equal(f.stage.dataset.splashes,0);
 assert.equal(f.stage.dataset.ribbon,'waiting');
}
function jump(f,trusted=true){f.arrow.fire('click',{detail:0,isTrusted:trusted});}
f=fixture();f.advance(1400);f.doc.hidden=true;f.course.visibility();
assert.equal(f.stage.dataset.openingCue,'interrupted');assert.equal(f.calls[0].stopped,1);
f.advance(18000);f.doc.hidden=false;f.course.visibility();f.advance(200);
stationary(f,'practice-ready');f.course.close();
f=fixture();f.advance(10000);assert.equal(f.stage.dataset.openingCue,'timeout');
stationary(f,'practice-ready');assert.equal(f.begin.hidden,true);assert.equal(f.arrow.disabled,false);f.course.close();
f=fixture();f.advance(1300);f.begin.fire('click');
stationary(f,'practice-ready');assert.equal(f.calls[0].stopped,1);
f.calls[0].receive({type:'ended',isTrusted:true});
stationary(f,'practice-ready');
f.begin.fire('click');stationary(f,'practice-ready');
assert.equal(f.cue.hidden,false);assert.equal(f.arrow.textContent,'↑');
jump(f,false);stationary(f,'practice-ready');
const pose=f.runner.getAttribute('transform');
jump(f);stationary(f,'practice-jump');assert.equal(f.arrow.disabled,true);
f.advance(310);stationary(f,'practice-jump');assert.notEqual(f.runner.getAttribute('transform'),pose);
f.doc.hidden=true;f.course.visibility();f.advance(20000);stationary(f,'practice-jump');
f.doc.hidden=false;f.course.visibility();
for(let i=0;i<60&&f.stage.dataset.phase!=='run';i++)f.advance(16);
stationary(f,'run');assert.equal(f.stage.dataset.launchReason,'landed');
assert.equal(f.cue.hidden,true);
f.advance(1960);assert(f.stage.dataset.range>523,'the first hazard retains its entire ~2.12s moving interval');
f.advance(270);assert(f.stage.dataset.range<523);f.course.close();

f=fixture({audio:false,reducedMotion:true});f.advance(5000);
assert.equal(f.stage.dataset.openingCue,'unavailable');assert.equal(f.calls.length,0);
stationary(f,'practice-ready');assert.equal(f.begin.hidden,true);
const still=f.runner.getAttribute('transform');
jump(f);f.advance(180);stationary(f,'practice-jump');
assert.equal(f.runner.getAttribute('transform'),still,'reduced motion is a still pose, not moving actors');
assert.equal(f.ghost.getAttribute('visibility'),'visible');
for(let i=0;i<30&&f.stage.dataset.phase!=='run';i++)f.advance(16);
stationary(f,'run');assert.equal(f.ghost.getAttribute('visibility'),'hidden');f.course.close();
f=fixture({muted:true});f.advance(1500);stationary(f,'practice-ready');assert.equal(f.calls.length,0);
jump(f);f.course.close();assert.equal(f.frames.size,0);assert.equal(f.intervals.size,0);
f.advance(20000);assert.notEqual(f.stage.dataset.phase,'run','leaving the course cannot finish a pending tutorial jump');
f=fixture();f.advance(1400);
f.calls[0].receive({type:'error',isTrusted:true});stationary(f,'practice-ready');f.course.close();
f=fixture();f.advance(1400);
f.calls[0].receive({type:'playing',isTrusted:true});
assert.equal(f.arrow.disabled,false,'the spoken arrow already accepts real input while the camera is frozen');
jump(f);stationary(f,'practice-jump');assert.equal(f.calls[0].stopped,1);
f.calls[0].receive({type:'ended',isTrusted:true});stationary(f,'practice-jump');
f.course.close();
f=fixture({audio:false,nativeTouch:true});f.advance(1600);
const center={identifier:3,clientX:42,clientY:45}, outside={...center,clientX:145};
function touch(name,t,ongoing=[],extra={}){f.arrow.fire(name,{changedTouches:[t],touches:ongoing,...extra});}
touch('touchstart',center,[center]);touch('touchcancel',center);touch('touchend',center);
stationary(f,'practice-ready');
touch('touchstart',center,[center]);touch('touchmove',outside,[outside]);touch('touchend',center);
stationary(f,'practice-ready');
touch('touchstart',center,[center],{isTrusted:false});touch('touchend',center);
stationary(f,'practice-ready');
touch('touchstart',center,[center]);touch('touchend',center);
stationary(f,'practice-jump');
touch('touchend',center);stationary(f,'practice-jump');
f.course.close();
// Exact phase crossing: trusted EOF updates the look of ready, not its arrow gesture.
function readyWhilePlaying(){
 const course=fixture({nativeTouch:true});
 course.advance(1400);
 course.calls[0].receive({type:'playing',isTrusted:true});
 assert.equal(course.stage.dataset.primer,'waiting');
 return course;
}
function finishOpening(f){
 f.calls[0].receive({type:'ended',isTrusted:true});
 stationary(f,'ready');assert.equal(f.stage.dataset.primer,'heard');
 assert.match(f.begin.textContent,/开始跑/);
}
f=readyWhilePlaying();
touch('touchstart',center,[center]);finishOpening(f);touch('touchend',center);
stationary(f,'practice-jump');
f.advance(955);assert.equal(f.stage.dataset.phase,'run');assert.equal(f.stage.dataset.launchReason,'landed');
assert.equal(f.stage.dataset.jumps,0);assert.equal(f.stage.dataset.hearts,3);
touch('touchend',center);assert.equal(f.stage.dataset.jumps,0,'duplicate UP cannot jump after landing');
f.course.close();
for(const invalid of ['cancel','drag','foreign-up','hidden','skip','replay']){
 f=readyWhilePlaying();touch('touchstart',center,[center]);
 if(invalid==='cancel')touch('touchcancel',center);
 if(invalid==='drag')touch('touchmove',outside,[outside]);
 const other={...center,identifier:9};
 if(invalid==='hidden'){
  f.doc.hidden=true;f.course.visibility();f.doc.hidden=false;f.course.visibility();
 }else if(invalid==='skip'){
  f.begin.fire('click');stationary(f,'practice-ready');
 }else if(invalid==='replay'){
  finishOpening(f);f.replay.fire('click');
  f.calls.at(-1).receive({type:'playing',isTrusted:true});
  f.calls.at(-1).receive({type:'ended',isTrusted:true});
 }else finishOpening(f);
 touch('touchend',invalid==='foreign-up'?other:center);
 stationary(f,invalid==='hidden'||invalid==='skip'?'practice-ready':'ready');f.course.close();
}
f=readyWhilePlaying();touch('touchstart',center,[center]);f.course.close();
f.calls[0].receive({type:'ended',isTrusted:true});touch('touchend',center);f.advance(1800);
stationary(f,'ready');assert.equal(f.frames.size,0);

console.log('PASS mounted Zuo: motionless symbol practice on unavailable/mute/error/skip/timeout; historic heard path, abort and reduced-motion behavior.');
