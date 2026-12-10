'use strict';

const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {setup,seed,assertTarget,get,configs,akey,pkey,cleanup}=require('./map-touch-fixture.cjs');

(async()=>{
 const browser=await chromium.launch(configs); // No autoplay override.
 try{
  const c=await browser.newContext({...configs,viewport:{width:640,height:360}});
  await c.addInitScript(()=>{
   window.test60Media=[];
   const Native=window.Audio;
   window.Audio=function(url){
    const player=new Native(url), key=String(url).startsWith('data:')?'bundled-fish':String(url).split('/').pop().replace(/\.mp3$/,'');
    for(const type of ['playing','ended'])player.addEventListener(type,e=>window.test60Media.push([key,type,e.isTrusted]));
    return player;
   };
  });
  const {page,unexpected,errors}=await setup(c,true,seed(60,true),{readyTimeout:24000});
  const media=(key,count=1)=>page.waitForFunction(([key,count])=>window.test60Media.filter(
    x=>x[0]===key&&x[1]==='playing'&&x[2]).length>=count,[key,count],{timeout:14000});
  const choose=word=>page.locator('[data-go="guess60"][data-answer="'+word+'"]');
  await assertTarget(page,'test-60');
  await page.locator('#start').tap();
  const t=page.locator('#bai-test-host');await t.waitFor();
  assert.equal(await page.locator('#test65-course-mount').count(),0);
  await media('gong-gong');
  await t.getByRole('button',{name:'再听题目',exact:true}).tap();await media('gong-gong',2);
  await choose('飞').tap();
  assert.match(await t.locator('.t60-status').textContent(),/重新选字/);
  assert(await choose('工').isVisible(),'legacy Test60 does not advance on a wrong answer');
  assert.equal(await get(page,akey(60)),null);
  for(const [word,sound] of [['工','gong-gong'],['厂','chang-chang'],['男','nan-han'],['鱼','bundled-fish'],['白','bai-han']]){
   await media(sound);
   await choose(word).tap();
  }
  await t.locator('.t60-result').waitFor();
  assert.match(await t.locator('.t60-result').textContent(),/80%/);
  assert.deepEqual(await get(page,akey(60)),{best:4,last:4},'legacy Test60 canonical on-disk format remains intact');
  assert.equal(await get(page,akey(65)),null);
  await t.getByRole('button',{name:'继续学习',exact:true}).tap();await assertTarget(page,61);
  assert.equal(await get(page,pkey(61)),null);
  await page.reload();await assertTarget(page,61);
  assert.deepEqual(await get(page,akey(60)),{best:4,last:4});
  assert.equal(await get(page,akey(65)),null);
  assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[]);
  console.log('PASS real Test60: trusted legacy audio/replay, wrong retry retained, five real answers, legacy 80%, unchanged key and Pi gate.');
  await c.close();
 }finally{await browser.close();cleanup();}
})().catch(err=>{console.error(err);process.exitCode=1;});
