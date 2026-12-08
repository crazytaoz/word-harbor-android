'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',
  args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const c=await browser.newContext({hasTouch:true,viewport:{width:960,height:540},offline:true});
  const p=await c.newPage(), requests=[], faults=[];
  p.on('request',req=>{if(!req.url().startsWith('file:'))requests.push(req.url());});
  p.on('pageerror',err=>faults.push(err.message));
  await p.addInitScript(()=>{
    localStorage.setItem('wordharbor.lesson.14','{"high":2,"done":false,"started":true}');
    window.actions=[];
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      const src=this.src.split('/').pop();
      actions.push(['play',src]);
      this.addEventListener('ended',()=>actions.push(['ended',src]),{once:true,capture:true});
      return play.apply(this,arguments);
    };
    window.WordHarborReading={settings(){actions.push(['settings']);},
      cancel(key){if(key>0)actions.push(['cancel',key]);},
      prompt(key,word,cue){actions.push(['prompt',key,word,cue]);},
      start(key){actions.push(['start',key]);},
      retry(oldKey,newKey){actions.push(['retry',oldKey,newKey]);}};
  });
  const reply=(key,status)=>p.evaluate(([k,s])=>window.wordHarborReading(k,s),[key,status]);
  const last=kind=>p.evaluate(k=>actions.filter(row=>row[0]===k).slice(-1)[0],kind);
  const started=()=>p.evaluate(()=>actions.filter(x=>x[0]==='start').length);
  const mic=p.locator('[data-mic]'), hint=p.locator('.read-hint');
  const tap=sel=>p.locator(sel).tap();
  const nextTicket=async current=>{
   await p.waitForFunction(k=>actions.some(a=>a[0]==='prompt'&&a[1]>k),current);
   return (await last('prompt'))[1];
  };
  const retryTicket=async old=>{
   await p.waitForFunction(k=>actions.some(a=>a[0]==='retry'&&a[1]===k),old);
   return (await last('retry'))[2];
  };
  const arm=async(key)=>{
   const n=await started();
   await reply(key,'guard');assert.ok(!(await mic.isEnabled()));
   await reply(key,'armed');assert.ok(!(await mic.isEnabled()));
   assert.deepEqual(await last('start'),['start',key]);
   await reply(key,'armed');
   assert.equal(await started(),n+1,'repeated armed cannot start a second capture');
   await reply(key,'recording');
  };
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  assert.equal(await p.locator('#map-settings-open').textContent(),'设置');
  assert.equal(await p.getByRole('link',{name:'检查更新',exact:true}).getAttribute('href'),'wordharbor://updates/check');
  assert.equal(await last('prompt'),undefined);
  await tap('#map-settings-open');
  await tap('#reading-settings');
  assert.deepEqual(await last('settings'),['settings']);
  await reply(0,'enabled');
  assert.equal(await p.locator('#reading-settings').getAttribute('aria-pressed'),'true');
  assert.equal(await started(),0);
  await tap('#map-settings-back');
  await tap('#start');
  await p.locator('#stage[data-scene="read"]').waitFor();
  assert.equal(await p.locator('#reading-settings').count(),0);
  let key=await nextTicket(0);
  assert.deepEqual((await last('prompt')).slice(2),['目','mu']);
  assert.ok(!(await mic.isEnabled()));
  await reply(key,'match');
  assert.equal(await p.locator('.read-finished').count(),0,'cannot match without recording');
  assert.equal(await started(),0,'must wait for native audio completion');
  await arm(key);
  await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>14);
  await reply(key,'thinking');assert.equal(await p.locator('#mic-progress').count(),0);
  await reply(key,'different');assert.match(await hint.textContent(),/再读一次/);
  assert.equal(await p.locator('.read-finished').count(),0);
  const stale=key;
  key=await retryTicket(key);
  assert.equal(await p.evaluate(()=>actions.findIndex(x=>x[0]==='ended'&&x[1]==='again.mp3')<
    actions.findIndex(x=>x[0]==='retry')&&actions.some(x=>x[0]==='ended'&&x[1]==='again.mp3')),true,'encouragement ends before retry');
  assert.equal((await last('prompt'))[1],stale,'retry does not replay the full demo');
  await reply(stale,'match');
  assert.equal(await p.locator('.read-finished').count(),0);
  await arm(key);
  await p.evaluate(()=>window.wordHarborPauseAudio());
  assert.equal(await p.locator('#mic-progress').count(),0);
  assert.deepEqual(await last('cancel'),['cancel',key]);
  await p.evaluate(()=>window.wordHarborResumeAudio());
  key=await nextTicket(key);
  await arm(key);
  await reply(key,'retry');assert.match(await hint.textContent(),/没听清/);
  key=await retryTicket(key);await arm(key);
  await reply(key,'retry');key=await retryTicket(key);await arm(key);
  await reply(key,'retry');
  assert.match(await hint.textContent(),/录音已暂停/);
  assert.equal(await p.locator('.read-finished').count(),0);
  await tap('[data-reading-skip]');
  assert.match(await p.locator('.read-finished').textContent(),/已跳过判读/);
  key=await nextTicket(key);
  assert.deepEqual((await last('prompt')).slice(2),['目光','muguang']);
  await arm(key);
  await reply(key,'match');
  assert.match(await p.locator('.read-finished').textContent(),/👍.*读得真棒/);
  key=await nextTicket(key);
  assert.deepEqual((await last('prompt')).slice(2),['眉目','meimu']);
  assert.ok(await p.evaluate(()=>actions.some(x=>x[0]==='ended'&&x[1]==='read-praise.mp3')));
  await arm(key);
  await tap('[data-reading-pause]');
  assert.match(await hint.textContent(),/录音已暂停/);
  assert.deepEqual(await last('cancel'),['cancel',key]);
  await reply(key,'match');
  assert.equal(await p.locator('.read-finished').count(),0);
  await tap('#home');
  assert.equal(await p.locator('#map-settings-open').getAttribute('data-reading-enabled'),'true');
  await tap('#map-settings-open');
  await reply(0,'disabled');
  assert.equal(await p.locator('#reading-settings').getAttribute('aria-pressed'),'false');
  assert.deepEqual(requests,[]);assert.deepEqual(faults,[]);
  console.log('PASS offline automatic reading controller: global consent, auto record, audible retry, stale/cancel/background, silence stop, praise, next card; native ASR mocked.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1);});
