'use strict';
// Verify the bundled Android HTML/CSS directly (no development app server).
// Run: CHROMIUM_BIN=/path/to/chromium node tests/map-start-layout.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn,execFileSync}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const assets=path.resolve(__dirname,'../app/assets');
const fish=JSON.parse(execFileSync('unzip',['-p',path.join(assets,'course-seed/main-r1.zip'),'lesson.json'],{encoding:'utf8'})).lessons;
const url=pathToFileURL(path.join(assets,'index.html')).href;
const testResult={best:5,last:5,total:5};
const done={high:4,done:true,started:true};
const configs=[
 {name:'白（测60未解锁）',count:59,expected:60,enabled:true},
 {name:'测60',count:60,expected:'test-60',enabled:true},
 {name:'皮',count:60,expected:61,after60:true,enabled:true,scene:'pi-course'},
 {name:'只',count:61,expected:62,after60:true,enabled:true,scene:'zhi-course'},
 {name:'片',count:62,expected:63,after60:true,enabled:true,scene:'pian-course'},
 {name:'多',count:63,expected:64,after60:true,enabled:true,scene:'duo-course'},
 {name:'打',count:64,expected:65,after60:true,enabled:true,scene:'da-course'},
 {name:'测65',count:65,expected:'test-65',after60:true,enabled:true,scene:'assessment'},
 {name:'站（真实完成测65）',count:65,expected:66,after60:true,completed65:true,enabled:true,scene:'zhan-course'},
 {name:'坐',count:66,expected:67,after60:true,completed65:true,enabled:true,scene:'zuo-course'},
 {name:'锁定开',count:67,expected:68,after60:true,completed65:true,enabled:false}
];
const sizes=[[568,320],[640,360],[915,412],[360,640]];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'wordharbor-map-layout-'));
 const chrome=spawn(process.env.CHROMIUM_BIN||'chromium',
  ['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking',
   '--no-first-run','--host-resolver-rules=MAP * ~NOTFOUND','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],
  {stdio:['ignore','ignore','ignore','pipe','pipe']});
 try{
  let seq=0,buf='';
  const pending=new Map();
  chrome.stdio[4].setEncoding('utf8');
  chrome.stdio[4].on('data',chunk=>{
   buf+=chunk;
   const parts=buf.split('\0');buf=parts.pop();
   for(const line of parts){
    const m=JSON.parse(line),handle=pending.get(m.id);
    if(handle){pending.delete(m.id);clearTimeout(handle.timer);
      if(m.error)handle.fail(Error(JSON.stringify(m.error)));else handle.ok(m.result);}
   }
  });
  const call=(method,params={},sessionId)=>new Promise((ok,fail)=>{
   const id=++seq,timer=setTimeout(()=>{pending.delete(id);fail(Error('CDP timeout: '+method));},6000);
   pending.set(id,{ok,fail,timer});
   chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0');
  });
  const {targetInfos}=await call('Target.getTargets');
  const {sessionId}=await call('Target.attachToTarget',{targetId:targetInfos.find(t=>t.type==='page').targetId,flatten:true});
  const c=(m,p)=>call(m,p,sessionId);
  const js=async expression=>{
   const out=await c('Runtime.evaluate',{expression,returnByValue:true});
   if(out.exceptionDetails)throw Error(out.exceptionDetails.exception?.description||out.exceptionDetails.text);
   return out.result.value;
  };
  async function until(expression){
   for(let i=0;i<80;i++){if(await js(expression))return;await sleep(50);}
   throw Error('Timed out: '+expression);
  }
  async function tap(selector){
   const point=await js(`(() => {
    const b=document.querySelector(${JSON.stringify(selector)});
    if(!b||b.disabled)return null;
    const r=b.getBoundingClientRect();
    const x=r.left+r.width/2,y=r.top+r.height/2;
    return b.contains(document.elementFromPoint(x,y)) ? {x,y}:null;
   })()`);
   assert(point,'not tappable: '+selector);
   await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...point,id:1}]});
   await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  const route=()=>js("Array.from(document.querySelectorAll('.maptrack [data-node]')).map(n=>n.dataset.node)");
  const prev='[data-map-move="-1"]',next='[data-map-move="1"]';
  const pageControls={prev,next};
  const pageEnabled=k=>js(`!document.querySelector(${JSON.stringify(pageControls[k])}).disabled`);
  async function checkLayout(){
   const occlusions=await js(`(() => {
    const start=document.getElementById('start'), stage=document.getElementById('stage');
    const button=start.getBoundingClientRect(), view=stage.getBoundingClientRect();
    const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
    const why=[];
    if(button.width<=0||button.height<=0||button.top<view.top||button.bottom>view.bottom||
       button.left<view.left||button.right>view.right)why.push('continue-off-screen');
    const pager=document.querySelector('.map-pager').getBoundingClientRect();
    if(overlap(button,pager))why.push('continue-overlaps-pager');
    for(const node of document.querySelectorAll('.maptrack [data-node]')){
     const gem=node.firstElementChild, r=gem.getBoundingClientRect();
     if(overlap(button,r))why.push('continue-overlaps-'+node.dataset.node);
     if(gem.tagName==='BUTTON'&&!gem.disabled){
      for(const [fx,fy] of [[.5,.5],[.25,.5],[.75,.5],[.5,.25],[.5,.75]]){
       const hit=document.elementFromPoint(r.left+r.width*fx,r.top+r.height*fy);
       if(!gem.contains(hit))why.push('tap-blocked-'+node.dataset.node+'-by-'+(hit?.id||hit?.className||'-'));
      }
     }
    }
    return [...new Set(why)];
   })()`);
   assert.deepEqual(occlusions,[]);
  }
  await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await c('Page.enable');
  let init;
  for(const [width,height] of sizes){
   await c('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
   for(const config of configs){
    try{
     if(init)await c('Page.removeScriptToEvaluateOnNewDocument',{identifier:init});
     const fixture={config,fish,done,testResult};
     init=(await c('Page.addScriptToEvaluateOnNewDocument',{source:`
      if(location.protocol==='file:'){
       const {config,fish,done,testResult}=${JSON.stringify(fixture)};
       localStorage.clear();
       localStorage.setItem('wordharbor.muted','true');
       for(let i=1;i<=config.count;i++)localStorage.setItem('wordharbor.lesson.'+i,JSON.stringify(done));
       for(let i=5;i<=55;i+=5)localStorage.setItem('wordharbor.assessment.test-'+i,JSON.stringify(testResult));
       if(config.after60)localStorage.setItem('wordharbor.assessment.test-60',JSON.stringify(testResult));
       if(config.completed65)localStorage.setItem('wordharbor.assessment.test-65',JSON.stringify({last:0,best:0,total:5}));
       window.WordHarborContent={lessons:()=>JSON.stringify(fish),media:()=>''};
      }`})).identifier;
     await c('Page.navigate',{url});
     await until("window.wordHarborReady===true&&document.getElementById('stage').dataset.scene==='map'");
     assert.equal(await js("document.querySelector('.map-walker').dataset.target"),String(config.expected));
     const canStart=config.enabled??await js("typeof PianRelease!=='undefined'&&PianRelease.enabled&&PianRelease.listeningCueVerified");
     assert.equal(await js("!document.getElementById('start').disabled"),canStart);
     await checkLayout();
     if(config.count===60&&config.after60){
      // Stress an accessibility-sized map summary. The Continue position must
      // not move with the larger text or swallow hits beneath the summary.
      await js("document.querySelector('.mapcard').style.webkitTextSizeAdjust='140%'");
      await checkLayout();
     }
     if(config.count===59){
      assert.equal(await js("document.querySelector('[data-assessment=\"test-60\"]').disabled"),true);
      const lockedPi=()=>js("document.querySelector('[data-node=\"61\"] > span')!==null");
      let sawLockedPi=await lockedPi();
      while(await pageEnabled('next')){await tap(next);await checkLayout();sawLockedPi=sawLockedPi||await lockedPi();}
      assert(sawLockedPi);
     }
     if(config.count===61){
      // Check every map page, including the horizontally overlapping last-page range,
      // and go back to the final page for the real character taps.
      while(await pageEnabled('prev'))await tap(prev);
      const seen=new Set();
      for(;;){
       await checkLayout();
       (await route()).forEach(id=>seen.add(id));
       if(!await pageEnabled('next'))break;
       await tap(next);
      }
      for(const id of ['1','test-5','60','test-60','61','62','63','64','65','test-65','66','67','68'])assert(seen.has(id),id);
     }
     if(config.count===62){
      if(canStart)assert.equal(await js("document.querySelector('[data-node=\"63\"] > button')!==null"),true);
      else assert.equal(await js("document.querySelector('[data-node=\"63\"] > span .map-state').textContent"),'未开放');
     }
     if(config.scene){
      const target=`[data-${config.scene==='assessment'?'assessment':'lesson'}="${config.expected}"]`;
      const isVisible=()=>js(`!!document.querySelector(${JSON.stringify(target)})`);
      // A full pagination sweep above ends on the last page, which no longer
      // necessarily contains the target once another course is appended.
      while(!await isVisible()&&await pageEnabled('prev')){await tap(prev);await checkLayout();}
      await tap(target);
      await until(`document.getElementById('stage').dataset.scene===${JSON.stringify(config.scene)}`);
      await tap({['zhi-course']:'#zhi-host-home',['pi-course']:'#pi-host-home',['pian-course']:'#pian-host-home',['duo-course']:'#duo-host-home',['da-course']:'#da-host-home',['zhan-course']:'#zhan-host-home',['zuo-course']:'#zuo-host-home',assessment:'#t65-home'}[config.scene]);
      await until("document.getElementById('stage').dataset.scene==='map'");
      await checkLayout();
      await tap('#start');
      await until(`document.getElementById('stage').dataset.scene===${JSON.stringify(config.scene)}`);
     }
    }catch(error){throw Error(`${config.name} ${width}×${height}\n${error.stack}`);}
   }
  }
  console.log('PASS Android asset geometry and CDP touch: 4 viewports, every page, 白/测60/皮/只/片/多/打/测65、站、坐和锁定开; direct character and Continue open the same lessons.');
 }finally{chrome.kill();await sleep(150);fs.rmSync(profile,{force:true,recursive:true});}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
