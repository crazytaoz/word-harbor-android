const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const context=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true,reducedMotion:'reduce'});
  const p=await context.newPage(),err=[],network=[],muted=Boolean(process.env.TEST_MUTED);
  p.on('request',req=>{if(!req.url().startsWith('file:'))network.push(req.url());});
  p.on('pageerror',e=>err.push(e.message));
  p.on('console',m=>{if(m.type()==='error')err.push(m.text());});
  await p.addInitScript(m=>{
   for(const id of [1,2,3,4,5,7])localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}');
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.rainAudio=[];window.rainStars=[];
   new MutationObserver(changes=>changes.forEach(change=>Array.from(change.addedNodes).forEach(node=>{
    if(node.nodeType!==Node.ELEMENT_NODE)return;
    const pulse=node.matches('[data-stage-star]')?node:node.querySelector('[data-stage-star]');
    if(pulse)rainStars.push([pulse.dataset.stageStar,pulse.textContent]);
   }))).observe(document,{subtree:true,childList:true});
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const scene=document.getElementById('stage').dataset.scene,clip=this.src.split('/').pop();
    for(const event of ['playing','ended'])this.addEventListener(event,()=>rainAudio.push([event,scene,clip].join(':')),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const out=process.env.TEST_SCREENSHOTS;if(out)fs.mkdirSync(out,{recursive:true});const shot=n=>out?p.screenshot({path:path.join(out,n+'.png')}):Promise.resolve();
  const expectAudio=(scene,clip)=>muted?Promise.resolve():p.waitForFunction(x=>rainAudio.includes(x),'ended:'+scene+':'+clip+'.mp3');
  const tap=n=>p.getByRole('button',{name:n,exact:true}).tap();
  const cdp=await context.newCDPSession(p),finger=(kind,q)=>cdp.send('Input.dispatchTouchEvent',{type:kind,touchPoints:q?[q]:[]});
  await tap('打开雨字关卡');await expectAudio('intro','rain-yu');
  await p.locator('[data-rain-caught="0"]').waitFor();await expectAudio('learn','rain-guide');
  await tap('第 6 朵浅色云');
  await p.waitForFunction(()=>document.getElementById('rain-tip').textContent.includes('没有雨'),null,{timeout:3500});
  assert.match(await p.locator('#rain-tip').textContent(),/没有雨/);
  assert.equal(await p.locator('[data-rain-caught="0"]').count(),1);
  const bath=await p.locator('.rain-bath').boundingBox(),storm=await p.locator('[data-rain-cloud="0"]').boundingBox();
  const px=bath.x+bath.width/2,py=bath.y+bath.height/2,dx=storm.x+storm.width/2;
  await finger('touchStart',{x:px,y:py,id:0});
  for(let t=1;t<=14;t++)await finger('touchMove',{x:px+(dx-px)*t/14,y:py,id:0});
  await finger('touchEnd');
  await p.locator('[data-rain-active="0"]').waitFor();await shot('01-shower');
  await p.locator('[data-rain-caught="1"]').waitFor();
  for(const [n,target] of [2,3,4].entries()){
   await tap('到第 '+(target+1)+' 朵雨云接水');
   await p.locator('[data-rain-caught="'+(n+2)+'"]').waitFor();
  }
  await shot('01-filled-bath');
  await p.waitForFunction(()=>rainStars.some(x=>x[0]==='learn'));
  for(const [i,[word,key]] of [['雨','yu'],['大雨','dayu'],['雨伞','umbrella'],['我有一把雨伞。','sentence']].entries()){
    await p.locator('[data-rain-know]').tap();const step=p.locator('[data-rain-know-step="'+(i+1)+'"]');await step.waitFor();
    assert.equal(await step.locator('button').nth(i).textContent(),word);
    if(i>0)await shot('02-umbrella-'+i);
    await expectAudio('know','rain-'+key);
  }
  await p.waitForFunction(()=>rainStars.some(x=>x[0]==='know'));
  for(const [i,[word,key]] of [['雨','yu'],['大雨','dayu'],['暴雨','downpour']].entries()){
    await expectAudio('read','rain-'+key);await tap('点麦克风跟读 '+word);
    await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>16);
    await shot('03-weather-'+i);await p.locator('.read-finished').waitFor();
    assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
  }
  await p.waitForFunction(()=>rainStars.some(x=>x[0]==='read'));
  const questions=[['口','月','雨','田'],['水','雨','田','山'],['雨','风','口','火'],['月','雨','风','口']];
  for(const [i,choices] of questions.entries()){
    const section=p.locator('.water-quiz[data-water-round="'+i+'"]');await section.waitFor();
    assert.deepEqual(await p.locator('.answer').allTextContents(),choices);
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'？伞':'大？');
    if(i===0){await tap('口');assert.equal(await p.locator('.answer.right').count(),0);}
    await shot('04-robot-'+i);await tap('雨');await p.locator('.answer.right').waitFor();
    await p.locator('.water-toy-pop').waitFor();
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'雨伞':'大雨');
  }
  await p.locator('#stage[data-scene="write"]').waitFor();
  const trace=p.locator('#trace');await trace.waitFor();await shot('06-write');
  for(const [i,name] of ['横','竖','横折钩','竖','点','点','点','点'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await trace.evaluate((svg,i)=>{
    const q=svg.querySelectorAll('.outline')[i],total=q.getTotalLength(),matrix=svg.getScreenCTM();
    return Array.from({length:46},(_,j)=>{const pt=q.getPointAtLength(total*j/45),p=svg.createSVGPoint();p.x=pt.x;p.y=pt.y;const c=p.matrixTransform(matrix);return {x:c.x,y:c.y,id:0};});
   },i);
   await finger('touchStart',points[0]);for(const pt of points.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await expectAudio('win','rain-win');await shot('07-win');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.8')).done),true);
  assert.deepEqual([...new Set(await p.evaluate(()=>rainStars.map(row=>row[0])))],['learn','know','read']);
  assert.deepEqual(network,[]);assert.deepEqual(err,[]);
  console.log('PASS Rain: real finger drag and three cloud taps, umbrella vocabulary, three rain read-alongs, four robot toys, eight traced strokes and saved progress');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
