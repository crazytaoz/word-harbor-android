'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../app/assets/zhi-course.js'),'utf8');
class Node{
 constructor(){this.children=[];this.dataset={};this.handlers={};this.classList={add(){},remove(){}};}
 setAttribute(k,v){this[k]=v;}
 appendChild(n){this.children.push(n);return n;}
 addEventListener(name,fn){(this.handlers[name]||(this.handlers[name]=[])).push(fn);}
 querySelector(k){return this.nodes[k];}
 remove(){this.removed=true;}
}
const host={set innerHTML(html){
 this.markup=html;
 const c=new Node();this.firstElementChild=c;
 c.nodes=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>['#'+m[1],new Node()]));
}};
const timeline=new Map();let tid=0,earned=0,played=0;
const env={document:{createElementNS(){return new Node();}},setTimeout(fn){timeline.set(++tid,fn);return tid;},
 clearTimeout(id){timeline.delete(id);},requestAnimationFrame(fn){timeline.set(++tid,fn);return tid;},
 cancelAnimationFrame(id){timeline.delete(id);},host,actions:{complete(){earned++;},listen(){played++;}}};
vm.createContext(env);
vm.runInContext(source+'\nthis.component=ZhiCourseUi;',env);
const dispose=env.component.mount(host,env.actions), node=host.firstElementChild;
assert.deepEqual(node.querySelector('#wh-zhi-pieces').children.map(n=>n['data-id']),['giraffe','elephant','rabbit','frog']);
assert.equal(node.querySelector('#wh-zhi-scene').handlers.pointerdown.length,2);
assert.match(node.querySelector('#wh-zhi-prompt').textContent,/六格都拼满/);
node.querySelector('#wh-zhi-scene').handlers['zhi:recognized'][0]();
assert.equal(timeline.size,1);
dispose();dispose();
assert.equal(timeline.size,0);
assert.equal(node.removed,true);
assert.equal(earned,0);assert.equal(played,0);
const disposeAgain=env.component.mount(host,env.actions);
assert.notEqual(host.firstElementChild,node);
disposeAgain();
console.log('PASS scoped Android component: original ferry inventory, no global lookup, cancels stage work on exit, never earns completion on exit.');

// Unit-level regression for the Android 10 event order (PointerEvent canceled,
// but the native finger still arrives and ends). No desktop route rerun needed.
const touchEnv={TouchEvent:function(){},navigator:{maxTouchPoints:2}};
vm.createContext(touchEnv);
vm.runInContext(source.replace('return Object.freeze({mount,bindTap});',
 'return Object.freeze({mount,bindTap,bindMotion});')+'\nthis.component=ZhiCourseUi;',touchEnv);
const surface=new Node(), entered=[], advanced=[], ended=[];
let active=null, prevented=0;
touchEnv.component.bindMotion(surface,e=>{
 if(active!==null)return false;
 active=e.pointerId;entered.push(e.pointerId);return true;
},e=>{if(e.pointerId===active)advanced.push(e.clientX);},
e=>{if(e.pointerId===active){ended.push(e.type);active=null;}});
const trig=(surface,name,e)=>{for(const fn of surface.handlers[name]||[])fn(e);};
const finger=(x,id=4)=>({identifier:id,clientX:x,clientY:20});
const event=(x,id=4,count=1)=>({target:surface,changedTouches:[finger(x,id)],touches:Array(count).fill(finger(x,id)),
 cancelable:true,preventDefault(){prevented++;}});
trig(surface,'pointerdown',{pointerId:91,pointerType:'touch'});
trig(surface,'touchstart',event(4));
trig(surface,'pointercancel',{pointerId:91,pointerType:'touch',type:'pointercancel'});
trig(surface,'touchmove',event(8,9,2)); // unrelated finger
trig(surface,'touchmove',event(14));
trig(surface,'touchend',event(20,4,0));
assert.deepEqual(entered,['touch:4']);
assert.deepEqual(advanced,[14]);
assert.deepEqual(ended,['pointerup']);
assert.equal(prevented,3);
trig(surface,'touchstart',event(6));
trig(surface,'touchcancel',{...event(7,4,0),changedTouches:[]});
assert.deepEqual(ended,['pointerup','pointercancel']);
const button=new Node();
let taps=0;touchEnv.component.bindTap(button,()=>button,()=>taps++);
trig(button,'touchstart',event(4));
trig(button,'touchend',event(7,4,0));
trig(button,'touchstart',event(4));
trig(button,'touchmove',event(40));
trig(button,'touchend',event(7,4,0));
trig(button,'touchstart',event(4));
trig(button,'touchcancel',event(7,4,0));
trig(button,'touchend',event(7,4,0));
assert.equal(taps,1);
console.log('PASS Android touch remains active through PointerEvent cancellation; secondary finger, cancellation and non-taps cannot activate.');
