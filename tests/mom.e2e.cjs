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
   for(const id of [50,54,55])localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}');
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.momAudio=[];window.momReadAudio=[];
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const cue=this.src.split('/').pop(),screen=document.querySelector('#stage')?.dataset.scene;
    this.addEventListener('ended',()=>{momAudio.push(cue);if(screen==='read')momReadAudio.push(cue);},{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const cdp=await c.newCDPSession(p);
  const finger=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[q]:[]});
  const audio=cue=>muted?Promise.resolve():p.waitForFunction(k=>momAudio.includes(k+'.mp3'),cue);
  const next=p.getByRole('button',{name:'看后面的汉字'}),mom=p.getByRole('button',{name:'打开妈字关卡',exact:true});
  for(let i=0;i<14&&!(await mom.count())&&await next.isEnabled();i++)await next.tap();
  await mom.tap();
  const door=n=>p.locator('[data-mom-door="'+n+'"]');
  await door(0).waitFor();
  await audio('mom-guide');
  if(process.env.MOM_SNAPSHOT)await p.screenshot({path:process.env.MOM_SNAPSHOT});
  await door(0).tap();
  assert.match(await p.locator('#mom-hint').textContent(),/再看看影子/);
  assert.equal(await p.locator('.mom-door.open').count(),0);
  for(const [i,[child,pos]] of [['girl',2],['rabbit',0],['cat',3],['squirrel',1]].entries()){
   const who=p.locator('.mom-child[data-child="'+child+'"]');await who.waitFor();
   if(i===1){
    const b=await door(pos).boundingBox(),at={x:b.x+b.width*.29,y:b.y+b.height*.48,id:0};
    await finger('touchStart',at);
    for(const delta of [15,30,45,63])await finger('touchMove',{...at,x:at.x+delta});
    await finger('touchEnd');
   }else await door(pos).tap();
   await p.locator('[data-mom-door="'+pos+'"].open .mom-reunion strong').waitFor();
  }
  for(const [i,[word,cue]] of [['妈','mom-ma'],['妈妈','mom-mama'],['姨妈','mom-aunt'],['我爱我的妈妈！','mom-sentence']].entries()){
   await p.locator('[data-mom-know]').tap();
   assert.equal(await p.locator('[data-mom-say]').nth(i).textContent(),word);
   await audio(cue);
  }
  for(const [word,cue] of [['妈','mom-ma'],['妈妈','mom-mama']]){
   const mic=p.getByRole('button',{name:'点麦克风跟读 '+word,exact:true});
   await mic.waitFor();
   if(!muted)await p.waitForFunction(k=>momReadAudio.includes(k+'.mp3'),cue);
   await mic.tap();
   await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>14);
   await p.locator('.read-finished').waitFor();
  }
  for(const [i,row] of ['八禾小妈','画木妈贝','爸妈十九','妈竹贝画'].entries()){
   const q=p.locator('.mom-quiz-controls');await q.waitFor();
   assert.deepEqual(await q.locator('.answer').allTextContents(),row.split(''));
   if(i>=2)assert.equal(await q.locator('.cue').textContent(),i===2?'姨？':'妈？');
   assert.equal(await p.locator('[data-mom-picked]').count(),i);
   await q.locator('[data-answer="妈"]').tap();
   assert.equal(await p.locator('[data-mom-picked]').count(),i+1);
   if(i<3)await q.locator('[data-answer="妈"]:enabled').waitFor();
  }
  const trace=p.locator('#trace');await trace.waitFor();
  for(const [i,name] of ['撇点','撇','横','横折','竖折折钩','横'].entries()){
   await p.waitForFunction(t=>document.getElementById('trace-status').textContent===t,'这一笔：'+name);
   const pts=await trace.evaluate((svg,i)=>{const a=svg.querySelectorAll('.outline')[i],m=svg.getScreenCTM();return Array.from({length:29},(_,j)=>{
    const q=a.getPointAtLength(a.getTotalLength()*j/28),pt=svg.createSVGPoint();pt.x=q.x;pt.y=q.y;const v=pt.matrixTransform(m);return {x:v.x,y:v.y,id:0};});},i);
   await finger('touchStart',pts[0]);for(const pt of pts.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();
  await audio('mom-win');
  assert.deepEqual(await p.evaluate(()=>[50,52,54,55].map(id=>JSON.parse(localStorage.getItem('wordharbor.lesson.'+id)).done)),[true,true,true,true]);
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('PASS Mom offline touch: four curtain families, two kitchen reads, four orchard trees, six strokes, previous progress intact.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
