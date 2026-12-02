const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const c=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true});
  const p=await c.newPage(),muted=!!process.env.TEST_MUTED,errors=[],net=[];
  p.setDefaultTimeout(11000);
  p.on('request',req=>{if(!req.url().startsWith('file:'))net.push(req.url());});
  p.on('pageerror',err=>errors.push(err.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.addInitScript(m=>{
   [1,2,3,4,5,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27].forEach(id=>localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}'));
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.soilAudio=[];
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const key=this.src.split('/').pop();
    this.addEventListener('ended',()=>soilAudio.push(key),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const tap=t=>p.getByRole('button',{name:t,exact:true}).tap();
  const audio=k=>muted?Promise.resolve():p.waitForFunction(k=>soilAudio.includes(k+'.mp3'),k);
  const old=p.getByRole('button',{name:'看前面的汉字'}),moon=p.getByRole('button',{name:'打开月字关卡',exact:true});
  for(let i=0;i<12&&!(await moon.count())&&await old.isEnabled();i++)await old.tap();
  await moon.tap();await audio('moon-yue');await audio('moon-guide');
  const move=p.getByRole('button',{name:'移动月亮',exact:true}),start=await move.boundingBox(),control=await c.newCDPSession(p);
  assert.ok(start);
  const send=(type,x)=>control.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y:start.y+start.height/2,id:0}]});
  const center=start.x+start.width/2;await send('touchStart',center);await send('touchMove',center-70);await send('touchEnd',null);
  await p.locator('[data-moon-step="1"]').waitFor({state:'attached'});
  for(let i=1;i<8;i++){await move.tap();await p.locator('[data-moon-step="'+(i+1)+'"]').waitFor({state:'attached'});}
  const words=['月','月光','月亮','月亮就像一条小船。'],cues=['moon-yue','moon-light','moon-bright','moon-sentence'];
  for(let i=0;i<4;i++){await p.locator('[data-moon-know]').tap();assert.deepEqual(await p.locator('.soil-cards button').allTextContents(),words.slice(0,i+1));await audio(cues[i]);}
  for(let i=0;i<4;i++){
    const w=words[i].replace('。','');
    assert.equal(await p.locator('.adapted-read-note').textContent(),'此段跟读为改编');
    await tap('点麦克风跟读 '+w);
    await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>14);
    await p.locator('.read-finished').waitFor();
    assert.equal(await p.locator('.moon-reflections text').count(),i+1);
    if(i<3)await p.locator('.read-finished').waitFor({state:'detached'});
  }
  for(const [i,row] of ['田口火月','口云月风','田雨月风'].entries()){
    const q=p.locator('[data-moon-round="'+i+'"]');await q.waitFor();
    assert.deepEqual(await q.locator('.answer').allTextContents(),row.split(''));
    if(i===1)assert.equal(await q.locator('.cue').textContent(),'？亮');if(i===2)assert.equal(await q.locator('.cue').textContent(),'？光');
    if(i===0){await q.locator('[data-answer="田"]').tap();assert.equal(await p.locator('[data-moon-robot]').count(),0);}
    await q.locator('[data-answer="月"]').tap();
    await q.locator('.answer.right').waitFor();assert.equal(await p.locator('[data-moon-robot]').count(),i+1);
  }
  const trace=p.locator('#trace'),cdp=await c.newCDPSession(p);
  await trace.waitFor();
  const finger=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[q]:[]});
  for(const [i,name] of ['撇','横折钩','横','横'].entries()){
    assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
    const pts=await trace.evaluate((svg,i)=>{const a=svg.querySelectorAll('.outline')[i],m=svg.getScreenCTM();return Array.from({length:31},(_,j)=>{
     const q=a.getPointAtLength(a.getTotalLength()*j/30),pt=svg.createSVGPoint();pt.x=q.x;pt.y=q.y;const v=pt.matrixTransform(m);return {x:v.x,y:v.y,id:0};});},i);
    await finger('touchStart',pts[0]);for(const pt of pts.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await audio('moon-win');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.6')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('PASS Moon: real swipe, four cards and labelled mirror adaptation, three exact space-station questions, four traces and saved progress');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
