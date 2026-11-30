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
   for(const id of [1,...Array.from({length:36},(_,i)=>14+i)])localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}');
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.cloudAudio=[];window.cloudStars=[];
   new MutationObserver(changes=>changes.forEach(change=>Array.from(change.addedNodes).forEach(node=>{
    if(node.nodeType!==Node.ELEMENT_NODE)return;
    const pulse=node.matches('[data-stage-star]')?node:node.querySelector('[data-stage-star]');
    if(pulse)cloudStars.push([pulse.dataset.stageStar,pulse.textContent]);
   }))).observe(document,{subtree:true,childList:true});
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const scene=document.getElementById('stage').dataset.scene,clip=this.src.split('/').pop();
    for(const event of ['playing','ended'])this.addEventListener(event,()=>cloudAudio.push([event,scene,clip].join(':')),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const out=process.env.TEST_SCREENSHOTS;if(out)fs.mkdirSync(out,{recursive:true});const shot=n=>out?p.screenshot({path:path.join(out,n+'.png')}):Promise.resolve();
  const expectAudio=(scene,clip)=>muted?Promise.resolve():p.waitForFunction(x=>cloudAudio.includes(x),'ended:'+scene+':'+clip+'.mp3');
  const tap=n=>p.getByRole('button',{name:n,exact:true}).tap();
  const cdp=await context.newCDPSession(p),finger=(kind,q)=>cdp.send('Input.dispatchTouchEvent',{type:kind,touchPoints:q?[q]:[]});
  await tap('继续学「云」');await expectAudio('intro','cloud-yun');
  const play=p.locator('#cloud-magic');await play.waitFor();await expectAudio('learn','cloud-guide');await shot('01-magic-hat');
  await p.locator('[data-cloud-pick="drift"]').tap();
  assert.equal(await play.getAttribute('data-cloud-count'),'0');
  await p.locator('[data-cloud-pick="first"]').tap();
  assert.equal(await play.getAttribute('data-cloud-phase'),'magic');
  await shot('02-cloud-animals');
  await p.locator('[data-cloud-pick="left"]').waitFor();
  const b=await p.locator('[data-cloud-pick="left"]').boundingBox();
  const start={x:b.x+b.width/2,y:b.y+b.height/2,id:0};
  await finger('touchStart',start);
  for(let i=1;i<=16;i++)await finger('touchMove',{x:start.x+(185-start.x)*i/16,y:start.y+(376-start.y)*i/16,id:0});
  await finger('touchEnd');
  assert.equal(await play.getAttribute('data-cloud-count'),'1');
  for(const name of ['right','tiny','upper','wide'])await p.locator('[data-cloud-pick="'+name+'"]').tap();
  await p.waitForFunction(()=>cloudStars.some(x=>x[0]==='learn'));
  await p.locator('[data-cloud-know]').tap();
  for(const [i,key] of ['cloud-yun','cloud-wuyun','cloud-yunti','cloud-sentence'].entries()){
    await p.locator('[data-cloud-know-step="'+(i+1)+'"]').waitFor();
    assert.equal(await p.locator('[data-cloud-know-step="'+(i+1)+'"] button').count(),i+1);
    if(i===2)await shot('03-ladder');
    await expectAudio('know',key);
  }
  await p.waitForFunction(()=>cloudStars.some(x=>x[0]==='know'));
  for(const [word,key] of [['云','cloud-yun'],['白云','cloud-baiyun'],['云朵','cloud-yunduo']]){
    await expectAudio('read',key);await tap('点麦克风跟读 '+word);
    await p.waitForFunction(()=>{const el=document.getElementById('mic-progress');return el&&Number(el.getAttribute('stroke-dashoffset'))>16;});
    await shot('04-'+key);await p.locator('.read-finished').waitFor();
    assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
  }
  await p.waitForFunction(()=>cloudStars.some(x=>x[0]==='read'));
  const questions=[['云','风','水','月'],['水','云','田','雨'],['田','雨','口','云'],['云','口','风','水']];
  for(const [i,choices] of questions.entries()){
    await p.waitForFunction(v=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===v,choices.join(''));
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'？梯':'乌？');
    if(i===0){await tap('风');assert.equal(await p.locator('.answer.right').count(),0);}
    await shot('05-train-'+i);await tap('云');await p.locator('.answer.right').waitFor();
    assert.equal(await p.locator('.mouth-train-state').getAttribute('data-cars'),String(i+1));
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'云梯':'乌云');
  }
  await p.waitForFunction(()=>cloudStars.some(x=>x[0]==='quiz'));
  const trace=p.locator('#trace');await trace.waitFor();
  for(const [i,name] of ['横','横','撇折','点'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await trace.evaluate((svg,i)=>{
    const q=svg.querySelectorAll('.outline')[i],total=q.getTotalLength(),matrix=svg.getScreenCTM();
    return Array.from({length:46},(_,j)=>{const pt=q.getPointAtLength(total*j/45),p=svg.createSVGPoint();p.x=pt.x;p.y=pt.y;const c=p.matrixTransform(matrix);return {x:c.x,y:c.y,id:0};});
   },i);
   await finger('touchStart',points[0]);for(const pt of points.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.waitForFunction(()=>cloudStars.some(x=>x[0]==='write'&&x[1]==='★ +1'));
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await expectAudio('win','cloud-win');await shot('06-win');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.2')).done),true);
  assert.deepEqual([...new Set(await p.evaluate(()=>cloudStars.map(row=>row[0])))],['learn','know','read','quiz','write']);
  assert.deepEqual(network,[]);assert.deepEqual(err,[]);
  console.log('PASS Cloud: touch and drag magic, four cards, three readings, four route choices, continuous stroke and save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
