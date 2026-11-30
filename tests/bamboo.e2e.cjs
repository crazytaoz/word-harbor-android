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
   for(const id of [1,...Array.from({length:33},(_,i)=>14+i)])localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}');
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.bambooAudio=[];window.bambooStars=[];
   new MutationObserver(changes=>changes.forEach(change=>Array.from(change.addedNodes).forEach(node=>{
    if(node.nodeType!==Node.ELEMENT_NODE)return;
    const pulse=node.matches('[data-stage-star]')?node:node.querySelector('[data-stage-star]');
    if(pulse)bambooStars.push([pulse.dataset.stageStar,pulse.textContent]);
   }))).observe(document,{subtree:true,childList:true});
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const scene=document.getElementById('stage').dataset.scene,clip=this.src.split('/').pop();
    for(const event of ['playing','ended'])this.addEventListener(event,()=>bambooAudio.push([event,scene,clip].join(':')),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const out=process.env.TEST_SCREENSHOTS;if(out)fs.mkdirSync(out,{recursive:true});const shot=n=>out?p.screenshot({path:path.join(out,n+'.png')}):Promise.resolve();
  const expectAudio=(scene,clip)=>muted?Promise.resolve():p.waitForFunction(x=>bambooAudio.includes(x),'ended:'+scene+':'+clip+'.mp3');
  const tap=n=>p.getByRole('button',{name:n,exact:true}).tap();
  const cdp=await context.newCDPSession(p),finger=(kind,q)=>cdp.send('Input.dispatchTouchEvent',{type:kind,touchPoints:q?[q]:[]});
  await tap('继续学「竹」');await expectAudio('intro','bamboo-zhu');
  const play=p.locator('#bamboo-guard');
  await play.waitFor();await shot('01-panda-guard');
  const playedGuide=expectAudio('learn','bamboo-guide');
  for(let id=0;id<15;id++){
   const sel='[data-bamboo-pick="'+id+'"]';
   if(process.env.TRACE_BAMBOO)console.log('Await target',id);
   const handle=await p.waitForFunction(selector=>{
    const b=document.querySelector(selector);if(!b)return null;
    const c=b.getBoundingClientRect();
    for(const dy of [.56,.38,.72,.24]){
      const x=Math.round(c.left+c.width/2),y=Math.round(c.top+c.height*dy);
      const top=document.elementFromPoint(x,y);
      if(top&&b.contains(top))return {x,y,id:0};
    }
    return null;
   },sel,{timeout:8500});
   const xy=await handle.jsonValue();
   await finger('touchStart',xy);await finger('touchEnd');
   try{
    await p.waitForFunction(count=>Number(document.getElementById('bamboo-guard').dataset.bambooHits)===count,id+1,{timeout:850});
   }catch(e){await shot('guard-touch-miss-'+id);throw Error('Target '+id+' tap '+JSON.stringify(xy)+' not scored: '+await play.getAttribute('data-bamboo-hits'),{cause:e});}
   await play.locator(sel).waitFor({state:'detached',timeout:8500});
  }
  await playedGuide;
  await p.waitForFunction(()=>bambooStars.some(x=>x[0]==='learn'));
  for(const [i,key] of ['bamboo-zhu','bamboo-zhukuang','bamboo-zhusun','bamboo-sentence'].entries()){
    await p.locator('[data-bamboo-know]').tap();
    assert.equal(await p.locator('[data-bamboo-know-stage="'+(i+1)+'"] button').count(),i+1);
    await expectAudio('know',key);
    await shot('02-know-'+i);
  }
  await p.waitForFunction(()=>bambooStars.some(x=>x[0]==='know'));
  for(const [i,[word,key]] of [['竹','bamboo-zhu'],['竹叶','bamboo-zhuye'],['竹笋','bamboo-zhusun']].entries()){
    await expectAudio('read',key);
    assert.deepEqual(await p.locator('[data-bamboo-gift]').evaluateAll(el=>el.map(e=>e.dataset.bambooGift)),i===0?['rice','leaf']:['leaf']);
    await tap('点麦克风跟读 '+word);
    await p.waitForFunction(()=>{const el=document.getElementById('mic-progress');return el&&Number(el.getAttribute('stroke-dashoffset'))>16;});
    await p.locator('.read-finished').waitFor();
    assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
    assert.deepEqual(await p.locator('[data-bamboo-gift]').evaluateAll(el=>el.map(e=>e.dataset.bambooGift)),i===2?[]:['leaf']);
    await shot('03-catch-'+i);
  }
  await p.waitForFunction(()=>bambooStars.some(x=>x[0]==='read'));
  const questions=[['竹','八','十','木'],['小','九','贝','竹'],['木','小','贝','竹'],['七','竹','六','车']];
  for(const [i,choices] of questions.entries()){
    await p.waitForFunction(v=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===v,choices.join(''));
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'？笋':'？筐');
    if(i===0){await tap('八');assert.equal(await p.locator('.bamboo-toy').count(),0);}
    await tap('竹');await p.locator('[data-bamboo-toy="'+['star','star','water','yellow'][i]+'"]').waitFor();
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'竹笋':'竹筐');
    await shot('04-robot-'+i);
  }
  await p.waitForFunction(()=>bambooStars.some(x=>x[0]==='quiz'));
  const trace=p.locator('#trace');await trace.waitFor();
  for(const [i,name] of ['撇','横','竖','撇','横','竖钩'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await trace.evaluate((svg,i)=>{
    const q=svg.querySelectorAll('.outline')[i],total=q.getTotalLength(),matrix=svg.getScreenCTM();
    return Array.from({length:46},(_,j)=>{const pt=q.getPointAtLength(total*j/45),p=svg.createSVGPoint();p.x=pt.x;p.y=pt.y;const c=p.matrixTransform(matrix);return {x:c.x,y:c.y,id:0};});
   },i);
   await finger('touchStart',points[0]);for(const pt of points.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.waitForFunction(()=>bambooStars.some(x=>x[0]==='write'&&x[1]==='★ +1'));
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await expectAudio('win','bamboo-win');await shot('06-win');
  assert.equal(await p.locator('.two-win-banner b').textContent(),'★ +5');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.47')).done),true);
  assert.deepEqual([...new Set(await p.evaluate(()=>bambooStars.map(row=>row[0])))],['learn','know','read','quiz','write']);
  assert.deepEqual(network,[]);assert.deepEqual(err,[]);
  console.log('PASS Bamboo: 15 guard taps, five stars, guided recognition/read, timed gifts, four robot rounds and six strokes including the continuous hook');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
