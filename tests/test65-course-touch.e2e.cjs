'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {entry,setup,seed,assertTarget,get,goLast,configs,pkey,akey,allResults,cleanup}=require('./map-touch-fixture.cjs');
const {playDa}=require('./da-workshop-touch.e2e.cjs');
const {cleanupZhiFixture}=require('./zhi-map-touch.e2e.cjs');
const resultKey=akey(65), markKey='wordharbor.manual-lessons.v1';
const stagedKey='wordharbor.preview.test65.result.v1', stagedMark='wordharbor.preview.test65.manual.v1';
const keys=['pi-han','zhi-classifier','pian-han','duo-han','da-han'];
const rows=[['妈','厂','皮','伞'],['工','只','鱼','中'],['只','皮','头','片'],['只','片','头','多'],['皮','男','片','打']];
const rights=[2,1,3,3,3], fixture=()=>({...seed(64,true),[akey(60)]:{best:5,last:4}});
const tap=(p,id)=>p.locator('#t65-'+id).tap();
const phase=(p,name)=>p.locator('.wh-test65[data-phase="'+name+'"]').waitFor({state:'visible',timeout:15000});
const hit=(p,i)=>p.locator('#t65-options [data-choice="'+i+'"]');
const seen=(p,tag,key,n=1)=>p.waitForFunction(([tag,key,n])=>
 window.mediaLog.filter(x=>x[0]===tag&&x[1]===key&&x[2]).length>=n,[tag,key,n],{timeout:17000});
const output=(p,key)=>p.locator('#t65-'+key).innerText();
const allDisabled=p=>p.locator('#t65-options button:disabled').count();
const previewPolicy={readyTimeout:24000};
const completion={high:4,done:true,started:true};
const state=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().filter(k=>
 k!=='wordharbor.assessment.test-65'&&k!=='wordharbor.manual-lessons.v1'&&k!=='wordharbor.muted').map(k=>[k,localStorage.getItem(k)])));
const openSettings=async p=>{await p.locator('#map-settings-open').tap();await p.locator('#map-progress-settings').tap();};
const backSettings=async p=>{await p.locator('#map-progress-back').tap();await p.locator('#map-settings-back').tap();};
const testTile=p=>p.locator('[data-map-progress-assessment="test-65"]');
const gem=p=>p.locator('button[data-assessment="test-65"]');
async function optionsAreAccessible(p){
 const layout=await p.locator('#t65-options button').evaluateAll(nodes=>nodes.map(b=>{
  const r=b.getBoundingClientRect(), cue=document.querySelector('.t65-cue').getBoundingClientRect();
  return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height,cueRight:cue.right,
   corners:[r.left+5,r.right-5].every(x=>[r.top+5,r.bottom-5].every(y=>b.contains(document.elementFromPoint(x,y))))};
 }));
 assert.equal(layout.length,4);
 for(const d of layout){
  assert(d.width>=38&&d.height>=38&&d.y>=0&&d.bottom<=p.viewportSize().height&&d.x>=d.cueRight&&d.right<=p.viewportSize().width&&d.corners,JSON.stringify(layout));
 }
 for(let i=1;i<layout.length;i++)assert(layout[i].x>=layout[i-1].right);
}
async function capture(context){
 await context.addInitScript(()=>{
  window.mediaLog=[];window.deviceCalls=0;
  const NativeAudio=window.Audio;
  let id=0;
  window.Audio=function(url){
   const a=new NativeAudio(url), key=String(url).split('/').pop().replace(/\.mp3$/,'');
   const own=++id;
   for(const name of ['playing','ended','error'])a.addEventListener(name,e=>window.mediaLog.push([name,key,e.isTrusted,a.playbackRate,own]));
   return a;
  };
  if(navigator.mediaDevices)Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:()=>{
   window.deviceCalls++;throw Error('capture request');
  }});
 });
}
async function round(p, width, wrong){
 await phase(p,'question');
 for(let i=0;i<5;i++){
  const num='0'+(i+1)+'/05';
  await p.waitForFunction(num=>document.querySelector('#t65-count').textContent===num&&
   document.querySelector('.wh-test65').dataset.phase==='question',num);
  const old=await p.evaluate(key=>window.mediaLog.filter(e=>e[0]==='ended'&&e[1]===key&&e[2]).length,keys[i]);
  assert.deepEqual(await p.locator('#t65-options button').allTextContents(), rows[i]);
  assert.equal(await allDisabled(p),4);
  await optionsAreAccessible(p);
  assert(!/找「|文字提示|答案/.test(await output(p,'status')));
  await tap(p,'listen');
  await seen(p,'ended',keys[i],old+1);
  assert.equal(await allDisabled(p),0,'genuine ended enables the choices');
  const chosen=hit(p,i===wrong?0:rights[i]);
  if(!i&&wrong===undefined){
   await chosen.evaluate(e=>e.click());
   assert.equal(await p.locator('[data-phase=question]').count(),1,'synthetic click cannot score');
  }
  if(!i&&wrong===undefined&&width===640){
   const cdp=await p.context().newCDPSession(p);
   const box=await chosen.boundingBox(), point={x:box.x+box.width/2,y:box.y+box.height/2};
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
   await cdp.detach();
   assert.equal(await p.locator('.wh-test65').getAttribute('data-phase'),'question');
  }
  await chosen.tap({position:{x:12,y:39}});
  await p.waitForFunction(n=>document.querySelectorAll('.t65-window[data-row=top][data-lit=yes]').length===n,
   i+1-(wrong!==undefined&&i>=wrong?1:0));
  assert.equal(await p.locator('.t65-window[data-row=bottom][data-lit=yes]').count(),0);
 }
 await phase(p,'result');
 assert.match(await output(p,'score'),wrong===undefined?/100%/:/80%/);
 assert.equal(await p.locator('#t65-marks li[data-correct=yes]').count(),wrong===undefined?5:4);
}

