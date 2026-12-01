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
   for(const id of [1,2,3])localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}');
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.waterAudio=[];window.waterStars=[];
   new MutationObserver(changes=>changes.forEach(change=>Array.from(change.addedNodes).forEach(node=>{
    if(node.nodeType!==Node.ELEMENT_NODE)return;
    const pulse=node.matches('[data-stage-star]')?node:node.querySelector('[data-stage-star]');
    if(pulse)waterStars.push([pulse.dataset.stageStar,pulse.textContent]);
   }))).observe(document,{subtree:true,childList:true});
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const scene=document.getElementById('stage').dataset.scene,clip=this.src.split('/').pop();
    for(const event of ['playing','ended'])this.addEventListener(event,()=>waterAudio.push([event,scene,clip].join(':')),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const out=process.env.TEST_SCREENSHOTS;if(out)fs.mkdirSync(out,{recursive:true});const shot=n=>out?p.screenshot({path:path.join(out,n+'.png')}):Promise.resolve();
  const expectAudio=(scene,clip)=>muted?Promise.resolve():p.waitForFunction(x=>waterAudio.includes(x),'ended:'+scene+':'+clip+'.mp3');
  const tap=n=>p.getByRole('button',{name:n,exact:true}).tap();
  const cdp=await context.newCDPSession(p),finger=(kind,q)=>cdp.send('Input.dispatchTouchEvent',{type:kind,touchPoints:q?[q]:[]});
  await tap('打开水字关卡');await expectAudio('intro','water-shui');
  const course=p.locator('#water-garden');await course.waitFor();await expectAudio('learn','water-guide');await shot('01-garden');
  for(let id=0;id<16;id++){
   const h=p.locator('[data-water-hit="'+id+'"]'),q=p.locator('[data-water-flower="'+id+'"]');
   for(let n=1;n<=3;n++){await h.tap();assert.equal(await q.getAttribute('data-growth'),String(n));}
  }
  assert.equal(await course.getAttribute('data-water-blooms'),'16');await shot('02-bloom');
  await p.waitForFunction(()=>waterStars.some(x=>x[0]==='learn'));
  await p.locator('[data-water-know]').tap();await p.locator('[data-water-know-step="0"]').waitFor({state:'attached'});
  await shot('03a-rock');
  for(const [i,[word,key]] of [['水','shui'],['踩水','caishui'],['河水','heshui'],['水里有条小鱼。','sentence']].entries()){
    await p.locator('[data-water-know]').tap();const step=p.locator('[data-water-know-step="'+(i+1)+'"]');await step.waitFor();
    assert.equal(await step.locator('button').nth(i).textContent(),word);
    if(i>0)await shot('03b-river-'+i);
    await expectAudio('know','water-'+key);
  }
  await p.waitForFunction(()=>waterStars.some(x=>x[0]==='know'));
  for(const [i,[word,key]] of [['水','shui'],['喝水','heshui-drink'],['水流','shuiliu']].entries()){
    await expectAudio('read','water-'+key);await tap('点麦克风跟读 '+word);
    await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>16);
    await shot('04-listen-'+i);await p.locator('.read-finished').waitFor();
    assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
    assert.ok(await p.locator('.water-waterfall-ray').count()>0);
  }
  await p.waitForFunction(()=>waterStars.some(x=>x[0]==='read'));
  const questions=[['月','水','田','火'],['火','田','水','月'],['水','风','雨','田'],['月','火','水','口']];
  for(const [i,choices] of questions.entries()){
    await p.locator('.water-quiz[data-water-round="'+i+'"]').waitFor();
    assert.deepEqual(await p.locator('.answer').allTextContents(),choices);
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'河？':'踩？');
    if(i===0){await tap('火');assert.equal(await p.locator('.answer.right').count(),0);}
    await shot('05-robot-'+i);await tap('水');await p.locator('.answer.right').waitFor();
    assert.equal(await p.locator('.water-toy-pop').count(),1);
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'河水':'踩水');
  }
  const trace=p.locator('#trace');await trace.waitFor();await shot('06-write');
  for(const [i,name] of ['竖钩','横撇','撇','捺'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await trace.evaluate((svg,i)=>{
    const q=svg.querySelectorAll('.outline')[i],total=q.getTotalLength(),matrix=svg.getScreenCTM();
    return Array.from({length:46},(_,j)=>{const pt=q.getPointAtLength(total*j/45),p=svg.createSVGPoint();p.x=pt.x;p.y=pt.y;const c=p.matrixTransform(matrix);return {x:c.x,y:c.y,id:0};});
   },i);
   await finger('touchStart',points[0]);for(const pt of points.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await expectAudio('win','water-win');await shot('07-win');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.4')).done),true);
  assert.deepEqual([...new Set(await p.evaluate(()=>waterStars.map(row=>row[0])))],['learn','know','read']);
  assert.deepEqual(network,[]);assert.deepEqual(err,[]);
  console.log('PASS Water: watering, river cards, three read-along prompts, four robot rounds, four strokes and saved progress');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
