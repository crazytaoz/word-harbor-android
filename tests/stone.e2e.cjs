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
   for(const id of [1,2,3,4,5,7,8])localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}');
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.stoneAudio=[];window.stoneStars=[];
   new MutationObserver(changes=>changes.forEach(change=>Array.from(change.addedNodes).forEach(node=>{
    if(node.nodeType!==Node.ELEMENT_NODE)return;
    const pulse=node.matches('[data-stage-star]')?node:node.querySelector('[data-stage-star]');
    if(pulse)stoneStars.push([pulse.dataset.stageStar,pulse.textContent]);
   }))).observe(document,{subtree:true,childList:true});
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const scene=document.getElementById('stage').dataset.scene,clip=this.src.split('/').pop();
    for(const event of ['playing','ended'])this.addEventListener(event,()=>stoneAudio.push([event,scene,clip].join(':')),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const out=process.env.TEST_SCREENSHOTS;if(out)fs.mkdirSync(out,{recursive:true});const shot=n=>out?p.screenshot({path:path.join(out,n+'.png')}):Promise.resolve();
  const expectAudio=(scene,clip)=>muted?Promise.resolve():p.waitForFunction(x=>stoneAudio.includes(x),'ended:'+scene+':'+clip+'.mp3');
  const tap=n=>p.getByRole('button',{name:n,exact:true}).tap();
  const cdp=await context.newCDPSession(p),finger=(kind,q)=>cdp.send('Input.dispatchTouchEvent',{type:kind,touchPoints:q?[q]:[]});
  await tap('打开石字关卡');await expectAudio('intro','stone-shi');
  await p.locator('[data-stone-loads="0"]').waitFor();await expectAudio('learn','stone-guide');
  await shot('01-quarry-idle');
  for(let i=0;i<4;i++){
    await tap('用锤子敲石块');
    await p.locator('[data-stone-busy="true"]').waitFor();
    assert.equal(await p.locator('[data-stone-hammer]').count(),0);
    if(i===0)await shot('01-hauling');
    await p.locator('[data-stone-loads="'+(i+1)+'"]').waitFor();
  }
  await shot('01-stone-form');
  await p.waitForFunction(()=>stoneStars.some(x=>x[0]==='learn'));
  for(const [i,[word,key]] of [['石','shi'],['落石','fall'],['石头','rock'],['我们要当心落石。','sentence']].entries()){
    await p.locator('[data-stone-know]').tap();const step=p.locator('[data-stone-step="'+(i+1)+'"]');await step.waitFor();
    assert.equal(await step.locator('button').nth(i).textContent(),word);
    if(i>0)await shot('02-vocabulary-'+i);
    await expectAudio('know','stone-'+key);
  }
  await p.waitForFunction(()=>stoneStars.some(x=>x[0]==='know'));
  for(const [i,[word,key]] of [['石','shi'],['石头','rock'],['石材','material']].entries()){
    await expectAudio('read','stone-'+key);await tap('点麦克风跟读 '+word);
    await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>16);
    await shot('03-building-'+i);await p.locator('.read-finished').waitFor();
    assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
  }
  await p.waitForFunction(()=>stoneStars.some(x=>x[0]==='read'));
  const questions=[['山','云','石','雨'],['雨','火','石','云'],['雨','石','火','风'],['风','雨','石','田']];
  for(const [i,choices] of questions.entries()){
    const section=p.locator('.stone-quiz[data-stone-round="'+i+'"]');await section.waitFor();
    assert.deepEqual(await p.locator('.answer').allTextContents(),choices);
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'落？':'？头');
    if(i===0){await tap('山');assert.equal(await p.locator('.answer.right').count(),0);}
    await shot('04-train-'+i);await tap('石');await p.locator('.answer.right').waitFor();
    await p.locator('[data-stone-cars="'+(i+1)+'"]').waitFor();
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'落石':'石头');
  }
  await p.locator('#stage[data-scene="write"]').waitFor();
  const trace=p.locator('#trace');await trace.waitFor();await shot('06-write');
  for(const [i,name] of ['横','撇','竖','横折','横'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await trace.evaluate((svg,i)=>{
    const q=svg.querySelectorAll('.outline')[i],total=q.getTotalLength(),matrix=svg.getScreenCTM();
    return Array.from({length:46},(_,j)=>{const pt=q.getPointAtLength(total*j/45),p=svg.createSVGPoint();p.x=pt.x;p.y=pt.y;const c=p.matrixTransform(matrix);return {x:c.x,y:c.y,id:0};});
   },i);
   await finger('touchStart',points[0]);for(const pt of points.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await expectAudio('win','stone-win');await shot('07-win');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.9')).done),true);
  assert.deepEqual([...new Set(await p.evaluate(()=>stoneStars.map(row=>row[0])))],['learn','know','read']);
  assert.deepEqual(network,[]);assert.deepEqual(err,[]);
  console.log('PASS Stone: four genuine touch quarry deliveries, vocabulary, automatic read cues, four train routes, five traced strokes and saved progress');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
