'use strict';

const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {setup,seed,assertTarget,get,goLast,configs,pkey,akey,cleanup}=require('./map-touch-fixture.cjs');
const {capture,playZhan}=require('./zhan-scoped-host-touch.e2e.cjs');
const {playDa}=require('./da-workshop-touch.e2e.cjs');
const {cleanupZhiFixture}=require('./zhi-map-touch.e2e.cjs');
const mark='wordharbor.manual-lessons.v1', test=akey(65), zhan=pkey(66);
const done={high:4,done:true,started:true};
const receipt={last:0,best:0,total:5};
const mediaKeys=['pi-han','zhi-classifier','pian-han','duo-han','da-han'];
const wrong=[0,0,0,0,0];
const tap=(p,id)=>p.locator('#'+id).tap();
const settings=p=>tap(p,'map-settings-open').then(()=>tap(p,'map-progress-settings'));
const leaveSettings=p=>tap(p,'map-progress-back').then(()=>tap(p,'map-settings-back'));
const exam=p=>p.locator('[data-assessment="test-65"]');
const examTile=p=>p.locator('[data-map-progress-assessment="test-65"]');
const zhanTile=p=>p.locator('[data-map-progress-lesson="66"]');
const zhanButton=p=>p.locator('button[data-lesson="66"]');
const pause=(p,mode)=>p.evaluate(mode=>window['wordHarbor'+mode+'Audio'](),mode);
const status=(p,expected)=>p.waitForFunction(scene=>document.querySelector('#stage')?.dataset.scene===scene,expected);
const snapshot=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().filter(k=>
 k!=='wordharbor.lesson.66'&&k!=='wordharbor.muted').map(k=>[k,localStorage.getItem(k)])));

async function chooseMark(p,tile,undo=false){
 await settings(p);await tile.tap();
 await tap(p,undo?'map-progress-undo':'map-progress-mark');
 await leaveSettings(p);await goLast(p);
}
async function runExam(p){
 await exam(p).tap();await tap(p,'t65-begin');
 if((await p.locator('#t65-mute').textContent()).includes('打开声音'))await tap(p,'t65-mute');
 for(const [i,key] of mediaKeys.entries()){
  await p.waitForFunction(n=>document.querySelector('.wh-test65').dataset.phase==='question'&&
   document.querySelector('#t65-count').textContent===n,'0'+(i+1)+'/05');
  const results=p.locator('#t65-options button');
  assert.equal(await p.locator('#t65-options button:disabled').count(),4);
  const from=await p.evaluate(()=>window.clips.length);
  await tap(p,'t65-listen');
  await p.waitForFunction(([key,from])=>window.clips.slice(from).some(a=>a.key===key&&a.event==='ended'&&a.trust),[key,from]);
  assert.equal(await p.locator('#t65-options button:enabled').count(),4);
  await results.nth(wrong[i]).tap();
  if(i<4)assert.equal(await get(p,test),null,'partial exam does not qualify');
 }
 await p.locator('.wh-test65[data-phase="result"]').waitFor({timeout:15000});
 assert.match(await p.locator('#t65-score').textContent(),/0%/);
 assert.doesNotMatch(await p.locator('#t65-results').textContent(),/获得|⭐|★|及格|通过/);
 assert.deepEqual(await get(p,test),receipt);
 await tap(p,'t65-continue');await status(p,'map');await goLast(p);
}
async function locked(p){
 await goLast(p);
 assert.equal(await zhanButton(p).count(),0);
 assert.equal(await p.locator('[data-node="66"] > span').count(),1);
 await p.evaluate(()=>{
  const fake=document.createElement('button');fake.dataset.lesson='66';
  document.querySelector('#stage').append(fake);fake.click();fake.remove();
 });
 await status(p,'map');
 assert.equal(await get(p,zhan),null);
}

