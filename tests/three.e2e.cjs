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
   [14,15,16,17,18,19,20,21,22,23,24,25,26].forEach(id=>{if(!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');});
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.threeMedia=[];
   HTMLMediaElement.prototype.play=function(){
    scene.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){
     ['playing','ended'].forEach(t=>this.addEventListener(t,()=>threeMedia.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));
     seen.add(this);
    }
    return play.call(this);
   };
  });
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const output=process.env.TEST_SCREENSHOTS;if(output)fs.mkdirSync(output,{recursive:true});
  const shot=async n=>{if(output)await p.screenshot({path:path.join(output,n+'.png')});};
  const pick=n=>p.getByRole('button',{name:n,exact:true}),tap=n=>pick(n).tap(),voice=label=>p.waitForFunction(label=>threeMedia.includes(label),label);
  assert.equal(await p.locator('#map-activity').textContent(),'下一关：踩三组草阶修弹簧机器人');
  await tap('继续学「三」');await p.locator('.two-intro').waitFor();await voice('ended:intro:three-san.mp3');
  await voice('playing:learn:three-guide.mp3');
  await p.emulateMedia({reducedMotion:'no-preference'});
  const cdp=await context.newCDPSession(p);
  const finger=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  const g=p.locator('#three-jump'),leap=pick('跳上一道横');
  const stage=(phase,group,steps)=>p.locator(`#three-jump[data-three-phase="${phase}"][data-three-group="${group}"]${steps===undefined?'':'[data-three-steps="'+steps+'"]'}`).waitFor({state:'attached'});
  await p.evaluate(()=>window.threeSvg=document.querySelector('.three-picture'));
  await shot('01-stairs');
  for(let i=0;i<3;i++){
   for(let j=0;j<3;j++){
    await stage('ready',i,j);
    assert.equal(await p.locator('[data-three-row].lit').count(),j);
    assert.equal(await p.locator('[data-three-spring]').count(),i===2?3:1);
    if(i===0&&j===0){
      const b=await leap.boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.7;
      await finger('touchStart',{x,y,id:0});await finger('touchMove',{x,y:y-45,id:0});await finger('touchEnd');
    }else await leap.tap();
    await stage('jump',i,j);
   }
   await stage(['red','blue','repair'][i],i,3);
   assert.ok(await p.evaluate(()=>threeSvg===document.querySelector('.three-picture')));
   if(i===0){assert.ok(await p.locator('[data-three-bubble] path').count()>0);await p.waitForFunction(()=>document.querySelector('[data-three-bubble]').getAttribute('opacity')==='1');await shot('02-red');}
   if(i===1)await shot('03-blue');
  }
  await p.locator('#three-jump[data-three-parts="3"]').waitFor({state:'attached'});
  await shot('04-repair');
  await tap('跳上三道草阶');await voice('ended:know:sanci.mp3');
  await tap('打开红礼盒');await voice('ended:know:sangen.mp3');
  await tap('捧起蛋糕');await p.locator('.sun-written-sentence').waitFor();
  assert.equal(await p.locator('.sun-written-sentence').textContent(),'今年我三岁了。');
  await shot('05-cake');
  for(const [i,[word,clip]] of [['三','three-san'],['三角','sanjiao'],['三个','sange']].entries()){
   await voice('playing:read:'+clip+'.mp3');
   assert.ok(await pick('点麦克风跟读 '+word).isDisabled());
   assert.equal(await p.locator('[data-three-formation]').getAttribute('data-three-formation'),String(i));
   await voice('ended:read:'+clip+'.mp3');
   await tap('点麦克风跟读 '+word);
   const ring=p.locator('#mic-progress');await ring.waitFor();
   const initial=Number(await ring.getAttribute('stroke-dashoffset'));
   await p.waitForFunction(initial=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>initial+24,initial);
   await p.locator('.read-finished').waitFor();
   assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
   assert.equal(await p.locator('[data-three-formation]').getAttribute('data-three-formation'),String(i+1));
   assert.equal(await p.locator('.three-forming').count(),3);
   await p.waitForTimeout(880);
   await shot('06-formation-'+i);
  }
  const prizes=[];
  for(const [i,list] of [['日','三','一','虫'],['二','一','虫','三'],['虫','三','鸟','手'],['一','三','手','鸟']].entries()){
   await p.waitForFunction(list=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===list.join(''),list);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'？根':'？级');
   if(i===0){await tap('一');assert.match(await p.locator('#feedback').textContent(),/再听/);}
   await tap('三');await p.locator('.ear-reward').waitFor();
   prizes.push(await p.locator('.ear-reward').innerHTML());
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'三根':'三级');
   if(i===3)await shot('07-robot');
  }
  assert.equal(prizes[2],prizes[3]);assert.equal(new Set(prizes).size,3);
  const board=p.locator('#trace');await board.waitFor();
  for(const [i,name] of ['横','横','横'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await board.evaluate((svg,i)=>{
    const curve=svg.querySelectorAll('.outline')[i],len=curve.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:44},(_,k)=>{const q=curve.getPointAtLength(len*k/43),x=svg.createSVGPoint();x.x=q.x;x.y=q.y;
     const pt=x.matrixTransform(m);return {x:pt.x,y:pt.y,id:0};});
   },i);
   await finger('touchStart',points[0]); for(const pt of points.slice(1))await finger('touchMove',pt); await finger('touchEnd');
   if(i===1)await shot('08-trace');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();
  await voice('ended:win:three-win.mp3');
  assert.equal(await p.locator('.two-win-banner b').textContent(),'★ +2');
  await p.locator('.two-airplane').waitFor();
  await shot('09-win');await tap('回到字卡地图');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.27')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS: Three real swipe/taps, 9 stairs, 2 gifts, stable SVG/3 springs/repair, 3 formations, 4 prizes, 3 traces and airplane/save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
