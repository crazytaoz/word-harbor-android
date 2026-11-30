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
   for(let id=14;id<=34;id++)if(id!==28&&!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');
   if(mute)localStorage.setItem('wordharbor.muted','1');
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.powerAudio=[];
   HTMLMediaElement.prototype.play=function(){
    scene.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){['playing','ended'].forEach(t=>this.addEventListener(t,()=>powerAudio.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));seen.add(this);}
    return play.call(this);
   };
  },mute);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const dir=process.env.TEST_SCREENSHOTS;if(dir)fs.mkdirSync(dir,{recursive:true});
  const shot=name=>dir?p.screenshot({path:path.join(dir,name+'.png')}):Promise.resolve();
  const pick=name=>p.getByRole('button',{name,exact:true}),tap=name=>pick(name).tap();
  const audio=label=>mute?Promise.resolve():p.waitForFunction(label=>powerAudio.includes(label),label);
  if(mute){const m=p.getByRole('button',{name:'关闭声音',exact:true});if(await m.isVisible())await m.tap();}
  await tap('继续学「力」');await audio('ended:intro:power-li.mp3');
  const lift=pick('点力举哑铃'), gym=p.locator('#power-gym');await lift.waitFor();await shot('01-gym');
  for(const [round,num] of [5,10].entries()){
   await p.locator('#power-gym[data-power-round="'+round+'"][data-power-energy="0"]').waitFor({state:'attached'});
   for(let i=1;i<=num;i++){
    await lift.tap();
    // Fast duplicate taps in a single animation beat are deliberately ignored.
    await p.locator('#power-gym[data-power-energy="'+i+'"]').waitFor({state:'attached'});
    await p.waitForTimeout(260);
    if(i===Math.ceil(num/2))await shot('02-charge-'+round);
   }
  }
  for(const [i,key] of ['power-li','tanli','yongli','power-sentence'].entries()){
   await p.locator('[data-power-know]').tap();await audio('ended:know:'+key+'.mp3');
   if(i===2)await shot('05-recognition');
  }
  for(const [i,[word,key]] of [['力','power-li'],['力量','liliang'],['用力','yongli']].entries()){
   const mic=pick('点麦克风跟读 '+word);
   await audio('playing:read:'+key+'.mp3');if(!mute)A.equal(await mic.isDisabled(),true);
   await audio('ended:read:'+key+'.mp3');await mic.tap();
   await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>20);
   await p.locator('.read-finished').waitFor();
   A.equal(await p.locator('.power-fish-drop').count(),i===2?1:0);
   A.match(await p.locator('.read-finished').textContent(),/不判断发音/);await shot('06-firework-'+i);
  }
  const quizzes=[['马','力','足','土'],['牛','力','虫','土'],['虫','力','二','刀'],['刀','力','虫','五']];
  for(const [i,choices] of quizzes.entries()){
   await p.waitForFunction(v=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===v,choices.join(''));
   A.equal(await p.locator('[data-power-scoop]').count(),i);
   if(i>=2)A.equal(await p.locator('.cue').textContent(),i===2?'用？':'弹？');
   await tap('力');A.equal(await p.locator('[data-power-scoop]').count(),i+1);
   if(i===3){await shot('07-four-flavors');await p.locator('[data-power-garnish]').waitFor({state:'attached'});A.equal(await p.locator('.dockcrew').evaluate(e=>getComputedStyle(e).opacity),'1');await shot('07-garnish');}
  }
  const trace=p.locator('#trace');await trace.waitFor();
  const cdp=await c.newCDPSession(p),finger=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  for(const [i,name] of ['横折钩','撇'].entries()){
   A.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const pts=await trace.evaluate((svg,i)=>{
    const c=svg.querySelectorAll('.outline')[i],n=c.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:44},(_,j)=>{const q=c.getPointAtLength(n*j/43),x=svg.createSVGPoint();x.x=q.x;x.y=q.y;const pt=x.matrixTransform(m);return {x:pt.x,y:pt.y,id:0};});
   },i);
   await finger('touchStart',pts[0]);for(const z of pts.slice(1))await finger('touchMove',z);await finger('touchEnd');
   if(i===0)await shot('08-tracing');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await audio('ended:win:power-win.mp3');
  A.equal(await p.locator('.two-win-banner b').textContent(),'★ +5');
  await shot('09-win');await tap('回到字卡地图');A.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.35')).done),true);
  A.deepEqual(net,[]);A.deepEqual(err,[]);
  console.log('PASS Strength: 5+10 tactile taps, 3 voiced timers, final fish, four scoops and garnish, two traces, +5 and save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
