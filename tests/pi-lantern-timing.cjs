'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const s=fs.readFileSync(path.join(__dirname,'../app/assets/pi-scoped.js'),'utf8');
const timing=s.slice(s.indexOf('function trackLanternTarget(now)'),s.indexOf('function input(e)'));
assert(timing.includes('now-focusSince'));
const wolf={id:1,kind:'wolf',x:10,y:15},wolf2={id:2,kind:'wolf',x:35,y:40},sheep={id:3,kind:'plain',x:90,y:15};
function scene(){
 const ctx=vm.createContext({root:{isConnected:true},wolf,wolf2,sheep,nodes:{hint:{},recognition:{}},
  canvas:{setAttribute(){}},stage:{dataset:{},dispatchEvent:()=>{}},
  CustomEvent:function(){},requestAnimationFrame:()=>1});
 vm.runInContext(`
  let disposed=false,last=0,elapsed=0,paused=false,mode='learn',pointer=1,moved=true,
   finish=0,finishAt=0,pop=null,focus=null,focusSince=0,catchReadyAt=0,wrong=null,doneCount=0,lanternFrame=0;
  let pickTarget=null, count=0, clock=0;
  const performance={now:()=>clock};
  const target=()=>pickTarget&&(!picked.has(pickTarget.id))?pickTarget:null;
  const by=n=>nodes[n],draw=()=>{},picked=new Set(),updateCount=()=>{count=picked.size;};
  const guideButton={},stopGuide=()=>{};
  ${timing}
  setTarget=(target,when)=>{pickTarget=target;trackLanternTarget(when);};
  step=(t,now=t)=>{clock=now;tick(t);return {count,mode,wrong:!!wrong};};
  release=()=>{pointer=null;focus=null;focusSince=0;moved=false;};
 `,ctx);
 return ctx;
}
let g=scene();
g.setTarget(wolf,100);
assert.equal(g.step(101).count,0);
assert.equal(g.step(349).count,0);
assert.equal(g.step(350).count,1);
g.setTarget(wolf2,400);
assert.equal(g.step(969).count,1,'620ms feedback refractory period is retained');
assert.equal(g.step(970).count,2);
g=scene();
g.setTarget(wolf,100);
assert.equal(g.step(2300).count,1,'low-frame-rate guest uses elapsed wall time, not one capped 50ms tick');
g=scene();
g.setTarget(wolf,1500);
assert.equal(g.step(300,1749).count,0,'stale compositor timestamp does not shorten dwell');
assert.equal(g.step(301,1750).count,1,'dwell uses the same current clock as input, even if the frame started earlier');
g=scene();
g.setTarget(wolf,1500);
g.release();
assert.equal(g.step(301,1750).count,0,'a real touchcancel never earns a catch from a stale frame');
g=scene();
g.setTarget(wolf,100);
g.setTarget(null,310);
g.setTarget(wolf,390);
assert.equal(g.step(500).count,0,'departing and re-entering between rAF frames resets dwell');
assert.equal(g.step(641).count,1);
g=scene();
g.setTarget(wolf,100);
g.release();
assert.equal(g.step(800).count,0,'released touch cannot earn a late catch');
g=scene();
g.setTarget(sheep,100);
assert.equal(g.step(469).wrong,false);
assert.equal(g.step(470).wrong,true);
assert.equal(g.step(2800).count,0,'ordinary sheep never count');
console.log('Pi lantern real-time dwell, low-frame cadence, cooldown, departure, release, and wrong sheep: PASS');
