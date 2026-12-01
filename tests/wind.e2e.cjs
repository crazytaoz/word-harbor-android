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
   for(const id of [1,2,3,4,5])localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}');
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.windAudio=[];window.windStars=[];
   new MutationObserver(changes=>changes.forEach(change=>Array.from(change.addedNodes).forEach(node=>{
    if(node.nodeType!==Node.ELEMENT_NODE)return;
    const pulse=node.matches('[data-stage-star]')?node:node.querySelector('[data-stage-star]');
    if(pulse)windStars.push([pulse.dataset.stageStar,pulse.textContent]);
   }))).observe(document,{subtree:true,childList:true});
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const scene=document.getElementById('stage').dataset.scene,clip=this.src.split('/').pop();
    for(const event of ['playing','ended'])this.addEventListener(event,()=>windAudio.push([event,scene,clip].join(':')),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const out=process.env.TEST_SCREENSHOTS;if(out)fs.mkdirSync(out,{recursive:true});const shot=n=>out?p.screenshot({path:path.join(out,n+'.png')}):Promise.resolve();
  const expectAudio=(scene,clip)=>muted?Promise.resolve():p.waitForFunction(x=>windAudio.includes(x),'ended:'+scene+':'+clip+'.mp3');
  const tap=n=>p.getByRole('button',{name:n,exact:true}).tap();
  const cdp=await context.newCDPSession(p),finger=(kind,q)=>cdp.send('Input.dispatchTouchEvent',{type:kind,touchPoints:q?[q]:[]});
  await tap('打开风字关卡');await expectAudio('intro','wind-feng');
  await p.locator('[data-wind-step="0"]').waitFor();await expectAudio('learn','wind-guide');
  for(let n=1;n<=4;n++){
    await tap(n%2===0?'第 '+n+' 档':'拨动风扇拨杆');
    await p.locator('[data-wind-step="'+n+'"]').waitFor();
    await shot('01-gust-'+n);
  }
  await p.waitForFunction(()=>windStars.some(x=>x[0]==='learn'));
  for(const [i,[word,key]] of [['风','feng'],['风扇','fan'],['风车','mill'],['这里有好多风车啊。','sentence']].entries()){
    await p.locator('[data-wind-know]').tap();const step=p.locator('[data-wind-know-step="'+(i+1)+'"]');await step.waitFor();
    assert.equal(await step.locator('button').nth(i).textContent(),word);
    if(i>0)await shot('02-mill-'+i);
    await expectAudio('know','wind-'+key);
  }
  await p.waitForFunction(()=>windStars.some(x=>x[0]==='know'));
  for(const [i,[word,key]] of [['风','feng'],['大风','gale'],['风筝','kite']].entries()){
    await expectAudio('read','wind-'+key);await tap('点麦克风跟读 '+word);
    await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>16);
    await shot('03-kites-'+i);await p.locator('.read-finished').waitFor();
    assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
  }
  await p.waitForFunction(()=>windStars.some(x=>x[0]==='read'));
  const questions=[['风','水','云','口'],['风','田','雨','山'],['水','口','月','风'],['山','田','风','口']];
  for(const [i,choices] of questions.entries()){
    const section=p.locator('.fire-quiz[data-fire-round="'+i+'"]');await section.waitFor();
    assert.deepEqual(await p.locator('.answer').allTextContents(),choices);
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'？车':'？扇');
    if(i===0){await tap('水');assert.equal(await p.locator('.answer.right').count(),0);}
    await shot('04-boat-'+i);await tap('风');await p.locator('.answer.right').waitFor();
    assert.equal(await section.getAttribute('data-fire-boarded'),String(i+1));
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'风车':'风扇');
  }
  await p.locator('.paint-depart').waitFor();await shot('05-sails');
  const trace=p.locator('#trace');await trace.waitFor();await shot('06-write');
  for(const [i,name] of ['撇','横斜钩','撇','点'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await trace.evaluate((svg,i)=>{
    const q=svg.querySelectorAll('.outline')[i],total=q.getTotalLength(),matrix=svg.getScreenCTM();
    return Array.from({length:46},(_,j)=>{const pt=q.getPointAtLength(total*j/45),p=svg.createSVGPoint();p.x=pt.x;p.y=pt.y;const c=p.matrixTransform(matrix);return {x:c.x,y:c.y,id:0};});
   },i);
   await finger('touchStart',points[0]);for(const pt of points.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await expectAudio('win','wind-win');await shot('07-win');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.7')).done),true);
  assert.deepEqual([...new Set(await p.evaluate(()=>windStars.map(row=>row[0])))],['learn','know','read']);
  assert.deepEqual(network,[]);assert.deepEqual(err,[]);
  console.log('PASS Wind: four fan strengths, fan and windmills, three kite cues, four ship boards, lime strokes and saved progress');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
