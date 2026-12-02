'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const c=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true});
  const p=await c.newPage(),muted=!!process.env.TEST_MUTED,errors=[],net=[];
  p.setDefaultTimeout(20000);
  p.on('request',req=>{if(!req.url().startsWith('file:'))net.push(req.url());});
  p.on('pageerror',err=>errors.push(err.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.addInitScript(m=>{
   localStorage.setItem('wordharbor.lesson.50','{"high":4,"done":true,"started":true}');
   localStorage.setItem('wordharbor.lesson.54','{"high":4,"done":true,"started":true}');
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.middleAudio=[];window.middleReadAudio=[];
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const key=this.src.split('/').pop();
    const screen=document.querySelector('#stage')?.dataset.scene;
    this.addEventListener('ended',()=>{middleAudio.push(key);if(screen==='read')middleReadAudio.push(key);},{once:true});
    return play.call(this);
   };
  },muted);
  if(muted)await p.clock.install();
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const tap=t=>p.getByRole('button',{name:t,exact:true}).tap();
  const audio=k=>muted?Promise.resolve():p.waitForFunction(k=>middleAudio.includes(k+'.mp3'),k);
  const next=p.getByRole('button',{name:'看后面的汉字'}),middle=p.getByRole('button',{name:'打开中字关卡',exact:true});
  for(let i=0;i<14&&!(await middle.count())&&await next.isEnabled();i++)await next.tap();
  await middle.tap();
  const bakery=p.locator('#middle-bake');
  await bakery.waitFor();
  await tap('点木签，穿过吐司中间');
  await p.locator('#middle-bake[data-result=miss][data-score="0"]').waitFor();
  await audio('middle-guide');
  const ready=p.locator('button.middle-skewer.is-ready:enabled');
  await ready.waitFor();
  await ready.tap();
  await p.locator('#middle-bake[data-result=toast][data-score="1"]').waitFor();
  if(muted)await p.clock.runFor(52500);
  await p.locator('[data-middle-know]').waitFor({timeout:58000});
  for(const [i,[word,cue]] of [['中','middle-zhong'],['集中','middle-gather'],['中间','middle-between'],['面包中间有果酱。','middle-sentence']].entries()){
   await tap('点吐司认识中字');
   assert.equal(await p.locator('[data-middle-say]').nth(i).textContent(),word);
   await audio(cue);
  }
  for(const [word,cue] of [['中','middle-zhong'],['中间','middle-between'],['中心','middle-center']]){
   const mic=p.getByRole('button',{name:'点麦克风跟读 '+word,exact:true});
   await mic.waitFor();
   if(!muted)await p.waitForFunction(k=>middleReadAudio.includes(k+'.mp3'),cue);
   await mic.tap();
   await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>14);
   await p.locator('.read-finished').waitFor();
  }
  for(const [i,row] of ['中十贝爸','伞妈中禾','飞伞中十'].entries()){
   const q=p.locator('.middle-quiz');await q.waitFor();
   assert.deepEqual(await q.locator('.answer').allTextContents(),row.split(''));
   if(i>0)assert.equal(await q.locator('.cue').textContent(),i===1?'？间':'集？');
   await q.locator('[data-answer="中"]').tap();
   assert.equal(await p.locator('.middle-hover').count(),i+1);
   if(i<2)await q.locator('[data-answer="中"]:enabled').waitFor();
  }
  const trace=p.locator('#trace');await trace.waitFor();
  const cdp=await c.newCDPSession(p);
  const finger=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[q]:[]});
  for(const [i,name] of ['竖','横折','横','竖'].entries()){
   await p.waitForFunction(t=>document.getElementById('trace-status').textContent===t,'这一笔：'+name);
   const pts=await trace.evaluate((svg,i)=>{const a=svg.querySelectorAll('.outline')[i],m=svg.getScreenCTM();return Array.from({length:24},(_,j)=>{
    const q=a.getPointAtLength(a.getTotalLength()*j/23),pt=svg.createSVGPoint();pt.x=q.x;pt.y=q.y;const v=pt.matrixTransform(m);return {x:v.x,y:v.y,id:0};});},i);
   await finger('touchStart',pts[0]);for(const pt of pts.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await audio('middle-win');
  assert.deepEqual(await p.evaluate(()=>[50,54,55].map(id=>JSON.parse(localStorage.getItem('wordharbor.lesson.'+id)).done)),[true,true,true]);
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('PASS Middle map→bakery→recognition→reading→station→tracing, preserving Fly and Head records.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
