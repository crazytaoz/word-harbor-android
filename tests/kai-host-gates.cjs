'use strict';
// Scope-level extraction of the actual host functions, exercising host behavior without a DOM.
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
 let kaiUi=null, scene='map',lesson=null, highest=0, finished=false, started=false, muted=false;
 const pkey=id=>'wordharbor.lesson.'+id,progressKey=pkey;
 const muLesson={id:1},lessons={}, manualMarks=marks, test65Preview={id:'test-65'},zhanLesson={id:66},zuoLesson={id:67};
 const lessons67=lessons[67]=zuoLesson;
 const test65Open=()=>chain.value, zhanOpen=()=>chain.value, zuoOpen=()=>chain.value;
 const piLocked=()=>false,zhiLesson={id:62},pianLesson={id:63},duoLesson={id:64},daLesson={id:65};
 const zhiOpen=()=>chain.value,pianOpen=()=>chain.value,duoOpen=()=>chain.value,daOpen=()=>chain.value;
 const pianAvailable=true,duoAvailable=true,daAvailable=true,zhanAvailable=true,zuoAvailable=true,
  zhanOrder=[61,62,63,64,65,66],zuoPreview={id:67},zhanPreview={id:66},test65Available=true,daPreview={id:65},duoPreview={id:64};
 const load=(key,def=undefined)=>store.has(key)?JSON.parse(store.get(key)):def;
 const KaiFrame='test',KaiFlow={};
 const clear=()=>{},stopAudio=()=>{},cancelNativeRead=()=>{},activate=next=>{lesson=next;},inBackground=()=>false,
  sceneTo=value=>{scene=value;},by=id=>id;
 const KaiVoice={create:()=>({prepare(){},dispose(){}})};
 const KaiCourseUi={mount(_parent,options){host.options=options;return {close(){}};}};
 ${span('  const kaiPreview=','  const zhiAvailable=')}
 ${span('  const zuoOrder=','  const previousAssessments=')}
 ${span('  const kaiOpen=','  let piCleanup=')}
 ${span('  function readPlayedProgress(id){','  function entryScene(')}
 function route(id){${span('    if(kaiAvailable&&String(id)','    if(mapTests.has(id))')}}
 function render(){${span("    if(scene==='kai-course'){","    if(isBai()&&['learn'")}}
 ({kaiOpen,mapPrerequisites,scopedLocked,gatedProgress,courseOrder,nextPreview,route,getScene:()=>scene,
   leave:()=>sceneTo('map'),readProgress,readPlayedProgress});
`;
const legit={high:4,done:true,started:true};
function fixture(){
 const store=new Map([['wordharbor.assessment.test-65','{"last":0,"best":0,"total":5}']]);
 const chain={value:true},host={},marks=new Set(),shell={innerHTML:''};
 const localStorage={setItem:(k,v)=>store.set(k,v)};
 const result=vm.runInNewContext(code,{store,chain,marks,shell,localStorage,host});
 return {store,chain,host,marks,shell,...result};
}
{
 const f=fixture();
 assert.equal(f.nextPreview.id,69);
 assert.equal(f.nextPreview.han,'关');
 assert.equal(f.courseOrder.includes(68),true);assert.equal(f.courseOrder.includes(69),false);
 assert.equal(f.gatedProgress(68),true);
 assert.equal(f.kaiOpen(),false);assert(f.scopedLocked(68));assert.equal(f.mapPrerequisites(68),false);
 f.route(68);assert.equal(f.getScene(),'map');f.route(69);assert.equal(f.getScene(),'map');
 f.marks.add(67);assert(f.kaiOpen());assert.equal(f.readProgress(67).manual,true);
 assert.equal(f.readPlayedProgress(67).done,false);
 f.chain.value=false;assert.equal(f.kaiOpen(),false,'a manual 67 cannot bypass the existing chain');
 f.chain.value=true;f.route('68');assert.equal(f.getScene(),'kai-course');
 assert.equal(f.store.size,1,'opening does not save');
 f.marks.delete(67);assert.equal(f.host.options.onComplete(),false,'an ineligible entry cannot save');
 assert.equal(f.store.size,1);
 f.marks.add(67);f.leave();
 assert.equal(f.host.options.onComplete(),false,'a stale course closure cannot write on the map');
 f.route(68);assert(f.host.options.onComplete());
 assert.equal(f.getScene(),'map');
 assert.equal(f.store.get('wordharbor.lesson.68'),JSON.stringify(legit));
 assert.equal(f.store.has('wordharbor.lesson.67'),false);
 f.marks.delete(67);assert.equal(f.kaiOpen(),false);
 assert.equal(f.store.get('wordharbor.lesson.68'),JSON.stringify(legit),'manual removal never edits the earned record');
 assert.equal(f.store.get('wordharbor.assessment.test-65'),'{"last":0,"best":0,"total":5}');
}
{
 const f=fixture();
 f.store.set('wordharbor.lesson.67',JSON.stringify(legit));
 f.marks.add(67);f.marks.delete(67);
 assert(f.kaiOpen());f.route(68);assert(f.host.options.onComplete());
 assert.equal(f.store.get('wordharbor.lesson.67'),JSON.stringify(legit));
 assert.deepEqual([...f.store.keys()].sort(),['wordharbor.assessment.test-65','wordharbor.lesson.67','wordharbor.lesson.68']);
}
assert.match(game,/window\.wordHarborBack=.*else if\(scene!=='map'\)sceneTo\('map'\)/);
assert.match(game,/if\(kaiUi\)\{kaiUi\.close\(\);kaiUi=null;\}/);
assert.match(index,/<script src="zuo-course\.js"><\/script><script src="kai-frame\.js"><\/script><script src="kai-flow\.js"><\/script><script src="kai-voice\.js"><\/script><script src="kai-course\.js"><\/script>(?:<script src="(?:guan|ji)-[\w-]+\.js"><\/script>)*(?:<script src="test70-[\w-]+\.js"><\/script>)*<script src="game\.js">/);
console.log('PASS actual Kai host guards for earned/manual 67, chain, isolated 68 store, old result unchanged, gray 69, and host teardown.');
