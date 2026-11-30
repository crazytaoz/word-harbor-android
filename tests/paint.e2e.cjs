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
   for(const id of [1,...Array.from({length:34},(_,i)=>14+i)])localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}');
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.paintAudio=[];window.paintStars=[];
   new MutationObserver(changes=>changes.forEach(change=>Array.from(change.addedNodes).forEach(node=>{
    if(node.nodeType!==Node.ELEMENT_NODE)return;
    const pulse=node.matches('[data-stage-star]')?node:node.querySelector('[data-stage-star]');
    if(pulse)paintStars.push([pulse.dataset.stageStar,pulse.textContent]);
   }))).observe(document,{subtree:true,childList:true});
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const scene=document.getElementById('stage').dataset.scene,clip=this.src.split('/').pop();
    for(const event of ['playing','ended'])this.addEventListener(event,()=>paintAudio.push([event,scene,clip].join(':')),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const out=process.env.TEST_SCREENSHOTS;if(out)fs.mkdirSync(out,{recursive:true});const shot=n=>out?p.screenshot({path:path.join(out,n+'.png')}):Promise.resolve();
  const expectAudio=(scene,clip)=>muted?Promise.resolve():p.waitForFunction(x=>paintAudio.includes(x),'ended:'+scene+':'+clip+'.mp3');
  const tap=n=>p.getByRole('button',{name:n,exact:true}).tap();
  const cdp=await context.newCDPSession(p),finger=(kind,q)=>cdp.send('Input.dispatchTouchEvent',{type:kind,touchPoints:q?[q]:[]});
  await tap('继续学「画」');await expectAudio('intro','paint-hua');
  const play=p.locator('#paint-color');await play.waitFor();await expectAudio('learn','paint-guide');await shot('01-easel');
  async function tapArt(attr,id){
   const el=p.locator('[data-paint-'+attr+'="'+id+'"]');
   const xy=await el.evaluate(e=>{
    const z=e.getBoundingClientRect();
    for(const dy of [.5,.4,.6,.25,.75,.1,.9])for(const dx of [.5,.4,.6,.25,.75,.1,.9]){
     const x=Math.round(z.x+z.width*dx),y=Math.round(z.y+z.height*dy),top=document.elementFromPoint(x,y);
     if(top&&e.contains(top))return {x,y,id:0};
    }
    return null;
   });
   assert.ok(xy,'visible paint control '+id);await finger('touchStart',xy);await finger('touchEnd');
  }
  for(const [color,region] of [['yellow','bird-body'],['orange','face'],['violet','sprite-body'],['green','crop-ne']]){
   await tapArt('crayon',color);await tapArt('region',region);
  }
  assert.equal(await play.getAttribute('data-paint-subjects'),'3');
  await shot('02-color');await tap('完成这一幅画');
  await p.waitForFunction(()=>paintStars.some(x=>x[0]==='learn'));
  for(const [i,key] of ['paint-hua','paint-huajia','paint-huahua','paint-sentence'].entries()){
    await p.locator('[data-paint-know]').tap();
    assert.equal(await p.locator('[data-paint-know-stage="'+(i+1)+'"] button').count(),i+1);
    await expectAudio('know',key);
    if(i===2)await shot('03-dragon');
  }
  await p.waitForFunction(()=>paintStars.some(x=>x[0]==='know'));
  for(const [word,key,picture] of [['画','paint-hua','wheat'],['画图','paint-huatu','turtle'],['绘画','paint-huihua','window']]){
    await expectAudio('read',key);await tap('点麦克风跟读 '+word);
    await p.waitForFunction(()=>{const el=document.getElementById('mic-progress');return el&&Number(el.getAttribute('stroke-dashoffset'))>16;});
    await p.locator('.read-finished').waitFor();
    assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
    await p.locator('[data-paint-drawing="'+picture+'"]').waitFor();await shot('04-'+picture);
  }
  await p.waitForFunction(()=>paintStars.some(x=>x[0]==='read'));
  const questions=[['木','贝','画','小'],['贝','画','木','八'],['十','画','八','贝'],['画','禾','木','七']];
  for(const [i,choices] of questions.entries()){
    await p.waitForFunction(v=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===v,choices.join(''));
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'画？':'？家');
    if(i===0){await tap('贝');assert.equal(await p.locator('.answer.right').count(),0);}
    await tap('画');await p.locator('.answer.right').waitFor();
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'画画':'画家');
    await shot('05-board-'+i);
  }
  await p.waitForFunction(()=>paintStars.some(x=>x[0]==='quiz'));
  const trace=p.locator('#trace');await trace.waitFor();
  for(const [i,name] of ['横','竖','横折','横','竖','横','竖折','竖'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await trace.evaluate((svg,i)=>{
    const q=svg.querySelectorAll('.outline')[i],total=q.getTotalLength(),matrix=svg.getScreenCTM();
    return Array.from({length:46},(_,j)=>{const pt=q.getPointAtLength(total*j/45),p=svg.createSVGPoint();p.x=pt.x;p.y=pt.y;const c=p.matrixTransform(matrix);return {x:c.x,y:c.y,id:0};});
   },i);
   await finger('touchStart',points[0]);for(const pt of points.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.waitForFunction(()=>paintStars.some(x=>x[0]==='write'&&x[1]==='★ +1'));
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await expectAudio('win','paint-win');await shot('06-win');
  assert.equal(await p.locator('.two-win-banner b').textContent(),'★ +5');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.49')).done),true);
  assert.deepEqual([...new Set(await p.evaluate(()=>paintStars.map(row=>row[0])))],['learn','know','read','quiz','write']);
  assert.deepEqual(network,[]);assert.deepEqual(err,[]);
  console.log('PASS Paint: shaped coloring, four cards and dragon, three voiced paintings, four ship rounds, 8 strokes and five stars');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
