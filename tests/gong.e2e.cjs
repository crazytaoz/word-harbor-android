'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const c=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true});
  const p=await c.newPage(),errors=[],net=[];
  p.setDefaultTimeout(22000);p.on('request',req=>{if(!req.url().startsWith('file:'))net.push(req.url());});
  p.on('pageerror',err=>errors.push(err.message));
  await p.addInitScript(()=>{
   if(!localStorage.getItem('wordharbor.lesson.55')){
    for(let i=1;i<=55;i++)localStorage.setItem('wordharbor.lesson.'+i,'{"high":4,"done":true,"started":true}');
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
  assert.match(await p.locator('#start').textContent(),/工/);
  const cdp=await c.newCDPSession(p);
  const finger=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[q]:[]});
  async function swipe(pts){
    await finger('touchStart',pts[0]);for(const pt of pts.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  const cue=(screen,key)=>p.waitForFunction(([s,k])=>window.voiced.some(([stage,file])=>s===stage&&k+'.mp3'===file),[screen,key]);
  await p.locator('#start').tap();
  const wall=p.locator('#gong-workroom .gong-paint');
  await wall.waitFor();await cue('learn','gong-guide');
  const box=await wall.boundingBox(),xy=(x,y)=>({x:box.x+x*box.width,y:box.y+y*box.height,id:0});
  assert.equal(await p.locator('.gong-stain:visible').count(),3);
  for(const [x,y] of [[.13,.14],[.83,.56],[.39,.83]])await swipe([xy(x-.04,y),xy(x+.04,y)]);
  const room=p.locator('#gong-workroom');assert.equal(await room.getAttribute('data-phase'),'primer');await cue('learn','gong-primer');
  for(const y of [.04,.21,.38,.55,.72,.89,.97]){
    if(await room.getAttribute('data-phase')!=='primer')break;
    await swipe([xy(.03,y),xy(.33,y),xy(.66,y),xy(.97,y)]);
  }
  assert.equal(await room.getAttribute('data-phase'),'ink');await cue('learn','gong-color');
  await p.getByRole('button',{name:'选黄色颜料'}).tap();
  for(const y of [.04,.21,.38,.55,.72,.89,.97]){
    if(await room.getAttribute('data-phase')!=='ink')break;
    await swipe([xy(.03,y),xy(.33,y),xy(.66,y),xy(.97,y)]);
  }
  await p.locator('.gong-wall-finish:visible').waitFor();
  const next=p.locator('[data-gong-next-known]:enabled');
  await next.waitFor();await cue('know','gong-gong');
  for(const k of ['gong-worker','gong-tool','gong-sentence']){await next.tap();await cue('know',k);}
  for(const [i,[word,k]] of [['工','gong-gong'],['工人','gong-worker'],['工具','gong-tool']].entries()){
   const mic=p.getByRole('button',{name:'点麦克风跟读 '+word,exact:true});
   await mic.waitFor();await cue('read',k);assert.equal(await p.locator('.adapted-read-note').count(),i?1:0);
   await mic.tap();await p.locator('.read-finished').waitFor();
  }
  for(const [i,[tiles,k]] of [['飞伞工头','gong-gong'],['禾中飞工','gong-tool'],['妈竹工贝','gong-worker']].entries()){
   const qs=p.locator('.gong-quiz-controls');await qs.locator('[data-answer="工"]:enabled').waitFor();
   assert.deepEqual(await qs.locator('.answer').allTextContents(),tiles.split(''));
   await cue('quiz',k);
   await qs.locator('[data-answer="工"]').tap();await p.locator('.gong-scoop').waitFor();
  }
  const trace=p.locator('#trace');await trace.waitFor();
  for(const [i,name] of ['短横','竖','长横'].entries()){
   await p.getByText('这一笔：'+name,{exact:true}).waitFor();
   const pts=await trace.evaluate((svg,i)=>{const a=svg.querySelectorAll('.outline')[i],m=svg.getScreenCTM();return Array.from({length:24},(_,j)=>{
    const q=a.getPointAtLength(a.getTotalLength()*j/23),pt=svg.createSVGPoint();pt.x=q.x;pt.y=q.y;const v=pt.matrixTransform(m);return {x:v.x,y:v.y,id:0};});},i);
   await swipe(pts);
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await cue('win','gong-win');
  assert.deepEqual(await p.evaluate(()=>[50,55,56].map(id=>JSON.parse(localStorage.getItem('wordharbor.lesson.'+id)).done)),[true,true,true]);
  await p.reload();assert.match(await p.locator('.kicker').textContent(),/56 \/ 56/);
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('PASS 工: real offline touch wall, four know cards, three read/quiz cards, correct tracing, and persisted old/new map.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
