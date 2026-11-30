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
   for(let id=14;id<=33;id++)if(id!==28&&!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');
   if(mute)localStorage.setItem('wordharbor.muted','1');
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.fiveAudio=[];
   HTMLMediaElement.prototype.play=function(){
    scene.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){['playing','ended'].forEach(t=>this.addEventListener(t,()=>fiveAudio.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));seen.add(this);}
    return play.call(this);
   };
  },mute);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const dir=process.env.TEST_SCREENSHOTS;if(dir)fs.mkdirSync(dir,{recursive:true});
  const shot=name=>dir?p.screenshot({path:path.join(dir,name+'.png')}):Promise.resolve();
  const pick=name=>p.getByRole('button',{name,exact:true}),tap=name=>pick(name).tap();
  const audio=label=>mute?Promise.resolve():p.waitForFunction(label=>fiveAudio.includes(label),label);
  if(mute){const m=p.getByRole('button',{name:'关闭声音',exact:true});if(await m.isVisible())await m.tap();}
  await tap('继续学「五」');await audio('ended:intro:five-wu.mp3');
  await pick('转动转盘').waitFor();await shot('01-beach-wheel');
  const b=p.locator('#five-board');
  for(let turn=0;turn<8;turn++){
   await tap('转动转盘');
   if(turn===0){await p.locator('#five-board[data-five-at="4"][data-five-phase="ready"]').waitFor({state:'attached'});A.equal(await p.locator('.five-lit').count(),5);}
   if(turn===4){await p.locator('#five-board[data-five-phase="bomb"]').waitFor({state:'attached'});A.equal(await b.getAttribute('data-five-at'),'15');await shot('02-no-move-bomb');}
   if(turn===5){await p.locator('#five-board[data-five-phase="gift"]').waitFor({state:'attached'});await shot('03-shell');}
  }
  await p.locator('#five-board[data-five-phase="win"]').waitFor({state:'attached'});A.equal(await p.locator('.five-lit').count(),24);await shot('04-full-path');
  for(const [i,key] of ['five-wu','wuzhi','wucai','five-sentence'].entries()){
   await p.locator('[data-five-know]').tap();await audio('ended:know:'+key+'.mp3');
   if(i===2)await shot('05-recognition');
  }
  for(const [i,[word,key]] of [['五','five-wu'],['五星','wuxing'],['五环','wuhuan']].entries()){
   const mic=pick('点麦克风跟读 '+word);
   await audio('playing:read:'+key+'.mp3');if(!mute)A.equal(await mic.isDisabled(),true);
   await audio('ended:read:'+key+'.mp3');await mic.tap();
   await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>20);
   await p.locator('[data-five-firework="'+i+'"]').waitFor({state:'attached'});
   A.match(await p.locator('.read-finished').textContent(),/不判断发音/);await shot('06-firework-'+i);
  }
  const quizzes=[['五','二','刀','牛'],['五','天','二','虫'],['马','五','二','刀'],['天','足','牛','五']];
  for(const [i,choices] of quizzes.entries()){
   await p.waitForFunction(v=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===v,choices.join(''));
   A.equal(await p.locator('[data-five-robot]').count(),i);
   if(i>=2)A.equal(await p.locator('.cue').textContent(),i===2?'？彩':'？只');
   await tap('五');A.equal(await p.locator('[data-five-robot]').count(),i+1);
   if(i===3)await shot('07-four-robots');
  }
  const trace=p.locator('#trace');await trace.waitFor();
  const cdp=await c.newCDPSession(p),finger=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  for(const [i,name] of ['横','竖','横折','横'].entries()){
   A.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const pts=await trace.evaluate((svg,i)=>{
    const c=svg.querySelectorAll('.outline')[i],n=c.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:44},(_,j)=>{const q=c.getPointAtLength(n*j/43),x=svg.createSVGPoint();x.x=q.x;x.y=q.y;const pt=x.matrixTransform(m);return {x:pt.x,y:pt.y,id:0};});
   },i);
   await finger('touchStart',pts[0]);for(const z of pts.slice(1))await finger('touchMove',z);await finger('touchEnd');
   if(i===2)await shot('08-tracing');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await audio('ended:win:five-win.mp3');
  A.equal(await p.locator('.two-win-banner b').textContent(),'★ +5');
  await shot('09-win');await tap('回到字卡地图');A.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.34')).done),true);
  A.deepEqual(net,[]);A.deepEqual(err,[]);
  console.log('PASS Five: eight tactile spins; no-move bomb, shell gift and 24 stones; three practice timers, four robots, four traces, +5 and save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
