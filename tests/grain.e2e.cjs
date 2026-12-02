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
  const next=p.getByRole('button',{name:'看后面的汉字'}),grain=p.getByRole('button',{name:'打开禾字关卡',exact:true});
  for(let i=0;i<12&&!(await grain.count())&&await next.isEnabled();i++)await next.tap();
  await grain.tap();
  await audio('grain-he');await audio('grain-guide');
  const cdp=await c.newCDPSession(p);
  const finger=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[q]:[]});
  const tile=i=>p.locator('[data-grain-cell="'+i+'"]');
  async function drag(indices){
    const pts=[];for(const i of indices){const r=await tile(i).boundingBox();pts.push({x:r.x+r.width/2,y:r.y+r.height/2,id:0});}
    await finger('touchStart',pts[0]);for(const pt of pts.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  for(const [i,paths] of [[[0,1,5,9,13,14,15]],[[0,1,2,7,12,13,14],[12,17,18]],[[0,6,7,8,9],[7,13,14,15],[13,19,20,21,22,23]]].entries()){
    await p.locator('[data-grain-field="'+i+'"][data-grain-phase="select"]').waitFor();
    await drag([3]);assert.equal(await tile(3).getAttribute('aria-pressed'),'false');
    for(const run of paths)await drag(run);
    await p.locator('[data-grain-phase="harvest"]').waitFor();
  }
  const words=['禾','锄禾','禾田','禾谷已经成熟了。'],cues=['grain-he','grain-hoe','grain-field','grain-sentence'];
  for(let i=0;i<4;i++){await p.locator('[data-grain-know]').tap();assert.deepEqual(await p.locator('.soil-cards button').allTextContents(),words.slice(0,i+1));await audio(cues[i]);}
  await tap('点麦克风跟读 禾');await audio('grain-he');
  await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>14);
  await p.locator('.read-finished').waitFor();
  for(const [i,row] of ['木八禾十','小十禾牙','十禾木六'].entries()){
    const q=p.locator('[data-grain-round="'+i+'"]');await q.waitFor();
    assert.deepEqual(await q.locator('.answer').allTextContents(),row.split(''));
    if(i===1)assert.equal(await q.locator('.cue').textContent(),'？田');if(i===2)assert.equal(await q.locator('.cue').textContent(),'锄？');
    if(i===0){await q.locator('[data-answer="木"]').tap();assert.equal(await q.locator('.answer.right').count(),0);}
    await q.locator('[data-answer="禾"]').tap();await q.locator('.answer.right').waitFor();
  }
  const trace=p.locator('#trace');
  await trace.waitFor();
  for(const [i,name] of ['短撇','横','竖','撇','捺'].entries()){
    assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
    const pts=await trace.evaluate((svg,i)=>{const a=svg.querySelectorAll('.outline')[i],m=svg.getScreenCTM();return Array.from({length:31},(_,j)=>{
     const q=a.getPointAtLength(a.getTotalLength()*j/30),pt=svg.createSVGPoint();pt.x=q.x;pt.y=q.y;const v=pt.matrixTransform(m);return {x:v.x,y:v.y,id:0};});},i);
    await finger('touchStart',pts[0]);for(const pt of pts.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await audio('grain-win');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.48')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('PASS Grain main: three connected harvests, four recognition cues, one recorded read target, three exact robot questions, five traces and saved victory');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
