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
  const old=p.getByRole('button',{name:'看后面的汉字'}),small=p.getByRole('button',{name:'打开小字关卡',exact:true});
  for(let i=0;i<12&&!(await small.count())&&await old.isEnabled();i++)await old.tap();
  await small.tap();
  const shrink=p.getByRole('button',{name:'变小',exact:true}),phase=x=>p.locator('[data-small-phase="'+x+'"]').waitFor({state:'attached'});
  await phase('ready');await audio('small-xiao');await audio('small-guide');
  await shrink.tap();await phase('retry');assert.equal(await p.locator('#small-hearts').textContent(),'♥♥♥♥♡');
  await shrink.tap();
  for(const gate of ['hose','sticks','pan','whisk','cup']){
    await p.locator('[data-small-gate="'+gate+'"][data-small-phase="run"]').waitFor({state:'attached'});
    await p.locator('#small-shrink[data-near="true"]').tap();await phase('passed');
  }
  await phase('done');
  const words=['小','小车','小狗','这个小辣椒可真辣呀！'],cues=['small-xiao','small-car','small-dog','small-sentence'];
  for(let i=0;i<4;i++){await p.locator('[data-small-know]').tap();assert.deepEqual(await p.locator('.soil-cards button').allTextContents(),words.slice(0,i+1));await audio(cues[i]);}
  await tap('点麦克风跟读 小');await audio('small-xiao');
  await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>14);
  await p.locator('.read-finished').waitFor();
  for(const [i,row] of ['小力六木','七牙车小','牙小力七'].entries()){
    const q=p.locator('[data-small-round="'+i+'"]');await q.waitFor();
    assert.deepEqual(await q.locator('.answer').allTextContents(),row.split(''));
    if(i===1)assert.equal(await q.locator('.cue').textContent(),'？狗');if(i===2)assert.equal(await q.locator('.cue').textContent(),'？车');
    if(i===0){await q.locator('[data-answer="力"]').tap();assert.equal(await q.locator('.answer.right').count(),0);}
    await q.locator('[data-answer="小"]').tap();await q.locator('.answer.right').waitFor();
  }
  const trace=p.locator('#trace'),cdp=await c.newCDPSession(p);
  await trace.waitFor();
  const finger=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[q]:[]});
  for(const [i,name] of ['竖钩','撇','点'].entries()){
    assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
    const pts=await trace.evaluate((svg,i)=>{const a=svg.querySelectorAll('.outline')[i],m=svg.getScreenCTM();return Array.from({length:31},(_,j)=>{
     const q=a.getPointAtLength(a.getTotalLength()*j/30),pt=svg.createSVGPoint();pt.x=q.x;pt.y=q.y;const v=pt.matrixTransform(m);return {x:v.x,y:v.y,id:0};});},i);
    await finger('touchStart',pts[0]);for(const pt of pts.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await audio('small-win');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.44')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('PASS Small main: five obstacles with retry, four recognition cues, one recorded read target, three exact book questions, three traces and saved victory');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
