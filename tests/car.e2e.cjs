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
   for(let id=14;id<=36;id++)if(id!==28&&!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');
   if(mute)localStorage.setItem('wordharbor.muted','1');
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.carAudio=[];
   HTMLMediaElement.prototype.play=function(){
    scene.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){['playing','ended'].forEach(t=>this.addEventListener(t,()=>carAudio.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));seen.add(this);}
    return play.call(this);
   };
  },mute);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const dir=process.env.TEST_SCREENSHOTS;if(dir)fs.mkdirSync(dir,{recursive:true});
  const shot=name=>dir?p.screenshot({path:path.join(dir,name+'.png')}):Promise.resolve();
  const pick=name=>p.getByRole('button',{name,exact:true}),tap=name=>pick(name).tap();
  const audio=label=>mute?Promise.resolve():p.waitForFunction(label=>carAudio.includes(label),label);
  if(mute){const m=p.getByRole('button',{name:'关闭声音',exact:true});if(await m.isVisible())await m.tap();}
  await tap('继续学「车」');await audio('ended:intro:car-che.mp3');
  const assembly=p.locator('#car-assembly'), cdp=await c.newCDPSession(p);
  const finger=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  await assembly.waitFor();await shot('01-workshop');
  const pic=await p.locator('.car-picture').boundingBox();
  const take=async (i,bad=false)=>{
   const src=await p.locator('[data-car-grab="'+i+'"]').boundingBox();
   const target=await p.locator('[data-car-target="'+i+'"]').evaluate(n=>[parseFloat(n.style.left),parseFloat(n.style.top)]);
   const x=src.x+src.width/2,y=src.y+src.height/2;
   const endX=bad?pic.x+pic.width*.12:pic.x+pic.width*target[0]/100,endY=bad?pic.y+pic.height*.62:pic.y+pic.height*target[1]/100;
   await finger('touchStart',{x,y,id:0});
   for(let k=1;k<=10;k++)await finger('touchMove',{x:x+(endX-x)*k/10,y:y+(endY-y)*k/10,id:0});
   await finger('touchEnd');
  };
  A.equal(await p.locator('.car-drag:not([hidden])').count(),5);
  await take(0,true);A.equal(await assembly.getAttribute('data-car-progress'),'0');
  for(let i=0;i<10;i++){
   await take(i);
   A.equal(await assembly.getAttribute('data-car-progress'),String(i+1));
   if(i===4)await shot('02-wheels');
  }
  await shot('03-full-vehicle');
  for(const [i,key] of ['car-che','shangche','zuoche','car-sentence'].entries()){
   await p.locator('[data-car-know]').tap();
   await p.locator('[data-car-know-step="'+(i+1)+'"]').waitFor({state:'attached'});
   await audio('ended:know:'+key+'.mp3');
   if(i===2)await shot('05-recognition');
  }
  for(const [i,[word,key]] of [['车','car-che'],['车轮','chelun'],['警车','jingche']].entries()){
   const mic=pick('点麦克风跟读 '+word);
   await audio('playing:read:'+key+'.mp3');if(!mute)A.equal(await mic.isDisabled(),true);
   await audio('ended:read:'+key+'.mp3');await mic.tap();
   await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>20);
   await p.locator('.read-finished').waitFor();
   A.equal(await p.locator('.car-light').count(),i===2?1:0);
   A.match(await p.locator('.read-finished').textContent(),/不判断发音/);await shot('06-firework-'+i);
  }
  const quizzes=[['足','马','五','车'],['马','女','车','牛'],['马','车','足','四'],['车','刀','马','三']];
  for(const [i,choices] of quizzes.entries()){
   await p.waitForFunction(v=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===v,choices.join(''));
   A.equal(await p.locator('[data-car-prize]').count(),0);
   if(i>=2)A.equal(await p.locator('.cue').textContent(),i===2?'坐？':'上？');
   await tap('车');A.equal(await p.locator('[data-car-prize]').getAttribute('data-car-prize'),String(i));
   await shot('07-prize-'+i);
  }
  const trace=p.locator('#trace');await trace.waitFor();
  for(const [i,name] of ['横','撇折','横','竖'].entries()){
   A.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const pts=await trace.evaluate((svg,i)=>{
    const c=svg.querySelectorAll('.outline')[i],n=c.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:44},(_,j)=>{const q=c.getPointAtLength(n*j/43),x=svg.createSVGPoint();x.x=q.x;x.y=q.y;const pt=x.matrixTransform(m);return {x:pt.x,y:pt.y,id:0};});
   },i);
   await finger('touchStart',pts[0]);for(const z of pts.slice(1))await finger('touchMove',z);await finger('touchEnd');
   if(i===2)await shot('08-tracing');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await audio('ended:win:car-win.mp3');
  A.equal(await p.locator('.two-win-banner b').textContent(),'★ +2');
  await shot('09-win');await tap('回到字卡地图');A.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.37')).done),true);
  A.deepEqual(net,[]);A.deepEqual(err,[]);
  console.log('PASS Car: real drags and tray reflow, separate police cues, four toy rewards, green four strokes and save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
