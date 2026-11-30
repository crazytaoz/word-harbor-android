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
   for(const id of [1,...Array.from({length:26},(_,i)=>14+i)])localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}');
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.sixAudio=[];
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const scene=document.getElementById('stage').dataset.scene,clip=this.src.split('/').pop();
    for(const event of ['playing','ended'])this.addEventListener(event,()=>sixAudio.push([event,scene,clip].join(':')),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const out=process.env.TEST_SCREENSHOTS;if(out)fs.mkdirSync(out,{recursive:true});const shot=n=>out?p.screenshot({path:path.join(out,n+'.png')}):Promise.resolve();
  const expectAudio=(scene,clip)=>muted?Promise.resolve():p.waitForFunction(x=>sixAudio.includes(x),'ended:'+scene+':'+clip+'.mp3');
  const tap=n=>p.getByRole('button',{name:n,exact:true}).tap();
  const cdp=await context.newCDPSession(p),finger=(kind,q)=>cdp.send('Input.dispatchTouchEvent',{type:kind,touchPoints:q?[q]:[]});
  await tap('继续学「六」');await expectAudio('intro','six-liu');
  await p.locator('#six-ride[data-six-phase=ride]').waitFor();await shot('01-strawberry-city');
  // Select the actual visible upcoming grate as it approaches rather than sleep a fixed
  // wall-clock duration; this remains usable if the shared Linux host skips a frame.
  await p.waitForFunction(()=>{
    const g=document.querySelector('svg [data-six-obstacles] > g');if(!g)return false;
    const m=g.transform.baseVal.consolidate();return m&&m.matrix.e>256&&m.matrix.e<311;
  });
  await p.locator('[data-six-hop]').tap();
  await p.locator('#six-ride[data-six-cleared="1"]').waitFor({timeout:5200});
  await shot('02-six-lit');
  await p.locator('#six-ride[data-six-phase=party]').waitFor({timeout:41000});await shot('03-fruit-shop');
  for(const [i,key] of ['six-liu','liuyi','liuge','six-sentence'].entries()){
   await p.locator('[data-six-know]').tap();
   assert.equal(await p.locator('[data-six-know-stage="'+(i+1)+'"] button').count(),i+1);
   await expectAudio('know',key);
  }
  for(const [i,[word,key]] of [['六','six-liu'],['六个','liuge'],['六块','liukuai']].entries()){
   await expectAudio('read',key);await tap('点麦克风跟读 '+word);
   await p.waitForFunction(()=>{const el=document.getElementById('mic-progress');return el&&Number(el.getAttribute('stroke-dashoffset'))>16;});
   await p.locator('.read-finished').waitFor();
   assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
   assert.equal(await p.locator('[data-six-gifts]').getAttribute('data-six-gifts'),String(i+1));await shot('04-shelf-'+i);
  }
  const qs=[['马','六','女','力'],['车','六','五','牛'],['五','足','六','马'],['六','马','女','足']];
  for(const [i,choices] of qs.entries()){
   await p.waitForFunction(v=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===v,choices.join(''));
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'？个':'？一');
   await tap('六');assert.equal(await p.locator('.mouth-train-state').getAttribute('data-route'),String(i+1));
   assert.equal(await p.locator('.mouth-train-state').getAttribute('data-cars'),String(i+1));await shot('05-rail-'+i);
  }
  const trace=p.locator('#trace');await trace.waitFor();
  for(const [i,name] of ['点','横','撇','点'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await trace.evaluate((svg,i)=>{
    const q=svg.querySelectorAll('.outline')[i],total=q.getTotalLength(),matrix=svg.getScreenCTM();
    return Array.from({length:46},(_,j)=>{const pt=q.getPointAtLength(total*j/45),p=svg.createSVGPoint();p.x=pt.x;p.y=pt.y;const c=p.matrixTransform(matrix);return {x:c.x,y:c.y,id:0};});
   },i);
   await finger('touchStart',points[0]);for(const pt of points.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await expectAudio('win','six-win');await shot('06-win');
  assert.equal(await p.locator('.two-win-banner b').textContent(),'★ +5');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.40')).done),true);
  assert.deepEqual(network,[]);assert.deepEqual(err,[]);
  console.log('PASS Six: real timed touch hop and fruit shop, three shelf rounds, exact four railway prompts and choices, four orange strokes and +5');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
