const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const context=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true,reducedMotion:'reduce'});
  const p=await context.newPage(),err=[],network=[],muted=Boolean(process.env.TEST_MUTED);
  p.on('request',r=>{if(!r.url().startsWith('file:'))network.push(r.url());});
  p.on('pageerror',e=>err.push(e.message));
  p.on('console',m=>{if(m.type()==='error')err.push(m.text());});
  await p.addInitScript(m=>{
   if(m)localStorage.setItem('wordharbor.muted','true');
   window.mouthAudio=[];
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    const scene=document.getElementById('stage').dataset.scene,clip=this.src.split('/').pop();
    for(const event of ['playing','ended'])this.addEventListener(event,()=>mouthAudio.push([event,scene,clip].join(':')),{once:true});
    return play.call(this);
   };
  },muted);
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const out=process.env.TEST_SCREENSHOTS;if(out)fs.mkdirSync(out,{recursive:true});
  const shot=n=>out?p.screenshot({path:path.join(out,n+'.png')}):Promise.resolve();
  const expectAudio=(scene,clip)=>muted?Promise.resolve():p.waitForFunction(x=>mouthAudio.includes(x),'ended:'+scene+':'+clip+'.mp3');
  const tap=n=>p.getByRole('button',{name:n,exact:true}).tap(),stage=p.locator('#stage');
  const cdp=await context.newCDPSession(p),finger=(kind,q)=>cdp.send('Input.dispatchTouchEvent',{type:kind,touchPoints:q?[q]:[]});
  const at=async sel=>{const b=await p.locator(sel).boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2,id:0};};
  async function drag(slot,target){
   const src=await at('[data-mouth-food="'+slot+'"]'),dst=target===null?{x:97,y:450}:await at('[data-mouth-target="'+target+'"]');
   await finger('touchStart',src);
   for(let j=1;j<=10;j++)await finger('touchMove',{x:src.x+(dst.x-src.x)*j/10,y:src.y+(dst.y-src.y)*j/10,id:0});
   await finger('touchEnd');
  }
  assert.equal(await p.locator('.map-walker').getAttribute('data-target'),'1');await tap('继续学「口」');await expectAudio('intro','mouth-kou');
  await p.locator('#mouth-feed[data-mouth-phase=feed]').waitFor();await drag(0,null);assert.equal(await p.locator('[data-mouth-food]').count(),3);
  for(const [n,list] of [['青辣椒','披萨','青葡萄'],['樱桃奶油彩虹蛋糕','鸡腿','红辣椒'],['青葡萄','樱桃奶油彩虹蛋糕','鸡腿']].entries()){
   const model=p.locator('#mouth-feed[data-mouth-tray="'+n+'"][data-mouth-phase=feed]');
   await model.waitFor();assert.deepEqual(await p.locator('[data-mouth-food]').evaluateAll(a=>a.map(b=>b.getAttribute('aria-label'))),list);
   await shot('1-tray-'+n);
   for(const [j,slot] of [1,2,0].entries()){
    await model.waitFor();await drag(slot,n===0&&slot===0?0:(n+j)%3);
    assert.equal(await p.locator('[data-mouth-food]').count(),2-j);
    if(n===0&&slot===0){assert.equal(await p.locator('.mouth-fire').count(),1);await shot('2-chili');}
   }
  }
  for(const [i,key] of ['mouth-kou','koushao','kaikou','mouth-sentence'].entries()){
   await p.locator('[data-mouth-know]').tap();
   assert.equal(await p.locator('.mouth-word-cards button').count(),i+1);
   await expectAudio('know',key);
   if(i===1)await shot('3-bird-whistle');
  }
  for(const [i,[word,key]] of [['口','mouth-kou'],['开口','kaikou'],['门口','menkou']].entries()){
   await expectAudio('read',key);
   await tap('点麦克风跟读 '+word);
   await p.waitForFunction(()=>{const el=document.getElementById('mic-progress');return el&&Number(el.getAttribute('stroke-dashoffset'))>16;});
   await p.locator('.read-finished').waitFor();
   assert.match(await p.locator('.read-finished').textContent(),/不判断发音/);
   assert.equal(await p.locator('.mouth-reading-state').getAttribute('data-toys'),String(i+1));
   await shot('4-toy-'+i);
  }
  const qs=[['风','火','口','雨'],['水','云','口','火'],['口','田','火','风'],['口','云','水','山']];
  for(const [i,choices] of qs.entries()){
   await p.waitForFunction(v=>Array.from(document.querySelectorAll('.answer:not(:disabled)'),e=>e.textContent).join('')===v,choices.join(''));
   if(i>=2)assert.equal(await p.locator('.cue').textContent(),i===2?'开？':'？哨');
   assert.equal(await p.locator('.mouth-train-state').getAttribute('data-cars'),String(i));
   await tap('口');
   assert.equal(await p.locator('.mouth-train-state').getAttribute('data-route'),String(i+1));
   assert.equal(await p.locator('.mouth-train-state').getAttribute('data-cars'),String(i+1));
   await shot('5-rail-'+i);
  }
  const trace=p.locator('#trace');await trace.waitFor(); 
  for(const [i,name] of ['竖','横折','横'].entries()){
   assert.equal(await p.locator('#trace-status').textContent(),'这一笔：'+name);
   const points=await trace.evaluate((svg,i)=>{
    const q=svg.querySelectorAll('.outline')[i],total=q.getTotalLength(),matrix=svg.getScreenCTM();
    return Array.from({length:46},(_,j)=>{const pt=q.getPointAtLength(total*j/45),p=svg.createSVGPoint();p.x=pt.x;p.y=pt.y;const c=p.matrixTransform(matrix);return {x:c.x,y:c.y,id:0};});
   },i);
   await finger('touchStart',points[0]);for(const pt of points.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();
  await expectAudio('win','mouth-win');assert.equal(await p.getByText('★ +5',{exact:true}).count(),0);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.1')).done),true);
  await shot('6-independent-cyclops');
  assert.equal(await stage.getAttribute('data-lesson'),'1');
  assert.deepEqual(network,[]);assert.deepEqual(err,[]);
  console.log('PASS Mouth: nine genuine drags, two word sequences, three timed reads and rewards, four ordered train rails, three gold traces, no unsupported victory bonus');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
