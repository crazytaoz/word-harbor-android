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
   [14,15,16,17,18,19,20,21,22,23,24,25,26,27,29].forEach(id=>{if(!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');});
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.fourMedia=[];
   HTMLMediaElement.prototype.play=function(){
    scene.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){
     ['playing','ended'].forEach(t=>this.addEventListener(t,()=>fourMedia.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));
     seen.add(this);
    }
    return play.call(this);
   };
  });
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const output=process.env.TEST_SCREENSHOTS;if(output)fs.mkdirSync(output,{recursive:true});
  const shot=async n=>{if(output)await p.screenshot({path:path.join(output,n+'.png')});};
  const pick=n=>p.getByRole('button',{name:n,exact:true}),tap=n=>pick(n).tap(),voice=label=>p.waitForFunction(label=>fourMedia.includes(label),label);
  assert.equal(await p.locator('#map-activity').textContent(),'下一关：用小火车运四只木箱');
  assert.equal(await p.locator('[data-node="28"] button').count(),0);
  await tap('继续学「四」');await p.locator('.two-four-intro').waitFor();await voice('ended:intro:four-si.mp3');
  await voice('playing:learn:four-guide.mp3');
  await p.emulateMedia({reducedMotion:'no-preference'});
  const cdp=await context.newCDPSession(p);
  const finger=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  const g=p.locator('#four-rail');
  const phase=(now,n)=>p.locator(`#four-rail[data-four-phase="${now}"][data-four-cargo="${n}"]`).waitFor({state:'attached'});
  await phase('load',0);
  await p.evaluate(()=>window.fourSvg=document.querySelector('.four-picture'));
  await shot('01-tracks');
  for(let i=0;i<4;i++){
   await tap('收起第 '+(i+1)+' 只木箱');await phase('ride',i);
   await phase(i===3?'deposit':'load',i+1);
   assert.equal(await p.locator('[data-four-box][visibility=hidden]').count(),i+1);
   assert.ok(await p.evaluate(()=>fourSvg===document.querySelector('.four-picture')));
   await shot('02-cargo-'+(i+1));
  }
  await tap('把四箱送到收货台');await phase('finish',4);
  await tap('让火车沿四边开');await voice('ended:know:sibian.mp3');
  await tap('找四节车厢');await voice('ended:know:sijie.mp3');
  await tap('把四节车厢连起来');await p.locator('.sun-written-sentence').waitFor();
  assert.equal(await p.locator('.sun-written-sentence').textContent(),'小火车拉上了四节车厢。');
  await shot('03-know');
  for(const [i,[word,clip]] of [['四','four-si'],['四个','sige'],['四边','sibian']].entries()){
   await voice('playing:read:'+clip+'.mp3');
   assert.ok(await pick('点麦克风跟读 '+word).isDisabled());
   await voice('ended:read:'+clip+'.mp3');
   await tap('点麦克风跟读 '+word);
   const ring=p.locator('#mic-progress');await ring.waitFor();
   const initial=Number(await ring.getAttribute('stroke-dashoffset'));
   await p.waitForFunction(initial=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>initial+24,initial);
   await p.locator('.read-finished').waitFor();
   assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
   assert.equal(await p.locator('[data-four-cage]').getAttribute('data-four-cage'),i===2?'moving':'shaped');
   if(i===2)assert.equal(await p.locator('[data-four-bolt]').count(),0);
   await shot('04-cage-'+i);
  }
  for(const [i,list] of [['虫','土','四','三'],['天','花','气','四'],['一','四','大','三'],['天','牛','气','四']].entries()){
   await p.waitForFunction(list=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===list.join(''),list);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'？节':'？边');
   assert.equal(await p.locator('[data-four-received]').count(),i);
   if(i===0){await tap('虫');assert.match(await p.locator('#feedback').textContent(),/再听/);}
   await tap('四');assert.equal(await p.locator('[data-four-received]').count(),i+1);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'四节':'四边');
   if(i===3)await shot('05-gifts');
  }
  const board=p.locator('#trace');await board.waitFor();
  for(const [i,name] of ['竖','横折','撇','竖弯','横'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await board.evaluate((svg,i)=>{
    const curve=svg.querySelectorAll('.outline')[i],len=curve.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:44},(_,k)=>{const q=curve.getPointAtLength(len*k/43),x=svg.createSVGPoint();x.x=q.x;x.y=q.y;
     const pt=x.matrixTransform(m);return {x:pt.x,y:pt.y,id:0};});
   },i);
   await finger('touchStart',points[0]); for(const pt of points.slice(1))await finger('touchMove',pt); await finger('touchEnd');
   if(i===3)await shot('06-trace');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();
  await voice('ended:win:four-win.mp3');
  assert.equal(await p.locator('.two-win-banner b').textContent(),'★ +5');
  await p.locator('.two-airplane').waitFor();
  await shot('07-win');await tap('回到字卡地图');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.30')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS: Four track motion and 4 deliveries, rail-car recognition, 3 clips/rings, cage bolts and exit, 4 flying gifts, 5 traces, plus five/save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
