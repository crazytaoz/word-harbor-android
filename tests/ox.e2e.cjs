const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const context=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true,reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[],network=[];
  p.on('request',r=>{if(!r.url().startsWith('file:'))network.push(r.url());});
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.addInitScript(()=>{
   [14,15,16,17,18,19,20,21,22,23,24,25,26,27].forEach(id=>{if(!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');});
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.oxMedia=[];
   HTMLMediaElement.prototype.play=function(){
    scene.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){
     ['playing','ended'].forEach(t=>this.addEventListener(t,()=>oxMedia.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));
     seen.add(this);
    }
    return play.call(this);
   };
  });
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const output=process.env.TEST_SCREENSHOTS;if(output)fs.mkdirSync(output,{recursive:true});
  const shot=async n=>{if(output)await p.screenshot({path:path.join(output,n+'.png')});};
  const pick=n=>p.getByRole('button',{name:n,exact:true}),tap=n=>pick(n).tap(),voice=label=>p.waitForFunction(label=>oxMedia.includes(label),label);
  assert.equal(await p.locator('#map-activity').textContent(),'下一关：帮金色小牛加力');
  assert.equal(await p.locator('[data-node="28"] button').count(),0);
  assert.match(await p.locator('#map-status-28').textContent(),/未开放/);
  await tap('继续学「牛」');await p.locator('.two-ox-intro').waitFor();await voice('ended:intro:niu.mp3');
  await voice('playing:learn:ox-guide.mp3');
  await p.emulateMedia({reducedMotion:'no-preference'});
  const cdp=await context.newCDPSession(p);
  const finger=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  const g=p.locator('#ox-play'),push=pick('按牛字加力');
  const stage=(phase,i)=>p.locator(`#ox-play[data-ox-phase="${phase}"][data-ox-round="${i}"]`).waitFor({state:'attached'});
  await stage('ready',0);
  await p.evaluate(()=>window.oxSvg=document.querySelector('.ox-picture'));
  const opponents=[];
  for(let i=0;i<3;i++){
   await stage('ready',i);assert.equal(await g.getAttribute('data-ox-power'),'0.000');
   opponents.push(await p.locator('[data-ox-left]').innerHTML());
   await shot('01-round-'+i);
   if(i===1){
    const b=await push.boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.5;
    await finger('touchStart',{x,y,id:0});
    await p.waitForFunction(()=>Number(document.getElementById('ox-play').dataset.oxPower)>.55);
    await p.waitForFunction(()=>document.getElementById('ox-play').dataset.oxPhase==='pushback');
    await finger('touchEnd');
   }else{
    for(let j=0;j<5;j++)await push.tap();
   }
   await stage('pushback',i);
   assert.equal(await g.getAttribute('data-ox-power'),'1.000');
   assert.ok(await p.evaluate(()=>oxSvg===document.querySelector('.ox-picture')));
  }
  assert.equal(new Set(opponents).size,3);
  await stage('finish',2);
  await shot('02-finish');
  await tap('看看金色小牛');await voice('ended:know:niu.mp3');
  await tap('点小牛的角');await voice('ended:know:niujiao.mp3');
  await tap('拉开红布');await p.locator('.sun-written-sentence').waitFor();
  assert.equal(await p.locator('.sun-written-sentence').textContent(),'斗牛比赛开始了。');
  for(const [i,[word,clip]] of [['牛','niu'],['奶牛','nainiu'],['牛奶','niunai']].entries()){
   await voice('playing:read:'+clip+'.mp3');
   assert.ok(await pick('点麦克风跟读 '+word).isDisabled());
   await voice('ended:read:'+clip+'.mp3');
   await tap('点麦克风跟读 '+word);
   const ring=p.locator('#mic-progress');await ring.waitFor();
   const initial=Number(await ring.getAttribute('stroke-dashoffset'));
   await p.waitForFunction(initial=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>initial+24,initial);
   await p.locator('.read-finished').waitFor();
   assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
   if(i===1)assert.equal(await p.locator('[data-ox-bucket="cow"]').count(),1);
   if(i===2)assert.equal(await p.locator('[data-ox-bucket="cart"]').count(),1);
   await shot('03-farm-'+i);
  }
  for(const [i,list] of [['土','花','二','牛'],['牛','天','土','二'],['虫','日','牛','天'],['日','牛','大','二']].entries()){
   await p.waitForFunction(list=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===list.join(''),list);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'斗？':'？角');
   assert.equal(await p.locator('[data-ox-aboard]').count(),i);
   if(i===0){await tap('花');assert.match(await p.locator('#feedback').textContent(),/再听/);}
   await tap('牛');
   assert.equal(await p.locator('[data-ox-aboard]').count(),i+1);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'斗牛':'牛角');
  }
  await p.locator('.ox-ship-leave').waitFor();
  await shot('04-sail');
  const board=p.locator('#trace');await board.waitFor();
  for(const [i,name] of ['撇','横','横','竖'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await board.evaluate((svg,i)=>{
    const curve=svg.querySelectorAll('.outline')[i],len=curve.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:44},(_,k)=>{const q=curve.getPointAtLength(len*k/43),x=svg.createSVGPoint();x.x=q.x;x.y=q.y;
     const pt=x.matrixTransform(m);return {x:pt.x,y:pt.y,id:0};});
   },i);
   await finger('touchStart',points[0]); for(const pt of points.slice(1))await finger('touchMove',pt); await finger('touchEnd');
   if(i===2)await shot('05-trace');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();
  await voice('ended:win:ox-win.mp3');
  assert.equal(await p.locator('.two-win-banner b').count(),0);
  await p.locator('.two-airplane').waitFor();
  await shot('06-win');await tap('回到字卡地图');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.29')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS: Ox tap/hold, three rivals and reset, milk stages, 4 passengers/set sail, 4 traces and saved airplane; Soil stays locked');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
