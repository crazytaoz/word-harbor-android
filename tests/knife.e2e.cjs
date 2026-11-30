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
   [14,15,16,17,18,19,20,21,22,23,24,25,26,27,29,30,31,32].forEach(id=>{if(!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');});
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.knifeMedia=[];
   HTMLMediaElement.prototype.play=function(){
    scene.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){
     ['playing','ended'].forEach(t=>this.addEventListener(t,()=>knifeMedia.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));
     seen.add(this);
    }
    return play.call(this);
   };
  });
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const output=process.env.TEST_SCREENSHOTS;if(output)fs.mkdirSync(output,{recursive:true});
  const shot=async n=>{if(output)await p.screenshot({path:path.join(output,n+'.png')});};
  const pick=n=>p.getByRole('button',{name:n,exact:true}),tap=n=>pick(n).tap(),voice=label=>p.waitForFunction(label=>knifeMedia.includes(label),label);
  assert.equal(await p.locator('#map-activity').textContent(),'下一关：拖扫描仪找四把虚拟小刀');
  assert.equal(await p.locator('[data-node="28"] button').count(),0);
  await tap('继续学「刀」');await p.locator('.two-knife-intro').waitFor();await voice('ended:intro:knife-dao.mp3');
  await voice('playing:learn:knife-guide.mp3');await p.emulateMedia({reducedMotion:'no-preference'});
  const cdp=await context.newCDPSession(p);
  const finger=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  const g=p.locator('#knife-scan'),scanner=pick('拖动扫描仪');
  await p.locator('#knife-scan[data-knife-phase="scan"]').waitFor({state:'attached'});
  await p.evaluate(()=>window.knifeSvg=document.querySelector('.knife-picture'));
  assert.equal(await g.getAttribute('data-knife-count'),'0');
  assert.equal(await g.getAttribute('data-knife-light'),'red');
  await shot('01-kitchen');
  for(const [i,name] of ['紫桶','橙手套','蓝油烟机','右上橱柜'].entries()){
   const from=await scanner.boundingBox(),to=await pick('扫描'+name).boundingBox();
   const x=from.x+from.width/2,y=from.y+from.height/2,dx=to.x+to.width/2-x,dy=to.y+to.height/2-y;
   await finger('touchStart',{x,y,id:0});
   for(let j=1;j<=9;j++)await finger('touchMove',{x:x+dx*j/9,y:y+dy*j/9,id:0});
   await finger('touchEnd');
   assert.equal(await g.getAttribute('data-knife-count'),String(i+1));
   assert.ok(await p.evaluate(()=>knifeSvg===document.querySelector('.knife-picture')));
   await shot('02-found-'+i);
  }
  await tap('认识刀字');await voice('ended:know:knife-dao.mp3');
  await tap('认识菜刀');await voice('ended:know:caidao.mp3');
  await tap('认识小刀');await voice('ended:know:xiaodao.mp3');
  await tap('听水果刀例句');await p.locator('.sun-written-sentence').waitFor();
  assert.equal(await p.locator('.sun-written-sentence').textContent(),'这把水果刀很锋利！');
  await shot('03-recognize');
  for(const [i,[word,clip]] of [['刀','knife-dao'],['小刀','xiaodao'],['菜刀','caidao']].entries()){
   await voice('playing:read:'+clip+'.mp3');
   assert.ok(await pick('点麦克风跟读 '+word).isDisabled());
   await voice('ended:read:'+clip+'.mp3');
   await tap('点麦克风跟读 '+word);
   const ring=p.locator('#mic-progress');await ring.waitFor();
   const initial=Number(await ring.getAttribute('stroke-dashoffset'));
   await p.waitForFunction(initial=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>initial+24,initial);
   await p.locator('.read-finished').waitFor();
   assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
   assert.equal(await p.locator('[data-knife-prep]').getAttribute('data-knife-prep'),String(i+1));
   await shot('04-prepare-'+i);
  }
  for(const [i,list] of [['三','刀','土','一'],['土','虫','刀','天'],['天','牛','土','刀'],['牛','四','刀','一']].entries()){
   await p.waitForFunction(list=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===list.join(''),list);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'菜？':'小？');
   assert.equal(await p.locator('[data-knife-book]').count(),i);
   if(i===0){await tap('三');assert.match(await p.locator('#feedback').textContent(),/再听/);}
   await tap('刀');assert.equal(await p.locator('[data-knife-book]').count(),i+1);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'菜刀':'小刀');
   if(i===3)await shot('05-books');
  }
  const board=p.locator('#trace');await board.waitFor();
  for(const [i,name] of ['横折钩','撇'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await board.evaluate((svg,i)=>{
    const curve=svg.querySelectorAll('.outline')[i],len=curve.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:44},(_,k)=>{const q=curve.getPointAtLength(len*k/43),x=svg.createSVGPoint();x.x=q.x;x.y=q.y;
     const pt=x.matrixTransform(m);return {x:pt.x,y:pt.y,id:0};});
   },i);
   await finger('touchStart',points[0]); for(const pt of points.slice(1))await finger('touchMove',pt); await finger('touchEnd');
   if(i===0)await shot('06-trace');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();
  await voice('ended:win:knife-win.mp3');
  assert.equal(await p.locator('.two-win-banner b').textContent(),'★ +4');
  await p.locator('.two-airplane').waitFor();
  await shot('07-win');await tap('回到字卡地图');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.33')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS Knife: real pointer drags and four scan regions, 3 voiced timers, four book steps, two traces, +4 and save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
