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
   for(let id=14;id<=37;id++)if(id!==28&&!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');
   if(mute)localStorage.setItem('wordharbor.muted','1');
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.toothAudio=[];
   HTMLMediaElement.prototype.play=function(){
    scene.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){['playing','ended'].forEach(t=>this.addEventListener(t,()=>toothAudio.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));seen.add(this);}
    return play.call(this);
   };
  },mute);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const dir=process.env.TEST_SCREENSHOTS;if(dir)fs.mkdirSync(dir,{recursive:true});
  const shot=name=>dir?p.screenshot({path:path.join(dir,name+'.png')}):Promise.resolve();
  const pick=name=>p.getByRole('button',{name,exact:true}),tap=name=>pick(name).tap();
  const audio=label=>mute?Promise.resolve():p.waitForFunction(label=>toothAudio.includes(label),label);
  if(mute){const m=p.getByRole('button',{name:'关闭声音',exact:true});if(await m.isVisible())await m.tap();}
  await tap('继续学「牙」');await audio('ended:intro:tooth-ya.mp3');
  const clinic=p.locator('#tooth-clinic'),cdp=await c.newCDPSession(p);
  const finger=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  await clinic.waitFor();await shot('01-clinic');
  const pic=await p.locator('.tooth-picture').boundingBox(),tool=p.locator('[data-tooth-tool]');
  const v=(x,y)=>({x:pic.x+pic.width*x/1000,y:pic.y+pic.height*y/500,id:0});
  async function drag(points){
   const box=await tool.boundingBox(),start={x:box.x+box.width/2,y:box.y+box.height/2,id:0};
   await finger('touchStart',start);
   for(const [x,y] of points)await finger('touchMove',v(x+23,y+31));
   await finger('touchEnd');
  }
  await drag([[601,251],[343,254],[430,355],[560,365]]);
  await p.locator('#tooth-clinic[data-tooth-round="1"][data-tooth-phase="care"]').waitFor({state:'attached'});
  A.equal(await clinic.getAttribute('data-tooth-bugs'),'4');A.equal(await clinic.getAttribute('data-tooth-clean'),'0');await shot('02-no-bugs');
  const rows=[[671,222],[606,206],[535,198],[464,197],[394,203],[326,218],[337,334],[405,357],
   [474,367],[543,367],[611,356],[673,332]];
  await drag(rows);
  await p.locator('#tooth-clinic[data-tooth-round="2"][data-tooth-phase="care"]').waitFor({state:'attached'});
  A.equal(await clinic.getAttribute('data-tooth-foam'),'12');A.equal(await clinic.getAttribute('data-tooth-clean'),'0');await shot('03-foam');
  await drag(rows);
  await p.locator('#tooth-clinic[data-tooth-phase="cheer"][data-tooth-clean="12"]').waitFor({state:'attached'});
  await shot('04-clean');
  for(const [i,key] of ['tooth-ya','yagao','shuaya','tooth-sentence'].entries()){
   await p.locator('[data-tooth-know]').tap();
   await p.locator('[data-tooth-know-step="'+(i+1)+'"]').waitFor({state:'attached'});
   await audio('ended:know:'+key+'.mp3');
   if(i===2)await shot('05-recognition');
  }
  for(const [i,[word,key]] of [['牙','tooth-ya'],['牙刷','yashua'],['牙膏','yagao']].entries()){
   const mic=pick('点麦克风跟读 '+word);
   await audio('playing:read:'+key+'.mp3');if(!mute)A.equal(await mic.isDisabled(),true);
   await audio('ended:read:'+key+'.mp3');await mic.tap();
   await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>20);
   await p.locator('.read-finished').waitFor();
   A.equal(await p.locator('.tooth-survivor').count(),i+1);
   A.match(await p.locator('.read-finished').textContent(),/不判断发音/);await shot('06-firework-'+i);
  }
  const quizzes=[['牙','牛','五','六'],['六','女','牙','牛'],['五','牙','马','力'],['女','牙','足','马']];
  for(const [i,choices] of quizzes.entries()){
   await p.waitForFunction(v=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===v,choices.join(''));
   A.equal(await p.locator('[data-tooth-boarded]').count(),i);
   if(i>=2)A.equal(await p.locator('.cue').textContent(),i===2?'刷？':'？膏');
   await tap('牙');A.equal(await p.locator('[data-tooth-boarded]').count(),i+1);
   await shot('07-boarded-'+i);
  }
  const trace=p.locator('#trace');await trace.waitFor();
  for(const [i,name] of ['横','撇折','竖钩','撇'].entries()){
   A.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const pts=await trace.evaluate((svg,i)=>{
    const c=svg.querySelectorAll('.outline')[i],n=c.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:44},(_,j)=>{const q=c.getPointAtLength(n*j/43),x=svg.createSVGPoint();x.x=q.x;x.y=q.y;const pt=x.matrixTransform(m);return {x:pt.x,y:pt.y,id:0};});
   },i);
   await finger('touchStart',pts[0]);for(const z of pts.slice(1))await finger('touchMove',z);await finger('touchEnd');
   if(i===2)await shot('08-hook');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await audio('ended:win:tooth-win.mp3');
  A.equal(await p.locator('.two-win-banner b').textContent(),'★ +3');
  await shot('09-win');await tap('回到字卡地图');A.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.38')).done),true);
  A.deepEqual(net,[]);A.deepEqual(err,[]);
  console.log('PASS Tooth: three drag rounds covering each target, separate practice cues, four passengers, all cyan strokes and +3 save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
