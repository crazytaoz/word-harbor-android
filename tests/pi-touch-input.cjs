'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../app/assets/pi-scoped.js'),'utf8');
const inputSource=source.slice(source.indexOf('function input(e){'),source.indexOf('function updateCount(){'));
assert(inputSource.length>1000,'Pi input source not found');
function mountInput(touchCapable){
  const handlers=new Map();
  const canvas={
    getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720}),
    addEventListener:(name,fn,opts)=>handlers.set(name,{fn,opts}),
    setPointerCapture:id=>{canvas.lastCapture=id;}
  };
  const ctx=vm.createContext({canvas,performance:{now:()=>1000},window:touchCapable?{ontouchstart:null}:{},
    TouchEvent:touchCapable?function TouchEvent(){}:undefined,navigator:{maxTouchPoints:touchCapable?5:0}});
  vm.runInContext(`
    let x=0,y=0,W=1000,H=500,pointer=null,start=null,moved=false,focus=null,held=0,
        paused=false,focusSince=0,finish=0,mode='learn';
    function trackLanternTarget(){}
    ${inputSource}
    snapshot=()=>({x,y,pointer,moved});
  `,ctx);
  return {handlers,canvas,state:()=>JSON.parse(JSON.stringify(ctx.snapshot())),
    fire(name,patch){const h=handlers.get(name);assert(h,name);
      const event={cancelable:true,preventDefault(){this.prevented=true;},...patch};
      h.fn(event);return event;
    }};
}
const native=mountInput(true);
const t=(id,x,y)=>({identifier:id,clientX:x,clientY:y});
native.fire('pointerdown',{pointerId:6,pointerType:'touch'});
assert.equal(native.state().pointer,null,'duplicate PointerEvent must not own a native touch');
assert.equal(native.handlers.get('touchmove').opts.passive,false);
assert.equal(native.fire('touchstart',{changedTouches:[t(6,140,310)]}).prevented,true);
native.fire('touchmove',{changedTouches:[t(7,450,400)]});
assert.equal(native.state().moved,false,'do not follow a second finger');
assert.equal(native.fire('touchmove',{changedTouches:[t(6,230,310)]}).prevented,true);
assert.equal(native.state().pointer,'touch:6');
assert.equal(native.state().moved,true);
assert(Math.abs(native.state().x-230*1000/1280)<1e-8);
native.fire('touchend',{changedTouches:[t(7,450,400)]});
assert.equal(native.state().pointer,'touch:6');
native.fire('touchcancel',{changedTouches:[t(6,230,310)]});
assert.equal(native.state().pointer,null);
assert.equal(native.state().moved,false);
// Android WebView can deliver a non-cancelable move, then a duplicate
// pointercancel, before it sends the active TouchEvent's own cancellation.
native.fire('touchstart',{changedTouches:[t(0,114*1.28,216*1.44)]});
const uncancelable=native.fire('touchmove',{changedTouches:[t(0,179*1.28,216*1.44)],cancelable:false});
assert.equal(uncancelable.prevented,undefined);
native.fire('pointercancel',{pointerId:10,pointerType:'touch'});
assert.equal(native.state().pointer,'touch:0');
assert.equal(native.state().moved,true);
assert(Math.abs(native.state().x-179)<1e-8);
assert(Math.abs(native.state().y-216)<1e-8);
native.fire('touchcancel',{changedTouches:[t(0,179*1.28,216*1.44)]});
assert.equal(native.state().pointer,null);
const old=mountInput(false);
assert(!old.handlers.has('touchmove'));
old.fire('pointerdown',{pointerId:12,pointerType:'touch',clientX:140,clientY:310});
old.fire('pointermove',{pointerId:12,clientX:230,clientY:310});
assert.equal(old.canvas.lastCapture,12);
assert.equal(old.state().moved,true);
old.fire('lostpointercapture',{pointerId:12});
assert.equal(old.state().pointer,null);
native.fire('pointerdown',{pointerId:13,pointerType:'mouse',button:0,clientX:140,clientY:310});
native.fire('pointermove',{pointerId:13,clientX:230,clientY:310});
assert.equal(native.state().moved,true,'mouse handling remains available on touch-capable clients');
native.fire('pointerup',{pointerId:13});
assert.equal(native.state().pointer,null);
console.log('Pi native touch routing, secondary touch isolation, cancellation, and pointer fallback: PASS');
