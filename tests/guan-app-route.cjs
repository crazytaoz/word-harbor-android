'use strict';
// Actual mounted course with Node DOM/media fixtures; no browser, native device or audible output.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const assets=path.resolve(__dirname,'../app/assets');
const Flow=require('../app/assets/guan-flow'),Voice=require('../app/assets/guan-voice');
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
    assert(this.count<6);options.feedback(true);overlay.dataset.stroke=String(++this.count);
    if(this.count===6)complete();
   }};
   overlay.dataset.stroke='0';overlay.innerHTML='<button id="demo">示范</button><svg id="trace"></svg>';
   return ()=>{overlay.innerHTML='';events.push(['writer-close']);};
  }},
  options:{prepareCue:voice.prepare,disposeCue:voice.dispose,muted:()=>silent,onComplete(){claimed++;return true;}}
 });
 load(ctx,['zuo-cue-window.js','guan-frame.js','guan-flow.js','guan-course.js']);
 const ui=vm.runInContext('GuanCourseUi.mount(root,options)',ctx);
 const get=id=>root.querySelector('[data-guan-id="'+id+'"]'), stage=get('stage');
 assert(root.classList.contains('wh-guan'));assert(!root.classList.contains('wh-kai'));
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
 function push(side,{kind='pointerup',amount=112,dy=0,multiple=false}={}){
  const svg=get('scene'),node=get(side+'Leaf'),handle=node.querySelector('.hit');
  const point0=side==='left'?[356,228]:[624,228],sign=side==='left'?1:-1;
  if(multiple){
   touch(svg,'touchstart',point0,{target:handle});
   const p0={identifier:1,clientX:point0[0],clientY:point0[1]};
   touch(svg,'touchstart',point0,{target:handle,touches:[p0,{identifier:2,clientX:400,clientY:205}]});
   touch(svg,'touchmove',[point0[0]+amount*sign,point0[1]+dy]);
   touch(svg,'touchend',[point0[0]+amount*sign,point0[1]+dy]);
   return;
  }
  mouse(svg,'pointerdown',point0,{target:handle});
  mouse(svg,'pointermove',[point0[0]+amount*sign,point0[1]+dy]);
  mouse(svg,kind,[point0[0]+amount*sign,point0[1]+dy]);
 }
 function unique(){
  const ids=root.querySelectorAll('[id]').map(n=>n.getAttribute('id'));
  assert.equal(new Set(ids).size,ids.length,'even visually hidden nodes must have distinct IDs');
  return ids;
 }
 const choose=(i)=>get('practice').querySelectorAll('[data-train-choice]')[i];
 return {ui,root,get,stage,doc,clips,events,timers,intervals,advance,push,choose,tap,touch,unique,
  claimed:()=>claimed,readWriter:()=>write,ranGuard:()=>suppressed};
}
const play=(f,key)=>{
 const media=f.clips.at(-1);
 assert.equal(media.url,'audio/'+Flow.cues[key]+'.mp3');
 media.fire('playing');return media;
};
function lockedDoors(f,order){
 const stage=f.stage.dataset;assert(f.unique().length>30);assert.equal(stage.phase,'intro');
 f.advance(1100);assert.equal(stage.phase,'doors');
 const guide=f.clips.length?play(f,'doors'):null;
 f.push('left',{amount:-45});f.push('right',{dy:105});f.push('left',{kind:'pointercancel',amount:10});f.push('right',{multiple:true});
 assert.equal(stage.left,0);assert.equal(stage.right,0);
 if(guide)assert.equal(guide.paused,false);
 for(const [i,side] of order.entries()){
  f.push(side);
  assert.equal(stage[side],1);
  if(i===0){
   assert.equal(stage.phase,'doors');
   if(guide){
    assert(guide.paused,'first real inward movement does not wait 4.8s');
    assert.equal(f.get('guan-replay').hidden,false,'optional replay remains while one door is open');
    f.get('guan-replay').fire('click');play(f,'doors');
   }
  }
 }
 assert.equal(stage.phase,'lock');
 assert.equal(f.get('shield').getAttribute('transform'),'translate(-41 -19) rotate(-12)');
 assert.equal(f.get('latching').querySelector('.hit'),null);
 f.advance(4700);
 assert.equal(stage.phase,'rec-car');
}
function toQuiz(f,order){
 lockedDoors(f,order);
 const stage=f.stage.dataset;
 const before=['rec-car','rec-door','rec-window'],poses=[[518,270],[548,202],[704,241]];
 for(const [i,target] of ['door','window','light'].entries()){
  assert.equal(stage.phase,before[i]);assert(f.unique().length>30);
  assert.equal(f.get('rec-headlight').getAttribute('data-state'),'on');
  assert.equal(f.get('rec-panda').querySelector('[role="button"]'),null);
  const button=f.get('rec-control-'+target);
  f.tap(button,[793,264]);assert.equal(stage.phase,before[i]); // panda / outside current hitbox
  const audio=f.clips.length?play(f,target):null;
  if(i===1&&audio){
   f.touch(button,'touchstart',poses[i]);audio.finish();
   assert.equal(stage.phase,before[i]);f.touch(button,'touchend',poses[i]);
  }else f.tap(button,poses[i]);
  assert.notEqual(stage.phase,before[i]);
  if(audio)assert(audio.paused);
 }
 assert.equal(stage.phase,'rec-lights');
 assert.equal(f.get('rec-headlight').getAttribute('data-state'),'off');
 assert.equal(f.get('rec-headlight-rays'),null);
 assert.equal(f.get('rec-control-light'),null);
 f.advance(4200);assert.equal(stage.phase,'read-card');
 f.advance(4000);assert.equal(stage.phase,'read-card');
 f.get('guan-read-next').fire('click',{isTrusted:false});
 assert.equal(stage.phase,'read-card');
 f.get('guan-read-next').fire('click');
 assert.equal(stage.phase,'practice-question');assert.equal(stage.answerReady,'false');
 assert.equal(f.get('guan-text-answer').textContent,'');
 assert.deepEqual(f.get('practice').querySelectorAll('[data-train-choice]').map(n=>n.getAttribute('aria-label')),['多','打','关','白']);
 f.unique();
}
function remaining(f){
 const stage=f.stage.dataset;
 assert.equal(stage.phase,'practice-joining');
 f.advance(2020);f.tap(f.choose(0),[310,350]);
 f.advance(2020);f.tap(f.choose(1),[427,350]);
 f.advance(4100);assert.equal(stage.phase,'writing');assert.equal(stage.written,'0');
 const wr=f.readWriter();
 assert.deepEqual(Array.from(wr.names),['点','撇','横','横','撇','捺']);
 assert.equal(wr.strokes.length,6);assert.equal(wr.han,'关');
 f.unique();f.get('writing-overlay').fire('touchstart',{isTrusted:false});
 assert(f.ranGuard());assert.equal(f.claimed(),0);
 f.get('guan-finish').fire('click');assert.equal(f.claimed(),0);
 if(f.clips.length)play(f,'writing');
 wr.step();
 if(f.clips.length)assert(f.clips.at(-1).paused,'first accepted writing stroke stops its instruction');
 for(let i=1;i<6;i++)wr.step();
 assert.equal(stage.written,'6');assert.equal(f.claimed(),0);
 f.advance(1800);
 assert.equal(stage.phase,'local-complete');assert.equal(f.get('guan-finish').hidden,false);
 f.get('guan-finish').fire('click',{isTrusted:false});assert.equal(f.claimed(),0);
 f.get('guan-finish').fire('click');f.get('guan-finish').fire('click');assert.equal(f.claimed(),1);
}
{
 const f=fixture();toQuiz(f,['left','right']);
 const stage=f.stage.dataset,choice=f.choose(2),p=[544,350];
 const clip=play(f,'quiz');
 f.touch(choice,'touchstart',p);
 f.advance(590);assert.equal(stage.answerReady,'false','gap between the two guān is not EOF');
 clip.finish();assert.equal(stage.answerReady,'true');
 f.touch(choice,'touchend',p);
 assert.equal(stage.cars,'0','previously locked DOWN cannot be adopted');
 f.touch(choice,'touchstart',p);
 f.get('guan-replay').fire('click');assert.equal(stage.answerReady,'false');
 clip.fire('ended');
 const newClip=play(f,'quiz');assert.notEqual(clip,newClip);
 assert.equal(stage.answerReady,'false');
 newClip.finish();assert.equal(stage.answerReady,'true');
 f.touch(choice,'touchend',p);
 assert.equal(stage.cars,'0','a replaced cue invalidates even an earlier eligible DOWN');
 f.touch(choice,'touchstart',p);f.touch(choice,'touchend',p);
 assert.equal(stage.cars,'1');
 remaining(f);
 f.ui.close();assert.equal(f.root.innerHTML,'');assert(!f.root.classList.contains('wh-guan'));assert.equal(f.intervals.size,0);assert.equal(f.timers.size,0);
 assert.deepEqual(f.clips.map(x=>x.url),['doors','doors','door','window','light','quiz','quiz','writing'].map(x=>'audio/'+Flow.cues[x]+'.mp3'));
}
{
 const f=fixture({silent:true});toQuiz(f,['right','left']);
 f.tap(f.choose(2),[544,350]);assert.equal(f.stage.dataset.cars,'0');
 f.get('guan-text-help').fire('click',{isTrusted:false});
 assert.equal(f.stage.dataset.answerReady,'false');
 f.get('guan-text-help').fire('click');assert.equal(f.stage.dataset.answerReady,'true');
 assert.equal(f.get('guan-text-answer').textContent,'文字提示：关。');
 f.tap(f.choose(2),[544,350]);assert.equal(f.stage.dataset.cars,'1');
 f.ui.close();f.advance(20000);assert.equal(f.claimed(),0);assert.equal(f.clips.length,0);
}
{
 const f=fixture();f.advance(1300);const cue=play(f,'doors');
 f.doc.hidden=true;f.ui.visibility();assert(cue.paused);assert.equal(f.stage.dataset.guideStatus,'interrupted');
 f.ui.close();f.advance(10000);assert.equal(f.claimed(),0);
}
const selected=[
 ['guan-castle-doors-guide','9e789984bc6e6eb21deab5534bc44199222f483699d4485e7bdb779bdff62984'],
 ['guan-car-door-guide','c5207d07d533d96b8e56c4cf15e27208a8b0043c08ddff02d6a449cef11778f3'],
 ['guan-car-window-guide','f341cbf1cad2d9b60e87bcffc5c3a530f08f9a500ed7a875ef58c4e67752fe95'],
 ['guan-car-headlight-guide','5510d4bddda604ff832175d211fa08b4ac37a0e8db0ebe6af0b00d0a10556c47'],
 ['guan-han','b9eb39a3b978ce0f15ec07879e5613b83bd9f7f08379b1b7b15ad2e4d2d28f90'],
 ['guan-write-guide','b98be7c32b783fb403848a1892c1b20fbac26926fde46d2f480d7c517af3aec4'],
];
assert.deepEqual([...Voice.keys].sort(),selected.map(row=>row[0]).sort());
for(const [name,hash] of selected){
 const bytes=fs.readFileSync(path.join(assets,'audio',name+'.mp3'));
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),hash,name);
}
console.log('PASS actual scoped Guan mount: either door first, stop/replay long cue; door/window/lit lamp and inert panda; current-lease quiz; six writing strokes and one claim; six byte-locked clips.');
