'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const art={landscape:()=>'<svg></svg>',car:(color,cls)=>'<i class="'+cls+'"></i>',passenger:()=>''};
const events={heard:[],records:[],left:0,isHidden:false,
 hidden(){return this.isHidden;},say(cue){this.heard.push(cue);},stop(){},record(n){this.records.push(n);},leave(){this.left++;}};
const nodes=new Map(['.t60-content','.t60-world','.t60-status'].map(key=>[key,{innerHTML:'',textContent:''}]));
const listeners={};const root={isConnected:true,innerHTML:'',classList:{add(x){assert.equal(x,'bai-assessment-host');}},
 querySelector(key){return nodes.get(key);},contains(){return true;},addEventListener(t,fn){listeners[t]=fn;},removeEventListener(t){delete listeners[t];}};
let now=100,pending=null;
const env={BaiAssessmentArt:art,requestAnimationFrame(fn){pending=fn;return 1;},cancelAnimationFrame(){pending=null;}};
env.window=env;vm.createContext(env);
for (const name of ['model','scene'])vm.runInContext(fs.readFileSync('app/assets/bai-assessment-'+name+'.js','utf8'),env);
const close=env.BaiAssessmentUi.mount(root,events);
const markup=()=>nodes.get('.t60-content').innerHTML;
function tick(ms){for(let i=0;i<ms;i+=20){now+=20;const fn=pending;pending=null;if(fn)fn(now);}}
function click(go,answer){listeners.click({target:{closest(){return {dataset:{go,answer}};}}});}
assert(markup().includes('00/05'));assert.deepEqual(events.heard,[]);
events.isHidden=true;tick(2000);assert(markup().includes('00/05'));
events.isHidden=false;tick(1600);
assert.deepEqual(events.heard,['gong-gong']);
click('guess60','飞');assert.deepEqual(events.records,[]);
const targets=['工','厂','男','鱼','白'];
for(let i=0;i<targets.length;i++){click('guess60',targets[i]);assert(markup().includes('t60-open'));tick(2400);}
assert.deepEqual(events.records,[4]);assert(markup().includes('80%'));
click('retest60');tick(1600);
for(const c of targets){click('guess60',c);tick(2400);}
assert.deepEqual(events.records,[4,5]);assert(markup().includes('100%'));
assert(events.heard.includes('bai-han'));
click('continue60');tick(800);assert.equal(events.left,1);
close();assert.equal(listeners.click,undefined);assert.equal(pending,null);
console.log('PASS mounted Assessment 60: lifecycle, hidden pause, voice requests, guarded boarding, score, fresh retest and continue');
