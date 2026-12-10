'use strict';
// Deterministic mounted regression for the safe opening, no browser or audio device.
// Its events are fixtures: these tests do not attest a recording or real native playback.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assets=path.resolve(__dirname,'../app/assets');
function fixture({audio=true}={}){
 let time=0,id=0;
 const frames=new Map(), timers=new Map(), intervals=new Map(), known=new Map(), calls=[];
 function node(){
  const hooks={},attrs={};
  return {parentNode:null,hidden:true,disabled:false,dataset:{},textContent:'',classList:{add(){},remove(){}},
   addEventListener(name,fn){(hooks[name]??=[]).push(fn);},removeEventListener(){},
   fire(name,values={}){for(const fn of hooks[name]||[])fn({isTrusted:true,...values});},
   setAttribute(key,v){attrs[key]=v;},setAttributeNS(_space,key,v){attrs[key]=v;},getAttribute:key=>attrs[key],
   appendChild(){},querySelector(){return null;}};
 }
 const doc=node();doc.hidden=false;doc.createElementNS=node;
 const root=node();root.ownerDocument=doc;
 Object.defineProperty(root,'innerHTML',{set(value){
  for(const [,key] of value.matchAll(/data-zuo-id="([\w-]+)"/g))known.set(key,node());
 }});
 root.querySelector=query=>known.get(query.match(/"([^"]+)"/)[1]);
 const ctx=vm.createContext({document:doc,navigator:{maxTouchPoints:0},performance:{now:()=>time},
  requestAnimationFrame:fn=>{frames.set(++id,fn);return id;},cancelAnimationFrame:i=>frames.delete(i),
  setTimeout:(fn,delay)=>{timers.set(++id,{fn,at:time+delay});return id;},clearTimeout:i=>timers.delete(i),
  setInterval:(fn,delay)=>{intervals.set(++id,{fn,at:time+delay,delay});return id;},clearInterval:i=>intervals.delete(i)});
 for(const f of ['zuo-cue-window.js','zuo-frame.js','zuo-course.js'])
  vm.runInContext(fs.readFileSync(path.join(assets,f),'utf8'),ctx,{filename:f});
 ctx.root=root;
 ctx.options=audio?{prepareCue:(key,receive)=>{
  const call={key,receive,stopped:0};calls.push(call);
  return ()=>{call.stopped++;call.receive({isTrusted:true,type:'ended'});};
 }}:{};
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
 return {doc,course,advance,frames,intervals,stage:known.get('stage'),begin:known.get('start-run'),calls};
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
f.begin.fire('click',{isTrusted:false});assert.equal(f.stage.dataset.phase,'ready');
f.begin.fire('click');
assert.equal(f.stage.dataset.phase,'run');assert.equal(f.stage.dataset.range,900);
f.advance(1000);assert(f.stage.dataset.range<900);
f.course.close();assert.equal(f.frames.size,0);assert.equal(f.intervals.size,0);
f=fixture();f.advance(1400);f.doc.hidden=true;f.course.visibility();
assert.equal(f.stage.dataset.openingCue,'interrupted');assert.equal(f.calls[0].stopped,1);
f.advance(18000);f.doc.hidden=false;f.course.visibility();f.advance(200);
assert.equal(f.stage.dataset.range,900,'returning from the background cannot secretly start the course');f.course.close();
f=fixture();f.advance(10000);assert.equal(f.stage.dataset.openingCue,'timeout');
assert.equal(f.stage.dataset.range,900);assert.match(f.begin.textContent,/开始跑/);f.course.close();
f=fixture();f.advance(1300);f.begin.fire('click');
assert.equal(f.stage.dataset.phase,'run');assert.equal(f.calls[0].stopped,1);
f.calls[0].receive({type:'ended',isTrusted:true});
assert.equal(f.stage.dataset.phase,'run');f.course.close();
f=fixture({audio:false});f.advance(5000);
assert.equal(f.stage.dataset.openingCue,'unavailable');assert.equal(f.calls.length,0);assert.equal(f.stage.dataset.range,900);
f.begin.fire('click');assert.equal(f.stage.dataset.phase,'run');f.course.close();
console.log('PASS mounted Zuo safe opening: no camera/obstacle movement before actual start; pending/end/timeout/skip/no-media/hidden all scoped.');