(async()=>{
 const browser=await chromium.launch(configs);
 try{
  for(const [width,height] of [[640,360],[823,393]].filter(v=>!process.env.ZHAN_WIDTH||String(v[0])===process.env.ZHAN_WIDTH)){
   const c=await browser.newContext({...configs,viewport:{width,height},reducedMotion:'reduce'});
   await capture(c);
   const v={...seed(width===640?64:65,true),[akey(60)]:{best:5,last:4}};
   const {page:p,unexpected,errors}=await setup(c,true,v,{readyTimeout:24000});
   await c.route('**/audio/no-such-clip-fixture.mp3',r=>r.abort());
   await locked(p);
   if(width===640){
    assert(await exam(p).isDisabled());
    await settings(p);assert.equal(await examTile(p).count(),0);assert.equal(await zhanTile(p).count(),0);
    await leaveSettings(p);await goLast(p);
    await playDa(p,c);
    assert.deepEqual(await get(p,pkey(65)),done);
    assert.equal(await get(p,mark),null);
    await locked(p);
    await runExam(p);
    assert.equal(await get(p,mark),null,'true score route used no manual or staged data');
   }else{
    assert(await exam(p).isEnabled());
    await settings(p);assert.equal(await zhanTile(p).count(),0);
    await leaveSettings(p);await goLast(p);
    await chooseMark(p,examTile(p));
    assert.deepEqual(await get(p,mark),['test-65']);
    assert.equal(await get(p,test),null);
    assert(await zhanButton(p).isEnabled());
    await chooseMark(p,examTile(p),true);await locked(p);
    assert.deepEqual(await get(p,mark),[]);
    await chooseMark(p,examTile(p));
    assert(await zhanButton(p).isEnabled(),'only the manual mark opens the full 站 route on this viewport');
   }
   await assertTarget(p,66);await goLast(p);
   assert.equal(await p.locator('button[data-lesson="67"]').count(),0);
   const before=await snapshot(p);
   if(width===640)await tap(p,'start');else await zhanButton(p).tap();
   await status(p,'zhan-course');
   // The full gestures are shared with the standalone-host regression.
   await playZhan(p,c,{width,height,checkUnclaimed:async()=>assert.equal(await get(p,zhan),null),
    finish:async()=>{
     await status(p,'map');assert.deepEqual(await get(p,zhan),done);
     assert.deepEqual(await snapshot(p),before,'claim changes only the real 站 lesson, never the grade, manual mark or rewards');
     assert.equal(await get(p,'wordharbor.stars'),null);
     await assertTarget(p,67);assert(await p.locator('#start').isEnabled());
     assert(await p.locator('button[data-lesson="67"]').isEnabled());
     assert.equal(await p.locator('[data-node="68"] > span').count(),1);
    },
    remount:async()=>{await goLast(p);await zhanButton(p).tap();await status(p,'zhan-course');},
    exit:async()=>{await pause(p,'Pause');await tap(p,'zhan-host-home');await pause(p,'Resume');},
    checkAfterExit:async()=>{await status(p,'map');assert.deepEqual(await get(p,zhan),done);}
   });
   await p.reload();assert.deepEqual(await get(p,zhan),done);
   await goLast(p);assert(await p.locator('button[data-lesson="67"]').isEnabled());
   if(width===823){
    // Complete a genuine run independently of the already recorded real 站 lesson.
    await runExam(p);
    const bytes=await p.evaluate(k=>localStorage.getItem(k),test);
    await settings(p);assert.match(await examTile(p).innerText(),/已测.*可撤手动标记/s);
    await leaveSettings(p);await goLast(p);
    await chooseMark(p,examTile(p),true);
    assert.deepEqual(await get(p,mark),[]);
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),test),bytes);
    assert(await zhanButton(p).isEnabled(),'legitimate 5-question receipt still opens 站 after undoing the old mark');
   }
   assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[]);
   assert.deepEqual(await p.evaluate(()=>window.signals),[]);
   await c.close();
   console.log(width+'×'+height+': ordinary 站 direct/Continue map gates, real exam and independent marks, scoped true touch and claim-only persistence.');
  }
 }finally{await browser.close();cleanup();cleanupZhiFixture();}
})().catch(err=>{console.error(err);process.exitCode=1;});
