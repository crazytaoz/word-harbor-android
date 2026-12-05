'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
let clock=0,frame=null,hidden=false;
const context=vm.createContext({
  performance:{now:()=>clock},requestAnimationFrame:cb=>(frame=cb,1),cancelAnimationFrame:()=>{frame=null;}
});
for(const f of ['nan-basketball','nan-art','nan-scene'])vm.runInContext(fs.readFileSync('app/assets/'+f+'.js','utf8'),context);
const NanScene=vm.runInContext('NanScene',context);
assert.match(NanScene.learn(),/男篮.*data-nan-beat="2"/s);
let controls=[];
const tips={textContent:''}, callbacks=new Map(), calls=[];
for(let i=0;i<3;i++){
  const bar={style:{}}, classes=new Set();
  controls.push({
    disabled:false,dataset:{nanBeat:String(i)},closest(){return this;},
    parentElement:{
      classList:{toggle:(k,on)=>on?classes.add(k):classes.delete(k)},
      querySelector:()=>bar
    },bar,classes
  });
}
const court={dataset:{},querySelector:()=>tips,querySelectorAll:()=>controls,
  addEventListener:(name,cb)=>callbacks.set(name,cb),
  removeEventListener:(name)=>callbacks.delete(name)};
const cleanup=NanScene.mount(court,{hidden:()=>hidden,hit:()=>calls.push('hit'),score:()=>calls.push('score'),
  retry:()=>calls.push('retry'),done:()=>calls.push('done')});
function step(at){clock=at;const f=frame;frame=null;if(f)f(clock);}
function tap(i){callbacks.get('click')({target:controls[i]});}
assert(controls.every(x=>x.disabled));
step(1300);
assert(!controls[0].disabled);
step(1600);
assert.equal(controls[0].bar.style.transform,'scaleX('+300/1550+')');
step(2900);
assert.equal(court.dataset.nanState,'retry');
assert.deepEqual(calls,['retry']);
assert.match(tips.textContent,/再试/);
step(4100);
step(5400);
tap(0);
assert(controls[0].classes.has('tapped'));
step(5920);
assert(!controls[1].disabled);
hidden=true;
step(5950);
step(13000);
tap(1);
assert.deepEqual(calls,['retry','hit']);
hidden=false;
step(13020);
tap(1);
step(13540);
tap(2);
assert.deepEqual(calls,['retry','hit','hit','hit','score']);
step(15590);
assert.equal(calls.at(-1),'done');
cleanup();
assert(!callbacks.has('click'));
assert.equal(frame,null);
console.log('PASS Nan mounts buttons, displays timing, retries, pauses logical clock and advances after score');
