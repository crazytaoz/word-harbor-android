'use strict';
// Actual mounted course with Node DOM/media fixtures; no browser, native device or audible output.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assets=path.resolve(__dirname,'../app/assets');
const Flow=require('../app/assets/ji-flow');
const Shared=require('../app/assets/shared-writing');
const source=file=>fs.readFileSync(path.join(assets,file),'utf8');
const load=(ctx,files)=>files.forEach(file=>vm.runInContext(source(file),ctx,{filename:file}));

function fixture({silent=false}={}){
 let now=0,clockId=0,write=null,claimed=0,suppressed=false;
 const events=[],timers=new Map(),intervals=new Map(),clips=[],focus={};
 function node(tag=''){
  const map=new Map(),listeners=new Map();
  let children=[],html='',text='';
  const classNames=new Set();
  const data={},probe=(n,sel)=>{
   if(sel.includes(','))return sel.split(',').some(part=>probe(n,part));
   if(sel==='*')return true;
   if(sel.startsWith('#'))return n.getAttribute('id')===sel.slice(1);
   if(sel.startsWith('.'))return n.getAttribute('class')?.split(/\s+/).includes(sel.slice(1));
   const m=/^\[([^=\]]+)(?:="?([^"\]]+)"?)?\]$/.exec(sel);
   return !!(m&&n.hasAttribute(m[1])&&(!m[2]||n.getAttribute(m[1])===m[2]));
  };
  const n={tag,dataset:data,hidden:false,disabled:false,isConnected:true,classList:{add(x){classNames.add(x);},remove(x){classNames.delete(x);},contains:x=>classNames.has(x)},
   appendChild:k=>(k.parent=n,children.push(k),k),
   addEventListener(type,fn){if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(fn);},
   removeEventListener(type,fn){listeners.set(type,(listeners.get(type)||[]).filter(cb=>cb!==fn));},
   fire(type,fields={}){for(const fn of [...(listeners.get(type)||[])])fn({type,isTrusted:true,target:n,
    button:0,isPrimary:true,pointerId:1,pointerType:'mouse',cancelable:true,preventDefault(){},
    stopImmediatePropagation(){suppressed=true;},...fields});},
   setAttribute(key,value){map.set(key,String(value));if(key.startsWith('data-')){
    data[key.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=String(value);
   }},
   setAttributeNS(_ns,k,v){n.setAttribute(k,v);},
   getAttribute:key=>map.get(key),hasAttribute:key=>map.has(key),removeAttribute:key=>map.delete(key),
   closest(sel){return probe(n,sel)?n:n.parent?.closest(sel)||null;},
   focus(){focus.current=n;}, contains:child=>child===n||n.querySelectorAll('*').includes(child),
   querySelectorAll(sel){return children.flatMap(k=>[...(probe(k,sel)?[k]:[]),...k.querySelectorAll(sel)]);},
   querySelector(sel){return n.querySelectorAll(sel)[0]||null;},
   createSVGPoint:()=>({x:0,y:0,matrixTransform(){return this;}}),
   getScreenCTM:()=>({inverse:()=>({})}),
   setPointerCapture(){},
   get innerHTML(){return html;},
   set innerHTML(next){html=next;children=[];parse(n,next);},
   insertAdjacentHTML(_where,next){html+=next;parse(n,next);},
   get textContent(){return text;},
   set textContent(next){text=next;children=[];html='';}
  };
  return n;
 }
 function parse(root,html){
  const stack=[root],voids=new Set(['path','rect','circle','ellipse','line','use','stop','input','br']);
  for(const m of html.matchAll(/<(\/?)([A-Za-z][\w-]*)([^>]*?)>/g)){
   const [,end,tag,attrs]=m;
   if(end){if(stack.at(-1).tag===tag)stack.pop();continue;}
   const n=node(tag);stack.at(-1).appendChild(n);
   for(const a of attrs.matchAll(/([\w\-:]+)(?:="([^"]*)")?/g)){
    const [,key,value]=a;
    if(key==='hidden')n.hidden=true;
    if(key!=='hidden')n.setAttribute(key,value??'');
   }
   if(!voids.has(tag)&&!attrs.trimEnd().endsWith('/'))stack.push(n);
  }
 }
 const doc=node(),root=node();
 doc.hidden=false;doc.defaultView=node();doc.createElementNS=(_ns,tag)=>node(tag);
 doc.elementFromPoint=()=>focus.current;
 root.ownerDocument=doc;
 let current=null;
 const transport=(key,receive)=>{
  assert(!current,'exactly one local injection lease at a time');
  const clip={key,stop:0,receive};current=clip;clips.push(clip);
  return ()=>{
   if(current===clip)current=null;
   clip.stop++;
  };
 };
 const ctx=vm.createContext({
  root,document:doc,navigator:{maxTouchPoints:1},TouchEvent:function TouchEvent(){},performance:{now:()=>now},
  setTimeout:(fn,ms)=>{const id=++clockId;timers.set(id,{fn,at:now+ms});return id;},clearTimeout:i=>timers.delete(i),
  setInterval:(fn,ms)=>{const id=++clockId;intervals.set(id,{fn,at:now+ms,ms});return id;},clearInterval:i=>intervals.delete(i),
  WordHarborWriting:{...Shared,mount(overlay,han,strokes,names,complete,options){
   if(write)throw Error('already mounted');
   write={overlay,han,strokes,names,options,count:0,step(){
    assert(this.count<7);options.feedback(true);overlay.dataset.stroke=String(++this.count);
    if(this.count===7)complete();
   }};
   overlay.dataset.stroke='0';overlay.innerHTML='<button id="demo">示范</button><svg id="trace"></svg>';
   return ()=>{overlay.innerHTML='';events.push(['writer-close']);};
  }},
  options:{...(silent?{}:{prepareCue:transport}),muted:()=>silent,onComplete(){claimed++;return true;}}
 });
 load(ctx,['zuo-cue-window.js','ji-frame.js','ji-flow.js','ji-course.js']);
 const ui=vm.runInContext('JiCourseUi.mount(root,options)',ctx);
 const get=id=>root.querySelector('[data-ji-id="'+id+'"]'), stage=get('stage');
 assert(root.classList.contains('wh-ji'));assert(!root.classList.contains('wh-kai'));
 function advance(ms){
  const end=now+ms;
  while(now<end){
   now=Math.min(end,now+20);
   for(const [id,t] of timers)if(t.at<=now){timers.delete(id);t.fn();}
   for(const [,t] of intervals)if(t.at<=now){t.at+=t.ms;t.fn();}
  }
 }
 function mouse(n,type,p,extra={}){
  n.fire(type,{clientX:p[0],clientY:p[1],...extra});
 }
 function tap(n,p){mouse(n,'pointerdown',p);mouse(n,'pointerup',p);}
 function touch(n,type,p,extra={}){
  const point={identifier:1,clientX:p[0],clientY:p[1]};
  focus.current=n;
  n.fire(type,{touches:type==='touchend'||type==='touchcancel'?[]:[point],changedTouches:[point],...extra});
 }
 function unique(){
  const ids=root.querySelectorAll('[id]').map(n=>n.getAttribute('id'));
  assert.equal(new Set(ids).size,ids.length,'even visually hidden nodes must have distinct IDs');
  return ids;
 }
 const choose=(i)=>get('practice').querySelectorAll('[data-ship-choice]')[i];
 return {ui,root,get,stage,doc,clips,events,timers,intervals,advance,choose,tap,touch,unique,
  claimed:()=>claimed,readWriter:()=>write,ranGuard:()=>suppressed};
}
const ev=(clip,type)=>clip.receive({type,isTrusted:true});
const [x,y]=[838,271];
function reachQuiz(f){
 const s=f.stage.dataset,egg=()=>f.get('egg-button');
 assert(f.unique().length>25);assert.equal(s.phase,'low-ready');assert.equal(s.eggs,'0');
 assert.equal(f.get('soil-platform').querySelector('[role="button"]'),null);
 const cue=f.clips[0];
 if(cue){assert.equal(cue.key,'ji-egg-stack-guide');ev(cue,'playing');}
 f.tap(egg(),[650,270]);assert.equal(s.eggs,'0');
 f.touch(egg(),'touchstart',[x,y]);f.touch(egg(),'touchcancel',[x,y]);f.touch(egg(),'touchend',[x,y]);
 assert.equal(s.eggs,'0');
 f.tap(egg(),[x,y]);assert.equal(s.phase,'low-step');assert.equal(s.eggs,'1');
 if(cue)assert.equal(cue.stop,1);
 f.advance(2000);assert.equal(s.phase,'high-ready');assert.equal(s.eggs,'0');
 if(cue){
  assert.equal(f.clips.length,1,'high ready does not autoplay');
  f.get('ji-replay').fire('click');
  assert.equal(f.clips.at(-1).key,cue.key);ev(f.clips.at(-1),'playing');
 }
 const keep=f.clips.length;
 for(let i=1;i<=3;i++){
  const old=egg();
  f.tap(old,[x,y]);assert.equal(s.eggs,String(i));
  if(i<3){assert.equal(s.phase,'high-ready');f.tap(old,[x,y]);assert.equal(s.eggs,String(i));}
 }
 assert.equal(s.phase,'high-step');assert.equal(f.clips.length,keep,'a redraw or next egg never stacks audio');
 f.advance(5300);assert.equal(s.phase,'rec-rooster');
 const rec=f.get('recognition'),rooster=f.get('rec-rooster-button');
 assert.deepEqual(rec.querySelectorAll('[role="button"]').map(n=>n.getAttribute('aria-label')),['点一下公鸡']);
 assert.match(rec.innerHTML,/>鸡<\/text>/);assert.doesNotMatch(rec.innerHTML,/>公鸡<\/text>/);
 assert.equal(f.get('rec-orange-fence').querySelector('[role="button"]'),null);
 assert(f.unique().length>25);
 f.advance(5500);assert.equal(s.phase,'rec-rooster','rooster never auto-progresses while awaiting input');
 f.tap(rooster,[472,311]);assert.equal(s.phase,'rec-rooster','old/next touch area cannot substitute');
 const first=f.clips.at(-1);
 if(cue){assert.equal(first.key,'ji-rooster-guide');ev(first,'playing');}
 f.touch(rooster,'touchstart',[660,255]);if(cue)ev(first,'ended');
 assert.equal(s.phase,'rec-rooster');
 f.touch(rooster,'touchend',[660,255]);assert.equal(s.phase,'rec-nest');
 const nest=f.get('rec-nest-button');
 assert.deepEqual(rec.querySelectorAll('[role="button"]').map(n=>n.getAttribute('aria-label')),['点一下鸡窝']);
 assert.match(rec.innerHTML,/>公鸡<\/text>/);assert.doesNotMatch(rec.innerHTML,/>鸡窝<\/text>/);
 f.tap(rooster,[660,255]);assert.equal(s.phase,'rec-nest','detached rooster no longer acts');
 f.tap(nest,[660,255]);assert.equal(s.phase,'rec-nest');
 const second=f.clips.at(-1);
 if(cue){assert.equal(second.key,'ji-nest-guide');ev(second,'playing');}
 f.touch(nest,'touchstart',[472,311]);f.touch(nest,'touchcancel',[472,311]);f.touch(nest,'touchend',[472,311]);
 assert.equal(s.phase,'rec-nest');
 if(cue)assert.equal(second.stop,0);
 f.tap(nest,[472,311]);assert.equal(s.phase,'rec-nest-open');
 if(cue)assert.equal(second.stop,1);
 assert.match(rec.innerHTML,/>鸡窝<\/text>/);assert.equal(rec.querySelectorAll('[role="button"]').length,0);
 f.advance(900);assert.equal(s.phase,'rec-chicks');
 assert.match(rec.innerHTML,/>鸡窝旁有很多小鸡。<\/text>/);
 assert.equal(rec.querySelectorAll('[data-rec-chick]').length,3);
 f.advance(4200);assert.equal(s.phase,'read-card');
 f.advance(5000);assert.equal(s.phase,'read-card','read is never auto-assessed');
 f.get('ji-read-next').fire('click',{isTrusted:false});
 assert.equal(s.phase,'read-card');f.get('ji-read-next').fire('click');
 assert.equal(s.phase,'practice-question');assert.equal(s.answerReady,'false');
 assert.equal(f.get('ji-text-answer').textContent,'');
 assert.deepEqual(f.get('practice').querySelectorAll('[data-ship-choice]').map(n=>n.getAttribute('aria-label')),['片','只','坐','鸡']);
 f.unique();
}
{
 const f=fixture();reachQuiz(f);
 const s=f.stage.dataset,choice=f.choose(3),p=[661,350],cue=f.clips.at(-1);
 assert.equal(cue.key,'ji-han');ev(cue,'playing');
 f.touch(choice,'touchstart',p);f.advance(620);assert.equal(s.answerReady,'false');
 ev(cue,'ended');assert.equal(s.answerReady,'true');
 f.touch(choice,'touchend',p);assert.equal(s.aboard,'0');assert.equal(s.phase,'practice-question');
 f.touch(choice,'touchstart',p);f.get('ji-replay').fire('click');assert.equal(s.answerReady,'false');
 ev(cue,'ended');assert.equal(s.answerReady,'false');
 const replay=f.clips.at(-1);ev(replay,'playing');ev(replay,'ended');assert.equal(s.answerReady,'true');
 f.touch(choice,'touchend',p);assert.equal(s.phase,'practice-question');
 f.tap(choice,p);assert.equal(s.phase,'practice-boarding');
 f.advance(2080);assert.equal(s.question,'1');assert.equal(s.aboard,'1');
 assert.deepEqual(f.get('practice').querySelectorAll('[data-ship-choice]').map(n=>n.getAttribute('aria-label')),['鸡','打','片','站']);
 assert.deepEqual(f.get('practice').querySelectorAll('[data-aboard]').map(n=>n.getAttribute('data-aboard')),['pink']);
 f.tap(f.choose(0),[310,350]);
 f.advance(2080);assert.equal(s.question,'2');assert.equal(s.aboard,'2');
 assert.deepEqual(f.get('practice').querySelectorAll('[data-ship-choice]').map(n=>n.getAttribute('aria-label')),['多','关','鸡','皮']);
 assert.deepEqual(f.get('practice').querySelectorAll('[data-aboard]').map(n=>n.getAttribute('data-aboard')),['pink','blue']);
 f.tap(f.choose(2),[544,350]);f.advance(2100);assert.equal(s.aboard,'3');
 assert.deepEqual(f.get('practice').querySelectorAll('[data-aboard]').map(n=>n.getAttribute('data-aboard')),['pink','blue','orange']);
 f.advance(2050);assert.equal(s.phase,'writing');
 assert.equal(s.written,'0');
 const wr=f.readWriter();assert.deepEqual(Array.from(wr.names),['横撇','捺','撇','横折钩','点','竖折折钩','横']);
 assert.equal(wr.strokes.length,7);
 assert.equal(f.claimed(),0);f.get('ji-finish').fire('click');assert.equal(f.claimed(),0);
 const writer=f.clips.at(-1);assert.equal(writer.key,'ji-write-guide');ev(writer,'playing');
 wr.step();assert.equal(writer.stop,1);
 for(let i=1;i<7;i++)wr.step();
 assert.equal(s.written,'7');assert.equal(f.claimed(),0);
 f.advance(1350);assert.equal(s.phase,'writing-train');
 assert.equal(f.get('ji-local-plus-one'),null,'the candidate does not show a fake counted award');
 f.advance(2750);assert.equal(s.phase,'local-complete');
 f.get('ji-finish').fire('click',{isTrusted:false});
 assert.equal(f.claimed(),0);
 f.get('ji-finish').fire('click');f.get('ji-finish').fire('click');assert.equal(f.claimed(),1);
 assert.deepEqual(f.clips.map(c=>c.key),['ji-egg-stack-guide','ji-egg-stack-guide','ji-rooster-guide','ji-nest-guide','ji-han','ji-han','ji-write-guide']);
 f.ui.close();assert(!f.root.classList.contains('wh-ji'));assert.equal(f.intervals.size,0);assert.equal(f.timers.size,0);
}
{
 const f=fixture({silent:true});reachQuiz(f);
 const s=f.stage.dataset;
 f.tap(f.choose(3),[661,350]);assert.equal(s.phase,'practice-question');
 f.get('ji-text-help').fire('click',{isTrusted:false});assert.equal(s.answerReady,'false');
 f.get('ji-text-help').fire('click');assert.equal(s.answerReady,'true');
 assert.equal(f.get('ji-text-answer').textContent,'文字提示：鸡。');
 f.tap(f.choose(3),[661,350]);assert.equal(s.phase,'practice-boarding');
 assert.equal(f.clips.length,0);
 f.ui.close();f.advance(50000);assert.equal(f.claimed(),0);
}
const b=Flow.bounds;
assert(b.nest[0]+b.nest[2]<b.rooster[0],'hotspots do not intersect');
for(const width of [640,823])for(const rectangle of Object.values(b))assert(rectangle.slice(2).every(n=>n*width/960>=44));
const order=Flow.recognition();
assert.equal(order.choose('nest'),false);
assert.equal(order.choose('rooster'),true);assert.equal(order.choose('rooster'),false);
assert.equal(order.choose('nest'),true);assert.equal(order.choose('nest'),false);
const index=source('index.html'),game=source('game.js');
assert.match(index,/ji-frame\.js.*ji-flow\.js.*ji-voice\.js.*ji-course\.js/);
assert.match(game,/const jiPreview=Object\.freeze\(\{id:70,han:'鸡'\}\)/);
assert.match(game,/JiCourseUi\.mount/);
console.log('PASS Ji scoped mount and injected audio lease: genuine egg handlers, no high autoplay, one current rooster/nest with staged cards and no egg/hen control, explicit read, deferred-audio first quiz, separate 7 strokes/one trusted callback, with a trusted completion callback.');
