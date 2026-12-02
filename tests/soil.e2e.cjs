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
  const phase=x=>p.locator('[data-soil-phase="'+x+'"]').waitFor({state:'attached'});
  const tap=t=>p.getByRole('button',{name:t,exact:true}).tap();
  const audio=k=>muted?Promise.resolve():p.waitForFunction(k=>soilAudio.includes(k+'.mp3'),k);
  await tap('打开土字关卡');await p.locator('.soil-intro').waitFor({state:'attached'});
  await phase('approach');await audio('soil-tu');await audio('soil-guide');
  for(let i=0;i<3;i++){
    await tap('前进');await phase('collect');
    await tap('前进');assert.match(await p.locator('.soil-tip').textContent(),/还要装土/);
    await tap('装土');await p.locator('[data-soil-cargo="1"]').waitFor({state:'attached'});await tap('装土');
    await tap('前进');await phase('atPit');await tap('前进');await tap('前进');await phase('cross');await tap('前进');
    if(i<2)await phase('approach');
  }
  await phase('push');assert.equal(await p.getByRole('button',{name:'装土',exact:true}).count(),0);
  await tap('前进');await p.locator('[data-soil-filled="1"]').waitFor({state:'attached'});await tap('前进');await phase('cross');await tap('前进');
  const words=['土','挖土','土豆','挖土挖出个大土豆。'],cues=['soil-tu','soil-dig','soil-potato','soil-sentence'];
  for(let i=0;i<4;i++){await p.locator('[data-soil-know]').tap();assert.deepEqual(await p.locator('.soil-cards button').allTextContents(),words.slice(0,i+1));await audio(cues[i]);}
  for(const [w,k] of [['土','soil-tu'],['挖土','soil-dig'],['推土','soil-push']]){
    await tap('点麦克风跟读 '+w);await audio(k);
    await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>14);
    await p.locator('.soil-read-filled').waitFor({state:'attached'});await p.locator('.read-finished').waitFor();
  }
  for(const [i,row] of ['土虫三天','土二一虫','二土一大'].entries()){
    const q=p.locator('[data-soil-round="'+i+'"]');await q.waitFor();
    assert.deepEqual(await q.locator('.answer').allTextContents(),row.split(''));
    if(i===1)assert.equal(await q.locator('.cue').textContent(),'？豆');if(i===2)assert.equal(await q.locator('.cue').textContent(),'挖？');
    if(i===0){await q.locator('[data-answer="虫"]').tap();assert.equal(await q.getAttribute('data-soil-prizes'),'0');}
    await q.locator('[data-answer="土"]').tap();
    await q.locator('.answer.right').waitFor();assert.equal(await q.getAttribute('data-soil-prizes'),String(i+1));
    assert.equal(await p.locator('.water-toy-pop').count(),1);
  }
  const trace=p.locator('#trace'),cdp=await c.newCDPSession(p);
  await trace.waitFor();
  const finger=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[q]:[]});
  for(const [i,name] of ['短横','竖','长横'].entries()){
    assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
    const pts=await trace.evaluate((svg,i)=>{const a=svg.querySelectorAll('.outline')[i],m=svg.getScreenCTM();return Array.from({length:31},(_,j)=>{
     const q=a.getPointAtLength(a.getTotalLength()*j/30),pt=svg.createSVGPoint();pt.x=q.x;pt.y=q.y;const v=pt.matrixTransform(m);return {x:v.x,y:v.y,id:0};});},i);
    await finger('touchStart',pts[0]);for(const pt of pts.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await audio('soil-win');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.28')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('PASS Soil main: four pits, four recognition cues, three read pushes, three exact robot questions, three purple trace strokes and saved victory');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
