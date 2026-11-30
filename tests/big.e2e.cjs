const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try {
  const ctx=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true,reducedMotion:'reduce'});
  const p=await ctx.newPage(),errors=[],requests=[];
  p.on('request',r=>{if(!r.url().startsWith('file:'))requests.push(r.url());});
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.addInitScript(()=>{
   [14,15,16,17,18,19].forEach(id=>{if(!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');});
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.bigMedia=[];
   HTMLMediaElement.prototype.play=function(){
     scene.set(this,document.getElementById('stage').dataset.scene);
     if(!seen.has(this)){
      ['playing','ended'].forEach(t=>this.addEventListener(t,()=>bigMedia.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));
      seen.add(this);
     }
     return play.call(this);
   };
  });
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const dir=process.env.TEST_SCREENSHOTS;if(dir)fs.mkdirSync(dir,{recursive:true});
  const shot=async n=>{if(dir)await p.screenshot({path:path.join(dir,n+'.png')});};
  const tap=name=>p.getByRole('button',{name,exact:true}).tap();
  const voice=label=>p.waitForFunction(label=>bigMedia.includes(label),label);
  const stage=p.locator('#stage'), quarry=p.locator('.big-quarry');
  assert.equal(await p.locator('#map-activity').textContent(),'下一关：接字球救伙伴');
  await tap('继续学「大」');
  assert.equal(await stage.getAttribute('data-scene'),'intro');
  await shot('01-warmup');
  await voice('playing:learn:big-guide.mp3');
  await p.emulateMedia({reducedMotion:'no-preference'});
  const controller=await p.locator('.big-catch-floor').boundingBox();
  const x=f=>controller.x+controller.width*f,y=controller.y+controller.height*.83;
  const cdp=await ctx.newCDPSession(p);
  const finger=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:0}]});
  await shot('02-quarry');
  await finger('touchStart',x(.44),y);
  await finger('touchMove',x(.75),y);
  const movePast=(op,bound)=>p.waitForFunction(({op,bound})=>{
    const value=Number(document.querySelector('[data-big-hero]')?.getAttribute('transform').slice(10).split(' ')[0]);
    return op==='right'?value>bound:value<bound;
  },{op,bound});
  await movePast('right',650);
  const touches=(type,...xs)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:xs.map(([pos,id])=>({x:x(pos),y,id}))});
  await touches('touchStart',[.75,0],[.25,1]);
  await touches('touchEnd',[.75,0]);
  await p.waitForTimeout(300);
  const still=await quarry.locator('[data-big-hero]').getAttribute('transform');
  assert.ok(Number(still.slice(10).split(' ')[0])>665,'Extra finger must not steer or stop the held drag');
  await finger('touchMove',x(.46),y);
  await movePast('left',520);
  await finger('touchEnd');
  assert.equal(await quarry.getAttribute('data-action'),'catch');
  const deadline=Date.now()+24000;
  let caughtVisible=false;
  while(await quarry.count()&&Date.now()<deadline){
    const state=await quarry.getAttribute('data-action');
    if(state==='done'||state==='rescue'){
      await shot('04-rescue');
      await p.waitForFunction(()=>Number(document.querySelector('[data-big-friends]')?.getAttribute('opacity'))>.7);
      await shot('04b-friends');break;
    }
    const next=await quarry.evaluate(svg=>{
      const hits=Number(document.querySelector('.big-count b').textContent.split('/')[0]), threshold=55+(.77-hits*.047)*320;
      const a=Array.from(svg.querySelectorAll('[data-ball-kind=letter]'),el=>{
       const [x,y]=el.getAttribute('transform').slice(10,-1).split(' ').map(Number);return {x,y};
      }).filter(pos=>pos.y<threshold).sort((a,b)=>b.y-a.y);
      return {hits,x:a.length?a[0].x/1000:null};
    });
    if(next.x!==null)await p.touchscreen.tap(x(next.x),y);
    if(next.hits>=2&&!caughtVisible){await shot('03-growing');caughtVisible=true;}
    await p.waitForTimeout(170);
  }
  assert.ok(caughtVisible);
  await p.locator('.recognize-sentence').waitFor();
  assert.deepEqual(await p.locator('.recognize-words button').allTextContents(),['大树','变大']);
  assert.equal(await p.locator('.recognize-sentence').textContent(),'大力士变成了大巨人。');
  await shot('05-giant');
  await voice('ended:know:big-sentence.mp3');
  for(const [word,clip] of [['大','da'],['变大','bianda'],['巨大','juda']]){
   await voice('ended:read:'+clip+'.mp3');
   await tap('点麦克风跟读 '+word);
   const ring=p.locator('#mic-progress');await ring.waitFor();
   const first=Number(await ring.getAttribute('stroke-dashoffset'));
   await p.waitForFunction(offset=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>offset+25,first);
   await p.locator('.big-claw.delivering').waitFor();
   assert.ok(await p.locator('.big-toy-growing').isVisible());
   if(word==='变大')await shot('06-claw');
  }
  const rows=[['个','手','大','耳'],['大','鸟','手','下'],['耳','人','目','大'],['个','目','大','手']];
  for(const [i,options] of rows.entries()){
   await p.waitForFunction(items=>Array.from(document.querySelectorAll('.answer:not([disabled])'),b=>b.textContent).join('')===items.join(''),options);
   assert.equal(await p.locator('.deck').count(),i);
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'变？':'？树');
   if(i===0){await tap('手');assert.match(await p.locator('#feedback').textContent(),/再听/);}
   await tap('大');
   assert.match(await p.locator('#feedback').textContent(),/上船/);
   if(i===3)await shot('07-harbor');
  }
  await p.locator('.ship-departing .full-sail').first().waitFor({state:'attached'});
  await shot('08-departure');
  const board=p.locator('#trace');await board.waitFor();
  for(const [i,name] of ['横','撇','捺'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await board.evaluate((svg,i)=>{
    const stroke=svg.querySelectorAll('.outline')[i],len=stroke.getTotalLength(),matrix=svg.getScreenCTM();
    return Array.from({length:38},(_,n)=>{
     const pt=stroke.getPointAtLength(len*n/37),q=svg.createSVGPoint();q.x=pt.x;q.y=pt.y;
     const o=q.matrixTransform(matrix);return {x:o.x,y:o.y};
    });
   },i);
   await finger('touchStart',points[0].x,points[0].y);
   for(const pt of points.slice(1))await finger('touchMove',pt.x,pt.y);
   await finger('touchEnd');
   if(i===1)await shot('09-writing');
  }
  await p.locator('.big-complete-board').waitFor();
  assert.equal(await p.locator('.big-complete-ink').count(),3);
  await shot('10-celebration');
  await tap('回到字卡地图');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.20')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  console.log('PASS: Big touch catch/rock rescue; distinct word sets, cue audio, all claws, four harbor stops, three strokes and local save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
