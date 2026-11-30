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
   [14,15,16,17,18,19,20,21,22,23,24].forEach(id=>{if(!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');});
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.bugMedia=[];
   HTMLMediaElement.prototype.play=function(){
    scene.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){
     ['playing','ended'].forEach(t=>this.addEventListener(t,()=>bugMedia.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));
     seen.add(this);
    }
    return play.call(this);
   };
  });
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const output=process.env.TEST_SCREENSHOTS;if(output)fs.mkdirSync(output,{recursive:true});
  const shot=async n=>{if(output)await p.screenshot({path:path.join(output,n+'.png')});};
  const pick=n=>p.getByRole('button',{name:n,exact:true}),tap=n=>pick(n).tap(),voice=label=>p.waitForFunction(label=>bugMedia.includes(label),label);
  assert.equal(await p.locator('#map-activity').textContent(),'下一关：帮四只毛毛虫转呼啦圈');
  await tap('继续学「虫」');
  await p.locator('.big-intro').waitFor();
  assert.equal(await p.locator('.big-intro text').textContent(),'虫');
  await voice('ended:intro:chong.mp3');
  await voice('playing:learn:bug-guide.mp3');
  await p.emulateMedia({reducedMotion:'no-preference'});
  const g=p.locator('#bug-hoops'),hoop=i=>p.locator(`[data-hoop="${i}"]`);
  await p.evaluate(()=>window.originalBug=document.querySelector('.bug-learning'));
  await shot('01-opening');
  const cdp=await context.newCDPSession(p);
  const finger=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  const w=await hoop(0).boundingBox(),x=w.x+w.width*.25,y=w.y+w.height*.55;
  await finger('touchStart',{x,y,id:0});await finger('touchMove',{x:x+36,y,id:0});await finger('touchMove',{x:x+72,y:y+8,id:0});await finger('touchEnd');
  const partial=Number(await g.getAttribute('data-hoop-progress-0'));
  assert.ok(partial>1&&partial<2,partial);
  await hoop(2).tap();
  assert.equal(await g.getAttribute('data-hoop-progress-2'),'1.00');
  assert.equal(Number(await g.getAttribute('data-hoop-progress-0')),partial);
  for(const i of [0,1,2,3]){
   for(let j=0;j<6&&!await hoop(i).isDisabled();j++)await hoop(i).tap();
   assert.ok(await hoop(i).isDisabled());
   assert.equal(await p.locator(`[data-bug="${i}"] [data-bug-crown]`).getAttribute('visibility'),'visible');
   assert.ok(await p.evaluate(()=>originalBug===document.querySelector('.bug-learning')));
  }
  assert.equal(await g.getAttribute('data-bug-complete'),'4');
  await shot('02-four-crowns');
  await tap('打开两片叶子');await voice('ended:know:chong.mp3');
  await tap('点黄色毛毛虫');await voice('ended:know:chongzi.mp3');
  await tap('点瓢虫');await voice('ended:know:piaochong.mp3');
  await tap('再点毛毛虫');await p.locator('.sun-written-sentence').waitFor();
  assert.equal(await p.locator('.sun-written-sentence').textContent(),'毛毛虫吃饱了。');
  await shot('03-fruit-tree');
  for(const [i,[word,clip]] of [['虫','chong'],['虫子','chongzi'],['昆虫','kunchong']].entries()){
   await voice('playing:read:'+clip+'.mp3');
   assert.ok(await pick('点麦克风跟读 '+word).isDisabled());
   await voice('ended:read:'+clip+'.mp3');
   await tap('点麦克风跟读 '+word);
   const ring=p.locator('#mic-progress');await ring.waitFor();
   const initial=Number(await ring.getAttribute('stroke-dashoffset'));
   await p.waitForFunction(initial=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>initial+24,initial);
   await p.locator('.bug-reader-delight').waitFor();
   assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
   if(i===2)await p.locator('.bug-reader-final').waitFor();
   await shot('04-reader-'+i);
  }
  const toys=[];
  for(const [i,list] of [['花','虫','气','日'],['天','鸟','花','虫'],['手','日','虫','一'],['花','虫','下','手']].entries()){
   await p.waitForFunction(list=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===list.join(''),list);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'瓢？':'？子');
   if(i===0){
     const before=await pick('虫').boundingBox();
     await tap('花');
     assert.match(await p.locator('#feedback').textContent(),/再听/);
     assert.ok(!(await p.locator('.answer[data-answer="花"]').isVisible()));
     assert.deepEqual(await pick('虫').boundingBox(),before);
   }
   await tap('虫');assert.match(await p.locator('#feedback').textContent(),/机器人/);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'瓢虫':'虫子');
   toys.push(await p.locator('.ear-reward').innerHTML());
   if(i===3)await shot('05-quiz');
  }
  assert.equal(toys[1],toys[2]);assert.equal(new Set(toys).size,3);
  const board=p.locator('#trace');await board.waitFor();
  for(const [i,name] of ['竖','横折','横','竖','提','点'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await board.evaluate((svg,i)=>{
    const curve=svg.querySelectorAll('.outline')[i],len=curve.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:44},(_,k)=>{const q=curve.getPointAtLength(len*k/43),x=svg.createSVGPoint();x.x=q.x;x.y=q.y;
     const pt=x.matrixTransform(m);return {x:pt.x,y:pt.y,id:0};});
   },i);
   await finger('touchStart',points[0]); for(const pt of points.slice(1))await finger('touchMove',pt); await finger('touchEnd');
   if(i===4)await shot('06-trace');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();
  await voice('ended:win:bug-win.mp3');
  await shot('07-win');await tap('回到字卡地图');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.25')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS: Bug four independently crowned hoops, leaf recognition, 3 cues/blue finale, 4 robot toys, 6 strokes/save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
