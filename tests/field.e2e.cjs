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
   for(const id of [1,2,3,4,5,7,8,9])localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}');
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.fieldAudio=[];window.fieldStars=[];window.fieldReads=[];
   new MutationObserver(changes=>changes.forEach(change=>Array.from(change.addedNodes).forEach(node=>{
    if(node.nodeType!==Node.ELEMENT_NODE)return;
    const pulse=node.matches('[data-stage-star]')?node:node.querySelector('[data-stage-star]');
    if(pulse)fieldStars.push([pulse.dataset.stageStar,pulse.textContent]);
    const read=node.matches('.read-finished')?node:node.querySelector('.read-finished');
    if(read)fieldReads.push(read.textContent);
   }))).observe(document,{subtree:true,childList:true});
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const scene=document.getElementById('stage').dataset.scene,clip=this.src.split('/').pop();
    for(const event of ['playing','ended'])this.addEventListener(event,()=>fieldAudio.push([event,scene,clip].join(':')),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const out=process.env.TEST_SCREENSHOTS;if(out)fs.mkdirSync(out,{recursive:true});const shot=n=>out?p.screenshot({path:path.join(out,n+'.png')}):Promise.resolve();
  const expectAudio=(scene,clip)=>muted?Promise.resolve():p.waitForFunction(x=>fieldAudio.includes(x),'ended:'+scene+':'+clip+'.mp3');
  const tap=n=>p.getByRole('button',{name:n,exact:true}).tap();
  const cdp=await context.newCDPSession(p),finger=(kind,q)=>cdp.send('Input.dispatchTouchEvent',{type:kind,touchPoints:q?[q]:[]});
  await tap('打开田字关卡');await expectAudio('intro','field-tian');
  await p.locator('[data-field-step="0"]').waitFor();await expectAudio('learn','field-guide');
  await shot('01-field-idle');
  for(let i=0;i<12;i++){
    const name='第 '+(i%4+1)+' 行'+['播种','浇水','收番茄'][Math.floor(i/4)];
    await tap(name);
    await p.locator('[data-field-busy="true"]').waitFor();
    assert.equal(await p.locator('[data-field-row]').count(),0);
    if(i===0||i===4||i===8)await shot('01-row-animation-'+i);
    await p.locator('[data-field-step="'+(i+1)+'"]').waitFor();
  }
  await shot('01-harvested');
  await p.waitForFunction(()=>fieldStars.some(x=>x[0]==='learn'));
  for(const [i,[word,key]] of [['田','tian'],['水田','paddy'],['稻田','rice'],['田地里长着水稻。','sentence']].entries()){
    await p.locator('[data-field-know]').tap();const step=p.locator('[data-field-know-step="'+(i+1)+'"]');await step.waitFor();
    assert.equal(await step.locator('button').nth(i).textContent(),word);
    if(i>0)await shot('02-vocabulary-'+i);
    await expectAudio('know','field-'+key);
  }
  await p.waitForFunction(()=>fieldStars.some(x=>x[0]==='know'));
  for(const [i,[word,key]] of [['田','tian'],['田地','land'],['种田','farm']].entries()){
    await expectAudio('read','field-'+key);await tap('点麦克风跟读 '+word);
    await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>16);
    await shot('03-plough-'+i);await p.waitForFunction(n=>fieldReads.length>=n,i+1);
    assert.match(await p.evaluate(n=>fieldReads[n],i),/不判断发音/);
  }
  await p.waitForFunction(()=>fieldStars.some(x=>x[0]==='read'));
  const questions=[['口','云','雨','田'],['火','田','水','山'],['口','云','田','山'],['水','田','火','云']];
  for(const [i,choices] of questions.entries()){
    const section=p.locator('.water-quiz[data-field-round="'+i+'"]');await section.waitFor();
    assert.deepEqual(await p.locator('.answer').allTextContents(),choices);
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'稻？':'水？');
    if(i===0){
      await tap('口');assert.equal(await p.locator('.answer.right').count(),0);
      assert.equal(await section.getAttribute('data-field-prizes'),'0');
      assert.match(await p.locator('#feedback').textContent(),/再听一听/);
      await expectAudio('quiz','again');
      if(!muted){
        const clip=(await p.locator('.cue').getAttribute('data-say'))+'.mp3';
        const label='ended:quiz:'+clip;
        const before=await p.evaluate(k=>fieldAudio.filter(x=>x===k).length,label);
        await tap('播放题目读音');await p.waitForFunction(([k,n])=>fieldAudio.filter(x=>x===k).length>n,[label,before]);
      }
    }
    await shot('04-prize-'+i);await tap('田');await p.locator('.answer.right').waitFor();
    await p.locator('[data-field-prizes="'+(i+1)+'"]').waitFor();
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'稻田':'水田');
  }
  await p.locator('#stage[data-scene="write"]').waitFor();
  const trace=p.locator('#trace');await trace.waitFor();await shot('06-write');
  for(const [i,name] of ['竖','横折','横','竖','横'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await trace.evaluate((svg,i)=>{
    const q=svg.querySelectorAll('.outline')[i],total=q.getTotalLength(),matrix=svg.getScreenCTM();
    return Array.from({length:46},(_,j)=>{const pt=q.getPointAtLength(total*j/45),p=svg.createSVGPoint();p.x=pt.x;p.y=pt.y;const c=p.matrixTransform(matrix);return {x:c.x,y:c.y,id:0};});
   },i);
   await finger('touchStart',points[0]);for(const pt of points.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await expectAudio('win','field-win');await shot('07-win');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.10')).done),true);
  assert.deepEqual([...new Set(await p.evaluate(()=>fieldStars.map(row=>row[0])))],['learn','know','read']);
  assert.deepEqual(network,[]);assert.deepEqual(err,[]);
  console.log('PASS Field: twelve genuine touch farm rows, rice vocabulary, three read-alongs, four exact robot rewards, five traced strokes and saved progress');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
