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
   for(let id=14;id<=38;id++)if(id!==28&&!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');
   if(mute)localStorage.setItem('wordharbor.muted','1');
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.sevenAudio=[];
   HTMLMediaElement.prototype.play=function(){
    scene.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){['playing','ended'].forEach(t=>this.addEventListener(t,()=>sevenAudio.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));seen.add(this);}
    return play.call(this);
   };
  },mute);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const dir=process.env.TEST_SCREENSHOTS;if(dir)fs.mkdirSync(dir,{recursive:true});
  const shot=name=>dir?p.screenshot({path:path.join(dir,name+'.png')}):Promise.resolve();
  const pick=name=>p.getByRole('button',{name,exact:true}),tap=name=>pick(name).tap();
  const audio=label=>mute?Promise.resolve():p.waitForFunction(label=>sevenAudio.includes(label),label);
  if(mute){const m=p.getByRole('button',{name:'关闭声音',exact:true});if(await m.isVisible())await m.tap();}
  await tap('继续学「七」');await audio('ended:intro:seven-qi.mp3');
  const puzzle=p.locator('#seven-puzzle'),cdp=await c.newCDPSession(p);
  const finger=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  await puzzle.waitFor();await shot('01-seven-pieces');
  const pic=await p.locator('.seven-picture').boundingBox();
  async function drag(i,bad=false){
   const b=await p.locator('[data-seven-pick="'+i+'"]').boundingBox();
   const target=await p.locator('[data-seven-target="'+i+'"]').evaluate(n=>[parseFloat(n.style.left),parseFloat(n.style.top)]);
   const sx=b.x+b.width/2,sy=b.y+b.height/2,ex=pic.x+pic.width*(bad?10:target[0])/100,ey=pic.y+pic.height*(bad?69:target[1])/100;
   await finger('touchStart',{x:sx,y:sy,id:0});
   for(let j=1;j<=9;j++)await finger('touchMove',{x:sx+(ex-sx)*j/9,y:sy+(ey-sy)*j/9,id:0});
   await finger('touchEnd');
  }
  const prev=await p.locator('[data-seven-pick="0"]').boundingBox();
  await drag(5,true);A.equal(await puzzle.getAttribute('data-seven-count'),'0');
  for(const [r,order] of [[5,0,3,2,6,1,4],[0,6,1,3,2,4,5]].entries()){
   await p.locator('#seven-puzzle[data-seven-round="'+r+'"][data-seven-phase="solve"]').waitFor({state:'attached'});
   if(r===1){A.notEqual((await p.locator('[data-seven-pick="0"]').boundingBox()).y,prev.y);await shot('03-new-layout');}
   for(const [n,i] of order.entries()){
    await drag(i);A.equal(await puzzle.getAttribute('data-seven-count'),String(n+1));
   }
   await shot(r?'04-second-complete':'02-first-complete');
  }
  for(const [i,key] of ['seven-qi','qikuai','qise','seven-sentence'].entries()){
   await p.locator('[data-seven-know]').tap();
   await p.locator('[data-seven-know-step="'+(i+1)+'"]').waitFor({state:'attached'});
   await audio('ended:know:'+key+'.mp3');
   if(i===2)await shot('05-recognition');
  }
  for(const [i,[word,key]] of [['七','seven-qi'],['七个','qige'],['第七','diqi']].entries()){
   const mic=pick('点麦克风跟读 '+word);
   await audio('playing:read:'+key+'.mp3');if(!mute)A.equal(await mic.isDisabled(),true);
   await audio('ended:read:'+key+'.mp3');await mic.tap();
   await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>20);
   await p.locator('.read-finished').waitFor();
   A.equal(await p.locator('[data-seven-change]').getAttribute('data-seven-change'),String(i));
   A.match(await p.locator('.read-finished').textContent(),/不判断发音/);await shot('06-firework-'+i);
  }
  const quizzes=[['七','马','四','六'],['女','五','力','七'],['七','女','六','足'],['刀','四','七','马']];
  for(const [i,choices] of quizzes.entries()){
   await p.waitForFunction(v=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===v,choices.join(''));
   A.equal(await p.locator('[data-seven-gift="true"]').count(),i);
   if(i>=2)A.equal(await p.locator('.cue').textContent(),i===2?'？色':'？块');
   await tap('七');A.equal(await p.locator('[data-seven-gift="true"]').count(),i+1);
   await shot('07-boarded-'+i);
  }
  const trace=p.locator('#trace');await trace.waitFor();
  for(const [i,name] of ['横','竖弯钩'].entries()){
   A.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const pts=await trace.evaluate((svg,i)=>{
    const c=svg.querySelectorAll('.outline')[i],n=c.getTotalLength(),m=svg.getScreenCTM();
    return Array.from({length:44},(_,j)=>{const q=c.getPointAtLength(n*j/43),x=svg.createSVGPoint();x.x=q.x;x.y=q.y;const pt=x.matrixTransform(m);return {x:pt.x,y:pt.y,id:0};});
   },i);
   await finger('touchStart',pts[0]);for(const z of pts.slice(1))await finger('touchMove',z);await finger('touchEnd');
   if(i===0)await shot('08-trace');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await audio('ended:win:seven-win.mp3');
  A.equal(await p.locator('.two-win-banner b').textContent(),'★ +5');
  await shot('09-win');await tap('回到字卡地图');A.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.39')).done),true);
  A.deepEqual(net,[]);A.deepEqual(err,[]);
  console.log('PASS Seven: fourteen genuine drags and two layouts, all shape changes, four retained gifts, two cyan strokes and +5 save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
