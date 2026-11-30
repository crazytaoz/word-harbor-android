const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try {
  const ctx=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true,reducedMotion:'reduce'});
  const p=await ctx.newPage(),requests=[],errors=[];
  p.on('request',r=>{if(!r.url().startsWith('file:'))requests.push(r.url());});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.addInitScript(()=>{
   [14,15,16,17,18].forEach(id=>{if(!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');});
   const seen=new WeakSet(),scenes=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.sunMedia=[];
   HTMLMediaElement.prototype.play=function(){
    scenes.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){
      ['playing','ended'].forEach(t=>this.addEventListener(t,()=>sunMedia.push([t,scenes.get(this),this.src.split('/').pop()].join(':'))));
      seen.add(this);
    }
    return play.call(this);
   };
  });
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const dir=process.env.TEST_SCREENSHOTS;
  if(dir)fs.mkdirSync(dir,{recursive:true});
  const shot=async n=>{if(dir)await p.screenshot({path:path.join(dir,n+'.png')});};
  const stage=p.locator('#stage'), pick=name=>p.getByRole('button',{name,exact:true}), tap=name=>pick(name).tap();
  const voice=label=>p.waitForFunction(label=>sunMedia.includes(label),label);
  assert.equal(await p.locator('#map-activity').textContent(),'下一关：追太阳');
  assert.equal(await p.locator('.map-walker').getAttribute('data-target'),'19');
  await tap('继续学「日」');
  assert.equal(await stage.getAttribute('data-lesson'),'19');
  await p.emulateMedia({reducedMotion:'no-preference'});
  const chase=p.locator('.sun-canyon'), go=pick('点日字让太阳往前跑');
  assert.equal(await chase.getAttribute('data-action'),'ready');
  await voice('playing:learn:sun-guide.mp3');
  await shot('01-sun-ready');
  await go.tap();
  await p.waitForFunction(()=>document.querySelector('.sun-canyon')?.dataset.action==='chase');
  assert.equal(await pick('点日字让太阳往前跑').count(),1);
  await p.waitForFunction(()=>Number(document.querySelector('.sun-race-track')?.getAttribute('aria-valuenow'))>=30);
  await go.tap();
  assert.ok(Number(await p.locator('[data-sun-layer=glow]').getAttribute('opacity'))>0);
  await shot('02-flames');
  await chase.and(p.locator('[data-action=finish]')).waitFor({timeout:26000});
  await shot('03-sun-finish');
  for(const label of ['拨开云朵','去海边看日出','让太阳升起来','打开星星礼盒','点生日蛋糕']){
   const button=pick(label);
   await p.waitForFunction(()=>Boolean(document.querySelector('[data-sun-know]:not([disabled])')),{},{timeout:14000});
   if(label==='打开星星礼盒')await shot('04-gift');
   await button.tap();
  }
  assert.equal(await p.locator('.sun-written-sentence').textContent(),'这个生日蛋糕真大呀！');
  await shot('05-cake');
  await voice('ended:know:sun-sentence.mp3');
  for(const [word,clip] of [['日','ri'],['日出','richu'],['日光','riguang']]){
   await voice('ended:read:'+clip+'.mp3');
   await tap('点麦克风跟读 '+word);
   const ring=p.locator('#mic-progress');
   await ring.waitFor();
   const start=Number(await ring.getAttribute('stroke-dashoffset'));
   await p.waitForFunction(offset=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>offset+22,start);
   if(word==='日光'){
    await shot('06-ring');
    await p.locator('.sun-brush').waitFor();
    await shot('07-brush');
   }
  }
  for(const [i,options] of [['个','目','日','人'],['手','耳','日','个'],['上','日','鸟','人'],['下','日','目','鸟']].entries()){
   await p.waitForFunction(items=>Array.from(document.querySelectorAll('.answer:not([disabled])'),b=>b.textContent).join('')===items.join(''),options);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'生？':'？出');
   if(i===0){await tap('个');assert.match(await p.locator('#feedback').textContent(),/再听/);}
   await tap('日');
   assert.match(await p.locator('#feedback').textContent(),/果汁来啦/);
   if(i===2)await shot('08-juice');
  }
  const board=p.locator('#trace');
  await board.waitFor();
  const cdp=await ctx.newCDPSession(p);
  const touch=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[{x:pt.x,y:pt.y,id:0}]:[]});
  for(const [i,name] of ['竖','横折','横','横'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await board.evaluate((svg,i)=>{
    const stroke=svg.querySelectorAll('.outline')[i],length=stroke.getTotalLength(),matrix=svg.getScreenCTM();
    return Array.from({length:41},(_,n)=>{
     const q=stroke.getPointAtLength(length*n/40),pt=svg.createSVGPoint();pt.x=q.x;pt.y=q.y;
     const o=pt.matrixTransform(matrix);return {x:o.x,y:o.y};
    });
   },i);
   await touch('touchStart',points[0]);for(const pt of points.slice(1))await touch('touchMove',pt);await touch('touchEnd');
   if(i===1){assert.equal(await board.locator('.outline.ink').count(),2);await shot('09-write');}
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();
  await shot('10-win');
  await tap('回到字卡地图');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.19')).done),true);
  if(!(await p.locator('#map-status-19').count()))await tap('看后面的汉字');
  assert.match(await p.locator('#map-status-19').textContent(),/已学/);
  assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
  console.log('PASS: Sun from map through chase and automatic recognition, interacting with cloud/sun/gift/cake, actual offline cue playback, normal-motion mic and arc, four juice questions, four touch strokes and save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
