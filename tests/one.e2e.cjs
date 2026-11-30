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
   [14,15,16,17,18,19,20,21,22].forEach(id=>{if(!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');});
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.oneMedia=[];
   HTMLMediaElement.prototype.play=function(){
    scene.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){
     ['playing','ended'].forEach(t=>this.addEventListener(t,()=>oneMedia.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));
     seen.add(this);
    }
    return play.call(this);
   };
  });
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const output=process.env.TEST_SCREENSHOTS;if(output)fs.mkdirSync(output,{recursive:true});
  const shot=async n=>{if(output)await p.screenshot({path:path.join(output,n+'.png')});};
  const pick=n=>p.getByRole('button',{name:n,exact:true}),tap=n=>pick(n).tap(),voice=label=>p.waitForFunction(label=>oneMedia.includes(label),label);
  assert.equal(await p.locator('#map-activity').textContent(),'下一关：帮三位顾客挑东西');
  await tap('继续学「一」');
  await p.locator('.big-intro').waitFor();
  assert.equal(await p.locator('.big-intro text').textContent(),'一');
  await voice('ended:intro:yi.mp3');
  await voice('playing:learn:one-guide.mp3');
  await p.emulateMedia({reducedMotion:'no-preference'});
  const g=p.locator('#one-shop');
  await p.evaluate(()=>window.oneShopArt=document.querySelector('.one-shop'));
  for(const [i,[target,wrong]] of [['浅棕短直棒','圆面包'],['深绿黄花黄瓜','浅绿大黄瓜'],['紫茄子','白萝卜']].entries()){
   await p.locator(`#one-shop[data-one-round="${i}"][data-one-phase=choose]`).waitFor({state:'attached'});
   await shot('01-bubble-'+i);
   await tap(wrong);
   await p.locator('#one-shop[data-one-phase=miss]').waitFor({state:'attached'});
   assert.match(await p.locator('.one-shop-hint').textContent(),/一模一样/);
   assert.equal(await g.getAttribute('data-one-round'),String(i));
   await tap(target);
   await p.locator('#one-shop[data-one-phase=pickup]').waitFor({state:'attached'});
   assert.equal(await p.locator('[data-one-floating]').locator('path,rect,ellipse').count()>0,true);
   await p.locator('#one-shop[data-one-phase=depart]').waitFor({state:'attached'});
   assert.equal(await p.locator('[data-cart-item]').isVisible(),true);
   assert.ok(await p.evaluate(()=>oneShopArt===document.querySelector('.one-shop')));
  }
  await tap('打开蓝色笔盒');
  await voice('ended:know:yi.mp3');
  await tap('点竹子');
  await voice('ended:know:yigen.mp3');
  await tap('点糖葫芦');
  await voice('ended:know:yichuan.mp3');
  await p.locator('.sun-written-sentence').waitFor();
  assert.equal(await p.locator('.sun-written-sentence').textContent(),'我有一串糖葫芦。');
  await shot('02-sentence');
  const prizes=[];
  for(const [i,[word,clip]] of [['一','yi'],['一个','yige'],['一辆','yiliang']].entries()){
   await voice('playing:read:'+clip+'.mp3');
   assert.ok(await pick('点麦克风跟读 '+word).isDisabled());
   await voice('ended:read:'+clip+'.mp3');
   await tap('点麦克风跟读 '+word);
   const ring=p.locator('#mic-progress');await ring.waitFor();
   const initial=Number(await ring.getAttribute('stroke-dashoffset'));
   await p.waitForFunction(initial=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>initial+24,initial);
   const prize=p.locator('.one-box-prize');await prize.waitFor();
   prizes.push(await prize.innerHTML());
   assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
   await shot('03-box-'+i);
  }
  assert.equal(new Set(prizes).size,3);
  const toys=[];
  for(const [i,list] of [['大','耳','一','下'],['耳','一','气','鸟'],['手','一','花','耳'],['花','一','下','上']].entries()){
   await p.waitForFunction(list=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===list.join(''),list);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'？串':'？根');
   if(i===0){await tap('下');assert.match(await p.locator('#feedback').textContent(),/再听/);}
   await tap('一');assert.match(await p.locator('#feedback').textContent(),/机器人/);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'一串':'一根');
   toys.push(await p.locator('.ear-reward').innerHTML());
   if(i===3){await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.ear-reward')).opacity)>.6);await shot('04-robot');}
  }
  assert.equal(toys[1],toys[2]);assert.equal(new Set(toys).size,3);
  const board=p.locator('#trace');await board.waitFor();
  const cdp=await context.newCDPSession(p);
  const finger=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  for(const [i,name] of ['横'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await board.evaluate((svg,i)=>{
    const curve=svg.querySelectorAll('.outline')[i],len=curve.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:44},(_,k)=>{const q=curve.getPointAtLength(len*k/43),x=svg.createSVGPoint();x.x=q.x;x.y=q.y;
     const pt=x.matrixTransform(m);return {x:pt.x,y:pt.y,id:0};});
   },i);
   await finger('touchStart',points[0]); for(const pt of points.slice(1))await finger('touchMove',pt); await finger('touchEnd');
   await shot('05-write');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();
  await shot('07-win');await tap('回到字卡地图');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.23')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS: One intro, 3 shop rounds with decoys and immutable scenery, recognition, 3 audio/ring gifts, 4 robot prizes, 1 stroke and save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
