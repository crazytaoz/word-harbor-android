'use strict';
// Extracted actual app route, Settings handler and mount block, with real course/ledger and a Node DOM/media fixture.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const assets=path.resolve(__dirname,'../app/assets');
const app=name=>fs.readFileSync(path.join(assets,name),'utf8');
const game=app('game.js'),Test70Core=require('../app/assets/test70-contract'),Course=require('../app/assets/test70-course');
const {MapAssessment}=require('../app/assets/map-assessment');
const Test65Core=require('../app/assets/test65-contract');
const Guide=require('../app/assets/test70-guide-asset');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const data=vm.runInNewContext(app('test70-guide-data.js')+'\nTest70GuideData;');
assert.equal(sha(Buffer.from(data,'base64')),Guide.sha256);
for(const row of Test70Core.rows)assert.equal(sha(fs.readFileSync(path.join(assets,'audio',row.key+'.mp3'))),row.sha256);
assert.match(app('index.html'),/connect-src 'none';/);
assert.doesNotMatch(app('test70-audio.js'),/window\.fetch|createObjectURL|WordHarborReading/);
const sec=(begin,end)=>{
 const a=game.indexOf(begin),b=game.indexOf(end,a);
 assert(a>=0&&b>a,begin);
 return game.slice(a,b);
};
const code=`
 let scene='map',activeAssessment=null,assessmentState=null,assessmentSelection='',assessmentCertificate=false,
  earnedAssessmentStar=false,muted=false,test70Ui=null,manualMarks=new Set(initialMarks),manualNotice='';
 const zhiAvailable=false,pianAvailable=true,duoAvailable=true,daAvailable=true,zhanAvailable=true,zuoAvailable=true,
  kaiAvailable=true,guanAvailable=true,guanOrder=[61,62,63,64,65,66,67,68,69],test65Available=true,test65Data=Test65Core.data;
 const test65Preview={id:'test-65'},zhiLesson={id:62},pianLesson={id:63},duoLesson={id:64},daLesson={id:65},
  zhanLesson={id:66},zuoLesson={id:67},kaiLesson={id:68},guanLesson={id:69},PiLesson={id:61},
  guanPreview={id:69},kaiPreview={id:68},zuoPreview={id:67},zhanPreview={id:66},daPreview={id:65},duoPreview={id:64},
  jiLesson={id:70},jiPreview={id:70,han:'鸡'},baiAvailable=false,BaiLesson={assessment:{id:'test-60'}},piAvailable=false,muLesson={id:1};
 const lessons=Object.fromEntries(guanOrder.map(id=>[id,{id,han:'字'}]));
 const JiCourseUi={},JiFlow={},JiVoice={},JiFrame={};
 const piLocked=()=>false,zhiOpen=()=>true,pianOpen=()=>true,duoOpen=()=>true,daOpen=()=>true,test65Open=()=>true,
  zhanOpen=()=>true,zuoOpen=()=>true,kaiOpen=()=>true,guanOpen=()=>config.chain;
 const clear=()=>{},stopAudio=()=>{},cancelNativeRead=()=>{},activate=()=>{},inBackground=()=>config.hidden,
  say=()=>{throw Error('legacy playback touched');},save=(k,v)=>localStorage.setItem(k,JSON.stringify(v)),
  load=(k,def)=>store.has(k)?JSON.parse(store.get(k)):def,by=id=>id==='test70-preview'?root:null,
  closeMapProgress=()=>{},updateManualActions=()=>{},showTargetPage=()=>{},focusControl=()=>{};
 let walkFrom=null;
 const manualSelection=new Set(),manualProgressKey='wordharbor.manual-lessons.v1',progressKey=id=>'wordharbor.lesson.'+id;
 ${sec('  const test70Preview=','  const zhiAvailable=')}
 ${sec('  const jiAvailable=','  const piOpen=')}
 ${sec('  const jiOpen=','  let piCleanup=')}
 ${sec('  function readPlayedProgress(id){','  function entryScene(')}
 ${sec('  const progressEntries=','  function updateManualActions')}
 ${sec('  function handleMapProgress(button){','  function map(){')}
 function open(id){
  ${sec('    if(jiAvailable&&(String(id)','    if(id===\'test-60\'')}
  if(mapTests.has(id))startAssessment(mapTests.get(id));
 }
 ${sec('  function startAssessment(test){','  function submitAssessment(')}
 function render(){
  if(test70Ui){test70Ui.close();test70Ui=null;}
  if(scene==='assessment'){
   ${sec('      if(activeAssessment===test70Data){','      if(activeAssessment===test65Data){')}
  }
 }
 ({open,leave:()=>leaveAssessment(),getScene:()=>scene,route:mapRoute,tests:mapTests,
  test70Open,gatedProgress,assessmentProgress,shownProgressEntries,manualProgressChoices,
  isMarked:()=>manualMarks.has('test-70'),handleMapProgress,
  testMark:(undo)=>{handleMapProgress({dataset:{mapProgressAssessment:'test-70'},setAttribute(){}});handleMapProgress({dataset:{},id:undo?'map-progress-undo':'map-progress-mark'});}});
`;
const mockDoc={createElement:tag=>node(tag)};
function node(tag){
 const listeners=new Map();let text='',children=[];
 return {tag,ownerDocument:mockDoc,dataset:{},className:'',disabled:false,setAttribute(){},
  append(...newChildren){children.push(...newChildren);},get children(){return children;},
  set textContent(v){children=[];text=v;},get textContent(){return text+children.map(n=>n.textContent).join(' ');},
  getBoundingClientRect:()=>({left:0,right:60,top:0,bottom:50}),
  addEventListener:(type,cb)=>listeners.set(type,cb),
  event(type,data={}){listeners.get(type)?.({type,isTrusted:true,preventDefault(){},...data});}
 };
}
function fixture(flag,initialMarks=[]){
 const prior='{"last":0,"best":4,"total":5}',store=new Map([['wordharbor.assessment.test-65',prior],['wordharbor.lesson.69','{"high":4,"done":true,"started":true}']]),writes=[],media=[];
 const root=node('div'),config={chain:true,hidden:false,reject:false},shell={innerHTML:''},timers=new Map();
 const tick=()=>{for(const [k,fn] of [...timers]){timers.delete(k);fn();}};
 const localStorage={setItem(k,v){if(config.reject&&k===Test70Core.attemptKey)throw Error('test storage denied');store.set(k,v);writes.push(k);}};
 const Test70Audio={create:()=>({transport(key,deliver){
  const p={key,paused:true,muted:false,ended:false,volume:1,playbackRate:1,seeking:false,
   play(){p.paused=false;},stop(){p.paused=true;},emit(type){deliver({type,isTrusted:true});},
   finish(){p.ended=true;p.emit('ended');}
  };media.push(p);return p;
 }})};
 const Test70Course={mount:(n,opt)=>Course.mount(n,{...opt,clock:{setTimeout(fn){const t={};timers.set(t,fn);return t;},clearTimeout:t=>timers.delete(t)}})};
 const win={__WORD_HARBOR_LOCAL_TEST70__:flag,location:{search:'?test70=1'}};
 const api=vm.runInNewContext(code,{root,config,shell,store,localStorage,initialMarks,Test70Core,Test65Core,MapAssessment:{...MapAssessment,all:[]},Test70Audio,Test70Course,window:win});
 const by=cls=>root.children.find(n=>n.className===cls),tile=i=>by('tiles').children[i];
 function press(n,which=1){
  const a={identifier:which,clientX:25,clientY:26};
  n.event('touchstart',{touches:[a],changedTouches:[a]});n.event('touchend',{touches:[],changedTouches:[a]});
 }
 function complete(correct){
  press(by('begin'));
  for(const row of Test70Core.rows){
   assert(tile(row.answer).disabled);press(tile(row.answer));
   press(by('listen'));const cue=media.at(-1);assert.equal(cue.key,row.key);
   cue.emit('playing');assert(tile(row.answer).disabled);
   cue.finish();assert.equal(tile(row.answer).disabled,false);
   press(tile(correct?row.answer:(row.answer+1)%4));tick();
  }
  assert.equal(root.dataset.phase,'result');
 }
 return {...api,root,store,config,prior,writes,key:Test70Core.attemptKey,by,press,complete,shell,media};
}
const done={high:4,done:true,started:true};
for(const flag of [undefined,'true',false,1]){
 const f=fixture(flag,['test-70',70]);f.store.set(f.key,'{"last":5,"best":5,"total":5}');
 assert.deepEqual(Array.from(f.route).slice(-3),[70,'test-70',71]);
 assert.equal(f.tests.has('test-70'),false);assert.equal(f.assessmentProgress('test-70'),null);
 assert(!f.shownProgressEntries().includes('test-70'));f.open('test-70');f.open(71);
 assert.equal(f.getScene(),'map');assert.deepEqual(f.writes,[]);
}
{
 const f=fixture(true,['test-70']);assert.equal(f.test70Open(),false);
 assert.equal(f.tests.has('test-70'),true);assert.deepEqual(Array.from(f.route).slice(-3),[70,'test-70',71]);
 f.open('test-70');assert.equal(f.getScene(),'map','an exam manual mark cannot bypass prior chicken gate');
 assert(f.manualProgressChoices().includes('test-70'),'previous manual mark can still be withdrawn while prerequisite is locked');
 f.testMark(true);assert.equal(f.isMarked(),false);assert(!f.store.has(f.key));
 assert(!f.shownProgressEntries().includes('test-70'));
 f.store.set('wordharbor.lesson.70',JSON.stringify(done));
 assert(f.test70Open());f.config.chain=false;assert(!f.test70Open());f.config.chain=true;
 f.testMark(false);assert(f.isMarked());assert.equal(f.assessmentProgress('test-70'),null);
 f.open('test-70');assert.match(f.shell.innerHTML,/test70-course-mount/);assert.equal(f.getScene(),'assessment');
 f.complete(true);assert.match(f.by('summary').textContent,/100%/);assert(!f.store.has(f.key));
 const finish=f.by('finish');finish.event('click',{isTrusted:false});assert(!f.store.has(f.key));
 f.config.reject=true;finish.event('click');assert(!f.store.has(f.key));assert.match(f.by('save-status').textContent,/没能保存/);
 f.config.reject=false;f.press(finish);assert.deepEqual({...f.assessmentProgress('test-70')},{last:5,best:5,total:5});
 assert.equal(f.writes.filter(x=>x===f.key).length,1);
 finish.event('click');assert.equal(f.writes.filter(x=>x===f.key).length,1);
 f.by('back').event('click');f.open('test-70');
 f.complete(false);assert.match(f.by('summary').textContent,/0%/);
 f.leave();assert.deepEqual({...f.assessmentProgress('test-70')},{last:5,best:5,total:5},'hardware back without finish discards');
 f.open('test-70');f.complete(false);f.by('finish').event('click');
 assert.deepEqual({...f.assessmentProgress('test-70')},{last:0,best:5,total:5});
 f.by('back').event('click');f.testMark(true);assert(!f.isMarked());
 assert.deepEqual({...f.assessmentProgress('test-70')},{last:0,best:5,total:5});
 f.open(71);assert.equal(f.getScene(),'map');
 assert.equal(f.store.get('wordharbor.assessment.test-65'),f.prior);assert.equal(f.writes.filter(x=>x===f.key).length,2);
 assert.deepEqual([...new Set(f.writes)].sort(),[f.key,'wordharbor.manual-lessons.v1'].sort());
}
{
 const f=fixture(true,[70]);assert(f.test70Open(),'the app existing reversible lesson mark policy can satisfy chicken');
 assert(!f.store.has('wordharbor.lesson.70'));
 f.open('test-70');f.complete(true);f.config.chain=false;f.by('finish').event('click');assert(!f.store.has(f.key));
}
console.log('PASS actual Test70 map, Settings and UI: opt-in only; no mark/score coupling; five qualified answers plus explicit one-use save; retry/back; honest zero; Di locked; pinned voices.');
