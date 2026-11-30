const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const A=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const c=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true,reducedMotion:'reduce'});
  const p=await c.newPage(),err=[],net=[],mute=Boolean(process.env.TEST_MUTED);
  p.on('request',r=>{if(!r.url().startsWith('file:'))net.push(r.url());});
  p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error')err.push(m.text());});
  await p.addInitScript(mute=>{
   for(let id=14;id<=35;id++)if(id!==28&&!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');
   if(mute)localStorage.setItem('wordharbor.muted','1');
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.girlAudio=[];
   HTMLMediaElement.prototype.play=function(){
    scene.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){['playing','ended'].forEach(t=>this.addEventListener(t,()=>girlAudio.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));seen.add(this);}
    return play.call(this);
   };
  },mute);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const dir=process.env.TEST_SCREENSHOTS;if(dir)fs.mkdirSync(dir,{recursive:true});
  const shot=name=>dir?p.screenshot({path:path.join(dir,name+'.png')}):Promise.resolve();
  const pick=name=>p.getByRole('button',{name,exact:true}),tap=name=>pick(name).tap();
  const audio=label=>mute?Promise.resolve():p.waitForFunction(label=>girlAudio.includes(label),label);
  if(mute){const m=p.getByRole('button',{name:'关闭声音',exact:true});if(await m.isVisible())await m.tap();}
  await tap('继续学「女」');await audio('ended:intro:girl-nv.mp3');
  const jump=pick('摆女字姿势'), runner=p.locator('#girl-track');await jump.waitFor();await shot('01-run');
  await jump.tap();await p.locator('#girl-track[data-girl-ready="yes"]').waitFor({state:'attached'});
  await jump.tap();await p.locator('#girl-track[data-girl-hits="1"]').waitFor({state:'attached'});await shot('02-shape');
  const counter=p.locator('[data-girl-countdown]');
  await p.waitForFunction(()=>document.querySelector('[data-girl-countdown]')?.textContent==='3',null,{timeout:44000});
  A.equal(await counter.textContent(),'3');await shot('03-countdown');
  for(const [i,key] of ['girl-nv','nvhai','nvsheng','girl-sentence'].entries()){
   await p.locator('[data-girl-know]').tap();await audio('ended:know:'+key+'.mp3');
   if(i===2)await shot('05-recognition');
  }
  for(const [i,[word,key]] of [['女','girl-nv'],['仙女','xiannv'],['女王','nvwang']].entries()){
   const mic=pick('点麦克风跟读 '+word);
   await audio('playing:read:'+key+'.mp3');if(!mute)A.equal(await mic.isDisabled(),true);
   await audio('ended:read:'+key+'.mp3');await mic.tap();
   await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>20);
   await p.locator('.read-finished').waitFor();
   if(i===0){
    await tap('再练一次');
    if(!mute)await p.waitForFunction(()=>girlAudio.filter(x=>x==='ended:read:girl-nv.mp3').length===2);
    await mic.tap();await p.locator('.read-finished').waitFor();
   }
   const costume=p.locator('[data-girl-costume]');
   A.equal(await costume.getAttribute('data-girl-costume'),['rabbit','fairy','queen'][i]);
   A.match(await p.locator('.read-finished').textContent(),/不判断发音/);await shot('06-firework-'+i);
  }
  const quizzes=[['力','女','足','刀'],['女','牛','力','三'],['女','刀','二','三'],['三','牛','女','二']];
  for(const [i,choices] of quizzes.entries()){
   await p.waitForFunction(v=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===v,choices.join(''));
   A.equal(await p.locator('[data-girl-cups]').getAttribute('data-girl-cups'),String(i));
   if(i>=2)A.equal(await p.locator('.cue').textContent(),i===2?'？生':'？孩');
   await tap('女');A.equal(await p.locator('[data-girl-cups]').getAttribute('data-girl-cups'),String(i+1));
   if(i===3)await shot('07-orange-juice');
  }
  const trace=p.locator('#trace');await trace.waitFor();
  const cdp=await c.newCDPSession(p),finger=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  for(const [i,name] of ['撇点','撇','横'].entries()){
   A.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const pts=await trace.evaluate((svg,i)=>{
    const c=svg.querySelectorAll('.outline')[i],n=c.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:44},(_,j)=>{const q=c.getPointAtLength(n*j/43),x=svg.createSVGPoint();x.x=q.x;x.y=q.y;const pt=x.matrixTransform(m);return {x:pt.x,y:pt.y,id:0};});
   },i);
   await finger('touchStart',pts[0]);for(const z of pts.slice(1))await finger('touchMove',z);await finger('touchEnd');
   if(i===1)await shot('08-tracing');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await audio('ended:win:girl-win.mp3');
  A.equal(await p.locator('.two-win-banner b').textContent(),'★ +3');
  await shot('09-win');await tap('回到字卡地图');A.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.36')).done),true);
  A.deepEqual(net,[]);A.deepEqual(err,[]);
  console.log('PASS Girl: touch gate and red timer, voluntary rehearsal repeat, three costumes, four cups, three green traces, +3 and save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
