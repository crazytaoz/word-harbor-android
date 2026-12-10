'use strict';
// Actual mounted course with Node DOM/media fixtures; no browser, native device or audible output.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const assets=path.resolve(__dirname,'../app/assets');
const Flow=require('../app/assets/kai-flow'),Voice=require('../app/assets/kai-voice');
const Shared=require('../app/assets/shared-writing');
const source=file=>fs.readFileSync(path.join(assets,file),'utf8');
const load=(ctx,files)=>files.forEach(file=>vm.runInContext(source(file),ctx,{filename:file}));

function fixture({silent=false}={}){
 let now=0,clockId=0,write=null,claimed=0,suppressed=false;
 const events=[],timers=new Map(),intervals=new Map(),clips=[],focus={};
 function node(tag=''){
  const map=new Map(),listeners=new Map();
  let children=[],html='',text='';
  const data={},probe=(n,sel)=>{
   if(sel==='*')return true;
   if(sel.startsWith('#'))return n.getAttribute('id')===sel.slice(1);
   const m=/^\[([^=\]]+)(?:="?([^"\]]+)"?)?\]$/.exec(sel);
   return !!(m&&n.hasAttribute(m[1])&&(!m[2]||n.getAttribute(m[1])===m[2]));
  };
  const n={tag,dataset:data,hidden:false,disabled:false,isConnected:true,classList:{add(){},remove(){}},
   appendChild:k=>(children.push(k),k),
   addEventListener(type,fn){if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(fn);},
   removeEventListener(type,fn){listeners.set(type,(listeners.get(type)||[]).filter(cb=>cb!==fn));},
   fire(type,fields={}){for(const fn of [...(listeners.get(type)||[])])fn({type,isTrusted:true,
    button:0,isPrimary:true,pointerId:1,pointerType:'mouse',cancelable:true,preventDefault(){},
    stopImmediatePropagation(){suppressed=true;},...fields});},
   setAttribute(key,value){map.set(key,String(value));if(key.startsWith('data-')){
    data[key.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=String(value);
   }},
   setAttributeNS(_ns,k,v){n.setAttribute(k,v);},
   getAttribute:key=>map.get(key),hasAttribute:key=>map.has(key),removeAttribute:key=>map.delete(key),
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
 const shape=[
  [[365,119],[595,119]],[[353,214],[607,214]],
  [[427,124],[425,183],[417,238],[398,288],[363,328]],[[544,124],[544,329]]
 ];
 function points(anchors){
  const cumulative=[0];
  for(let i=1;i<anchors.length;i++)cumulative[i]=cumulative[i-1]+Math.hypot(
   anchors[i][0]-anchors[i-1][0],anchors[i][1]-anchors[i-1][1]);
  return {length:cumulative.at(-1),point(d){
   for(let i=1;i<anchors.length;i++)if(d<=cumulative[i]){
    const f=(d-cumulative[i-1])/(cumulative[i]-cumulative[i-1]);
    return Object.fromEntries(['x','y'].map((c,j)=>[c,anchors[i-1][j]+f*(anchors[i][j]-anchors[i-1][j])]));
   }
   return {x:anchors.at(-1)[0],y:anchors.at(-1)[1]};
  }};
 }
 const query=root.querySelector;
 root.querySelector=selector=>{
  const n=query(selector),i=Number(/stroke([1-4])/.exec(selector)?.[1])-1;
  if(n&&i>=0&&!n.getTotalLength){
   const p=points(shape[i]);n.getTotalLength=()=>p.length;n.getPointAtLength=p.point;
  }
  return n;
 };
 function audio(url){
  const m=node(),media=Object.assign(m,{
   url,paused:true,ended:false,muted:false,volume:1,seeking:false,playbackRate:1,
   play(){this.paused=false;events.push(['play',url]);},
   pause(){this.paused=true;events.push(['pause',url]);},
   finish(){this.ended=true;this.fire('ended');}
  });
  clips.push(media);return media;
 }
 const voice=Voice.create({muted:()=>silent,hidden:()=>doc.hidden,media:audio});
 const ctx=vm.createContext({
  root,document:doc,navigator:{maxTouchPoints:1},TouchEvent:function TouchEvent(){},performance:{now:()=>now},
  setTimeout:(fn,ms)=>{const id=++clockId;timers.set(id,{fn,at:now+ms});return id;},clearTimeout:i=>timers.delete(i),
  setInterval:(fn,ms)=>{const id=++clockId;intervals.set(id,{fn,at:now+ms,ms});return id;},clearInterval:i=>intervals.delete(i),
  WordHarborWriting:{...Shared,mount(overlay,han,strokes,names,complete,options){
   if(write)throw Error('already mounted');
   write={overlay,han,strokes,names,options,count:0,step(){
    assert(this.count<4);options.feedback(true);overlay.dataset.stroke=String(++this.count);
    if(this.count===4)complete();
   }};
   overlay.dataset.stroke='0';overlay.innerHTML='<button id="demo">示范</button><svg id="trace"></svg>';
   return ()=>{overlay.innerHTML='';events.push(['writer-close']);};
  }},
  options:{prepareCue:voice.prepare,disposeCue:voice.dispose,muted:()=>silent,onComplete(){claimed++;return true;}}
 });
 load(ctx,['zuo-cue-window.js','kai-frame.js','kai-flow.js','kai-course.js']);
 const ui=vm.runInContext('KaiCourseUi.mount(root,options)',ctx);
 const get=id=>root.querySelector('[data-kai-id="'+id+'"]'), stage=get('stage');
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
 function cave(i,mode='forward',end='pointerup'){
  const draw=get('draw'),p=points(shape[i]);
  const count=Math.ceil(p.length/6);
  for(let j=0;j<=count;j++){
   const t=(mode==='forward'?j:count-j)*p.length/count,point=p.point(t);
   mouse(draw,j===0?'pointerdown':'pointermove',[point.x,point.y]);
  }
  const finish=p.point(mode==='forward'?p.length:0);mouse(draw,end,[finish.x,finish.y]);
 }
 function unique(){
  const ids=root.querySelectorAll('[id]').map(n=>n.getAttribute('id'));
  assert.equal(new Set(ids).size,ids.length,'even visually hidden nodes must have distinct IDs');
  return ids;
 }
 const choose=(i)=>get('practice').querySelectorAll('[data-toy-choice]')[i];
 return {ui,root,get,stage,doc,clips,events,timers,intervals,advance,cave,choose,tap,touch,unique,
  claimed:()=>claimed,readWriter:()=>write,ranGuard:()=>suppressed};
}
const play=(f,key)=>{
 const media=f.clips.at(-1);
 assert.equal(media.url,'audio/'+Flow.cues[key]+'.mp3');
 media.fire('playing');return media;
};
function toQuiz(f){
 const stage=f.stage.dataset;
 assert(f.unique().length>30);
 assert.equal(stage.phase,'intro');
 assert.equal(f.clips.length,0);
 f.advance(1300);
 assert.equal(stage.phase,'trace');assert.equal(stage.door,'1');
 if(f.clips.length)play(f,'stone');
 f.cave(3);f.cave(0,'reverse');f.cave(0,'forward','pointercancel');assert.equal(stage.strokes,'0');
 for(let i=0;i<4;i++){f.cave(i);assert.equal(Number(stage.strokes),i+1);}
 if(f.clips.length)assert(f.clips[0].paused);
 f.advance(4100);assert.equal(stage.door,'2');assert.equal(stage.strokes,'0');assert.equal(stage.total,'4');
 if(f.clips.length)play(f,'board');
 for(let i=0;i<4;i++){f.cave(i);assert.equal(Number(stage.total),i+5);}
 if(f.clips.length)assert(f.clips[1].paused);
 f.advance(6000);assert.equal(stage.phase,'rec-latch');
 const latch=f.get('rec-latch-button');
 assert(f.unique().length>30);
 f.tap(latch,[315,105]);assert.equal(stage.phase,'rec-latch');
 if(f.clips.length){
  const cue=play(f,'latch');
  f.touch(latch,'touchstart',[478,241]);
  cue.finish();assert.equal(stage.phase,'rec-latch');
  f.touch(latch,'touchend',[478,241]);
 }else f.tap(latch,[478,241]);
 assert.equal(stage.phase,'rec-jiggle','a valid same latch touch survives its audio EOF');
 f.advance(6000);
 assert.equal(stage.phase,'read-opening');
 f.advance(4500);assert.equal(stage.phase,'read-opening');
 f.get('kai-read-next').fire('click',{isTrusted:false});
 assert.equal(stage.phase,'read-opening');
 f.get('kai-read-next').fire('click');
 assert.equal(stage.phase,'practice-question');assert.equal(stage.answerReady,'false');
 assert.equal(f.get('kai-text-answer').textContent,'');
 assert.deepEqual(f.get('practice').querySelectorAll('[data-toy-choice]').map(n=>n.getAttribute('aria-label')),['坐','多','站','开']);
 f.unique();
}
function remaining(f){
 const stage=f.stage.dataset;
 assert.equal(stage.phase,'practice-picked');
 f.advance(2700);f.tap(f.choose(0),[325,382]);
 f.advance(2700);f.tap(f.choose(3),[661,382]);
 f.advance(4900);
 assert.equal(stage.phase,'writing');assert.equal(stage.total,'8');assert.equal(stage.written,'0');
 const wr=f.readWriter();
 assert.deepEqual(Array.from(wr.names),['第一横','第二横','撇','竖']);
 assert.equal(wr.strokes.length,4);assert.equal(wr.han,'开');
 f.unique();f.get('writing-overlay').fire('touchstart',{isTrusted:false});
 assert(f.ranGuard());assert.equal(f.claimed(),0);
 f.get('kai-finish').fire('click');assert.equal(f.claimed(),0);
 if(f.clips.length)play(f,'writing');
 wr.step();
 if(f.clips.length)assert(f.clips.at(-1).paused,'first accepted stroke stops its instruction');
 for(let i=1;i<4;i++)wr.step();
 assert.equal(stage.written,'4');assert.equal(f.claimed(),0);
 f.advance(3500);
 assert.equal(stage.phase,'local-complete');assert.equal(f.get('kai-finish').hidden,false);
 f.get('kai-finish').fire('click',{isTrusted:false});assert.equal(f.claimed(),0);
 f.get('kai-finish').fire('click');f.get('kai-finish').fire('click');assert.equal(f.claimed(),1);
}
{
 const f=fixture();toQuiz(f);
 const stage=f.stage.dataset,choice=f.choose(3),p=[661,382];
 const clip=play(f,'quiz');
 f.touch(choice,'touchstart',p);
 f.advance(690);assert.equal(stage.answerReady,'false','mid-word gap is not EOF');
 clip.finish();assert.equal(stage.answerReady,'true');
 f.touch(choice,'touchend',p);
 assert.equal(stage.toys,'0','DOWN before eligibility cannot be adopted');
 f.touch(choice,'touchstart',p);
 f.get('kai-replay').fire('click');assert.equal(stage.answerReady,'false');
 clip.fire('ended');
 const newClip=play(f,'quiz');assert.notEqual(clip,newClip);
 newClip.finish();assert.equal(stage.answerReady,'true');
 f.touch(choice,'touchend',p);
 assert.equal(stage.toys,'0','the replaced cue invalidates even an erstwhile eligible DOWN');
 f.touch(choice,'touchstart',p);f.touch(choice,'touchend',p);
 assert.equal(stage.toys,'1');
 remaining(f);
 f.ui.close();assert.equal(f.root.innerHTML,'');assert.equal(f.intervals.size,0);assert.equal(f.timers.size,0);
 assert.deepEqual(f.clips.map(x=>x.url),['stone','board','latch','quiz','quiz','writing'].map(x=>'audio/'+Flow.cues[x]+'.mp3'));
}
{
 const f=fixture({silent:true});toQuiz(f);
 f.tap(f.choose(3),[661,382]);assert.equal(f.stage.dataset.toys,'0');
 f.get('kai-text-help').fire('click',{isTrusted:false});
 assert.equal(f.stage.dataset.answerReady,'false');
 f.get('kai-text-help').fire('click');assert.equal(f.stage.dataset.answerReady,'true');
 assert.equal(f.get('kai-text-answer').textContent,'文字提示：开。');
 f.tap(f.choose(3),[661,382]);assert.equal(f.stage.dataset.toys,'1');
 f.ui.close();
 f.advance(20000);assert.equal(f.claimed(),0);assert.equal(f.clips.length,0);
}
{
 const f=fixture();f.advance(1300);const cue=play(f,'stone');
 f.doc.hidden=true;f.ui.visibility();assert(cue.paused);assert.equal(f.stage.dataset.guideStatus,'interrupted');
 f.ui.close();f.advance(10000);assert.equal(f.claimed(),0);
}
const selected={
 'kai-stone-guide':'d995a629d46ed366e7e76edff802dd809e67f14a97fdd54b8591a976de9443d1','kai-board-guide':'dd46f665d88ed842f656db7cc6b54a9ac5c55b34c447970c85eab632b316a854','kai-latch-guide':'9d75dbb9e3118032240da5142b5d768068a2f660501e28bf09f767adc22d8c2c',
 'kai-write-guide':'15038538505c2ca4518429b5d144416a219db967901a12b7f738b93924db086b','kai-han':'9364bdbf3cc16adae9d8e69192f6a78351790f6e168e7732f25d4c2ba9831425'
};
assert.deepEqual([...Voice.keys].sort(),Object.keys(selected).sort());
for(const [name,hash] of Object.entries(selected)){
 const bytes=fs.readFileSync(path.join(assets,'audio',name+'.mp3'));
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),hash,name);
}
console.log('PASS integrated Kai scope: 4+4 cave, current latch held across EOF, exact quiz epoch/mid-gap/fallback, four separate writing shapes/final trusted claim, mute/Back cleanup, unique hidden DOM IDs, five MP3s.');
