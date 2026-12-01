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
   for(const id of [1,2,3,4,5,7,8,9,10])localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}');
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.personAudio=[];window.personStars=[];window.personReads=[];
   new MutationObserver(changes=>changes.forEach(change=>Array.from(change.addedNodes).forEach(node=>{
    if(node.nodeType!==Node.ELEMENT_NODE)return;
    const pulse=node.matches('[data-stage-star]')?node:node.querySelector('[data-stage-star]');
    if(pulse)personStars.push([pulse.dataset.stageStar,pulse.textContent]);
    const read=node.matches('.read-finished')?node:node.querySelector('.read-finished');
    if(read)personReads.push(read.textContent);
   }))).observe(document,{subtree:true,childList:true});
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const scene=document.getElementById('stage').dataset.scene,clip=this.src.split('/').pop();
    for(const event of ['playing','ended'])this.addEventListener(event,()=>personAudio.push([event,scene,clip].join(':')),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const out=process.env.TEST_SCREENSHOTS;if(out)fs.mkdirSync(out,{recursive:true});const shot=n=>out?p.screenshot({path:path.join(out,n+'.png')}):Promise.resolve();
  const expectAudio=(scene,clip)=>muted?Promise.resolve():p.waitForFunction(x=>personAudio.includes(x),'ended:'+scene+':'+clip+'.mp3');
  const tap=n=>p.getByRole('button',{name:n,exact:true}).tap();
  const cdp=await context.newCDPSession(p),finger=(kind,q)=>cdp.send('Input.dispatchTouchEvent',{type:kind,touchPoints:q?[q]:[]});
  await tap('打开人字关卡');await expectAudio('intro','person-ren');
  await p.locator('[data-ren-step="0"]').waitFor();await expectAudio('learn','person-guide');
  await shot('01-stilts-road');await tap('踩左脚印');
  assert.equal(await p.locator('[data-ren-step]').getAttribute('data-ren-step'),'0');
  await p.waitForFunction(()=>document.querySelector('.fire-tip')?.textContent.includes('换一只脚'));
  const seen=new Set(), recover=[];
  for(let i=0;i<19;i++){
    const frame=p.locator('[data-ren-step]');
    seen.add(await frame.getAttribute('data-ren-terrain'));
    const button=p.locator('[data-ren-foot][aria-current="true"]:not(:disabled)');
    await button.tap();
    await p.locator('[data-ren-step="'+(i+1)+'"]').waitFor({state:'attached'});
    const slip=await frame.getAttribute('data-ren-recovery');
    if(slip){
      recover.push(slip);await shot('01-slip-'+slip);
      await button.tap();
      await p.locator('[data-ren-recovery=""]').waitFor({state:'attached'});
      assert.equal(await frame.getAttribute('data-ren-step'),String(i+1));
    }
  }
  assert.deepEqual([...seen],['road','pond','ice','peel','flags']);
  assert.deepEqual(recover,['ice','peel']);
  await p.waitForFunction(()=>personStars.some(x=>x[0]==='learn'));
  for(const [i,[word,key]] of [['人','ren'],['老人','elder'],['巨人','giant'],['巨人长得真高呀。','sentence']].entries()){
    await p.locator('[data-ren-know]').tap();const step=p.locator('[data-ren-know-step="'+(i+1)+'"]');await step.waitFor();
    assert.equal(await step.locator('button').nth(i).textContent(),word);
    if(i>0)await shot('02-vocabulary-'+i);
    await expectAudio('know','person-'+key);
  }
  await p.waitForFunction(()=>personStars.some(x=>x[0]==='know'));
  for(const [i,[word,key]] of [['人','ren'],['古人','ancient'],['男人','adult']].entries()){
    await expectAudio('read','person-'+key);await tap('点麦克风跟读 '+word);
    await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>16);
    await shot('03-forest-'+i);await p.waitForFunction(n=>personReads.length>=n,i+1);
    assert.match(await p.evaluate(n=>personReads[n],i),/不判断发音/);
  }
  await p.waitForFunction(()=>personStars.some(x=>x[0]==='read'));
  const questions=[['人','风','火','石'],['水','田','人','月'],['月','云','人','山'],['水','人','雨','月']];
  for(const [i,choices] of questions.entries()){
    const section=p.locator('.water-quiz[data-ren-round="'+i+'"]');await section.waitFor();
    assert.deepEqual(await p.locator('.answer').allTextContents(),choices);
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'巨？':'老？');
    if(i===0){
      await tap('风');assert.equal(await p.locator('.answer.right').count(),0);
      assert.equal(await section.getAttribute('data-ren-prizes'),'0');
      assert.match(await p.locator('#feedback').textContent(),/再听一听/);
      await expectAudio('quiz','again');
      if(!muted){
        const clip=(await p.locator('.cue').getAttribute('data-say'))+'.mp3';
        const label='ended:quiz:'+clip;
        const before=await p.evaluate(k=>personAudio.filter(x=>x===k).length,label);
        await tap('播放题目读音');await p.waitForFunction(([k,n])=>personAudio.filter(x=>x===k).length>n,[label,before]);
      }
    }
    await shot('04-prize-'+i);await tap('人');await p.locator('.answer.right').waitFor();
    await p.locator('[data-ren-prizes="'+(i+1)+'"]').waitFor();
    assert.equal(await p.locator('[data-ren-prize="'+i+'"]').count(),1);
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'巨人':'老人');
  }
  await p.locator('#stage[data-scene="write"]').waitFor();
  const trace=p.locator('#trace');await trace.waitFor();await shot('06-write');
  for(const [i,name] of ['撇','捺'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await trace.evaluate((svg,i)=>{
    const q=svg.querySelectorAll('.outline')[i],total=q.getTotalLength(),matrix=svg.getScreenCTM();
    return Array.from({length:46},(_,j)=>{const pt=q.getPointAtLength(total*j/45),p=svg.createSVGPoint();p.x=pt.x;p.y=pt.y;const c=p.matrixTransform(matrix);return {x:c.x,y:c.y,id:0};});
   },i);
   await finger('touchStart',points[0]);for(const pt of points.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await expectAudio('win','person-win');await shot('07-win');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.11')).done),true);
  assert.deepEqual([...new Set(await p.evaluate(()=>personStars.map(row=>row[0])))],['learn','know','read']);
  assert.deepEqual(network,[]);assert.deepEqual(err,[]);
  console.log('PASS Person: both feet through all five terrains, recovery, door vocabulary, three read-alongs, four exact robot rewards, two traced strokes and saved progress');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
