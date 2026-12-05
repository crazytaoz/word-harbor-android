'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const listeners={}, selectors=['#scene-content','#scene-decor','#scene-status','#sceneArt','#white-trace','#white-drawn'];
const list=new Map(selectors.map(key=>[key,{innerHTML:'',textContent:'',addEventListener(t,fn){listeners[t]=fn;}}]));
const paper=list.get('#white-trace');
paper.getScreenCTM=()=>({inverse(){return this;}});
paper.createSVGPoint=()=>({matrixTransform(){return {x:this.x,y:this.y};}});
paper.setPointerCapture=()=>{};
list.get('#white-drawn').setAttribute=()=>{};
const root={isConnected:true,classList:{add(){}},querySelector:k=>list.get(k),setAttribute(k,v){this[k]=v;}};
let now=100,pending=null;
const env={requestAnimationFrame(fn){pending=fn;return 1;},cancelAnimationFrame(){pending=null;},performance:{now:()=>now}};
env.window=env;vm.createContext(env);
for (const name of ['scene-art','final-art','final-model','chapter'])vm.runInContext(fs.readFileSync('app/assets/bai-'+name+'.js','utf8'),env);
const calls=[],sounds=[],events={hidden:()=>false,done:name=>calls.push(name),say:cue=>sounds.push(cue)};
function tick(ms){for(let i=0;i<ms;i+=20){now+=20;const fn=pending;pending=null;if(fn)fn(now);}}
function click(go,answer){listeners.click({target:{closest(){return {getAttribute(name){return name==='data-go'?go:answer;}};}}});}
let stop=env.BaiChapter.mount(root,'know',events);
assert.equal(root['data-step'],'arrive');
tick(1550);
for(const go of ['rabbit','show-cabbage','pull-cabbage'])click(go);
assert.deepEqual(sounds,['bai-han','bai-rabbit','bai-cabbage','bai-sentence']);
assert(list.get('#scene-content').innerHTML.includes('小白兔抱了一棵大白菜。'));
tick(3450);assert.deepEqual(calls,['read']);stop();
stop=env.BaiChapter.mount(root,'quiz',events);
click('answer','厂');assert.equal(root['data-step'],'question');
for(let i=0;i<3;i++){click('answer','白');assert.equal(root['data-step'],'boarding');tick(1020);}
tick(2900);assert.deepEqual(calls,['read','write']);stop();
stop=env.BaiChapter.mount(root,'write',events);
function pointer(type,x,y){listeners[type]({clientX:x,clientY:y,pointerId:1,isPrimary:true,button:0,target:{closest:()=>paper},preventDefault(){}});}
const paths=env.BaiFinalModel.paths;
pointer('pointerdown',...paths[0].at(-1));pointer('pointerup',...paths[0][0]);
assert(list.get('#scene-status').textContent.includes('第 1'));
for(const points of paths){
 pointer('pointerdown',...points[0]);for(const pt of points.slice(1))pointer('pointermove',...pt);
 pointer('pointerup',...points.at(-1));
}
assert.equal(root['data-step'],'celebrate');
tick(4400);assert.deepEqual(calls,['read','write','win']);stop();
console.log('PASS mounted White recognition, original three-question boarding, five stroke cues and transition contracts');
