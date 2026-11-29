const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await browser.newPage({viewport:{width:960,height:540},hasTouch:true,reducedMotion:'reduce'});
  const network=[],errors=[];
  p.on('request',r=>{if(!r.url().startsWith('file:'))network.push(r.url());});
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.context().setOffline(true);
  await p.addInitScript(()=>{
   [14,15,16].forEach(id=>localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}'));
   const base=performance.now.bind(performance);
   window.handClockDelta=0;
   performance.now=()=>base()+window.handClockDelta;
   const seen=new WeakSet(),started=new WeakMap(),original=HTMLMediaElement.prototype.play;
   window.voiceEnded=[];
   window.birdGuidePlaying=0;
   window.practiceResults=[];
   new MutationObserver(records=>{
    for(const record of records)for(const node of record.addedNodes){
     if(node.nodeType!==1)continue;
     const result=node.matches('.read-finished')?node:node.querySelector('.read-finished');
     if(result)practiceResults.push(result.textContent);
    }
   }).observe(document,{childList:true,subtree:true});
   HTMLMediaElement.prototype.play=function(){
    started.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){
     if(this.src.endsWith('/bird-learn.mp3'))this.addEventListener('playing',()=>birdGuidePlaying++);
     this.addEventListener('ended',()=>voiceEnded.push([started.get(this),this.src.split('/').pop()]));
     seen.add(this);
    }
    return original.call(this);
   };
  });
  await p.goto(pathToFileURL(path.join(__dirname,'../app/assets/index.html')).href);
  const output=process.env.TEST_SCREENSHOTS;
  if(output)fs.mkdirSync(output,{recursive:true});
  const capture=async n=>{if(output)await p.screenshot({path:path.join(output,n+'.png')});};
  const tap=label=>p.getByRole('button',{name:label,exact:true}).tap();
  const stage=p.locator('#stage');
  await tap('继续学「手」');
  assert.equal(await stage.getAttribute('data-lesson'),'17');
  assert.equal(await stage.getAttribute('data-scene'),'learn');
  const start=p.locator('#hand-start'), progress=p.locator('#hand-progress'),score=p.locator('#hand-score');
  await capture('01-stage');
  await start.tap();
  await tap('手掌');
  assert.equal(await score.textContent(),'0');
  await p.evaluate(()=>window.wordHarborPauseAudio());
  const paused=await progress.getAttribute('style');
  await p.waitForTimeout(300);
  assert.equal(await progress.getAttribute('style'),paused);
  assert(await start.isVisible());assert(await p.locator('[data-gesture="character"]').isDisabled());
  await p.evaluate(()=>window.wordHarborResumeAudio());
  await start.tap();
  await p.waitForFunction(()=>document.getElementById('hand-target').classList.contains('lit'));
  await tap('手掌');
  assert.equal(await score.textContent(),'0');
  await tap('手字');
  assert.equal(await score.textContent(),'100');
  assert.equal(await p.locator('#hand-stage-art').getAttribute('data-pose'),'character');
  await capture('02-hit');
  await tap('手字');
  assert.equal(await score.textContent(),'100');
  await p.evaluate(()=>{window.handClockDelta=8000;});
  await p.getByRole('button',{name:'进入认识手'}).waitFor();
  await p.evaluate(()=>window.wordHarborPauseAudio());
  assert(await start.isVisible());
  assert.equal(await p.getByRole('button',{name:'进入认识手'}).count(),0,'Continue must not overlap the paused rhythm resume button');
  await p.evaluate(()=>window.wordHarborResumeAudio());
  await start.tap();
  assert(await p.getByRole('button',{name:'进入认识手'}).isVisible());
  await p.evaluate(()=>{window.handClockDelta=63000;});
  await p.waitForFunction(()=>document.getElementById("hand-status").textContent.includes("结束"));
  await p.evaluate(()=>{window.handClockDelta=0;});
  await tap('进入认识手');
  assert.equal(await stage.getAttribute('data-scene'),'know');
  await p.waitForSelector('.recognize-sentence');
  assert.match(await p.locator('.recognize-words').textContent(),/挥手\s*洗手/);
  await capture('03-recognize');
  for(const [i,word] of ['手','挥手','拍手'].entries()){
   const mic=p.getByRole('button',{name:'点麦克风跟读 '+word,exact:true});
   await p.waitForSelector('button[data-mic]:not(:disabled)',{timeout:20000});
   assert(await mic.isEnabled());
   await mic.tap();
   assert(await p.locator('#mic-progress').isVisible());
   if(word==='拍手')await capture('04-read');
   await p.waitForFunction(index=>practiceResults.length>index,i);
   assert.match(await p.evaluate(index=>practiceResults[index],i),/不判断发音/);
  }
  for(const [i,items] of [['风','手','雨','田'],['个','手','石','人'],['雨','手','田','风'],['雨','目','人','手']].entries()){
   await p.waitForFunction(list=>Array.from(document.querySelectorAll('.answer:not(:disabled)')).map(b=>b.textContent).join('')===list.join(''),items);
   if(i===0){await tap('风');assert.match(await p.locator('#feedback').textContent(),/再听一听/);}
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'洗？':'挥？');
   if(i===3)await capture('05-quiz');
   await tap('手');
  }
  const board=p.locator('#trace');
  await board.waitFor();
  assert(await board.evaluate(svg=>{
   const card=getComputedStyle(svg.closest('.writecard')), backdrop=getComputedStyle(document.querySelector('.hand-picture'));
   return Number(card.zIndex)>Number(backdrop.zIndex==='auto'?0:backdrop.zIndex);
  }),'The decorative paper SVG must not paint over the tracing board');
  await capture('06-write');
  const cdp=await p.context().newCDPSession(p);
  const touch=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[{x:pt.x,y:pt.y,id:0}]:[]});
  for(const [i,name] of ['撇','横','横','竖钩'].entries()){
   assert.match(await p.locator('#trace-status').textContent(),new RegExp(name));
   const points=await board.evaluate((svg,index)=>{
    const line=svg.querySelectorAll('.outline')[index],len=line.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:33},(_,i)=>{
     const x=line.getPointAtLength(len*i/32),v=svg.createSVGPoint();v.x=x.x;v.y=x.y;
     const q=v.matrixTransform(m);return {x:q.x,y:q.y};
    });
   },i);
   await touch('touchStart',points[0]);
   for(const pt of points.slice(1))await touch('touchMove',pt);
   await touch('touchEnd');
  }
  await p.waitForSelector('.hand-finish-board');
  await capture('07-win');
  assert.equal(await p.locator('.hand-final').count(),4);
  await tap('继续学「鸟」');
  assert.equal(await stage.getAttribute('data-lesson'),'18');
  assert.equal(await stage.getAttribute('data-scene'),'learn');
  await p.waitForFunction(()=>birdGuidePlaying===1);
  await tap('回到地图');
  assert.match(await p.locator('#map-status-17').textContent(),/已学/);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.17')).done),true);
  const voice=await p.evaluate(()=>voiceEnded);
  assert.deepEqual(voice.filter(([s])=>s==='know').map(([,name])=>name),['shou.mp3','huishou.mp3','xishou.mp3','hand-sentence.mp3']);
  assert.deepEqual(voice.filter(([s,n])=>s==='read'&&n!=='read.mp3').map(([,name])=>name),['shou.mp3','huishou.mp3','paishou.mp3']);
  assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
  console.log('PASS: Hand real touch hit/duplicate/wrong, native pause callback, full local speech, 3 read-alongs, 4 juice quizzes, 4 directed strokes, and map completion offline');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
