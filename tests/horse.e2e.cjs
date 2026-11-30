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
   [14,15,16,17,18,19,20,21,22,23,24,25,26,27,29,30].forEach(id=>{if(!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');});
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.horseMedia=[];
   HTMLMediaElement.prototype.play=function(){
    scene.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){
     ['playing','ended'].forEach(t=>this.addEventListener(t,()=>horseMedia.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));
     seen.add(this);
    }
    return play.call(this);
   };
  });
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const output=process.env.TEST_SCREENSHOTS;if(output)fs.mkdirSync(output,{recursive:true});
  const shot=async n=>{if(output)await p.screenshot({path:path.join(output,n+'.png')});};
  const pick=n=>p.getByRole('button',{name:n,exact:true}),tap=n=>pick(n).tap(),voice=label=>p.waitForFunction(label=>horseMedia.includes(label),label);
  assert.equal(await p.locator('#map-activity').textContent(),'下一关：帮白色小马越过障碍');
  assert.equal(await p.locator('[data-node="28"] button').count(),0);
  await tap('继续学「马」');await p.locator('.two-horse-intro').waitFor();await voice('ended:intro:horse-ma.mp3');
  await voice('playing:learn:horse-guide.mp3');await p.emulateMedia({reducedMotion:'no-preference'});
  const cdp=await context.newCDPSession(p);
  const finger=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  const g=p.locator('#horse-race');
  await p.locator('#horse-race[data-horse-phase="idle"]').waitFor({state:'attached'});
  await p.evaluate(()=>window.horseSvg=document.querySelector('.horse-picture'));
  assert.equal(await g.getAttribute('data-horse-hearts'),'5');
  await shot('01-race');await tap('开始跑马');
  await p.waitForFunction(()=>document.getElementById('horse-race').dataset.horseHits==='1');
  assert.equal(await g.getAttribute('data-horse-hearts'),'4');
  for(let i=1;i<9;i++){
   await p.waitForFunction(i=>{
    const s=document.getElementById('horse-race').dataset;
    return Number(s.horseNext)===i&&Number(s.horseGap)<103&&Number(s.horseGap)>66;
   },i);
   await tap('让小马跳');
   await p.waitForFunction(i=>Number(document.getElementById('horse-race').dataset.horseNext)>i,i);
   assert.equal(await g.getAttribute('data-horse-hearts'),'4');
   assert.ok(await p.evaluate(()=>horseSvg===document.querySelector('.horse-picture')));
   if(i===2)await shot('02-jump');
  }
  await p.locator('#horse-race[data-horse-phase="finish"]').waitFor({state:'attached'});
  await shot('03-finish');
  await tap('请骑手上马');await voice('ended:know:qima.mp3');
  await tap('连上南瓜马车');await voice('ended:know:mache.mp3');
  await tap('请小马拉车出发');await p.locator('.sun-written-sentence').waitFor();
  assert.equal(await p.locator('.sun-written-sentence').textContent(),'马车跑得好快呀！');
  await shot('04-carriage');
  for(const [i,[word,clip]] of [['马','horse-ma'],['小马','xiaoma'],['白马','baima']].entries()){
   await voice('playing:read:'+clip+'.mp3');
   assert.ok(await pick('点麦克风跟读 '+word).isDisabled());
   await voice('ended:read:'+clip+'.mp3');
   await tap('点麦克风跟读 '+word);
   const ring=p.locator('#mic-progress');await ring.waitFor();
   const initial=Number(await ring.getAttribute('stroke-dashoffset'));
   await p.waitForFunction(initial=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>initial+24,initial);
   await p.locator('.read-finished').waitFor();
   assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
   assert.equal(await p.locator('[data-horse-stone]').count(),3);
   assert.equal(await p.locator('[data-horse-crossing]').getAttribute('data-horse-crossing'),String(i+1));
   if(i===2)await p.locator('.horse-double-cross').waitFor();
   await shot('05-river-'+i);
  }
  for(const [i,list] of [['一','马','天','气'],['花','马','二','牛'],['花','虫','马','一'],['花','四','马','天']].entries()){
   await p.waitForFunction(list=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===list.join(''),list);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'？车':'骑？');
   assert.equal(await p.locator('[data-horse-picked]').count(),i);
   if(i===0){await tap('一');assert.match(await p.locator('#feedback').textContent(),/再听/);}
   await tap('马');assert.equal(await p.locator('[data-horse-picked]').count(),i+1);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'马车':'骑马');
   if(i===3)await shot('06-orchard');
  }
  const board=p.locator('#trace');await board.waitFor();
  for(const [i,name] of ['横折','竖折折钩','横'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await board.evaluate((svg,i)=>{
    const curve=svg.querySelectorAll('.outline')[i],len=curve.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:44},(_,k)=>{const q=curve.getPointAtLength(len*k/43),x=svg.createSVGPoint();x.x=q.x;x.y=q.y;
     const pt=x.matrixTransform(m);return {x:pt.x,y:pt.y,id:0};});
   },i);
   await finger('touchStart',points[0]); for(const pt of points.slice(1))await finger('touchMove',pt); await finger('touchEnd');
   if(i===1)await shot('07-trace');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();
  await voice('ended:win:horse-win.mp3');
  assert.equal(await p.locator('.two-win-banner b').textContent(),'★ +5');
  await p.locator('.two-airplane').waitFor();
  await shot('08-win');await tap('回到字卡地图');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.31')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS: Horse real running/jump and one heart loss, 3 crossings and cue endings, 4 orchard picks, 3 traces, +5 and save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
