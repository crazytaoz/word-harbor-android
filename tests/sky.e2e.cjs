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
   [14,15,16,17,18,19,20,21,22,23].forEach(id=>{if(!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');});
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.skyMedia=[];
   HTMLMediaElement.prototype.play=function(){
    scene.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){
     ['playing','ended'].forEach(t=>this.addEventListener(t,()=>skyMedia.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));
     seen.add(this);
    }
    return play.call(this);
   };
  });
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const output=process.env.TEST_SCREENSHOTS;if(output)fs.mkdirSync(output,{recursive:true});
  const shot=async n=>{if(output)await p.screenshot({path:path.join(output,n+'.png')});};
  const pick=n=>p.getByRole('button',{name:n,exact:true}),tap=n=>pick(n).tap(),voice=label=>p.waitForFunction(label=>skyMedia.includes(label),label);
  assert.equal(await p.locator('#map-activity').textContent(),'下一关：挑宝石补天空');
  await tap('继续学「天」');
  await p.locator('.big-intro').waitFor();
  assert.equal(await p.locator('.big-intro text').textContent(),'天');
  await voice('ended:intro:tian.mp3');
  await voice('playing:learn:sky-guide.mp3');
  await p.emulateMedia({reducedMotion:'no-preference'});
  const g=p.locator('#sky-repair'),wheel=p.locator('.sky-wheel-control');
  await p.evaluate(()=>window.originalSky=document.querySelector('.sky-learning'));
  await shot('01-opening');
  const cdp=await context.newCDPSession(p);
  const finger=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  const w=await wheel.boundingBox(),x=w.x+w.width*.22,y=w.y+w.height*.62;
  await finger('touchStart',{x,y,id:0}); await finger('touchMove',{x:x+w.width*.24,y,id:0}); await finger('touchEnd');
  assert.equal(await g.getAttribute('data-sky-color'),'0');
  const route=[[0,1],[1,2],[2,4],[4,3],[0,2],[1,4],[3,1],[2,5],[4,1],[0,4]];
  for(const [i,[color,slot]] of route.entries()){
   await p.locator(`#sky-repair[data-sky-phase=choose][data-sky-piece="${i}"]`).waitFor({state:'attached'});
   for(let n=0;n<5&&Number(await g.getAttribute('data-sky-color'))!==color;n++)await wheel.tap();
   assert.equal(await g.getAttribute('data-sky-color'),String(color));
   assert.equal(await p.locator('.sky-gem.glow').getAttribute('data-gem'),String(slot));
   if(!i){
    await p.locator('[data-gem="2"]').tap(); await p.locator('#sky-repair[data-sky-phase=miss]').waitFor({state:'attached'});
    assert.equal(await g.getAttribute('data-sky-piece'),'0');
   }
   await p.locator(`[data-gem="${slot}"]`).tap();
   await p.locator('#sky-repair[data-sky-phase=hand]').waitFor({state:'attached'});
   if(i===4)await shot('02-stone');
   assert.equal(await p.evaluate(()=>originalSky===document.querySelector('.sky-learning')),true);
  }
  await p.locator('#sky-repair[data-sky-phase=finish]').waitFor({state:'attached'});
  assert.equal(await g.getAttribute('data-sky-piece'),'10');
  await shot('03-complete');
  await voice('ended:know:tian.mp3');
  await tap('点宝石上的「天」');
  await voice('ended:know:tiankong.mp3');
  await tap('点太阳旁的云');
  await voice('ended:know:yintian.mp3');
  await tap('点中间的灰云');
  await p.locator('.sun-written-sentence').waitFor();
  assert.equal(await p.locator('.sun-written-sentence').textContent(),'天空中下起了小雨。');
  assert.equal(await p.locator('.sky-rain-drop').count(),30);
  await shot('04-ant-rain');
  for(const [i,[word,clip]] of [['天','tian'],['雨天','yutian'],['雪天','xuetian']].entries()){
   await voice('playing:read:'+clip+'.mp3');
   assert.ok(await pick('点麦克风跟读 '+word).isDisabled());
   await voice('ended:read:'+clip+'.mp3');
   await tap('点麦克风跟读 '+word);
   const ring=p.locator('#mic-progress');await ring.waitFor();
   const initial=Number(await ring.getAttribute('stroke-dashoffset'));
   await p.waitForFunction(initial=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>initial+24,initial);
   await p.locator('.sky-robot-jump').waitFor();
   const particles=i===0?'.sky-weather-cloud':i===1?'.sky-rain-drop':'.sky-flake';
   assert.ok(await p.locator(particles).count()>0);
   assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
   await shot('05-weather-'+i);
  }
  for(const [i,list] of [['天','花','气','一'],['耳','日','一','天'],['手','天','下','气'],['下','手','天','目']].entries()){
   await p.waitForFunction(list=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===list.join(''),list);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'阴？':'？空');
   if(i===0){await tap('一');assert.match(await p.locator('#feedback').textContent(),/再听/);}
   await tap('天');
   assert.match(await p.locator('#feedback').textContent(),/果汁/);
   await p.locator('.down-stream').waitFor();
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'阴天':'天空');
   if(i===3)await shot('06-juice');
  }
  const board=p.locator('#trace');await board.waitFor();
  for(const [i,name] of ['横','横','撇','捺'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await board.evaluate((svg,i)=>{
    const curve=svg.querySelectorAll('.outline')[i],len=curve.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:44},(_,k)=>{const q=curve.getPointAtLength(len*k/43),x=svg.createSVGPoint();x.x=q.x;x.y=q.y;
     const pt=x.matrixTransform(m);return {x:pt.x,y:pt.y,id:0};});
   },i);
   await finger('touchStart',points[0]); for(const pt of points.slice(1))await finger('touchMove',pt); await finger('touchEnd');
   if(i===2)await shot('07-trace');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();
  await shot('08-win');await tap('回到字卡地图');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.24')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS: Sky touch turn, 10 guided stones, weather recognition and 3 cues with ring, 4 juice questions, 4 strokes/save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
