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
    window.WordHarborReading={settings(){actions.push(['settings']);},
      cancel(key){if(key>0)actions.push(['cancel',key]);},
      prompt(key,word,cue){actions.push(['prompt',key,word,cue]);},
      start(key){actions.push(['start',key]);}};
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
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  assert.equal(await p.getByRole('link',{name:'检查更新',exact:true}).getAttribute('href'),'wordharbor://updates/check');
  assert.deepEqual(requests,[],'no network traffic on the map');
  await tap('#start');
  assert.equal(await p.getByRole('link',{name:'检查更新',exact:true}).count(),0,'update link appears only on map');
  await p.locator('#stage[data-scene="read"]').waitFor();
  assert.equal(await last('prompt'),undefined);
  assert.match(await p.locator('#reading-settings').textContent(),/家长/);
  await tap('#reading-settings');
  assert.deepEqual(await last('settings'),['settings']);
  await reply(0,'enabled');
  let key=await nextTicket(0);
  assert.deepEqual((await last('prompt')).slice(2),['目','mu']);
  assert.ok(!(await mic.isEnabled()));
  await reply(key,'guard');assert.ok(!(await mic.isEnabled()));
  await reply(key,'armed');assert.ok(await mic.isEnabled());
  assert.equal(await started(),0);
  await mic.tap();assert.deepEqual(await last('start'),['start',key]);
  await reply(key,'opening');assert.equal(await p.locator('#mic-progress').count(),0);
  await reply(key,'recording');
  await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>14);
  await reply(key,'thinking');assert.equal(await p.locator('#mic-progress').count(),0);
  await reply(key,'different');assert.match(await hint.textContent(),/不太一样/);
  assert.equal(await p.locator('.read-finished').count(),0);
  await tap('[data-reading-retry]');
  const stale=key;
  key=await nextTicket(key);
  await reply(stale,'match');
  assert.equal(await p.locator('.read-finished').count(),0);
  await reply(key,'armed');
  await mic.tap();await reply(key,'recording');
  await p.evaluate(()=>window.wordHarborPauseAudio());
  assert.equal(await p.locator('#mic-progress').count(),0);
  await p.evaluate(()=>window.wordHarborResumeAudio());
  key=await nextTicket(key);
  await reply(key,'armed');await mic.tap();await reply(key,'recording');
  await reply(key,'retry');
  assert.match(await hint.textContent(),/没听清/);
  await tap('[data-reading-skip]');
  assert.match(await p.locator('.read-finished').textContent(),/已跳过判读/);
  key=await nextTicket(key);
  assert.deepEqual((await last('prompt')).slice(2),['目光','muguang']);
  await reply(key,'armed');await mic.tap();await reply(key,'recording');
  await reply(key,'match');
  assert.match(await p.locator('.read-finished').textContent(),/听起来读对了/);
  key=await nextTicket(key);
  assert.deepEqual((await last('prompt')).slice(2),['眉目','meimu']);
  await reply(0,'disabled');
  assert.match(await p.locator('#reading-settings').textContent(),/家长/);
  assert.equal(await started(),4);
  assert.deepEqual(requests,[]);assert.deepEqual(faults,[]);
  console.log('PASS offline WebView bridge UI contract: explicit opt-in, disabled until cue guard, exact target, timer, wrong/retry/skip, stale-result and pause cancellation; model mocked.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1);});
