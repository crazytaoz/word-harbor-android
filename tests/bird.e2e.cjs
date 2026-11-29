const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const ctx=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true,reducedMotion:"reduce"});
  const p=await ctx.newPage(),network=[],errors=[];
  p.on('request',r=>{if(!r.url().startsWith('file:'))network.push(r.url());});
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.addInitScript(()=>{
   [14,15,16,17].forEach(id=>{if(!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');});
   const seen=new WeakSet(),started=new WeakMap(),original=HTMLMediaElement.prototype.play;
   window.birdMedia=[];
   HTMLMediaElement.prototype.play=function(){
    started.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){
     ['playing','ended'].forEach(type=>this.addEventListener(type,()=>birdMedia.push([type,started.get(this),this.src.split('/').pop()])));
     seen.add(this);
    }
    return original.call(this);
   };
  });
  await p.goto(pathToFileURL(path.join(__dirname,'../app/assets/index.html')).href);
  const output=process.env.TEST_SCREENSHOTS;
  if(output)fs.mkdirSync(output,{recursive:true});
  const shot=async n=>{if(output)await p.screenshot({path:path.join(output,n+'.png')});};
  const tap=label=>p.getByRole('button',{name:label,exact:true}).tap();
  const stage=p.locator('#stage');
  for(const id of [16,17])assert.equal(await p.locator('#map-status-'+id).textContent(),'✓ 已学');
  assert.equal(await p.locator('.map-walker').getAttribute('data-target'),'18');
  const activity=p.getByText('下一关：啄木鸟找虫',{exact:true});
  assert(await activity.isVisible(),'The recommended activity is visible, not a hidden badge');
  assert.equal(await p.locator('#map-status-18').textContent(),'未学');
  await tap('继续学「鸟」');
  assert.equal(await stage.getAttribute('data-lesson'),'18');
  assert.equal(await stage.getAttribute('data-scene'),'learn');
  await p.waitForFunction(()=>birdMedia.some(a=>a.join('/')==='playing/learn/bird-learn.mp3'));
  await shot('01-forest');
  for(let i=0;i<5;i++){
   assert.equal(await p.locator('.bird-count').textContent(),i+' / 5');
   for(let j=0;j<2;j++)await tap('点亮圈请啄木鸟啄树');
   const worm=p.getByRole('button',{name:'点探出头的小虫',exact:true});
   await worm.waitFor();
   if(i===3)await shot('02-two-holes');
   await worm.tap();
   if(i<4)await p.getByRole('button',{name:'点亮圈请啄木鸟啄树',exact:true}).waitFor();
  }
  await p.waitForSelector('.recognize-sentence');
  assert.match(await p.locator('.recognize-words').textContent(),/小鸟\s*鸟蛋/);
  assert.equal(await p.locator('.recognize-sentence').textContent(),'小鸟破壳而出了。');
  await shot('03-recognize');
  await p.emulateMedia({reducedMotion:'no-preference'});
  for(const [i,word] of ['鸟','小鸟','鸟窝'].entries()){
   const mic=p.getByRole('button',{name:'点麦克风跟读 '+word,exact:true});
   await p.waitForSelector('button[data-mic]:not(:disabled)',{timeout:20000});
   assert(await mic.isEnabled());
   const cues=await p.evaluate(()=>birdMedia.filter(a=>a[0]==='ended'&&a[1]==='read'&&a[2]!=='read.mp3').map(a=>a[2]));
   assert.deepEqual(cues,['niao.mp3','xiaoniao.mp3','niaowo.mp3'].slice(0,i+1));
   if(i===0){
    const reading=await mic.evaluate(async button=>{
     const art=button.querySelector('.mic-art');
     const snap=()=>{
      const {x,y,width,height}=button.getBoundingClientRect();
      return {box:[x,y,width,height],hit:document.elementFromPoint(x+width/2,y+height/2)===button,art:getComputedStyle(art).transform};
     };
     const first=snap();
     await new Promise(resolve=>setTimeout(resolve,190));
     return {first,last:snap()};
    });
    assert.deepEqual(reading.first.box,reading.last.box,'The microphone touch area stays still');
    assert.ok(reading.first.hit&&reading.last.hit,'Microphone art does not intercept touches');
    assert.notEqual(reading.first.art,reading.last.art,'Decorative microphone remains animated at normal motion');
   }
   await mic.tap();
   await p.locator('#mic-progress').waitFor();
   if(i===0){
    const ring=p.locator('.mic-countdown'),arc=p.locator('#mic-progress');
    const first=await ring.boundingBox(),initial=Number(await arc.getAttribute('stroke-dashoffset'));
    await p.waitForFunction(offset=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>offset+5,initial);
    assert.deepEqual(await ring.boundingBox(),first,'Countdown ring remains fixed while the arc shrinks');
   }
   if(word==='鸟窝')await shot('04-read');
   if(i===0){
    await p.waitForSelector('.read-finished');
    await p.getByText('不判断发音',{exact:true}).waitFor({timeout:1000});
   }
  }
  await p.emulateMedia({reducedMotion:'reduce'});
  const train=p.locator('.bird-train-art');
  for(const [i,items] of [['鸟','上','耳','目'],['目','下','个','鸟'],['石','人','田','鸟'],['鸟','雨','下','耳']].entries()){
   await p.waitForFunction(list=>Array.from(document.querySelectorAll('.answer:not(:disabled)')).map(b=>b.textContent).join('')===list.join(''),items);
   assert.equal(await train.getAttribute('data-cars'),String(i));
   if(i===0){await tap('上');assert.equal(await train.getAttribute('data-route'),'waiting');}
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'？蛋':'小？');
   await tap('鸟');
   assert.equal(await train.getAttribute('data-route'),'route-'+(i+1));
   assert.equal(await train.getAttribute('data-cars'),String(i+1));
   if(i===3)await shot('05-quiz-track');
  }
  await p.locator('.bird-train-art[data-route="route-depot"]').waitFor();
  await shot('06-depot');
  const board=p.locator('#trace');
  await board.waitFor();
  assert.equal(await board.evaluate(svg=>Number(getComputedStyle(svg.closest('.writecard')).zIndex)),2);
  await shot('07-write');
  const cdp=await ctx.newCDPSession(p);
  const touch=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[{x:pt.x,y:pt.y,id:0}]:[]});
  for(const [i,name] of ['撇','横折钩','点','竖折折钩','横'].entries()){
   assert.match(await p.locator('#trace-status').textContent(),new RegExp('这一笔：'+name+'$'));
   const points=await board.evaluate((svg,index)=>{
    const line=svg.querySelectorAll('.outline')[index],len=line.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:43},(_,i)=>{
     const x=line.getPointAtLength(len*i/42),v=svg.createSVGPoint();v.x=x.x;v.y=x.y;
     const q=v.matrixTransform(m);return {x:q.x,y:q.y};
    });
   },i);
   await touch('touchStart',points[0]);
   for(const pt of points.slice(1))await touch('touchMove',pt);
   await touch('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();
  await shot('08-win');
  await tap('回到字卡地图');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.18')).done),true);
  if(!(await p.locator('#map-status-18').count()))await tap('看后面的汉字');
  assert.match(await p.locator('#map-status-18').textContent(),/已学/);
  const voice=await p.evaluate(()=>birdMedia);
  assert.deepEqual(voice.filter(([type,s])=>type==='ended'&&s==='know').map(([, ,name])=>name),['niao.mp3','xiaoniao.mp3','niaodan.mp3','bird-sentence.mp3']);
  assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
  console.log('PASS: Bird recommendation, actual guide and all cue playback, 5 peck targets, 4 train paths, 5 directed strokes and independent offline save');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
