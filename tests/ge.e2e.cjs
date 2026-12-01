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
   window.geAudio=[];window.geStars=[];window.geReads=[];
   new MutationObserver(changes=>changes.forEach(change=>Array.from(change.addedNodes).forEach(node=>{
    if(node.nodeType!==Node.ELEMENT_NODE)return;
    const pulse=node.matches('[data-stage-star]')?node:node.querySelector('[data-stage-star]');
    if(pulse)geStars.push([pulse.dataset.stageStar,pulse.textContent]);
    const read=node.matches('.read-finished')?node:node.querySelector('.read-finished');
    if(read)geReads.push(read.textContent);
   }))).observe(document,{subtree:true,childList:true});
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const scene=document.getElementById('stage').dataset.scene,clip=this.src.split('/').pop();
    for(const event of ['playing','ended'])this.addEventListener(event,()=>geAudio.push([event,scene,clip].join(':')),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const out=process.env.TEST_SCREENSHOTS;if(out)fs.mkdirSync(out,{recursive:true});const shot=n=>out?p.screenshot({path:path.join(out,n+'.png')}):Promise.resolve();
  const expectAudio=(scene,clip)=>muted?Promise.resolve():p.waitForFunction(x=>geAudio.includes(x),'ended:'+scene+':'+clip+'.mp3');
  const tap=n=>p.getByRole('button',{name:n,exact:true}).tap();
  const cdp=await context.newCDPSession(p),finger=(kind,q)=>cdp.send('Input.dispatchTouchEvent',{type:kind,touchPoints:q?[q]:[]});
  await tap('打开个字关卡');await expectAudio('intro','ge-ge');
  await p.locator('[data-ge-category="coat"]').waitFor();await expectAudio('learn','ge-guide');
  await shot('01-wardrobe');
  assert.equal(await p.locator('[data-ge-gift]').isVisible(),false);
  await tap('帽子');await tap('棕锥帽');
  await tap('粉色腰带套装');
  const faceIcons=await p.locator('.ge-palette svg').evaluateAll(nodes=>nodes.map(x=>x.innerHTML));assert.equal(new Set(faceIcons).size,3);
  await tap('卷发红腮笑脸');await tap('棕红领结');
  await tap('帽子');await tap('蓝色宽檐帽');
  assert.equal(await p.locator('[data-ge-choice="2"]').getAttribute('aria-current'),'true');
  await tap('完成装扮');await p.locator('[data-ge-next]').waitFor();await shot('01-birds');
  await p.waitForFunction(()=>geStars.some(x=>x[0]==='learn'));
  for(const [i,[action,word,key]] of [['认识个','个','ge'],['分开西瓜','半个','half'],['合起西瓜','整个','whole'],['听西瓜地的句子','这个稻草人守护着西瓜地。','sentence']].entries()){
    await tap(action);const step=p.locator('[data-ge-know-step="'+(i+1)+'"]');await step.waitFor();
    assert.equal(await step.locator('button').nth(i).textContent(),word);
    if(i===1)assert.equal(await p.locator('.ge-melon-split').count(),1);
    if(i===2)assert.equal(await p.locator('.ge-melon-join').count(),1);
    await shot('02-melon-'+i);
    await expectAudio('know','ge-'+key);
  }
  await p.waitForFunction(()=>geStars.some(x=>x[0]==='know'));
  for(const [i,[word,key]] of [['个','ge'],['两个','two'],['多个','many']].entries()){
    await expectAudio('read','ge-'+key);
    assert.equal(await p.locator('[data-ge-crows]').getAttribute('data-ge-crows'),String(i));await tap('点麦克风跟读 '+word);
    await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>16);
    await shot('03-field-'+i);await p.waitForFunction(n=>geReads.length>=n,i+1);
    assert.equal(await p.locator('[data-ge-crows]').getAttribute('data-ge-crows'),String([1,2,4][i]));
    await shot('03-reveal-'+i);
    assert.match(await p.evaluate(n=>geReads[n],i),/不判断发音/);
  }
  await p.waitForFunction(()=>geStars.some(x=>x[0]==='read'));
  const questions=[['月','个','石','田'],['月','火','田','个'],['风','个','山','田'],['云','山','个','风']];
  for(const [i,choices] of questions.entries()){
    const section=p.locator('.water-quiz[data-ge-round="'+i+'"]');await section.waitFor();
    assert.deepEqual(await p.locator('.answer').allTextContents(),choices);
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'整？':'半？');
    if(i===0){
      await tap('月');assert.equal(await p.locator('.answer.right').count(),0);
      assert.equal(await section.getAttribute('data-ge-prizes'),'0');
      assert.match(await p.locator('#feedback').textContent(),/再听一听/);
      await expectAudio('quiz','again');
      if(!muted){
        const clip=(await p.locator('.cue').getAttribute('data-say'))+'.mp3';
        const label='ended:quiz:'+clip;
        const before=await p.evaluate(k=>geAudio.filter(x=>x===k).length,label);
        await tap('播放题目读音');await p.waitForFunction(([k,n])=>geAudio.filter(x=>x===k).length>n,[label,before]);
      }
    }
    await shot('04-prize-'+i);await tap('个');await p.locator('.answer.right').waitFor();
    await p.locator('[data-ge-prizes="'+(i+1)+'"]').waitFor();
    assert.equal(await p.locator('[data-ge-prize="'+i+'"]').count(),1);
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'整个':'半个');
  }
  await p.locator('#stage[data-scene="write"]').waitFor();
  const trace=p.locator('#trace');await trace.waitFor();await shot('06-write');
  for(const [i,name] of ['撇','捺','竖'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await trace.evaluate((svg,i)=>{
    const q=svg.querySelectorAll('.outline')[i],total=q.getTotalLength(),matrix=svg.getScreenCTM();
    return Array.from({length:46},(_,j)=>{const pt=q.getPointAtLength(total*j/45),p=svg.createSVGPoint();p.x=pt.x;p.y=pt.y;const c=p.matrixTransform(matrix);return {x:c.x,y:c.y,id:0};});
   },i);
   await finger('touchStart',points[0]);for(const pt of points.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await expectAudio('win','ge-win');assert.equal(await p.locator('[data-ge-finished-chalkboard]').count(),1);await shot('07-win');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.12')).done),true);
  assert.deepEqual([...new Set(await p.evaluate(()=>geStars.map(row=>row[0])))],['learn','know','read']);
  assert.deepEqual(network,[]);assert.deepEqual(err,[]);
  console.log('PASS Ge: four costume categories and birds, split and rejoin melon, three read-alongs revealing four scarecrows, four exact prizes, three strokes and saved progress');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
