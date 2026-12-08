'use strict';

const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');

(async()=>{
 const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',
  args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']
 });
 try{
  const c=await browser.newContext({hasTouch:true,viewport:{width:960,height:540},offline:true});
  const p=await c.newPage(), requests=[], errors=[];
  p.on('request',req=>{if(!req.url().startsWith('file:'))requests.push(req.url());});
  p.on('pageerror',err=>errors.push(err.message));
  await p.addInitScript(()=>{
   localStorage.setItem('wordharbor.lesson.14','{"high":2,"done":false,"started":true}');
   window.observed={settings:0, played:[], ended:[], backend:[]};
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const file=this.src.split('/').pop();
    observed.played.push(file);
    this.addEventListener('ended',()=>observed.ended.push(file),{once:true});
    return play.apply(this,arguments);
   };
   window.WordHarborReading={
    available(){return false;},settings(){observed.settings++;},
    prompt(){observed.backend.push('prompt');},
    start(){observed.backend.push('start');},
    retry(){observed.backend.push('retry');},
    cancel(){observed.backend.push('cancel');}
   };
  });
  const tap=sel=>p.locator(sel).tap();
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  assert.equal(await p.getByRole('link',{name:'检查更新',exact:true}).getAttribute('href'),
   'wordharbor://updates/check','APK/updater entry must not depend on working recognition');
  await tap('#map-settings-open');
  assert.match(await p.locator('#reading-settings').textContent(),/开启判音.*暂未开放/);
  assert.equal(await p.locator('#reading-settings').getAttribute('aria-pressed'),null);
  await tap('#reading-settings');
  assert.equal(await p.evaluate(()=>observed.settings),1,'informational entry remains reachable');
  await p.evaluate(()=>window.wordHarborReading(0,'enabled'));
  assert.doesNotMatch(await p.locator('#reading-settings').textContent(),/已开启/);
  await tap('#map-settings-back');
  await tap('#start');
  await p.locator('#stage[data-scene="read"]').waitFor();
  await p.waitForFunction(()=>observed.ended.includes('mu.mp3'));
  await p.locator('[data-mic]:enabled').waitFor();
  assert.match(await p.locator('.read-hint').textContent(),/不录音、不评分/);
  assert.equal(await p.locator('.reading-actions').count(),0);
  await tap('[data-mic]');
  await p.locator('.read-finished').waitFor();
  assert.match(await p.locator('.read-finished').textContent(),/练习结束.*不判断发音/);
  assert.deepEqual(await p.evaluate(()=>observed.backend),[]);
  assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
  console.log('PASS paused Android bundle: visible Settings entry, updater, offline demo, non-recording practice.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1);});
