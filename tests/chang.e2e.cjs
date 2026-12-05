'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {ChangCargo}=require('../app/assets/chang-cargo.js');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const c=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true});
  const p=await c.newPage(),errors=[],net=[];
  p.setDefaultTimeout(22000);p.on('request',req=>{if(!req.url().startsWith('file:'))net.push(req.url());});
  p.on('pageerror',err=>errors.push(err.message));
  await p.addInitScript(()=>{
   if(!localStorage.getItem('wordharbor.lesson.56')){
    for(let i=1;i<=56;i++)localStorage.setItem('wordharbor.lesson.'+i,'{"high":4,"done":true,"started":true}');
    for(let i=5;i<=55;i+=5)localStorage.setItem('wordharbor.assessment.test-'+i,'{"last":5,"best":5,"total":5}');
   }
   window.voiced=[];
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){const key=this.src.split('/').pop(),screen=document.querySelector('#stage').dataset.scene;
    this.addEventListener('ended',()=>window.voiced.push([screen,key]),{once:true});
    return play.call(this);
   };
  });
  const url=pathToFileURL(path.resolve('app/assets/index.html')).href;
  await p.goto(url);
  assert.match(await p.locator('#start').textContent(),/厂/);
  const cdp=await c.newCDPSession(p);
  const finger=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[q]:[]});
  async function swipe(pts){
    await finger('touchStart',pts[0]);for(const pt of pts.slice(1))await finger('touchMove',pt);await finger('touchEnd');
  }
  async function drag(from,to){
    const a=await p.locator(from).boundingBox(),b=await p.locator(to).boundingBox();
    assert.ok(a&&b,from+' → '+to);
    const x=a.x+a.width/2,y=a.y+a.height/2,dx=b.x+b.width/2-x,dy=b.y+b.height/2-y;
    await swipe(Array.from({length:13},(_,i)=>({x:x+dx*i/12,y:y+dy*i/12,id:0})));
  }
  const cue=(screen,key)=>p.waitForFunction(([s,k])=>window.voiced.some(([stage,file])=>s===stage&&k+'.mp3'===file),[screen,key]);
  await p.locator('#start').tap();
  const cargo=p.locator('#chang-cargo-game');
  await cargo.waitFor();
  const piece=id=>'[data-chang-piece="'+id+'"]',slot=id=>'[data-chang-slot="'+id+'"]';
  await drag(piece('mixed-wide'),slot('sock-tiny'));
  assert.equal(await cargo.locator('.filled').count(),0);
  for(const [n,r] of ChangCargo.rounds.entries()){
    await p.locator('[data-chang-round="'+r.key+'"]').waitFor();await cue('learn',r.cue);
    for(const [i,t] of r.slots.entries()){
      await drag(piece(n===1&&t.id==='pop'?'pop-2':t.id),slot(t.id));
      assert.equal(await cargo.locator('.filled').count(),i+1,'correct slot count '+r.key+' '+t.id);
    }
  }
  const next=p.locator('[data-chang-next]:enabled');
  for(const key of ['chang-chang','chang-factory','chang-vehicle-factory','chang-sentence']){
    await next.tap();await cue('know',key);
  }
  for(const [word,sound] of [['厂','chang-chang'],['工厂','chang-factory'],['车厂','chang-vehicle-factory']]){
    await p.getByRole('button',{name:'播放 '+word+' 的读音',exact:true}).waitFor();
    await cue('read',sound);
    await p.locator('[data-mic]:enabled').tap();
  }
  for(const [keys,sound] of [['飞厂中伞','chang-chang'],['爸伞妈厂','chang-factory'],['画厂妈中','chang-vehicle-factory']]){
    const q=p.locator('.chang-quiz');
    await q.locator('[data-answer="厂"]:enabled').waitFor();
    assert.deepEqual(await q.locator('.answer').allTextContents(),keys.split(''));
    await cue('quiz',sound);await q.locator('[data-answer="厂"]').tap();await p.locator('.chang-stream').waitFor({state:'attached'});
  }
  const trace=p.locator('#trace');await trace.waitFor();
  for(const [i,name] of ['横','撇'].entries()){
    await p.getByText('这一笔：'+name,{exact:true}).waitFor();
    const pts=await trace.evaluate((svg,i)=>{const a=svg.querySelectorAll('.outline')[i],m=svg.getScreenCTM();return Array.from({length:24},(_,j)=>{
     const q=a.getPointAtLength(a.getTotalLength()*j/23),pt=svg.createSVGPoint();pt.x=q.x;pt.y=q.y;const v=pt.matrixTransform(m);return {x:v.x,y:v.y,id:0};});},i);
    await swipe(pts);
  }
  await p.getByRole('heading',{name:'胜利过关'}).waitFor();await cue('win','chang-win');
  assert.deepEqual(await p.evaluate(()=>[50,55,56,57].map(id=>JSON.parse(localStorage.getItem('wordharbor.lesson.'+id)).done)),[true,true,true,true]);
  await p.reload();assert.match(await p.locator('.kicker').textContent(),/57 \/ 57/);
  assert.deepEqual(errors,[]);assert.deepEqual(net,[]);
  console.log('PASS 厂: three offline touch cargo puzzles, four recognition cards, three reading and quiz cards, two traces, preserved progression.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
