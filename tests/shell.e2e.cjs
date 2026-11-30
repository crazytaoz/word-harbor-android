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
   for(const id of [1,...Array.from({length:32},(_,i)=>14+i)])localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}');
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.shellAudio=[];window.shellStars=[];
   new MutationObserver(changes=>changes.forEach(change=>Array.from(change.addedNodes).forEach(node=>{
    if(node.nodeType!==Node.ELEMENT_NODE)return;
    const pulse=node.matches('[data-stage-star]')?node:node.querySelector('[data-stage-star]');
    if(pulse)shellStars.push([pulse.dataset.stageStar,pulse.textContent]);
   }))).observe(document,{subtree:true,childList:true});
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const scene=document.getElementById('stage').dataset.scene,clip=this.src.split('/').pop();
    for(const event of ['playing','ended'])this.addEventListener(event,()=>shellAudio.push([event,scene,clip].join(':')),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const out=process.env.TEST_SCREENSHOTS;if(out)fs.mkdirSync(out,{recursive:true});const shot=n=>out?p.screenshot({path:path.join(out,n+'.png')}):Promise.resolve();
  const expectAudio=(scene,clip)=>muted?Promise.resolve():p.waitForFunction(x=>shellAudio.includes(x),'ended:'+scene+':'+clip+'.mp3');
  const tap=n=>p.getByRole('button',{name:n,exact:true}).tap();
  const cdp=await context.newCDPSession(p),finger=(kind,q)=>cdp.send('Input.dispatchTouchEvent',{type:kind,touchPoints:q?[q]:[]});
  await tap('继续学「贝」');await expectAudio('intro','shell-bei');
  const play=p.locator('#shell-hide');
  const objects=['blue','green','pink-heart','yellow-heart','red','violet'];
  await expectAudio('learn','shell-guide');
  await play.waitFor();await shot('01-ocean');
  for(const [i,id] of objects.entries()){
    await play.locator('[data-shell-pick="'+id+'"]').tap();
    assert.equal(await play.getAttribute('data-shell-found'),String(i+1));
    assert.equal(await play.locator('[data-shell-pick="'+id+'"]').count(),0);
  }
  await p.locator('[data-shell-phase=dance] .shell-dancer').waitFor();
  await shot('02-dance');
  await p.waitForFunction(()=>shellStars.some(x=>x[0]==='learn'));
  for(const [i,key] of ['shell-bei','shell-beike','shell-shanbei','shell-sentence'].entries()){
    await p.locator('[data-shell-know]').tap();
    assert.equal(await p.locator('[data-shell-know-stage="'+(i+1)+'"] button').count(),i+1);
    await expectAudio('know',key);
  }
  await p.waitForFunction(()=>shellStars.some(x=>x[0]==='know'));
  for(const [i,[word,key]] of [['贝','shell-bei'],['贝壳','shell-beike'],['扇贝','shell-shanbei']].entries()){
    await expectAudio('read',key);await tap('点麦克风跟读 '+word);
    await p.waitForFunction(()=>{const el=document.getElementById('mic-progress');return el&&Number(el.getAttribute('stroke-dashoffset'))>16;});
    await p.locator('.read-finished').waitFor();
    assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
    await p.locator('.shell-lift').waitFor();await shot('03-dig-'+i);
  }
  await p.waitForFunction(()=>shellStars.some(x=>x[0]==='read'));
  const qs=[['八','小','贝','七'],['车','十','八','贝'],['贝','九','八','车'],['十','牙','贝','七']];
  for(const [i,choices] of qs.entries()){
    await p.waitForFunction(v=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===v,choices.join(''));
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'扇？':'？壳');
    await p.locator(".cue").tap({trial:true});
    if(i===0){await tap('小');assert.equal(await p.locator('.shell-sip').count(),0);}
    await tap('贝');await p.locator('.shell-sip').waitFor();
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'扇贝':'贝壳');
    await shot('04-juice-'+i);
  }
  await p.waitForFunction(()=>shellStars.some(x=>x[0]==='quiz'));
  const trace=p.locator('#trace');await trace.waitFor();
  for(const [i,name] of ['竖','横折','撇','点'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await trace.evaluate((svg,i)=>{
    const q=svg.querySelectorAll('.outline')[i],total=q.getTotalLength(),matrix=svg.getScreenCTM();
    return Array.from({length:46},(_,j)=>{const pt=q.getPointAtLength(total*j/45),p=svg.createSVGPoint();p.x=pt.x;p.y=pt.y;const c=p.matrixTransform(matrix);return {x:c.x,y:c.y,id:0};});
   },i);
   await finger('touchStart',points[0]);for(const pt of points.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.waitForFunction(()=>shellStars.some(x=>x[0]==='write'&&x[1]==='★ +1'));
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await expectAudio('win','shell-win');await shot('06-win');
  assert.equal(await p.locator('.two-win-banner b').textContent(),'★ +5');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.46')).done),true);
  assert.deepEqual([...new Set(await p.evaluate(()=>shellStars.map(row=>row[0])))],['learn','know','read','quiz','write']);
  assert.deepEqual(network,[]);assert.deepEqual(err,[]);
  console.log('PASS Shell: six taps, five stars, ordered recognition and digs, four correct juice rounds and continuous folding stroke');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
