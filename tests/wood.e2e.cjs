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
   for(const id of [1,...Array.from({length:27},(_,i)=>14+i)])localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}');
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.woodAudio=[];
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const scene=document.getElementById('stage').dataset.scene,clip=this.src.split('/').pop();
    for(const event of ['playing','ended'])this.addEventListener(event,()=>woodAudio.push([event,scene,clip].join(':')),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const out=process.env.TEST_SCREENSHOTS;if(out)fs.mkdirSync(out,{recursive:true});const shot=n=>out?p.screenshot({path:path.join(out,n+'.png')}):Promise.resolve();
  const expectAudio=(scene,clip)=>muted?Promise.resolve():p.waitForFunction(x=>woodAudio.includes(x),'ended:'+scene+':'+clip+'.mp3');
  const tap=n=>p.getByRole('button',{name:n,exact:true}).tap();
  const cdp=await context.newCDPSession(p),finger=(kind,q)=>cdp.send('Input.dispatchTouchEvent',{type:kind,touchPoints:q?[q]:[]});
  await tap('继续学「木」');await expectAudio('intro','wood-mu');
  for(const [round,[count,targets]] of [[4,[3]],[6,[1,3]],[8,[1,5,7]]].entries()){
   const scope=p.locator('#wood-freeze[data-wood-round="'+round+'"]');
   await scope.waitFor();
   assert.equal(await scope.locator('[data-wood-pick]').count(),count);
   await shot('01-wood-dance-'+round);
   await p.locator('#wood-freeze[data-wood-round="'+round+'"][data-wood-phase=choose]').waitFor();
   const decoy=Array.from({length:count},(_,i)=>i).find(i=>!targets.includes(i));
   await scope.locator('[data-wood-pick="'+decoy+'"]').tap();
   assert.equal(await scope.getAttribute('data-wood-found'),'0');
   for(const [i,target] of targets.entries()){
    await scope.locator('[data-wood-pick="'+target+'"]').tap();
    assert.equal(await scope.getAttribute('data-wood-found'),String(i+1));
   }
   await shot('02-wood-clear-'+round);
  }
  for(const [i,key] of ['wood-mu','muchai','muchuang','wood-sentence'].entries()){
   await p.locator('[data-wood-know]').tap();
   assert.equal(await p.locator('[data-wood-know-stage="'+(i+1)+'"] button').count(),i+1);
   await expectAudio('know',key);
  }
  for(const [i,[word,key]] of [['木','wood-mu'],['木材','mucai'],['木马','muma']].entries()){
   await expectAudio('read',key);await tap('点麦克风跟读 '+word);
   await p.waitForFunction(()=>{const el=document.getElementById('mic-progress');return el&&Number(el.getAttribute('stroke-dashoffset'))>16;});
   await p.locator('.read-finished').waitFor();
   assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
   assert.equal(await p.locator('[data-wood-project]').getAttribute('data-wood-project'),String(i+1));await shot('04-workshop-'+i);
  }
  const qs=[['牙','木','女','车'],['六','七','木','力'],['足','木','七','力'],['木','马','女','力']];
  for(const [i,choices] of qs.entries()){
   await p.waitForFunction(v=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===v,choices.join(''));
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'？床':'？柴');
   await tap('木');
   assert.equal(await p.locator('[data-wood-crops]').getAttribute('data-wood-crops'),String(i+1));await shot('05-crop-'+i);
  }
  const trace=p.locator('#trace');await trace.waitFor();
  for(const [i,name] of ['横','竖','撇','捺'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await trace.evaluate((svg,i)=>{
    const q=svg.querySelectorAll('.outline')[i],total=q.getTotalLength(),matrix=svg.getScreenCTM();
    return Array.from({length:46},(_,j)=>{const pt=q.getPointAtLength(total*j/45),p=svg.createSVGPoint();p.x=pt.x;p.y=pt.y;const c=p.matrixTransform(matrix);return {x:c.x,y:c.y,id:0};});
   },i);
   await finger('touchStart',points[0]);for(const pt of points.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await expectAudio('win','wood-win');await shot('06-win');
  assert.equal(await p.locator('.two-win-banner b').textContent(),'★ +2');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.41')).done),true);
  assert.deepEqual(network,[]);assert.deepEqual(err,[]);
  console.log('PASS Wood: 4/6/8 freeze rounds, three workshop choices, exact four orchards, four cyan strokes and +2');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
