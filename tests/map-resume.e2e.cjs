const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const url=pathToFileURL(path.resolve('app/assets/index.html')).href;
  const fixture=async (completed,stage)=>{
   const ctx=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true,reducedMotion:'reduce'});
   const page=await ctx.newPage();
   await page.addInitScript(({completed,stage})=>{
    for(const id of completed)localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');
    if(stage)localStorage.setItem('wordharbor.lesson.'+stage[0],JSON.stringify({high:stage[1],done:false,started:true}));
    window.mapCue=[];
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
     const src=this.src.split('/').pop();
     const scene=document.getElementById('stage').dataset.scene;
     this.addEventListener('playing',()=>mapCue.push([src,scene]),{once:true});
     return play.call(this);
    };
   },{completed,stage});
   await page.goto(url);
   return {ctx,page,stage:page.locator('#stage'), tap:name=>page.getByRole('button',{name,exact:true}).tap()};
  };
  const bird=await fixture([14,15,16,17],[18,3]);
  assert.equal(await bird.page.locator('#map-activity').textContent(),'继续「鸟」：小火车找字');
  assert.equal(await bird.page.locator('.map-walker').getAttribute('data-target'),'18');
  await bird.tap('打开鸟字关卡');
  assert.equal(await bird.stage.getAttribute('data-scene'),'quiz');
  assert.deepEqual(await bird.page.locator('.answer').allTextContents(),['鸟','上','耳','目']);
  await bird.page.waitForFunction(()=>mapCue.some(([a,b])=>a==='niao.mp3'&&b==='quiz'));
  await bird.tap('回到地图');
  await bird.tap('继续学「鸟」');
  assert.equal(await bird.stage.getAttribute('data-scene'),'quiz');
  await bird.tap('回到地图');
  assert.equal(await bird.page.locator('#map-status-18').textContent(),'学习中');
  await bird.ctx.close();
  const ear=await fixture([14],[15,2]);
  assert.equal(await ear.page.locator('#map-activity').textContent(),'继续「耳」：开口读一读');
  await ear.tap('打开耳字关卡');
  assert.equal(await ear.stage.getAttribute('data-scene'),'read');
  await ear.ctx.close();
  const fresh=await fixture([14],null);
  assert.equal(await fresh.page.locator('#map-activity').textContent(),'下一关：听声音');
  await fresh.tap('继续学「耳」');
  assert.equal(await fresh.stage.getAttribute('data-scene'),'intro');
  await fresh.ctx.close();
  const replay=await fixture([14,15,16,17],null);
  await replay.tap('打开手字关卡');
  assert.equal(await replay.stage.getAttribute('data-scene'),'learn');
  await replay.tap('回到地图');
  assert.equal(await replay.page.locator('.map-walker').getAttribute('data-target'),'18');
  await replay.tap('继续学「鸟」');
  assert.equal(await replay.stage.getAttribute('data-scene'),'learn');
  await replay.ctx.close();
  console.log('PASS: map caption and both Bird taps agree on saved quiz; real cue, Ear resume and intro, completed replay and fresh Bird');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
