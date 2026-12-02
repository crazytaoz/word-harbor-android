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
  const next=p.getByRole('button',{name:'看后面的汉字'}),nine=p.getByRole('button',{name:'打开九字关卡',exact:true});
  for(let i=0;i<12&&!(await nine.count())&&await next.isEnabled();i++)await next.tap();
  await nine.tap();await audio('nine-jiu');await audio('nine-guide');
  for(const [i,r] of [1,1,2,2,2,2,1,2,3].entries()){
    const tile=p.locator('[data-nine-tile="'+i+'"]');
    for(let n=r;n<4;n++){assert.equal(await tile.getAttribute('data-rotation'),String(n));await tile.tap();}
  }
  await p.getByText('两辆赛车都到了！',{exact:true}).waitFor();
  const words=['九','九个','九号','九号赛车开得真快。'],cues=['nine-jiu','nine-count','nine-number','nine-sentence'];
  for(let i=0;i<4;i++){await p.locator('[data-nine-know]').tap();assert.deepEqual(await p.locator('.soil-cards button').allTextContents(),words.slice(0,i+1));await audio(cues[i]);}
  for(let i=0;i<3;i++){
    const w=words[i].replace('。','');
    assert.equal(await p.locator('.adapted-read-note').textContent(),'此段跟读为改编');
    await tap('点麦克风跟读 '+w);
    await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>14);
    await p.locator('.read-finished').waitFor();
    assert.equal(await p.locator('[data-nine-read-segment]').count(),i+1);
    if(i<2)await p.locator('.read-finished').waitFor({state:'detached'});
  }
  for(const [i,row] of ['五七九车','九七五力','七女九刀'].entries()){
    const q=p.locator('[data-nine-round="'+i+'"]');await q.waitFor();
    assert.deepEqual(await q.locator('.answer').allTextContents(),row.split(''));
    if(i===1)assert.equal(await q.locator('.cue').textContent(),'？号');if(i===2)assert.equal(await q.locator('.cue').textContent(),'？个');
    if(i===0){await q.locator('[data-answer="五"]').tap();assert.equal(await p.locator('[data-nine-passenger]').count(),0);}
    await q.locator('[data-answer="九"]').tap();
    await q.locator('.answer.right').waitFor();assert.equal(await p.locator('[data-nine-passenger]').count(),i+1);
  }
  const trace=p.locator('#trace'),cdp=await c.newCDPSession(p);
  await trace.waitFor();
  const finger=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[q]:[]});
  for(const [i,name] of ['撇','横折弯钩'].entries()){
    assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
    const pts=await trace.evaluate((svg,i)=>{const a=svg.querySelectorAll('.outline')[i],m=svg.getScreenCTM();return Array.from({length:31},(_,j)=>{
     const q=a.getPointAtLength(a.getTotalLength()*j/30),pt=svg.createSVGPoint();pt.x=q.x;pt.y=q.y;const v=pt.matrixTransform(m);return {x:v.x,y:v.y,id:0};});},i);
    await finger('touchStart',pts[0]);for(const pt of pts.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await audio('nine-win');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.43')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('PASS Nine: rotate nine tiles, four cards, labelled town follow-read, three animal questions, two traces, saved progress');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
