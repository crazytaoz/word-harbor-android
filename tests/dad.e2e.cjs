'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const c=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true});
  const p=await c.newPage(),muted=!!process.env.TEST_MUTED,errors=[],net=[];
  p.setDefaultTimeout(15500);
  p.on('request',req=>{if(!req.url().startsWith('file:'))net.push(req.url());});
  p.on('pageerror',err=>errors.push(err.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.addInitScript(m=>{
   localStorage.setItem('wordharbor.lesson.50','{"high":4,"done":true,"started":true}');
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.dadAudio=[];
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const key=this.src.split('/').pop();
    this.addEventListener('ended',()=>dadAudio.push(key),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const tap=t=>p.getByRole('button',{name:t,exact:true}).tap();
  const audio=k=>muted?Promise.resolve():p.waitForFunction(k=>dadAudio.includes(k+'.mp3'),k);
  const next=p.getByRole('button',{name:'看后面的汉字'}),dad=p.getByRole('button',{name:'打开爸字关卡',exact:true});
  for(let i=0;i<14&&!(await dad.count())&&await next.isEnabled();i++)await next.tap();
  await dad.tap();await audio('dad-guide');
  const choose=id=>p.locator('[data-dad-choice="'+id+'"]');
  await choose('blue').tap();
  assert.equal(await p.locator('.dad-join-word').count(),0);
  for(const id of ['orange','green','pink','red','blue']){
   await choose(id).tap();
   await p.getByText('小巴蛇找到爸爸啦！',{exact:true}).waitFor();
   await choose(id).waitFor({state:'detached'});
  }
  for(const [i,[word,cue]] of [['爸','dad-ba'],['爸爸','dad-baba'],['老爸','dad-laoba'],['我爱我的老爸。','dad-sentence']].entries()){
   await tap('认识爸字');assert.equal(await p.locator('[data-dad-say]').nth(i).textContent(),word);await audio(cue);
  }
  for(const word of ['爸','爸爸','老爸']){
    await tap('点麦克风跟读 '+word);
    await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>14);
    await p.locator('.read-finished').waitFor();
  }
  for(const [i,row] of ['木爸画七','竹小爸九','禾爸十画'].entries()){
    const q=p.locator('[data-dad-round="'+i+'"]');await q.waitFor();
    assert.deepEqual(await q.locator('.answer').allTextContents(),row.split(''));
    if(i>0)assert.equal(await q.locator('.cue').textContent(),i===1?'老？':'爸？');
    await q.locator('[data-answer="爸"]').tap();await p.locator('.dad-board').waitFor();
  }
  const trace=p.locator('#trace');await trace.waitFor();
  const cdp=await c.newCDPSession(p);
  const finger=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[q]:[]});
  for(const [i,name] of ['撇','点','撇','捺','横折','竖','横','竖弯钩'].entries()){
    assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
    const pts=await trace.evaluate((svg,i)=>{const a=svg.querySelectorAll('.outline')[i],m=svg.getScreenCTM();return Array.from({length:31},(_,j)=>{
     const q=a.getPointAtLength(a.getTotalLength()*j/30),pt=svg.createSVGPoint();pt.x=q.x;pt.y=q.y;const v=pt.matrixTransform(m);return {x:v.x,y:v.y,id:0};});},i);
    await finger('touchStart',pts[0]);for(const pt of pts.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await audio('dad-win');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.51')).done),true);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.50')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('PASS Dad: five matching pairs, four recognition cues, three original read cards, exact ship questions, eight strokes and old/new saved progress');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
