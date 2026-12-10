'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {setup,seed,get,goLast,configs,pkey,akey,allResults,assertTarget,cleanup}=require('./map-touch-fixture.cjs');
const {playPian}=require('./pian-map-touch.e2e.cjs');
const {cleanupZhiFixture}=require('./zhi-map-touch.e2e.cjs');
async function playDuo(page,c,{listen,guide}={}){
 const by=id=>page.locator('#wh-duo-'+id);
 const scene=by('stage'), completed={high:4,done:true,started:true};
 await page.locator('button[data-lesson="64"]').tap();
 await scene.waitFor();
 if(guide)await guide(page,'initial-kitchen');
 assert(await scene.evaluate(s=>s.getBoundingClientRect().width>=document.querySelector('#stage').getBoundingClientRect().width*.9));
 await page.locator('#duo-host-home').tap();
 assert.equal(await get(page,pkey(64)),null,'leave without reward does not save');
 await page.locator('#start').tap();
 await scene.waitFor();
 const cdp=await c.newCDPSession(page);
 const pt=(x,y,target=scene)=>target.evaluate((s,[x,y])=>{const p=s.createSVGPoint();p.x=x;p.y=y;const q=p.matrixTransform(s.getScreenCTM());return {x:q.x,y:q.y,id:1};},[x,y]);
 const send=(type,touchPoints=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
 const coordTap=async(x,y)=>{await send('touchStart',[await pt(x,y)]);await send('touchEnd');};
 async function drag(from,dest,mode='touchEnd'){
   await send('touchStart',[await pt(...from)]);
   if(dest){
    for(let n=1;n<=4;n++)await send('touchMove',[await pt(from[0]+(dest[0]-from[0])*n/4,from[1]+(dest[1]-from[1])*n/4)]);
   }
   await send(mode);
 }
 async function waitAttr(selector,attr,value,timeout=14000){
   await page.waitForFunction(([s,k,v])=>document.querySelector(s)?.getAttribute(k)===v,[selector,attr,value],{timeout});
 }
 const stage=(name,timeout)=>waitAttr('#wh-duo-stage','data-phase',name,timeout);
 const options=[['白','多','厂','男'],['多','男','片','头'],['工','白','皮','多']];
 const slots=()=>by('plates').locator('> g').evaluateAll(gs=>gs.map(g=>({
    x:Number(g.getAttribute('transform').match(/translate\(([^ ]+)/)[1]),type:g.dataset.kind,slot:g.dataset.slot,cycle:g.dataset.cycle,
    full:g.querySelector('.food').getAttribute('visibility')==='visible'
 })).filter(g=>g.x>70&&g.x<880));
 const food=async(good=true)=>(await slots()).find(x=>x.full&&(x.type==='meat')===good);
 const score=()=>by('score').textContent();
 await page.waitForFunction(()=>document.querySelector('[data-slot="0"]')?.hasAttribute('data-cycle'));
 if(guide)await guide(page,'full-kitchen');
 const first=(await slots())[0];
 await page.waitForFunction(([slot,x])=>parseFloat(document.querySelector('[data-slot="'+slot+'"]').getAttribute('transform').slice(10))>x+7,[first.slot,first.x]);
 await drag([(await food()).x,387],null);assert.equal(await score(),'0');
 await drag([(await food()).x,387],[610,330]);assert.equal(await score(),'0');
 const cancelled=await food();await drag([cancelled.x,387],[479,253],'touchCancel');
 assert.equal(await score(),'0');
 assert.equal(await by('dragLayer').locator('use').count(),0);
 await drag([(await food(false)).x,387],[479,253]);
 assert.equal(await score(),'0');assert.equal(await scene.getAttribute('data-feedback'),'wrong');
 const accepted=await food();await drag([accepted.x,387],[479,253]);
 assert.equal(await score(),'1');assert.equal(await scene.getAttribute('data-feedback'),'correct');
 assert.equal((await slots()).find(x=>x.slot===accepted.slot).full,false);
 assert.equal(await by('dial').getAttribute('data-urgent'),'false');
 assert.equal(await by('clock').getAttribute('visibility'),'hidden');
 await waitAttr('#wh-duo-dial','data-urgent','true',53000);
 assert.match(await by('clock').textContent(),/^[1-5]$/);
 assert.equal(await by('clock').getAttribute('visibility'),'visible');
 await stage('result',6500);
 assert.equal(await by('total').textContent(),'1');
 assert.equal(await scene.getAttribute('data-round-elapsed-ms'),'48000');
 assert.equal(await get(page,pkey(64)),null,'timed food alone does not save');
 await stage('recognition');
 if(guide)await guide(page,'duo-plate-guide');
 await coordTap(198,180);assert.equal(await by('recognition').getAttribute('data-step'),'0');
 await drag([480,260],[474,252],'touchCancel');assert.equal(await by('recognition').getAttribute('data-step'),'0');
 await by('recognizePlate').tap();
 await waitAttr('#wh-duo-cardDuo','visibility','visible');
 await waitAttr('#wh-duo-recognizePlate','aria-disabled','false');
 await by('recognizePlate').tap();
 await waitAttr('#wh-duo-cardMany','visibility','visible');
 await waitAttr('#wh-duo-recognizePlate','aria-disabled','false');
 await by('recognizePlate').tap();
 await waitAttr('#wh-duo-cardKinds','visibility','visible');
 await waitAttr('#wh-duo-cardSentence','visibility','visible');
 await stage('read');assert.equal(await page.evaluate(()=>window.deviceCalls),0);
 if(page.viewportSize().width===640){
  await page.waitForTimeout(7050);
  assert.equal(await scene.getAttribute('data-phase'),'read','no timed fake completion of read');
 }
 await by('readContinue').tap();
 await stage('quiz');
 if(listen)await listen(page);
 assert.equal(await by('speaker').getAttribute('visibility'),'visible');
 for(let i=0;i<options.length;i++){
    await waitAttr('#wh-duo-quizScene','data-question',String(i));
    assert.deepEqual(await by('books').locator('> g').evaluateAll(nodes=>nodes.map(n=>n.dataset.choice)),options[i]);
    if(i>0)assert.equal(await by('speaker').getAttribute('visibility'),'hidden');
    await by('books').locator('[data-choice="'+options[i].find(x=>x!=='多')+'"]').tap();
    assert.equal(await page.locator('[data-reward-book]').count(),i);
    await by('books').locator('[data-choice="多"]').tap();
    await page.waitForFunction(i=>document.querySelectorAll('[data-reward-book]').length===i,i+1,{timeout:3500});
 }
 await stage('write');
 if(guide)await guide(page,'duo-write-guide');
 const board=by('writing'),trace=board.locator('#trace');
 const lines=await trace.locator('.outline').evaluateAll(nodes=>nodes.map(e=>e.getAttribute('d').match(/-?\d+(?:\.\d+)?/g).reduce((a,v,i)=>{if(i%2)a.at(-1).push(+v);else a.push([+v]);return a;},[])));
 assert.equal(lines.length,6);
 async function draw(points,kind='touchEnd'){
    await send('touchStart',[await pt(...points[0],trace)]);
    for(let i=1;i<points.length;i++)for(let j=1;j<=6;j++){
      const a=points[i-1],b=points[i];
      await send('touchMove',[await pt(a[0]+(b[0]-a[0])*j/6,a[1]+(b[1]-a[1])*j/6,trace)]);
    }
    await send(kind);
 }
 await draw(lines[0].slice().reverse());assert.equal(await board.getAttribute('data-stroke'),'0');
 await draw(lines[0],'touchCancel');assert.equal(await board.getAttribute('data-stroke'),'0');
 for(let i=0;i<lines.length;i++){
    await draw(lines[i]);
    await waitAttr('#wh-duo-writing','data-stroke',String(i+1));
 }
 await stage('reward');assert.equal(await get(page,pkey(64)),null);
 await by('rewardButton').tap();await assertTarget(page,65);
 assert.deepEqual(await get(page,pkey(64)),completed);
 assert(await page.locator('#start').isEnabled());
 assert(await page.locator('[data-node="65"] button[data-lesson="65"]').isEnabled());
 assert.equal(await page.locator('button[data-assessment="test-65"],[data-node="66"]').count(),0);
}
module.exports={playDuo};

const waitAudio=(p,key,type,n=1)=>p.waitForFunction(([key,type,n])=>window.duoAudioEvents.filter(
  x=>x.key===key&&x.type===type&&(type==='play-call'||x.trusted)).length>=n,[key,type,n],{timeout:17000});
async function guide(page,key){
 const view=page.locator('#wh-duo-stage'), width=page.viewportSize().width;
 if(key==='initial-kitchen'){
  await waitAudio(page,'duo-kitchen-guide','playing');return;
 }
 if(key==='full-kitchen'){
  await waitAudio(page,'duo-kitchen-guide','play-call',2);
  if(width===640){
   assert.equal(await view.getAttribute('data-phase'),'preroll');
   await waitAudio(page,'duo-kitchen-guide','ended');
  }else{
   await waitAudio(page,'duo-kitchen-guide','playing',2);
   await page.getByRole('button',{name:'开始／跳过',exact:true}).tap();
  }
  await page.waitForFunction(()=>document.querySelector('#wh-duo-stage').dataset.phase==='play');
  assert.equal(await view.getAttribute('data-preroll-exit'),width===640?'ended':'skip');
  const raw=Number(await view.getAttribute('data-preroll-intent-at'));
  const clocks=await page.evaluate(()=>window.duoAudioEvents.filter(e=>e.key==='duo-kitchen-guide'&&e.id===2));
  const call=clocks.find(e=>e.type==='play-call');
  assert(call&&raw<=call.at&&call.at-raw<100,JSON.stringify({raw,clocks}));
  if(width===640)assert(clocks.find(e=>e.type==='playing').at-call.at>=4400);
  return;
 }
 await waitAudio(page,key,'playing');
 const target=page.locator(key==='duo-plate-guide'?'#wh-duo-recognizePlate':'#wh-duo-writing #trace');
 await target.waitFor({state:'visible',timeout:3000});
 assert(await page.locator('.duo-voice[data-kind=guide]').isVisible());
 const overlap=await target.evaluate(node=>{
  const a=node.getBoundingClientRect(),b=document.querySelector('.duo-voice').getBoundingClientRect();
  return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
 });
 assert.equal(overlap,false,'stage guide must not overlap white plate or writing surface');
}
async function listen(page){
 const cards=page.locator('#wh-duo-books > g'), row=()=>cards.count();
 const help=()=>page.locator('.duo-voice[data-kind=target] p').textContent();
 const replay=()=>page.getByRole('button',{name:'🔊 再听题目',exact:true}).tap();
 assert(!/找「多」/.test(await help()));
 const layout=await cards.evaluateAll(ns=>ns.map(node=>{
  const r=node.getBoundingClientRect(), panel=document.querySelector('.duo-voice').getBoundingClientRect();
  return [r.width>=40,r.height>=39,r.bottom<=innerHeight,r.top>=panel.bottom,
   ...[r.left+5,r.right-5].flatMap(x=>[r.top+5,r.bottom-5].map(y=>node.contains(document.elementFromPoint(x,y))))];
 }));
 assert.equal(layout.length,4);assert(layout.every(row=>row.every(Boolean)),JSON.stringify(layout));
 await waitAudio(page,'duo-han','playing');await waitAudio(page,'duo-han','ended');
 assert.equal(await cards.first().getAttribute('aria-disabled'),'false');
 if(page.viewportSize().width===640){
  await page.context().route('**/audio/duo-han.mp3',r=>r.abort('failed'));
  await replay();await waitAudio(page,'duo-han','error');
  assert.equal(await cards.first().getAttribute('aria-disabled'),'true');
  assert(!/找「多」/.test(await help()));
  const helpButton=page.getByRole('button',{name:'文字帮助',exact:true});
  await helpButton.tap();assert.match(await help(),/找「多」/);
  assert.equal(await cards.first().getAttribute('aria-disabled'),'false');
  await page.context().unroute('**/audio/duo-han.mp3');
  await page.getByRole('button',{name:'关闭声音',exact:true}).tap();
  await page.getByRole('button',{name:'关闭文字帮助',exact:true}).tap();
  assert.equal(await cards.first().getAttribute('aria-disabled'),'true');
  await page.getByRole('button',{name:'打开声音',exact:true}).tap();
 }
 await page.locator('#wh-duo-speaker').tap();
 assert.equal(await cards.first().getAttribute('aria-disabled'),'true');
 const b=await cards.nth(1).boundingBox();
 await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
 assert.equal(await row(),4,'answer before authentic media completion must not count');
 await waitAudio(page,'duo-han','ended',2);
 assert.equal(await cards.first().getAttribute('aria-disabled'),'false');
}
if(require.main===module)(async()=>{
 const browser=await chromium.launch(configs); // Native user taps; no autoplay override.
 try{
 for(const [width,height] of [[640,360],[823,393]]){
  const c=await browser.newContext({...configs,viewport:{width,height},reducedMotion:'reduce'});
  const old=seed(62,true);old[akey(60)]={...allResults,last:3};
  await c.addInitScript(width=>{
   window.deviceCalls=0;window.duoAudioEvents=[];
   const Native=window.Audio, active=[];
   let kitchen=0, events=0;
   window.Audio=function(url){
    const key=String(url).split('/').pop().replace(/\.mp3$/,'');
    if(!/^duo-/.test(key))return new Native(url);
    const id=++events, delayed=key==='duo-kitchen-guide'&&++kitchen===2&&width===640;
    const a=delayed?new Native():new Native(url);
    active.push({id,a});
    for(const type of ['playing','ended','error','canplay','pause'])a.addEventListener(type,e=>window.duoAudioEvents.push({
      key,id,type,at:performance.now(),mediaTime:a.currentTime,trusted:e.isTrusted,
      simultaneous:type==='playing'?active.filter(x=>x.id!==id&&!x.a.paused&&!x.a.ended).length:0,rate:a.playbackRate
    }));
    const play=a.play.bind(a), pause=a.pause.bind(a);
    let timer=null,rejectPending=null;
    a.play=()=>{
     window.duoAudioEvents.push({key,id,type:'play-call',at:performance.now()});
     if(!delayed)return play();
     return new Promise((ok,fail)=>{
      rejectPending=fail;
      timer=setTimeout(()=>{timer=null;rejectPending=null;a.src=url;play().then(ok,fail);},4650);
     });
    };
    a.pause=()=>{
     if(timer!==null){clearTimeout(timer);timer=null;const reject=rejectPending;rejectPending=null;reject(new DOMException('fixture interrupted','AbortError'));}
     pause();
    };
    return a;
   };
   if(navigator.mediaDevices)Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:()=>{
    window.deviceCalls++;throw Error('voice capture');
   }});
  },width);
  const {page,unexpected,errors}=await setup(c,true,old,{readyTimeout:24000});
  const done={high:4,done:true,started:true};
  await goLast(page);
  assert.match(await page.locator('[data-node="64"]').innerText(),/多.*待解锁/s);
  assert.equal(await page.locator('button[data-lesson="64"]').count(),0);
  const open=async()=>{await page.locator('#map-settings-open').tap();await page.locator('#map-progress-settings').tap();};
  const back=async()=>{await page.locator('#map-progress-back').tap();await page.locator('#map-settings-back').tap();};
  if(width===640){
   await assertTarget(page,63);
   await playPian(page,c,{listen:async p=>{
    await p.waitForFunction(()=>document.querySelector('[data-follow="choice-0"]').getAttribute('aria-disabled')==='false');
   }});
   assert.deepEqual(await get(page,pkey(63)),done);assert.equal(await get(page,pkey(64)),null);
   assert.equal(await get(page,'wordharbor.manual-lessons.v1'),null);
  }else{
   await open();const pian=page.locator('[data-map-progress-lesson="63"]');
   await pian.tap();await page.locator('#map-progress-mark').tap();
   assert.equal(await get(page,pkey(63)),null);
   await back();await assertTarget(page,64);
   assert(await page.locator('#start').isEnabled());
   await open();await pian.tap();await page.locator('#map-progress-undo').tap();
   await back();await assertTarget(page,63);await goLast(page);
   assert.equal(await page.locator('button[data-lesson="64"]').count(),0);
   await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[pkey(63),done]);
   await page.reload();await assertTarget(page,64);
   await open();const duo=page.locator('[data-map-progress-lesson="64"]');
   await duo.tap();await page.locator('#map-progress-mark').tap();
   assert.equal(await get(page,pkey(64)),null);
   assert.equal(await page.locator('[data-map-progress-lesson="65"],[data-map-progress-assessment="test-65"]').count(),0);
   await duo.tap();await page.locator('#map-progress-undo').tap();
   await back();
  }
  await assertTarget(page,64);await goLast(page);
  try{await playDuo(page,c,{listen,guide});}catch(error){
   console.error({unexpected,errors,events:await page.evaluate(()=>window.duoAudioEvents)});throw error;
  }
  assert.equal(await page.locator('.duo-voice,.duo-voice-mute').count(),0);
  assert.equal(await page.evaluate(()=>window.deviceCalls),0);
  const media=await page.evaluate(()=>window.duoAudioEvents);
  assert(media.filter(e=>e.type==='playing'&&e.trusted).every(e=>e.simultaneous===0&&e.rate===1));
  assert.equal(media.filter(e=>e.key==='duo-plate-guide'&&e.type==='play-call').length,1);
  assert.equal(media.filter(e=>e.key==='duo-write-guide'&&e.type==='play-call').length,1);
  await page.reload();await assertTarget(page,65);
  assert.deepEqual(await get(page,pkey(64)),done);
  assert.equal(await get(page,pkey(65)),null);assert.equal(await get(page,akey(65)),null);
  assert.equal(await get(page,'wordharbor.stars'),null);
  for(const [k,v] of Object.entries(old))assert.deepEqual(await get(page,k),v,k);
  assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[]);
  console.log(width+'×'+height+': Duo standalone official route, full 48s, four local cues, six strokes, independent completion, Da now ready; Test65 remains inactive.');
  await c.close();
 }
 }finally{await browser.close();cleanup();cleanupZhiFixture();}
})().catch(err=>{console.error(err);process.exitCode=1;});
