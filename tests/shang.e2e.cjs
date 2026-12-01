const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const c=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true,reducedMotion:'no-preference'});
  const p=await c.newPage(),muted=!!process.env.TEST_MUTED,errors=[],net=[];
  p.setDefaultTimeout(9000);
  p.on('request',req=>{if(!req.url().startsWith('file:'))net.push(req.url());});
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.addInitScript(m=>{
   [1,2,3,4,5,7,8,9,10,11,12].forEach(id=>localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}'));
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.shAudio=[];window.shStars=[];
   new MutationObserver(changes=>changes.forEach(change=>Array.from(change.addedNodes).forEach(n=>{
    if(n.nodeType!==1)return;
    const pulse=n.matches('[data-stage-star]')?n:n.querySelector('[data-stage-star]');
    if(pulse)shStars.push(pulse.dataset.stageStar);
   }))).observe(document,{subtree:true,childList:true});
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const k=document.getElementById('stage').dataset.scene+':'+this.src.split('/').pop();
    this.addEventListener('ended',()=>shAudio.push(k),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const a=process.env.TEST_SCREENSHOTS;if(a)fs.mkdirSync(a,{recursive:true});
  const shot=n=>a?p.screenshot({path:path.join(a,n+'.png')}):Promise.resolve(), stage=n=>p.locator('#stage[data-scene="'+n+'"]');
  const mic=p.locator('#mic-progress'), tap=n=>p.getByRole('button',{name:n,exact:true}).tap();
  const audio=(scene,file)=>muted?Promise.resolve():p.waitForFunction(k=>shAudio.includes(k),scene+':'+file+'.mp3');
  await tap('打开上字关卡');await stage('intro').waitFor();await shot('00-intro');await audio('intro','shang-shang');
  await audio('learn','shang-guide');
  const leaf=i=>p.locator('[data-sh-leaf="'+i+'"]');
  await leaf(0).waitFor();await shot('01-forest');
  // Older WebViews can apply :active before dispatching release; a shared
  // pressed transform must not move this centered control out from under a finger.
  const firstLeaf=leaf(0),unpressed=await firstLeaf.boundingBox();
  await p.mouse.move(unpressed.x+unpressed.width/2,unpressed.y+unpressed.height/2);
  await p.mouse.down();
  const pressed=await firstLeaf.boundingBox();
  assert.ok(Math.abs(pressed.x-unpressed.x)<1&&Math.abs(pressed.y-unpressed.y)<1,'pressed leaf stays beneath the finger');
  await p.mouse.move(15,480);await p.mouse.up();
  await leaf(2).tap();assert.match(await p.locator('.sh-tip').textContent(),/先点发亮/);
  assert.equal(await p.locator('[data-sh-grown]').count(),0);
  for(let i=0;i<3;i++){
    assert.equal(await leaf(i).getAttribute('aria-current'),'true');
    await leaf(i).tap();
    await p.locator('[data-sh-learn-step="'+(i+1)+'"]').waitFor({state:'attached'});
    assert.equal(await p.locator('[data-sh-grown]').count(),i+1);
    if(i===2)await shot('02-leaves');
  }
  await p.locator('[data-sh-climb]').tap();await p.locator('.sh-climb-peach').waitFor();
  await shot('03-peach');await p.waitForFunction(()=>shStars.includes('learn'));
  const words=['上','上树','向上','树上结满了果子。'],cues=['shang-shang','shang-tree','shang-upward','shang-sentence'];
  for(let i=0;i<4;i++){
    await p.locator('[data-sh-know="'+i+'"]').tap();
    assert.deepEqual(await p.locator('.sh-cards button').allTextContents(),words.slice(0,i+1));
    await audio('know',cues[i]);
    if(i===3)await shot('04-fruit');
  }
  await p.waitForFunction(()=>shStars.includes('know'));
  for(const [i,[word,key]] of [['上','shang-shang'],['上去','shang-go'],['上面','shang-above']].entries()){
    await stage('read').waitFor();await p.getByRole('button',{name:'点麦克风跟读 '+word,exact:true}).waitFor();
    await audio('read',key);
    assert.equal(await p.locator('[data-sh-koala]').count(),3);
    assert.equal(await p.locator('[data-sh-on-tree="true"]').count(),i);
    await tap('点麦克风跟读 '+word);
    await p.waitForFunction(()=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>14);
    assert.ok(await mic.isVisible());
    await p.locator('.read-finished').waitFor();
    assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
    assert.equal(await p.locator('[data-sh-on-tree="true"]').count(),i+1);
    assert.equal(await p.locator('[data-sh-koala="'+i+'"].sh-koala-climb').count(),1);
    await shot('05-read-'+i);
  }
  await p.waitForFunction(()=>shStars.includes('read'));
  const questions=['个月上风','风个上月','石山上人','个上雨田'];
  for(let i=0;i<4;i++){
    const q=p.locator('[data-fire-round="'+i+'"]');await q.waitFor();
    assert.deepEqual(await q.locator('.answer').allTextContents(),questions[i].split(''));
    if(i===0){await tap('个');assert.equal(await q.getAttribute('data-fire-boarded'),'0');assert.match(await q.locator('#feedback').textContent(),/再听一听/);}
    if(i>=2)assert.equal(await q.locator('.cue').textContent(),i===2?'向？':'？树');
    await q.locator('.answer[data-answer="上"]').tap();
    await q.locator('.answer.right').waitFor();assert.equal(await q.getAttribute('data-fire-boarded'),String(i+1));
    assert.equal(await p.locator('[data-sh-boarding="'+i+'"]').count(),1);
    if(i>=2)assert.equal(await q.locator('.cue').textContent(),i===2?'向上':'上树');
    if(i===2)await shot('06-boarding');
  }
  await p.locator('.paint-depart').waitFor();await shot('07-sail');
  await stage('write').waitFor();
  const trace=p.locator('#trace'),cdp=await c.newCDPSession(p);
  const finger=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[q]:[]});
  for(const [i,name] of ['竖','短横','长横'].entries()){
    assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
    const points=await trace.evaluate((svg,i)=>{
      const q=svg.querySelectorAll('.outline')[i],total=q.getTotalLength(),matrix=svg.getScreenCTM();
      return Array.from({length:34},(_,j)=>{const pt=q.getPointAtLength(total*j/33),p=svg.createSVGPoint();p.x=pt.x;p.y=pt.y;const c=p.matrixTransform(matrix);return {x:c.x,y:c.y,id:0};});
    },i);
    await finger('touchStart',points[0]);for(const pt of points.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await stage('win').waitFor();await shot('08-win');await audio('win','shang-win');
  assert.equal(await p.locator('.sh-write-toy').count(),4);
  const completed=await p.locator('[data-sh-finished-ink]').boundingBox(),controls=await p.locator('.mouth-win-controls').boundingBox();
  assert.ok(completed.y+completed.height+8<controls.y,'celebration does not cover any completed stroke');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.13')).done),true);
  assert.deepEqual([...new Set(await p.evaluate(()=>shStars))],['learn','know','read']);
  await tap('回到地图');
  const map=p.getByRole('button',{name:'打开上字关卡',exact:true});await map.waitFor();assert.match(await map.getAttribute('class'),/passed/);
  assert.deepEqual(net,[]);assert.deepEqual(errors,[]);
  console.log('PASS Shang: three ascending leaf paths, peach monkey, four recognition cards, three climbing koalas, four exact boarding quizzes, three trace gestures and saved progress');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
