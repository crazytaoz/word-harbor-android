const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const context=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true,reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[],network=[];
  p.on('request',r=>{if(!r.url().startsWith('file:'))network.push(r.url());});
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.addInitScript(()=>{
   [14,15,16,17,18,19,20].forEach(id=>{if(!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true}');});
   const seen=new WeakSet(),scene=new WeakMap(),play=HTMLMediaElement.prototype.play;
   window.flowerMedia=[];
   HTMLMediaElement.prototype.play=function(){
    scene.set(this,document.getElementById('stage').dataset.scene);
    if(!seen.has(this)){
     ['playing','ended'].forEach(t=>this.addEventListener(t,()=>flowerMedia.push([t,scene.get(this),this.src.split('/').pop()].join(':'))));
     seen.add(this);
    }
    return play.call(this);
   };
  });
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const output=process.env.TEST_SCREENSHOTS;if(output)fs.mkdirSync(output,{recursive:true});
  const shot=async name=>{if(output)await p.screenshot({path:path.join(output,name+'.png')});};
  const pick=name=>p.getByRole('button',{name,exact:true}),tap=name=>pick(name).tap();
  const got=cue=>p.waitForFunction(cue=>flowerMedia.includes(cue),cue);
  assert.equal(await p.locator('#map-activity').textContent(),'下一关：温室浇水开花');
  await tap('继续学「花」');
  await got('playing:learn:flower-guide.mp3');
  await p.emulateMedia({reducedMotion:'no-preference'});
  const grow=p.locator('.flower-grow-pad'), bounds=await grow.boundingBox();
  const xy=(x,y)=>({x:bounds.x+x*bounds.width,y:bounds.y+y*bounds.height,id:0});
  const cdp=await context.newCDPSession(p);
  const finger=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  await shot('01-greenhouse');
  await finger('touchStart',xy(.36,.28));
  await finger('touchMove',xy(.57,.27));
  await p.waitForFunction(()=>Number(document.querySelector('.flower-grow-pad').dataset.mask)===3);
  await p.locator('.flower-water').waitFor();
  await shot('02-running-water');
  await finger('touchEnd');
  for(let round=0;round<3;round++){
   await p.waitForFunction(round=>{const b=document.querySelector('.flower-grow-pad');return b.dataset.phase==='water'&&b.dataset.round===String(round);},round);
   assert.equal(await p.locator('.flower-round').textContent(),(round+1)+' / 3');
   if(round===1)await shot('03-second-pass');
   for(let i=round===0?3:1;i<=6;i++){
    await tap('给藤蔓浇水 '+i);
   }
  }
  await p.waitForFunction(()=>document.querySelector('.flower-grow-pad').dataset.phase==='blossom');
  await shot('04-pink-buds');
  for(let i=1;i<=5;i++){
   await tap('点开花苞 '+i);
   await p.waitForFunction(i=>document.querySelectorAll('.flower-opened').length===i,i);
  }
  await p.locator('.flower-butterfly').waitFor();
  await shot('05-blossoms');
  await p.locator('.recognize-sentence').waitFor();
  assert.deepEqual(await p.locator('.recognize-words button').allTextContents(),['花生','花环']);
  assert.equal(await p.locator('.recognize-sentence').textContent(),'我的花环真好看。');
  const mole=p.locator('.flower-mole');
  const frame=await mole.boundingBox();
  assert.ok(frame.x>490,'Mole animation should keep its scene anchor on the right');
  await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.flower-mole')).opacity)>.9);
  await shot('06-wreath');
  await got('ended:know:flower-sentence.mp3');
  for(const [i,[word,sound]] of [['花','hua'],['花朵','huaduo'],['花盆','huapen']].entries()){
    await got('ended:read:'+sound+'.mp3');
    await tap('点麦克风跟读 '+word);
    const arc=p.locator('#mic-progress');await arc.waitFor();
    const d=Number(await arc.getAttribute('stroke-dashoffset'));
    await p.waitForFunction(d=>Number(document.getElementById('mic-progress')?.getAttribute('stroke-dashoffset'))>d+24,d);
    await p.locator('.flower-pot-open').waitFor();
    assert.equal(await p.locator('.flower-trolley.leaving').count(),i<2?1:0);
    await shot('07-flowered-pot-'+i);
  }
  for(const [i,list] of [['花','耳','个','上'],['个','人','目','花'],['个','花','人','大'],['目','个','大','花']].entries()){
    await p.waitForFunction(list=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===list.join(''),list);
    if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'？环':'？生');
    if(i===0){await tap('耳');assert.match(await p.locator('#feedback').textContent(),/再听/);}
    await tap('花');assert.match(await p.locator('#feedback').textContent(),/果汁来啦/);
  }
  const board=p.locator('#trace');await board.waitFor();
  for(const [i,name] of ['横','竖','竖','撇','竖','撇','竖弯钩'].entries()){
    assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
    const points=await board.evaluate((svg,i)=>{
      const path=svg.querySelectorAll('.outline')[i],len=path.getTotalLength(),matrix=svg.getScreenCTM();
      return Array.from({length:41},(_,j)=>{const z=path.getPointAtLength(len*j/40),pt=svg.createSVGPoint();pt.x=z.x;pt.y=z.y;
        const view=pt.matrixTransform(matrix);return {x:view.x,y:view.y,id:0};});
    },i);
    await finger('touchStart',points[0]);for(const pt of points.slice(1))await finger('touchMove',pt);await finger('touchEnd');
    if(i===4)await shot('08-writing');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();
  await shot('09-win');await tap('回到字卡地图');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.21')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS: Flower actual drag and taps, three sprays, five blooms, wreath, three pot/voice runs, four quiz choices, seven trace strokes and local save');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
