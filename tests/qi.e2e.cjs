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
   [14,15,16,17,18,19,20,21].forEach(id=>{if(!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');});
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.qiMedia=[];
   HTMLMediaElement.prototype.play=function(){
    scene.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){
     ['playing','ended'].forEach(t=>this.addEventListener(t,()=>qiMedia.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));
     seen.add(this);
    }
    return play.call(this);
   };
  });
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const output=process.env.TEST_SCREENSHOTS;if(output)fs.mkdirSync(output,{recursive:true});
  const shot=async n=>{if(output)await p.screenshot({path:path.join(output,n+'.png')});};
  const pick=n=>p.getByRole('button',{name:n,exact:true}),tap=n=>pick(n).tap(),voice=label=>p.waitForFunction(label=>qiMedia.includes(label),label);
  assert.equal(await p.locator('#map-activity').textContent(),'下一关：给汽车轮胎打气');
  await tap('继续学「气」');
  await voice('playing:learn:qi-guide.mp3');
  await p.emulateMedia({reducedMotion:'no-preference'});
  const g=p.locator('.qi-garage'),pump=pick('按蓝色气筒给车胎打气');
  await p.evaluate(()=>window.qiGarage=document.querySelector('.qi-garage'));
  for(let car=0;car<2;car++){
   for(let tire=0;tire<2;tire++){
    await p.locator(`.qi-garage[data-car="${car}"][data-tire="${tire}"][data-phase=pump]`).waitFor();
    assert.equal(await g.getAttribute('data-filled'),tire===0?'0':'1');
    for(let n=1;n<=3;n++){
     await pump.tap();
     assert.equal(await g.getAttribute('data-pressure'),String(n));
     assert.ok(await p.evaluate(()=>qiGarage===document.querySelector('.qi-garage')));
     if(n===3){await shot('01-inflate-'+car+'-'+tire);assert.equal(await g.getAttribute('data-filled'),tire===0?'1':'3');}
    }
   }
  }
  await tap('点粉色气筒');
  await voice('ended:know:daqi.mp3');
  await tap('点热气球的脸');
  await p.getByText('气球皱起眉头，生气啦。',{exact:true}).waitFor();
  await shot('02-balloon-angry');
  await p.locator('.sun-written-sentence').waitFor();
  assert.equal(await p.locator('.sun-written-sentence').textContent(),'热气球飞上天了。');
  await shot('03-balloon-rises');
  const castles=[];
  for(const [i,[word,clip]] of [['气','qi'],['充气','chongqi'],['气球','qiqiu']].entries()){
   await voice('ended:read:'+clip+'.mp3');
   await tap('点麦克风跟读 '+word);
   const ring=p.locator('#mic-progress');await ring.waitFor();
   const initial=Number(await ring.getAttribute('stroke-dashoffset'));
   await p.waitForFunction(initial=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>initial+24,initial);
   const castle=p.locator('.qi-castle-animate');await castle.waitFor();
   castles.push(await castle.evaluate(el=>Number(el.querySelector('[transform^="scale(1 "]').getAttribute('transform').slice(8,-1))));
   await shot('04-castle-'+i);
  }
  assert.ok(castles[0]<castles[1]&&castles[1]<castles[2]);
  const prize=[];
  for(const [i,list] of [['气','耳','手','个'],['个','日','下','气'],['花','气','鸟','手'],['日','耳','手','气']].entries()){
   await p.waitForFunction(list=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===list.join(''),list);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'生？':'打？');
   if(i===0){await tap('手');assert.match(await p.locator('#feedback').textContent(),/再听/);}
   await tap('气');assert.match(await p.locator('#feedback').textContent(),/机器人/);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'生气':'打气');
   prize.push(await p.locator('.ear-reward').innerHTML());
   if(i===3){await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.ear-reward')).opacity)>.6);await shot('05-robot');}
  }
  assert.equal(prize[1],prize[3]);assert.notEqual(prize[0],prize[1]);assert.notEqual(prize[1],prize[2]);
  const board=p.locator('#trace');await board.waitFor();
  const cdp=await context.newCDPSession(p);
  const finger=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  for(const [i,name] of ['撇','横','横','横斜钩'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await board.evaluate((svg,i)=>{
    const curve=svg.querySelectorAll('.outline')[i],len=curve.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:44},(_,k)=>{const q=curve.getPointAtLength(len*k/43),x=svg.createSVGPoint();x.x=q.x;x.y=q.y;
     const pt=x.matrixTransform(m);return {x:pt.x,y:pt.y,id:0};});
   },i);
   await finger('touchStart',points[0]); for(const pt of points.slice(1))await finger('touchMove',pt); await finger('touchEnd');
   if(i===2)await shot('06-write');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();
  await shot('07-win');await tap('回到字卡地图');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.22')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS: Qi two cars, four tires and immutable scenery, balloon touch, castle growth, robot prizes, four strokes and save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
