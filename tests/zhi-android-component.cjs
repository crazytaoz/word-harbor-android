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