(async()=>{
 // No autoplay override: actual tap grants media activation.
 const browser=await chromium.launch(configs);
 try{
  for(const [width,height] of [[640,360],[823,393]].filter(v=>!process.env.T65_WIDTH||String(v[0])===process.env.T65_WIDTH)){
   const c=await browser.newContext({...configs,viewport:{width,height},reducedMotion:'reduce'});
   await capture(c);
   const {page:p,unexpected,errors}=await setup(c,true,fixture(),previewPolicy);
   await assertTarget(p,65);await goLast(p);
   assert.equal(await gem(p).count(),1,'assessment id is inserted exactly once');
   assert(await gem(p).isDisabled(),'the assessment must wait for actual or allowed manual Da completion');
   assert.equal(await p.locator('button[data-lesson="66"]').count(),0);
   await openSettings(p);
   assert.equal(await testTile(p).count(),0,'fresh marks cannot precede Da completion');
   await backSettings(p);
   if(width===640){
    await playDa(p,c);
    assert.deepEqual(await get(p,pkey(65)),completion);
    assert.equal(await get(p,markKey),null);
   }else{
    await openSettings(p);const da=p.locator('[data-map-progress-lesson="65"]');
    await da.tap();await p.locator('#map-progress-mark').tap();
    assert.equal(await get(p,pkey(65)),null,'ordinary manual Da remains independent from true completion');
    await backSettings(p);await assertTarget(p,'test-65');await goLast(p);assert(await gem(p).isEnabled());
    await openSettings(p);await da.tap();await p.locator('#map-progress-undo').tap();
    await backSettings(p);await assertTarget(p,65);await goLast(p);assert(await gem(p).isDisabled());
    await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[pkey(65),completion]);
    await p.reload();
   }
   await assertTarget(p,'test-65');await goLast(p);
   const initial=await state(p);
   await openSettings(p);
   await testTile(p).tap();await p.locator('#map-progress-mark').tap();
   assert.deepEqual(await get(p,markKey),['test-65']);
   assert.match(await testTile(p).innerText(),/手动已完成/);
   assert.equal(await get(p,resultKey),null,'manual completion does not generate a score');
   await backSettings(p);await assertTarget(p,66);await goLast(p);
   assert(await gem(p).isEnabled(),'a manually marked assessment remains open for a real attempt');
   assert(await p.locator('#start').isEnabled(),'manual Test65 opens 站 without a real score');
   await gem(p).tap();await phase(p,'intro');
   assert.equal(await p.locator('#t65-mark').count(),0,'ordinary Settings owns manual changes');
   await tap(p,'begin');await phase(p,'question');
   const before=await p.evaluate(()=>window.mediaLog.length);
   await p.waitForTimeout(200);
   assert.equal(await p.evaluate(()=>window.mediaLog.length),before,'no automatic question playback');
   await tap(p,'mute');assert.equal(await p.locator('#t65-listen').isDisabled(),true);
   assert.equal(await allDisabled(p),4);
   await tap(p,'mute');
   if(width===640){
    await c.route('**/audio/pi-han.mp3',r=>r.abort());
    await tap(p,'listen');await seen(p,'error','pi-han');
    assert.match(await output(p,'status'),/配音暂不可用/);
    assert.equal(await allDisabled(p),4);assert.equal(await get(p,resultKey),null);
    await c.unroute('**/audio/pi-han.mp3');
    await tap(p,'listen');await seen(p,'playing','pi-han');
    await p.evaluate(()=>window.wordHarborPauseAudio());
    assert.equal(await allDisabled(p),4);
    await p.evaluate(()=>window.wordHarborResumeAudio());
    assert.equal(await allDisabled(p),4);
   }
   await round(p,width);
   assert.match(await output(p,'result-note'),/上次 5\/5，最佳 5\/5/);
   assert.doesNotMatch(await p.locator('#t65-results').textContent(),/获得|⭐|★|及格|通过/);
   assert.deepEqual(await get(p,resultKey),{last:5,best:5,total:5});
   assert.deepEqual(await get(p,markKey),['test-65'],'an actual score must not silently erase the manual flag');
   if(width===640){
    await tap(p,'retry');await round(p,width,1);
    assert.match(await output(p,'result-note'),/上次 4\/5，最佳 5\/5/);
    assert.deepEqual(await get(p,resultKey),{last:4,best:5,total:5});
   }
   const saved=await get(p,resultKey);
   const bytes=await p.evaluate(k=>localStorage.getItem(k),resultKey);
   await tap(p,'continue');
   assert.equal(await p.locator('#stage').getAttribute('data-scene'),'map');await assertTarget(p,66);
   assert(await p.locator('button[data-lesson="66"]').isEnabled());
   // No prefilling on reload; explicitly read the same raw real-score bytes.
   await p.reload();await assertTarget(p,66);await goLast(p);
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),resultKey),bytes);
   await openSettings(p);
   assert.match(await testTile(p).innerText(),/已测.*可撤手动标记/s);
   assert(await testTile(p).isEnabled());
   await testTile(p).tap();
   assert(await p.locator('#map-progress-mark').isDisabled(),'with a score, the only available operation is undoing the old mark');
   await p.locator('#map-progress-undo').tap();
   assert.deepEqual(await get(p,markKey),[]);
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),resultKey),bytes);
   assert(await testTile(p).isDisabled(),'real result alone is not editable');
   await backSettings(p);await goLast(p);
   await gem(p).tap();await phase(p,'intro');
   assert.match(await output(p,'history'),/最佳 5\/5/);
   const old=await p.evaluate(()=>window.mediaLog.filter(e=>e[0]==='ended'&&e[1]==='pi-han'&&e[2]).length);
   await tap(p,'begin');await tap(p,'listen');await seen(p,'ended','pi-han',old+1);
   await hit(p,2).tap();await p.evaluate(()=>window.wordHarborBack());
   assert.deepEqual(await get(p,resultKey),saved,'abandoned run cannot affect the real attempt');
   assert.deepEqual(await state(p),initial,'no other canonical scores, markers, rewards or lessons changed');
   assert.equal(await get(p,pkey(66)),null);assert.equal(await get(p,'wordharbor.stars'),null);
   assert.equal(await get(p,stagedKey),null);assert.equal(await get(p,stagedMark),null);
   assert.equal(await p.evaluate(()=>window.deviceCalls),0);
   const media=await p.evaluate(()=>window.mediaLog.filter(e=>e[2]&&['playing','ended'].includes(e[0])));
   assert(media.every(x=>x[3]===1));
   for(const e of media.filter(e=>e[0]==='ended'&&keys.includes(e[1]))){
    assert(media.some(q=>q[0]==='playing'&&q[1]===e[1]&&q[4]===e[4]),'the actual ended came from the same real media object');
   }
   assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[]);
   await c.close();
   console.log(width+'×'+height+': real Da prerequisite, five local listening cues, authentic touches, stored last/best, independent manual undo, Zhan eligibility without earning it.');
  }
  if(!process.env.T65_WIDTH||process.env.T65_WIDTH==='640'){
   const c=await browser.newContext({...configs,viewport:{width:640,height:360}});
   await capture(c);
   const old=fixture();old[stagedKey]={last:5,best:5,total:5};old[stagedMark]=true;old[markKey]=['test-65'];
   const {page:p,errors}=await setup(c,true,old,{...previewPolicy,entryUrl:entry+'?test65=true'});
   await goLast(p);assert(await gem(p).isDisabled());
   await p.evaluate(()=>{
    const fake=document.createElement('button');fake.dataset.assessment='test-65';
    document.querySelector('#stage').appendChild(fake);fake.click();fake.remove();
   });
   assert.equal(await p.locator('#stage').getAttribute('data-scene'),'map','guard also blocks every direct route independently of the disabled DOM button');
   assert.equal(await get(p,resultKey),null,'preview keys never migrate to a real score');
   await openSettings(p);
   assert(await testTile(p).isEnabled(),'a stale manual mark can still be removed without enabling the exam');
   await testTile(p).tap();await p.locator('#map-progress-undo').tap();
   assert.equal(await testTile(p).count(),0);
   assert.equal(await get(p,resultKey),null);assert.deepEqual(errors,[]);
   await c.close();
  }
  console.log('PASS Test65 canonical scores/Settings/prerequisites/next course eligibility through ordinary startup, no reward or default textual answer.');
 }finally{await browser.close();cleanup();cleanupZhiFixture();}
})().catch(err=>{console.error(err);process.exitCode=1;});
