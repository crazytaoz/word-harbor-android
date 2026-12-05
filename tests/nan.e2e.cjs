'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {NanLesson:{data}}=require('../app/assets/nan-lesson.js');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const c=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true});
  const p=await c.newPage(),errors=[],net=[];
  p.setDefaultTimeout(23000);
  p.on('request',req=>{if(!req.url().startsWith('file:'))net.push(req.url());});
  p.on('pageerror',err=>errors.push(err.message));
  await p.addInitScript(()=>{
   if(!localStorage.getItem('wordharbor.lesson.57')){
    for(let i=1;i<=57;i++)localStorage.setItem('wordharbor.lesson.'+i,'{"high":4,"done":true,"started":true}');
    for(let i=5;i<=55;i+=5)localStorage.setItem('wordharbor.assessment.test-'+i,'{"last":5,"best":5,"total":5}');
   }
   window.voiced=[];
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){const key=this.src.split('/').pop(),screen=document.querySelector('#stage').dataset.scene;
    this.addEventListener('ended',()=>window.voiced.push([screen,key]),{once:true});
    return play.call(this);
   };
  });
  const url=pathToFileURL(path.resolve('app/assets/index.html')).href;
  await p.goto(url);
  assert.match(await p.locator('#start').textContent(),/男/);
  const cdp=await c.newCDPSession(p);
  const finger=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[q]:[]});
  async function swipe(pts){
    await finger('touchStart',pts[0]);for(const pt of pts.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  const cue=(screen,key)=>p.waitForFunction(([s,k])=>window.voiced.some(([stage,file])=>s===stage&&k+'.mp3'===file),[screen,key]);
  await p.locator('#start').tap();
  const court=p.locator('#nan-basketball');
  await court.waitFor();
  await p.locator('#nan-basketball[data-nan-state="retry"]').waitFor(); // Deliberate first miss restores the three buttons.
  for(let i=0;i<3;i++)await court.locator('[data-nan-beat="'+i+'"]:enabled').tap();
  await p.locator('#nan-basketball[data-nan-state="score"]').waitFor();
  for(const key of data.knowSounds){
    await p.locator('[data-nan-next]:enabled').tap();
    await cue('know',key);
  }
  for(const [i,{word,sound}] of data.words.entries()){
    await p.locator('.nan-maze[data-nan-gate="'+i+'"]').waitFor();
    await p.getByRole('button',{name:'播放 '+word+' 的读音',exact:true}).waitFor();
    await cue('read',sound);
    await p.locator('[data-mic]:enabled').tap();
  }
  const quiz=p.locator('.nan-quiz-controls');
  for(const {choices,sound,prize} of data.quiz){
    await quiz.locator('[data-answer="男"]:enabled').waitFor();
    assert.deepEqual(await quiz.locator('.answer').allTextContents(),choices);
    await cue('quiz',sound);
    await quiz.locator('[data-answer="男"]').tap();
    await p.locator('.nan-quiz-art[data-nan-prize="'+prize+'"] .ear-reward').waitFor();
  }
  const trace=p.locator('#trace');await trace.waitFor();
  for(const [i,name] of data.strokeNames.entries()){
    if(i>0)await p.waitForFunction(n=>document.querySelector('.writebar .kicker').textContent.includes('第 '+(n+1)+' /'),i);
    await p.getByText('这一笔：'+name,{exact:true}).waitFor();
    const pts=await trace.evaluate((svg,i)=>{const a=svg.querySelectorAll('.outline')[i],m=svg.getScreenCTM();return Array.from({length:29},(_,j)=>{
     const q=a.getPointAtLength(a.getTotalLength()*j/28),pt=svg.createSVGPoint();pt.x=q.x;pt.y=q.y;const v=pt.matrixTransform(m);return {x:v.x,y:v.y,id:0};});},i);
    await swipe(pts);
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await cue('win','nan-win');
  assert.deepEqual(await p.evaluate(()=>[55,56,57,58].map(id=>JSON.parse(localStorage.getItem('wordharbor.lesson.'+id)).done)),[true,true,true,true]);
  await p.reload();assert.match(await p.locator('.kicker').textContent(),/58 \/ 58/);
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('PASS 男: offline timed basketball with retry, four recognition cues, three maze reads, three distinct robot prizes, seven traced strokes and preserved map.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
