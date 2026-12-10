'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const a=path.resolve(__dirname,'../app/assets');
const game=fs.readFileSync(path.join(a,'game.js'),'utf8');
const index=fs.readFileSync(path.join(a,'index.html'),'utf8');
function span(begin,end){
 const start=game.indexOf(begin),stop=game.indexOf(end,start);
 assert(start>=0&&stop>start,begin);
 return game.slice(start,stop);
}
const code=`
 let jiUi=null,scene='map',lesson=null,highest=0,finished=false,started=false,muted=false;
 const progressKey=id=>'wordharbor.lesson.'+id,muLesson={id:1},lessons={},manualMarks=marks;
 const test65Preview={id:'test-65'},zhanLesson={id:66},zuoLesson={id:67},kaiLesson={id:68},
  guanLesson=lessons[69]={id:69};
 const zhiLesson={id:62},pianLesson={id:63},duoLesson={id:64},daLesson={id:65};
 const guanPreview={id:69},kaiPreview={id:68},zuoPreview={id:67},zhanPreview={id:66},daPreview={id:65},duoPreview={id:64};
 const piLocked=()=>false,zhiOpen=()=>true,pianOpen=()=>true,duoOpen=()=>true,daOpen=()=>true,test65Open=()=>true,
  zhanOpen=()=>true,zuoOpen=()=>true,kaiOpen=()=>true,guanOpen=()=>chain.value;
 const guanAvailable=true,kaiAvailable=true,zuoAvailable=true,zhanAvailable=true,pianAvailable=true,duoAvailable=true,
  daAvailable=true,test65Available=true,guanOrder=[61,62,63,64,65,66,67,68,69],mapTests=new Map();
 const JiFrame='test',JiFlow={};
 const JiVoice={create:()=>({prepare(){},dispose(){}})};
 const JiCourseUi={mount(_parent,options){host.options=options;return {close(){}};}};
 const load=(key,def=undefined)=>store.has(key)?JSON.parse(store.get(key)):def;
 const clear=()=>{},stopAudio=()=>{},cancelNativeRead=()=>{},activate=next=>{lesson=next;},
  inBackground=()=>false,sceneTo=value=>{scene=value;},by=id=>id;
 ${span('  const jiPreview=','  const zhiAvailable=')}
 ${span('  const jiAvailable=','  const previousAssessments=')}
 const playableMap=courseOrder;
 ${span('  const mapRoute=','  const assessmentKey=')}
 ${span('  const jiOpen=','  let piCleanup=')}
 ${span('  function readPlayedProgress(id){','  function entryScene(')}
 function route(id){
  ${span('    if(jiAvailable&&(String(id)','    if(id===\'test-60\'')}
  ${span('    if(jiAvailable&&String(id)','    if(mapTests.has(id))')}
 }
 function render(){${span("    if(scene==='ji-course'){","    if(isBai()&&['learn'")}}
 ({jiOpen,mapPrerequisites,scopedLocked,gatedProgress,courseOrder,mapRoute,nextPreview,route,getScene:()=>scene,
   leave:()=>sceneTo('map'),readProgress,readPlayedProgress});
`;
const real={high:4,done:true,started:true};
function fixture(){
 const store=new Map([['wordharbor.assessment.test-65','{"last":0,"best":0,"total":5}']]);
 const chain={value:true},host={},marks=new Set(),shell={innerHTML:''};
 const localStorage={setItem:(k,v)=>store.set(k,v)};
 return {store,chain,host,marks,shell,...vm.runInNewContext(code,{store,chain,marks,shell,localStorage,host})};
}
{
 const f=fixture();
 assert.equal(f.nextPreview.id,'test-70');assert.equal(f.nextPreview.han,'测70');
 assert(f.courseOrder.includes(70));assert(!f.courseOrder.includes('test-70'));assert(!f.courseOrder.includes(71));
 assert.deepEqual(Array.from(f.mapRoute).slice(-3),[70,'test-70',71]);
 assert(f.gatedProgress(70));assert.equal(f.jiOpen(),false);assert(f.scopedLocked(70));
 assert.equal(f.mapPrerequisites(70),false);
 f.route(70);f.route('test-70');f.route(71);assert.equal(f.getScene(),'map');
 f.marks.add(69);assert(f.jiOpen());assert.equal(f.readProgress(69).manual,true);
 assert.equal(f.readPlayedProgress(69).done,false);
 f.chain.value=false;assert.equal(f.jiOpen(),false);
 f.chain.value=true;f.route('70');assert.equal(f.getScene(),'ji-course');
 assert.equal(f.store.size,1);
 f.marks.delete(69);assert.equal(f.host.options.onComplete(),false);
 assert.equal(f.store.size,1);
 f.marks.add(69);f.leave();assert.equal(f.host.options.onComplete(),false);
 f.route(70);assert(f.host.options.onComplete());assert.equal(f.getScene(),'map');
 assert.equal(f.store.get('wordharbor.lesson.70'),JSON.stringify(real));
 assert.equal(f.store.has('wordharbor.lesson.69'),false);
 f.marks.delete(69);assert.equal(f.jiOpen(),false);
 assert.equal(f.store.get('wordharbor.lesson.70'),JSON.stringify(real));
 assert.equal(f.store.get('wordharbor.assessment.test-65'),'{"last":0,"best":0,"total":5}');
}
{
 const f=fixture();
 f.store.set('wordharbor.lesson.69',JSON.stringify(real));
 f.marks.add(69);f.marks.delete(69);
 assert(f.jiOpen());f.route(70);assert(f.host.options.onComplete());
 assert.deepEqual([...f.store.keys()].sort(),['wordharbor.assessment.test-65','wordharbor.lesson.69','wordharbor.lesson.70']);
}
assert.match(game,/window\.wordHarborBack=.*else if\(scene!=='map'\)sceneTo\('map'\)/);
assert.match(game,/if\(jiUi\)\{jiUi\.close\(\);jiUi=null;\}/);
assert.match(index,/<script src="guan-course\.js"><\/script><script src="ji-frame\.js"><\/script><script src="ji-flow\.js"><\/script><script src="ji-voice\.js"><\/script><script src="ji-course\.js"><\/script><script src="test70-contract\.js">.*<script src="test70-course\.js"><\/script><script src="game\.js">/);
console.log('PASS actual Ji host: recorded or reversible manual 69 plus old chain; only lesson70 saved; Test70 and 地 inert; old results untouched.');
