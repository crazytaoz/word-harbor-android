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
 let guanUi=null,scene='map',lesson=null,highest=0,finished=false,started=false,muted=false;
 const progressKey=id=>'wordharbor.lesson.'+id,muLesson={id:1},lessons={},manualMarks=marks;
 const test65Preview={id:'test-65'},test70Preview={id:'test-70'},zhanLesson={id:66},zuoLesson={id:67},kaiLesson=lessons[68]={id:68};
 const zhiLesson={id:62},pianLesson={id:63},duoLesson={id:64},daLesson={id:65};
 const guanPreview={id:69,han:'关'},jiPreview={id:70,han:'鸡'},jiLesson={id:70},kaiPreview={id:68},zuoPreview={id:67},zhanPreview={id:66},daPreview={id:65},duoPreview={id:64};
 const kaiOrder=[61,62,63,64,65,66,67,68];
 const piLocked=()=>false,zhiOpen=()=>true,pianOpen=()=>true,duoOpen=()=>true,daOpen=()=>true,test65Open=()=>true,zhanOpen=()=>true,
  zuoOpen=()=>chain.value,kaiOpen=()=>chain.value;
 const kaiAvailable=true,zuoAvailable=true,zhanAvailable=true,pianAvailable=true,duoAvailable=true,daAvailable=true,test65Available=true;
 const GuanFrame='test',GuanFlow={};
 const GuanVoice={create:()=>({prepare(){},dispose(){}})};
 const GuanCourseUi={mount(_parent,options){host.options=options;return {close(){}};}};
 const load=(key,def=undefined)=>store.has(key)?JSON.parse(store.get(key)):def;
 const clear=()=>{},stopAudio=()=>{},cancelNativeRead=()=>{},activate=next=>{lesson=next;},
  inBackground=()=>false,sceneTo=value=>{scene=value;},by=id=>id;
 const guanLesson=Object.freeze({id:69,han:'关'});
 ${span('  const guanAvailable=','  const previousAssessments=')}
 ${span('  const guanOpen=','  let piCleanup=')}
 ${span('  function readPlayedProgress(id){','  function entryScene(')}
 function route(id){${span('    if(guanAvailable&&String(id)','    if(mapTests.has(id))')}}
 function render(){${span("    if(scene==='guan-course'){","    if(isBai()&&['learn'")}}
 ({guanOpen,mapPrerequisites,scopedLocked,gatedProgress,courseOrder,nextPreview,route,getScene:()=>scene,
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
 assert.equal(f.nextPreview.id,70);assert.equal(f.nextPreview.han,'鸡');
 assert(f.courseOrder.includes(69));assert(!f.courseOrder.includes(70));
 assert(f.gatedProgress(69));assert.equal(f.guanOpen(),false);assert(f.scopedLocked(69));
 assert.equal(f.mapPrerequisites(69),false);
 f.route(69);f.route(70);assert.equal(f.getScene(),'map');
 f.marks.add(68);assert(f.guanOpen());assert.equal(f.readProgress(68).manual,true);
 assert.equal(f.readPlayedProgress(68).done,false);
 f.chain.value=false;assert.equal(f.guanOpen(),false);
 f.chain.value=true;f.route('69');assert.equal(f.getScene(),'guan-course');
 assert.equal(f.store.size,1);
 f.marks.delete(68);assert.equal(f.host.options.onComplete(),false);
 assert.equal(f.store.size,1);
 f.marks.add(68);f.leave();
 assert.equal(f.host.options.onComplete(),false);
 f.route(69);assert(f.host.options.onComplete());assert.equal(f.getScene(),'map');
 assert.equal(f.store.get('wordharbor.lesson.69'),JSON.stringify(real));
 assert.equal(f.store.has('wordharbor.lesson.68'),false);
 f.marks.delete(68);assert.equal(f.guanOpen(),false);
 assert.equal(f.store.get('wordharbor.lesson.69'),JSON.stringify(real));
 assert.equal(f.store.get('wordharbor.assessment.test-65'),'{"last":0,"best":0,"total":5}');
}
{
 const f=fixture();
 f.store.set('wordharbor.lesson.68',JSON.stringify(real));
 f.marks.add(68);f.marks.delete(68);
 assert(f.guanOpen());f.route(69);assert(f.host.options.onComplete());
 assert.equal(f.store.get('wordharbor.lesson.68'),JSON.stringify(real));
 assert.deepEqual([...f.store.keys()].sort(),['wordharbor.assessment.test-65','wordharbor.lesson.68','wordharbor.lesson.69']);
}
assert.match(game,/window\.wordHarborBack=.*else if\(scene!=='map'\)sceneTo\('map'\)/);
assert.match(game,/if\(guanUi\)\{guanUi\.close\(\);guanUi=null;\}/);
assert.match(index,/<script src="kai-course\.js"><\/script><script src="guan-frame\.js"><\/script><script src="guan-flow\.js"><\/script><script src="guan-voice\.js"><\/script><script src="guan-course\.js"><\/script>(?:<script src="ji-[\w-]+\.js"><\/script>)*(?:<script src="test70-[\w-]+\.js"><\/script>)*<script src="game\.js">/);
console.log('PASS actual Guan host: recorded or reversible manual 68 plus old chain, normal claim writes only lesson69, 鸡 gray, old results untouched.');
