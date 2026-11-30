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
   [14,15,16,17,18,19,20,21,22,23,24,25,26,27,29,30,31].forEach(id=>{if(!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');});
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.footMedia=[];
   HTMLMediaElement.prototype.play=function(){
    scene.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){
     ['playing','ended'].forEach(t=>this.addEventListener(t,()=>footMedia.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));
     seen.add(this);
    }
    return play.call(this);
   };
  });
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const output=process.env.TEST_SCREENSHOTS;if(output)fs.mkdirSync(output,{recursive:true});
  const shot=async n=>{if(output)await p.screenshot({path:path.join(output,n+'.png')});};
  const pick=n=>p.getByRole('button',{name:n,exact:true}),tap=n=>pick(n).tap(),voice=label=>p.waitForFunction(label=>footMedia.includes(label),label);
  assert.equal(await p.locator('#map-activity').textContent(),'下一关：踢进滚到黄圈的足球');
  assert.equal(await p.locator('[data-node="28"] button').count(),0);
  await tap('继续学「足」');await p.locator('.two-foot-intro').waitFor();await voice('ended:intro:foot-zu.mp3');
  await voice('playing:learn:foot-guide.mp3');await p.emulateMedia({reducedMotion:'no-preference'});
  const cdp=await context.newCDPSession(p);
  const finger=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  const g=p.locator('#foot-kicker'),kick='踢足球';
  await p.locator('#foot-kicker[data-foot-phase="idle"]').waitFor({state:'attached'});
  await p.evaluate(()=>window.footSvg=document.querySelector('.foot-picture'));
  assert.equal(await g.getAttribute('data-foot-score'),'0');
  await shot('01-field');await tap(kick);
  assert.equal(await g.getAttribute('data-foot-score'),'1');
  await p.waitForFunction(()=>{const x=document.querySelector('#foot-kicker').dataset;return x.footReady==='yes'&&x.footTarget==='ball';});
  await tap(kick);assert.equal(await g.getAttribute('data-foot-score'),'2');
  assert.ok(await p.evaluate(()=>footSvg===document.querySelector('.foot-picture')));
  await shot('02-goal');
  await p.waitForFunction(()=>{const x=document.querySelector('#foot-kicker').dataset;return x.footReady==='yes'&&x.footTarget==='spike';});
  await tap(kick);assert.equal(await g.getAttribute('data-foot-score'),'2');
  await p.waitForFunction(()=>{const x=document.querySelector('#foot-kicker').dataset;return x.footReady==='yes'&&x.footTarget==='large';});
  await tap(kick);assert.equal(await g.getAttribute('data-foot-score'),'3');
  await p.locator('#foot-kicker[data-foot-phase="finish"]').waitFor({state:'attached'});
  await shot('03-timed-finish');
  await tap('点脚认识足');await voice('ended:know:foot-zu.mp3');
  await tap('点足球');await voice('ended:know:zuqiu.mp3');
  await tap('抱起足球');await voice('ended:know:manzu.mp3');
  await tap('请男孩踢球');await p.locator('.sun-written-sentence').waitFor();
  assert.equal(await p.locator('.sun-written-sentence').textContent(),'我喜欢踢足球。');
  await shot('04-recognize');
  for(const [i,[word,clip]] of [['足','foot-zu'],['足球','zuqiu'],['满足','manzu']].entries()){
   await voice('playing:read:'+clip+'.mp3');
   assert.ok(await pick('点麦克风跟读 '+word).isDisabled());
   await voice('ended:read:'+clip+'.mp3');
   await tap('点麦克风跟读 '+word);
   const ring=p.locator('#mic-progress');await ring.waitFor();
   const initial=Number(await ring.getAttribute('stroke-dashoffset'));
   await p.waitForFunction(initial=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>initial+24,initial);
   await p.locator('.read-finished').waitFor();
   assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
   assert.equal(await p.locator('[data-foot-juggle]').getAttribute('data-foot-juggle'),String(i));
   await shot('05-plaza-'+i);
  }
  for(const [i,list] of [['二','气','虫','足'],['天','马','一','足'],['足','虫','二','三'],['四','土','足','虫']].entries()){
   await p.waitForFunction(list=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===list.join(''),list);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'满？':'？球');
   assert.equal(await p.locator('[data-foot-boarded]').count(),i);
   if(i===0){await tap('二');assert.match(await p.locator('#feedback').textContent(),/再听/);}
   await tap('足');assert.equal(await p.locator('[data-foot-boarded]').count(),i+1);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'满足':'足球');
   if(i===3)await shot('06-tractor');
  }
  const board=p.locator('#trace');await board.waitFor();
  for(const [i,name] of ['竖','横折','横','竖','横','撇','捺'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await board.evaluate((svg,i)=>{
    const curve=svg.querySelectorAll('.outline')[i],len=curve.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:44},(_,k)=>{const q=curve.getPointAtLength(len*k/43),x=svg.createSVGPoint();x.x=q.x;x.y=q.y;
     const pt=x.matrixTransform(m);return {x:pt.x,y:pt.y,id:0};});
   },i);
   await finger('touchStart',points[0]); for(const pt of points.slice(1))await finger('touchMove',pt); await finger('touchEnd');
   if(i===5)await shot('07-trace');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();
  await voice('ended:win:foot-win.mp3');
  assert.equal(await p.locator('.two-win-banner b').textContent(),'★ +5');
  await p.locator('.two-airplane').waitFor();
  await shot('08-win');await tap('回到字卡地图');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.32')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS Foot: timed real goals, spike no loss, large soccer, 3 voiced rings, four animals aboard, seven traces and save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
