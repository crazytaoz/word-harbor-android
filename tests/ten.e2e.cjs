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
   for(const id of [1,...Array.from({length:29},(_,i)=>14+i)])localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}');
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.tenAudio=[];window.tenStars=[];
   new MutationObserver(changes=>changes.forEach(change=>Array.from(change.addedNodes).forEach(node=>{
    if(node.nodeType!==Node.ELEMENT_NODE)return;
    const pulse=node.matches('[data-stage-star]')?node:node.querySelector('[data-stage-star]');
    if(pulse)tenStars.push([pulse.dataset.stageStar,pulse.textContent,Boolean(document.querySelector('[data-ten-topped=true]'))]);
   }))).observe(document,{subtree:true,childList:true});
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const scene=document.getElementById('stage').dataset.scene,clip=this.src.split('/').pop();
    for(const event of ['playing','ended'])this.addEventListener(event,()=>tenAudio.push([event,scene,clip].join(':')),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const out=process.env.TEST_SCREENSHOTS;if(out)fs.mkdirSync(out,{recursive:true});const shot=n=>out?p.screenshot({path:path.join(out,n+'.png')}):Promise.resolve();
  const expectAudio=(scene,clip)=>muted?Promise.resolve():p.waitForFunction(x=>tenAudio.includes(x),'ended:'+scene+':'+clip+'.mp3');
  const tap=n=>p.getByRole('button',{name:n,exact:true}).tap();
  const cdp=await context.newCDPSession(p),finger=(kind,q)=>cdp.send('Input.dispatchTouchEvent',{type:kind,touchPoints:q?[q]:[]});
  await tap('继续学「十」');await expectAudio('intro','ten-shi');
  const choices=[
    ['pink','dump','bus','bottom-blue','red','cross-blue','police','fire','yellow','ambulance'],
    ['dump','bus','yellow','tractor','side-blue','tow','tank','red','bottom-blue','police']
  ];
  for(const [n,order] of choices.entries()){
   const board=p.locator('#ten-traffic[data-ten-board="'+n+'"]');
   await board.waitFor();await shot('01-traffic-'+n);
   await board.locator('[data-ten-car="police"]').tap();
   assert.equal(await board.getAttribute('data-ten-left'),'10');
   assert.equal(await board.locator('.ten-blocked').count(),1);
   for(const [i,id] of order.entries()){
    await p.locator('#ten-traffic[data-ten-phase=drive]').waitFor();
    const button=board.locator('[data-ten-car="'+id+'"]'),box=await button.boundingBox();
    assert(box);
    const axis=await button.getAttribute('data-axis'),x=box.x+box.width/2,y=box.y+box.height/2;
    await finger('touchStart',{x,y,id:0});
    for(let d=8;d<=40;d+=8)await finger('touchMove',{x:x+(axis==='h'?d:0),y:y+(axis==='v'?d:0),id:0});
    await finger('touchEnd');
    await p.waitForFunction(n=>document.getElementById('ten-traffic')?.dataset.tenLeft===String(n),9-i);
   }
  }
  await p.locator('.ten-reveal').waitFor();await shot('02-ten-reveal');
  for(const [i,key] of ['ten-shi','shizi','shiliang','ten-sentence'].entries()){
   await p.locator('[data-ten-know]').tap();
   assert.equal(await p.locator('[data-ten-know-stage="'+(i+1)+'"] button').count(),i+1);
   await expectAudio('know',key);
  }
  for(const [i,[word,key]] of [['十','ten-shi'],['十辆','shiliang'],['十个','shige']].entries()){
   await expectAudio('read',key);await tap('点麦克风跟读 '+word);
   await p.waitForFunction(()=>{const el=document.getElementById('mic-progress');return el&&Number(el.getAttribute('stroke-dashoffset'))>16;});
   await p.locator('.read-finished').waitFor();
   assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
   assert.equal(await p.locator('.ten-pass').count(),i===1?2:1);await shot('04-workshop-'+i);
  }
  await p.waitForFunction(()=>tenStars.some(x=>x[0]==='read'&&x[1]==='★ +1'));
  const qs=[['十','八','六','小'],['十','车','女','七'],['小','木','十','八'],['十','木','九','车']];
  for(const [i,choices] of qs.entries()){
   await p.waitForFunction(v=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===v,choices.join(''));
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'？辆':'？字');
   await tap('十');
   assert.equal(await p.locator('[data-ten-scoops]').getAttribute('data-ten-scoops'),String(i+1));await shot('05-crop-'+i);
  }
  await p.waitForFunction(()=>tenStars.some(x=>x[0]==='quiz'&&x[1]==='★ +1'&&x[2]));
  if(await p.locator('[data-ten-topped=true]').count())await shot('05-ice-cream');
  const trace=p.locator('#trace');await trace.waitFor();
  for(const [i,name] of ['横','竖'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await trace.evaluate((svg,i)=>{
    const q=svg.querySelectorAll('.outline')[i],total=q.getTotalLength(),matrix=svg.getScreenCTM();
    return Array.from({length:46},(_,j)=>{const pt=q.getPointAtLength(total*j/45),p=svg.createSVGPoint();p.x=pt.x;p.y=pt.y;const c=p.matrixTransform(matrix);return {x:c.x,y:c.y,id:0};});
   },i);
   await finger('touchStart',points[0]);for(const pt of points.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.waitForFunction(()=>tenStars.some(x=>x[0]==='write'&&x[1]==='★ +1'));
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await expectAudio('win','ten-win');await shot('06-win');
  assert.equal(await p.locator('.two-win-banner b').textContent(),'★ +3');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.45')).done),true);
  assert.deepEqual(network,[]);assert.deepEqual(err,[]);
  console.log('PASS Ten: both ten-car boards with blocked cars and 20 direction swipes, traffic narration, four scoops, two purple strokes and exact +3');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
