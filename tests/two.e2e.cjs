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
   [14,15,16,17,18,19,20,21,22,23,24,25].forEach(id=>{if(!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');});
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.twoMedia=[];
   HTMLMediaElement.prototype.play=function(){
    scene.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){
     ['playing','ended'].forEach(t=>this.addEventListener(t,()=>twoMedia.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));
     seen.add(this);
    }
    return play.call(this);
   };
  });
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const output=process.env.TEST_SCREENSHOTS;if(output)fs.mkdirSync(output,{recursive:true});
  const shot=async n=>{if(output)await p.screenshot({path:path.join(output,n+'.png')});};
  const pick=n=>p.getByRole('button',{name:n,exact:true}),tap=n=>pick(n).tap(),voice=label=>p.waitForFunction(label=>twoMedia.includes(label),label);
  assert.equal(await p.locator('#map-activity').textContent(),'下一关：推两道横杆做甜筒');
  await tap('继续学「二」');await p.locator('.two-intro').waitFor();await voice('ended:intro:two-er.mp3');
  await voice('playing:learn:two-guide.mp3');
  await p.emulateMedia({reducedMotion:'no-preference'});
  const cdp=await context.newCDPSession(p);
  const finger=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  const g=p.locator('#two-cream'),short=pick('推上面短横'),long=pick('推下面长横'),take=pick('把甜筒给客人');
  const stage=(phase,guest)=>p.locator(`#two-cream[data-two-phase="${phase}"][data-two-guest="${guest}"]`).waitFor({state:'attached'});
  await p.evaluate(()=>window.twoSvg=document.querySelector('.two-learn'));
  await shot('01-machine');
  let theft=0;
  for(let i=0;i<3;i++){
   for(let j=0;j<(i===2?2:1);j++){
    await stage('short',i);
    assert.ok(await long.isDisabled());
    if(i===0){
      const b=await short.boundingBox(),x=b.x+b.width*.20,y=b.y+b.height*.52;
      await finger('touchStart',{x,y,id:0});await finger('touchMove',{x:x+41,y,id:0});await finger('touchEnd');
    }else await short.tap();
    await stage('long',i);assert.ok(await short.isDisabled());
    await long.tap();
    if(i===2&&j===0){
      await stage('steal',i);assert.ok(await take.isDisabled());assert.ok(await p.locator('[data-two-ufo] path').count()>0);
      await p.waitForFunction(()=>document.querySelector('[data-two-ufo]').getAttribute('transform')==='translate(567 183)');
      await shot('02-ufo');theft++;
    }else{
      await stage('serve',i);assert.equal(await g.getAttribute('data-two-stolen'),i===2?'yes':'no');
      if(i===2)await shot('03-remake');
      assert.ok(await p.evaluate(()=>twoSvg===document.querySelector('.two-learn')));
      await take.tap();
    }
   }
  }
  assert.equal(theft,1);
  await tap('打开宝箱');await voice('ended:know:two-er.mp3');
  await tap('再开宝箱看月历');await voice('ended:know:eryue.mp3');
  await tap('打开宝箱找二胡');await voice('ended:know:erhu.mp3');
  await p.locator('.sun-written-sentence').waitFor();
  assert.equal(await p.locator('.sun-written-sentence').textContent(),'二胡的声音真好听。');
  await shot('04-erhu');
  for(const [i,[word,clip]] of [['二','two-er'],['二月','eryue'],['第二','dier']].entries()){
   await voice('playing:read:'+clip+'.mp3');
   assert.ok(await pick('点麦克风跟读 '+word).isDisabled());
   assert.equal(await p.locator('[data-two-pair]').count(),[0,1,3][i]);
   await voice('ended:read:'+clip+'.mp3');
   await tap('点麦克风跟读 '+word);
   const ring=p.locator('#mic-progress');await ring.waitFor();
   const initial=Number(await ring.getAttribute('stroke-dashoffset'));
   await p.waitForFunction(initial=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>initial+24,initial);
   await p.locator('.read-finished').waitFor();
   assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
   assert.equal(await p.locator('[data-two-pair]').count(),[1,3,4][i]);
   await shot('05-chop-'+i);
  }
  for(const [i,list] of [['手','大','天','二'],['天','鸟','二','一'],['二','一','日','大'],['大','气','二','日']].entries()){
   await p.waitForFunction(list=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===list.join(''),list);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'？胡':'？月');
   if(i===0){await tap('手');assert.match(await p.locator('#feedback').textContent(),/再听/);}
   await tap('二');await p.locator('.down-stream').waitFor();
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'二胡':'二月');
   if(i===3)await shot('06-juice');
  }
  const board=p.locator('#trace');await board.waitFor();
  for(const [i,name] of ['横','横'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await board.evaluate((svg,i)=>{
    const curve=svg.querySelectorAll('.outline')[i],len=curve.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:44},(_,k)=>{const q=curve.getPointAtLength(len*k/43),x=svg.createSVGPoint();x.x=q.x;x.y=q.y;
     const pt=x.matrixTransform(m);return {x:pt.x,y:pt.y,id:0};});
   },i);
   await finger('touchStart',points[0]); for(const pt of points.slice(1))await finger('touchMove',pt); await finger('touchEnd');
   if(i===0)await shot('07-trace');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();
  await voice('ended:win:two-win.mp3');
  assert.equal(await p.locator('.two-win-banner b').textContent(),'★ +3');
  await p.locator('.two-airplane').waitFor();
  await shot('08-win');await tap('回到字卡地图');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.26')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS: Two real swipe/taps, 3 orders and one stolen cone remake, chest/erhu, 1+2+1 chopstick pairs, 4 questions, 2 traces and airplane/save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
