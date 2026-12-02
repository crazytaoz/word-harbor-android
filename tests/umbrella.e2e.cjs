'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const c=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true});
  const p=await c.newPage(),muted=!!process.env.TEST_MUTED,errors=[],net=[];
  p.setDefaultTimeout(18000);
  p.on('request',req=>{if(!req.url().startsWith('file:'))net.push(req.url());});
  p.on('pageerror',err=>errors.push(err.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.addInitScript(m=>{
   for(const id of [50,52,54,55])localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}');
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.umbrellaAudio=[];window.umbrellaReadAudio=[];
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const cue=this.src.split('/').pop(),screen=document.querySelector('#stage')?.dataset.scene;
    this.addEventListener('ended',()=>{umbrellaAudio.push(cue);if(screen==='read')umbrellaReadAudio.push(cue);},{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const cdp=await c.newCDPSession(p);
  const finger=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[q]:[]});
  const audio=cue=>muted?Promise.resolve():p.waitForFunction(k=>umbrellaAudio.includes(k+'.mp3'),cue);
  const next=p.getByRole('button',{name:'看后面的汉字'}),umbrella=p.getByRole('button',{name:'打开伞字关卡',exact:true});
  for(let i=0;i<14&&!(await umbrella.count())&&await next.isEnabled();i++)await next.tap();
  await umbrella.tap();
  const board=p.locator('#umbrella-flight'), open=p.getByRole('button',{name:'打开粉伞'});
  await open.waitFor();
  await audio('umbrella-guide');
  if(process.env.UMBRELLA_SNAPSHOT)await p.screenshot({path:process.env.UMBRELLA_SNAPSHOT.replace('.png','-closed.png')});
  await open.tap();
  await p.locator('#umbrella-flight[data-phase="flying"]').waitFor();
  const b=await board.boundingBox();
  async function glide(x){
    const from={x:b.x+b.width*.51,y:b.y+b.height*.59,id:0};
    await finger('touchStart',from);
    for(const f of [.25,.5,.75,1])await finger('touchMove',{...from,x:from.x+(b.x+b.width*x-from.x)*f});
    await finger('touchEnd');
  }
  await glide(.53);
  await p.locator('#umbrella-flight[data-umbrella="double"][data-changes="1"]').waitFor();
  await glide(.35);
  await p.locator('#umbrella-flight[data-umbrella="red"][data-changes="2"]').waitFor();
  await glide(.50);
  await p.locator('#umbrella-flight.umbrella-struck[data-result="flicker"]').waitFor();
  await glide(.69);
  await p.locator('#umbrella-flight[data-umbrella="rainbow"][data-changes="3"]').waitFor();
  if(process.env.UMBRELLA_SNAPSHOT)await p.screenshot({path:process.env.UMBRELLA_SNAPSHOT});
  await p.locator('#umbrella-flight[data-phase="island"] .umbrella-shower').waitFor();
  for(const [i,[word,cue]] of [['伞','umbrella-san'],['打伞','umbrella-open'],['红伞','umbrella-red'],['空中有好多雨伞。','umbrella-sentence']].entries()){
   await p.locator('[data-umbrella-know]').tap();
   assert.equal(await p.locator('[data-umbrella-say]').nth(i).textContent(),word);
   await audio(cue);
  }
  for(const [word,cue] of [['伞','umbrella-san'],['撑伞','umbrella-hold'],['雨伞','umbrella-rain']]){
   const mic=p.getByRole('button',{name:'点麦克风跟读 '+word,exact:true});
   await mic.waitFor();
   if(!muted)await p.waitForFunction(k=>umbrellaReadAudio.includes(k+'.mp3'),cue);
   assert.equal(await p.locator('.adapted-read-note').count(),word==='伞'?0:1);
   await mic.tap();
   await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>14);
   await p.locator('.read-finished').waitFor();
  }
  for(const [i,row] of ['小禾伞八','十伞禾八','画伞十八'].entries()){
   const q=p.locator('.mom-quiz-controls');await q.waitFor();
   assert.deepEqual(await q.locator('.answer').allTextContents(),row.split(''));
   if(i>0)assert.equal(await q.locator('.cue').textContent(),i===1?'撑？':'雨？');
   assert.equal(await p.locator('[data-mom-picked]').count(),i);
   await q.locator('[data-answer="伞"]').tap();
   assert.equal(await p.locator('[data-mom-picked]').count(),i+1);
   if(i<2)await q.locator('[data-answer="伞"]:enabled').waitFor();
  }
  const trace=p.locator('#trace');await trace.waitFor();
  for(const [i,name] of ['撇','捺','点','撇','横','竖'].entries()){
   await p.waitForFunction(t=>document.getElementById('trace-status').textContent===t,'这一笔：'+name);
   const pts=await trace.evaluate((svg,i)=>{const a=svg.querySelectorAll('.outline')[i],m=svg.getScreenCTM();return Array.from({length:29},(_,j)=>{
    const q=a.getPointAtLength(a.getTotalLength()*j/28),pt=svg.createSVGPoint();pt.x=q.x;pt.y=q.y;const v=pt.matrixTransform(m);return {x:v.x,y:v.y,id:0};});},i);
   await finger('touchStart',pts[0]);for(const pt of pts.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();
  await audio('umbrella-win');
  assert.deepEqual(await p.evaluate(()=>[50,52,53,54,55].map(id=>JSON.parse(localStorage.getItem('wordharbor.lesson.'+id)).done)),[true,true,true,true,true]);
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('PASS Umbrella offline touch: drag and costume pickups, lightning, three readings and orchard rounds, six strokes, previous progress intact.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
