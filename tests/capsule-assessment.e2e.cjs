'use strict';
// Exercise the real map entry and its verified local cue assets.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 try{
  const c=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true}),p=await c.newPage();
  const errors=[],network=[];
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('request',r=>{if(!r.url().startsWith('file:'))network.push(r.url());});
  const cues=[];
  await c.exposeFunction('capsuleCue',src=>cues.push(new URL(src).pathname.split('/').pop()));
  await c.addInitScript(()=>{
    const real=window.Audio;
    window.Audio=function(src){const a=new real(src);a.addEventListener('playing',()=>window.capsuleCue(a.src));return a;};
  });
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const forward=p.getByRole('button',{name:'看后面的汉字'});
  const badge=p.getByRole('button',{name:'打开测50摸底测验'});
  for(let i=0;i<15&&!(await badge.count())&&await forward.isEnabled();i++)await forward.tap();
  assert.equal(await badge.count(),1);
  assert.equal(await p.locator('[data-node="51"] + [data-node="test-50"]').count(),1);
  await badge.tap();
  assert.equal(await p.locator('.assessment-capsule .ac-machine').count(),1);
  for(const [i,tile] of ['贝','竹','禾','画','爸'].entries()){
   await p.getByText('0'+(i+1)+'/05',{exact:true}).waitFor();
   const cue=['shell-bei','bamboo-zhu','grain-he','paint-hua','dad-ba'][i]+'.mp3';
   for(let j=0;j<20&&!cues.includes(cue);j++)await p.waitForTimeout(100);
   assert.ok(cues.includes(cue),'Missing local cue '+cue);
   await p.getByRole('button',{name:tile,exact:true}).tap();
   assert.equal(await p.locator('.assessment-capsule-match .ac-prize').count(),1);
   assert.equal(await p.locator('.assessment-pour').count(),0);
  }
  await p.getByRole('region',{name:'测验成绩'}).waitFor();
  assert.ok((await p.locator('.assessment-result').innerText()).includes('100% · 获得 ★1'));
  await p.getByRole('button',{name:'继续学习',exact:true}).tap();
  await p.getByRole('button',{name:'打开妈字关卡'}).waitFor();
  assert.equal(await p.evaluate(()=>localStorage.getItem('wordharbor.assessment.test-50')),'{"last":5,"best":5,"total":5}');
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS live capsule quiz: Dad map anchor, five audible offline cues, touch, independent score and map continuation');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
