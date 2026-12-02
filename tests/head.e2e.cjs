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
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.headAudio=[];
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const key=this.src.split('/').pop();
    this.addEventListener('ended',()=>headAudio.push(key),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const tap=t=>p.getByRole('button',{name:t,exact:true}).tap();
  const audio=k=>muted?Promise.resolve():p.waitForFunction(k=>headAudio.includes(k+'.mp3'),k);
  const next=p.getByRole('button',{name:'看后面的汉字'}),head=p.getByRole('button',{name:'打开头字关卡',exact:true});
  for(let i=0;i<14&&!(await head.count())&&await next.isEnabled();i++)await next.tap();
  await head.tap();
  const race=p.locator('#head-race'), label={tall:'长条形',square:'方形',double:'双圆形',ears:'带耳的',cone:'尖锥形',wave:'波浪形'};
  await race.waitFor();
  await p.locator('[data-head-claw="2"]').tap();
  await p.locator('#head-race[data-result=miss][data-won="0"]').waitFor();
  for(let goal=1;goal<=3;goal++){
   await p.waitForFunction(({goal,label})=>{
    const race=document.querySelector('#head-race');
    if(!race||Number(race.dataset.won)!==goal-1)return false;
    return Array.from(race.querySelectorAll('button.head-over:enabled')).some(x=>x.getAttribute('aria-label')==='投下'+label[race.dataset.shape]+'头盔');
   },{goal,label});
   const shape=await race.getAttribute('data-shape');
   await tap('投下'+label[shape]+'头盔');
   await p.locator('#head-race[data-result=fit][data-won="'+goal+'"]').waitFor();
  }
  for(const [i,[word,cue]] of [['头','head-tou'],['摆头','head-sway'],['头发','head-hair'],['头盔能保护我们的头部。','head-sentence']].entries()){
   await tap('点头盔认识头字');assert.equal(await p.locator('[data-head-say]').nth(i).textContent(),word);await audio(cue);
  }
  for(const [word,cue] of [['头','head-tou'],['点头','head-nod'],['摇头','head-shake']]){
    const count=await p.evaluate(cue=>headAudio.filter(k=>k===cue+'.mp3').length,cue);
    await tap('点麦克风跟读 '+word);
    if(!muted)assert.ok(await p.evaluate(({cue,count})=>headAudio.filter(k=>k===cue+'.mp3').length>=count,{cue,count}));
    await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>14);
    await p.locator('.read-finished').waitFor();
  }
  for(const [i,row] of ['贝头禾飞','爸画头竹','十头小飞'].entries()){
    const q=p.locator('.head-quiz');await q.waitFor();
    assert.deepEqual(await q.locator('.answer').allTextContents(),row.split(''));
    if(i>0)assert.equal(await q.locator('.cue').textContent(),i===1?'？发':'摆？');
    await q.locator('[data-answer="头"]').tap();
    assert.equal(await p.locator('.head-step-books i').count(),i+2);
    if(i<2)await q.locator('[data-answer="头"]:enabled').waitFor();
  }
  await p.locator('.head-climb').waitFor();
  const trace=p.locator('#trace');await trace.waitFor();
  const cdp=await c.newCDPSession(p);
  const finger=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[q]:[]});
  for(const [i,name] of ['点','点','横','撇','捺'].entries()){
    await p.waitForFunction(t=>document.getElementById('trace-status').textContent===t,'这一笔：'+name);
    const pts=await trace.evaluate((svg,i)=>{const a=svg.querySelectorAll('.outline')[i],m=svg.getScreenCTM();return Array.from({length:24},(_,j)=>{
     const q=a.getPointAtLength(a.getTotalLength()*j/23),pt=svg.createSVGPoint();pt.x=q.x;pt.y=q.y;const v=pt.matrixTransform(m);return {x:v.x,y:v.y,id:0};});},i);
    await finger('touchStart',pts[0]);for(const pt of pts.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await audio('head-win');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.54')).done),true);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.50')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('PASS Head: early miss, three timed head-shape matches, four recognition cues, three original read cards, exact book choices, five touch strokes, preserve Fly progress');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
