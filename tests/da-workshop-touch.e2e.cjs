'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fixture=require('./map-touch-fixture.cjs');
const {playDuo}=require('./duo-map-touch.e2e.cjs');
const {cleanupZhiFixture}=require('./zhi-map-touch.e2e.cjs');
async function playDa(p,c,{listen=null,guide=null}={}){
  const genuine={high:4,done:true,started:true};
   await p.locator('button[data-lesson="65"]').tap();
   await p.locator('#wh-da-stage').waitFor();
   if(guide)await guide(p,'first-workshop');
   assert(await p.locator('#wh-da-stage').evaluate(s=>s.getBoundingClientRect().width>=document.querySelector('#stage').getBoundingClientRect().width*.88));
   await p.locator('#da-host-home').tap();
   assert.equal(await fixture.get(p,fixture.pkey(65)),null,'leaving early must not write progress');
   await p.locator('#start').tap();
  const cdp=await c.newCDPSession(p);
  const by=id=>p.locator('#wh-da-'+id);
  const scene=by('stage');
  await scene.waitFor();
  if(guide)await guide(p,'da-workshop-guide');
  const loc=(x,y)=>scene.evaluate((s,[x,y])=>{const v=s.createSVGPoint();v.x=x;v.y=y;const r=v.matrixTransform(s.getScreenCTM());return {x:r.x,y:r.y,id:1};},[x,y]);
  const send=(type,a)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:a?[a]:[]});
  const tap=async(x,y)=>{const a=await loc(x,y);await send('touchStart',a);await send('touchEnd');};
  const get=(k,who=scene)=>who.getAttribute(k);
  const total=async()=>Number(await get('data-total'));
  const ready=()=>p.waitForFunction(()=>document.querySelector('#wh-da-stage').dataset.phase==='learn'&&document.querySelector('#wh-da-strike').getAttribute('aria-disabled')==='false',{},{timeout:4200});
  const wait=(attr,val)=>p.waitForFunction(([a,b])=>document.querySelector('#wh-da-stage').getAttribute(a)===b,[attr,val],{timeout:5000});
  const a=await loc(818,334), b=await loc(670,273);
  await tap(310,180);await tap(505,169);
  await send('touchStart',a);await send('touchCancel');
  await send('touchStart',a);await send('touchMove',b);await send('touchMove',a);await send('touchEnd');
  await by('strike').evaluate(node=>{
   node.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));
   node.dispatchEvent(new MouseEvent('click',{detail:0}));
  });
  assert.equal(await total(),0);assert.equal(await get('data-bird'),'branch');
  const limits=[2,3,2,2];let count=0;
  const visible=id=>get('visibility',by(id));
  for(let i=0;i<limits.length;i++){
   await ready();
   assert.equal(await get('data-piece'),String(i));assert.equal(await get('data-strikes'),'0');
   assert.equal(await visible('leftWall'),i>=1?'visible':'hidden');
   assert.equal(await visible('frontWall'),i>=2?'visible':'hidden');
   assert.equal(await visible('roof'),i>=3?'visible':'hidden');
   for(let j=0;j<limits[i];j++){
    if(i===2&&j===0)await by('strike').press('Enter');
    else await tap(818,334);
    count++;
    if(j===0)await tap(818,334);
    await wait('data-total',String(count));
    assert.equal(await get('transform',by('movingPin')),'translate(0 '+((j+1)*10)+')');
    if(i===3&&j===0){assert.equal(await get('data-bird'),'branch');assert.equal(await visible('strike'),'visible');}
    if(j<limits[i]-1)await ready();
   }
   if(i<limits.length-1){
    await wait('data-phase','assembly');await tap(818,334);
    assert.equal(await total(),count);
   }
  }
  assert.equal(count,9);
  await wait('data-bird','flying');assert.equal(await visible('strike'),'hidden');
  await wait('data-bird','roof');
  await wait('data-bird','inside');assert.equal(await visible('birdInside'),'visible');
  await wait('data-phase','recognition');
  if(guide)await guide(p,'da-nail-guide');
  assert.equal(await visible('yard'),'hidden');assert.equal(await visible('recognition'),'visible');
  assert.equal(await by('nailHero').getAttribute('aria-label'),'点钉子看打字');
  await tap(656,336);assert.equal(await get('data-phase'),'recognition');
  const nail=await loc(454,206),away=await loc(635,206);
  await send('touchStart',nail);await send('touchCancel');
  await send('touchStart',nail);await send('touchMove',away);await send('touchMove',nail);await send('touchEnd');
  assert.equal(await get('data-phase'),'recognition','drag and cancel do not open the word cards');
  await tap(454,206);await wait('data-phase','parts');
  await p.waitForFunction(()=>document.querySelector('#wh-da-radicals')?.getAttribute('visibility')==='visible',{}, {timeout:3000});
  assert.match(await by('radicals').textContent(),/扌.*丁/);
  await p.waitForFunction(()=>document.querySelector('#wh-da-radicals')?.textContent==='打',{}, {timeout:3400});
  for(const [i,word] of ['打','敲打','打扫'].entries()){
   await wait('data-recognition-step',String(i));
   assert.equal(await by('word-card').textContent(),word);
   if(i===1)assert.equal(await by('leafFrame').getAttribute('class'),'da-frame-fix');
   if(i===2){
    assert.equal(await by('recognition-room').locator('.da-cleaner-go').count(),1);
    await p.waitForFunction(()=>document.querySelector('#wh-da-crumbs')?.getAttribute('visibility')==='hidden',{}, {timeout:4000});
   }
  }
  await wait('data-phase','read');
  assert.match(await get('aria-label'),/森林拳台.*不录音、不判音/);
  assert.match(await by('read-room').textContent(),/♥ ♥ ♥/);
  assert.equal(await by('read-room').locator('.da-bag-rock').count(),1);
  assert.equal(await by('read-room').locator('.da-glove-jab').count(),1);
  assert.equal(await by('read-room').locator('button,[role=button],input,audio').count(),1);
  if(p.viewportSize().width===640){
   await p.waitForTimeout(6650);
   assert.equal(await get('data-phase'),'read','reading is not a timed fake mic result');
  }
  await by('read-room').locator('[data-da-read-continue]').tap();
  await wait('data-phase','quiz');
  if(listen)await listen(p);
  else await p.waitForFunction(()=>document.querySelector('[data-da-choice]').getAttribute('aria-disabled')==='false');
  const qs=[
   {slots:['片','皮','打','鱼'],right:2,prompt:'找出「打」',robot:'红色举臂机器人'},
   {slots:['打','鱼','工','多'],right:0,prompt:'？扫',robot:'绿白方形机器人'},
   {slots:['厂','打','中','男'],right:1,prompt:'敲？',robot:'粉色圆机器人'}
  ];
  const answers=by('practice-room').locator('[data-da-choice]');
  for(const [i,q] of qs.entries()){
   await wait('data-question',String(i));
   assert.deepEqual(await answers.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-label'))),q.slots);
   assert.match(await get('aria-label'),new RegExp(i===0?'听音选字':q.prompt));
   // A previous scene may have set data-phase before its final frame is painted.
   // Native locator taps wait until the choice receives the hit, unlike raw SVG
   // coordinates dispatching while the previous scene still owns the hit-test.
   await answers.nth((q.right+1)%4).tap();
   await p.waitForFunction(()=>/再看看题目/.test(document.querySelector('#wh-da-quiz-note')?.textContent||''));
   assert.equal(await get('data-phase'),'quiz');
   assert.equal(Number(await get('data-robots')),i);
   if(i===2)await answers.nth(q.right).press('Enter');
   else await answers.nth(q.right).tap();
   await wait('data-phase','robot-reward');
   assert.match(await get('aria-label'),new RegExp(q.robot));
   assert.equal(await by('practice-room').locator('[data-da-robot]').count(),i+1);
  }
  await wait('data-phase','robot-flight');
  assert.equal(await by('practice-room').locator('.da-robot-fly [data-da-robot]').count(),3);
  await wait('data-phase','writing');
  if(guide)await guide(p,'da-write-guide');
  assert.equal(await by('practice-room').getAttribute('visibility'),'hidden');
  assert.equal(await by('practice-room').locator('[data-da-robot],[data-da-choice],input,audio').count(),0);
  const writer=p.locator('.da-writing-overlay'),trace=writer.locator('#trace');
  const writingPaths=await trace.locator('path.outline').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('d').match(/-?\d+(?:\.\d+)?/g).reduce((out,value,i)=>{if(i%2)out.at(-1).push(+value);else out.push([+value]);return out;},[])));
  assert.equal(writingPaths.length,5);
  assert.match(await writer.locator('#trace-status').textContent(),/这一笔：横/);
  async function draw(points,kind='touchEnd'){
   const at=(x,y)=>trace.evaluate((s,[x,y])=>{const v=s.createSVGPoint();v.x=x;v.y=y;const r=v.matrixTransform(s.getScreenCTM());return {x:r.x,y:r.y,id:1};},[x,y]);
   await send('touchStart',await at(...points[0]));
   for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/13);
    for(let j=1;j<=n;j++)await send('touchMove',await at(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n));
   }
   await send(kind);
  }
  await draw(writingPaths[4]);assert.equal(await writer.getAttribute('data-stroke'),'0','out-of-order fifth stroke cannot complete the first');
  await draw(writingPaths[0].slice().reverse());assert.equal(await writer.getAttribute('data-stroke'),'0','reverse first stroke does not count');
  await draw(writingPaths[0],'touchCancel');assert.equal(await writer.getAttribute('data-stroke'),'0','a canceled correct stroke does not count');
  for(const [i,line] of writingPaths.entries()){
   if(i>0)assert.match(await writer.locator('#trace-status').textContent(),new RegExp('这一笔：'+['横','竖钩','提','横','竖钩'][i]));
   await draw(line);
   assert.equal(await writer.getAttribute('data-stroke'),String(i+1));
  }
  await wait('data-phase','writing-reward');
  assert.equal(await by('celebration').locator('[data-da-mascot]').count(),4);
  await wait('data-phase','train');
  assert.equal(await by('reward-train').getAttribute('aria-label'),'小火车载着星星');
  {
   assert.equal(await fixture.get(p,fixture.pkey(65)),null,'finish requires the local return control');
   await wait('data-phase','reward-ready');
   assert.equal(await fixture.get(p,fixture.pkey(65)),null);
   assert(await p.locator('.da-reward-claim').isVisible());
   assert.equal(await p.locator('.da-reward-claim').getByText('⌂').count(),1);
   await p.locator('.da-reward-claim').tap();
   await fixture.assertTarget(p,'test-65');
   assert.deepEqual(await fixture.get(p,fixture.pkey(65)),genuine);
   assert.equal(await fixture.get(p,fixture.akey(65)),null,'merely finishing 打 must never store an assessment score');
   assert.equal(await fixture.get(p,'wordharbor.stars'),null,'no synthetic star balance is recorded');
   assert(await p.locator('button[data-assessment="test-65"]').isEnabled());
   assert.match(await p.locator('[data-node="66"]').innerText(),/站.*(?:未开放|待解锁)/s);
   assert(await p.locator('#start').isEnabled());
  }
}
module.exports={playDa};

const heard=(p,key,type,n=1)=>p.waitForFunction(([key,type,n])=>window.daAudio.filter(x=>x.key===key&&x.type===type&&x.trusted).length>=n,[key,type,n],{timeout:17000});
async function guide(page,key){
 if(key==='first-workshop'){await heard(page,'da-workshop-guide','playing');return;}
 const count=key==='da-workshop-guide'?2:1;
 const panel=page.locator('.da-voice[data-kind=guide]');
 assert(await panel.isVisible());
 const target=page.locator({
  'da-workshop-guide':'#wh-da-strike','da-nail-guide':'#wh-da-nailHero','da-write-guide':'.da-writing-overlay #trace'
 }[key]);
 await target.waitFor({state:'visible',timeout:3000});
 const separated=await target.evaluate(node=>{
  const a=node.getBoundingClientRect(),b=document.querySelector('.da-voice').getBoundingClientRect();
  return !(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top);
 });
 assert(separated,'actual narration panel must not cover the hammer, nail or writing board');
 await heard(page,key,'playing',count);
}
async function listen(page){
 const cards=page.locator('[data-da-choice]'), status=()=>page.locator('.da-voice[data-kind=target] p').textContent();
 const replay=()=>page.getByRole('button',{name:'🔊 再听题目',exact:true}).tap();
 const checkLayout=async()=>{
  const sizes=await cards.evaluateAll(nodes=>nodes.map(node=>{
   const r=node.getBoundingClientRect(),p=document.querySelector('.da-voice').getBoundingClientRect(),
    note=document.querySelector('#wh-da-quiz-note').getBoundingClientRect();
   const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
   return {r:r.toJSON(),p:p.toJSON(),ok:r.width>=44&&r.height>=39&&r.bottom<=innerHeight&&!overlap(r,p)&&!overlap(r,note)&&
    [r.left+5,r.right-5].every(x=>[r.top+5,r.bottom-5].every(y=>node.contains(document.elementFromPoint(x,y))))};
  }));
  assert(sizes.length===4&&sizes.every(x=>x.ok),JSON.stringify(sizes));
 };
 assert(!/找「打」/.test(await status()));
 await checkLayout();
 await heard(page,'da-han','playing');await heard(page,'da-han','ended');
 assert.equal(await cards.first().getAttribute('aria-disabled'),'false');
 if(page.viewportSize().width===640){
  await page.context().route('**/audio/da-han.mp3',r=>r.abort('failed'));
  await replay();await heard(page,'da-han','error');
  assert.match(await status(),/暂时播不了/);
  assert(!/找「打」/.test(await status()));
  assert.equal(await cards.first().getAttribute('aria-disabled'),'true');
  await page.getByRole('button',{name:'文字帮助',exact:true}).tap();
  assert.match(await status(),/找「打」/);
  assert.equal(await cards.first().getAttribute('aria-disabled'),'false');
  await page.context().unroute('**/audio/da-han.mp3');
  await page.getByRole('button',{name:'关闭声音',exact:true}).tap();
  await page.getByRole('button',{name:'关闭文字帮助',exact:true}).tap();
  assert.equal(await cards.first().getAttribute('aria-disabled'),'true');
  await page.getByRole('button',{name:'打开声音',exact:true}).tap();
 }
 await page.locator('[data-da-speaker]').tap();
 assert.equal(await cards.first().getAttribute('aria-disabled'),'true');
 const b=await cards.nth(2).boundingBox();
 await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
 assert.equal(await cards.count(),4,'answer before authentic media completion must not count');
 await heard(page,'da-han','ended',2);
 assert.equal(await cards.first().getAttribute('aria-disabled'),'false');
 await checkLayout();
}
if(require.main===module)(async()=>{
 const browser=await chromium.launch(fixture.configs); // Native clicks; no special autoplay test flag.
 try{for(const [width,height] of [[823,393],[640,360]].filter(size=>!process.env.DA_TEST_WIDTH||String(size[0])===process.env.DA_TEST_WIDTH)){
  const c=await browser.newContext({...fixture.configs,viewport:{width,height},reducedMotion:'reduce'});
  const old=fixture.seed(63,true);old[fixture.akey(60)]={...fixture.allResults,last:3};
  if(width===823)old['wordharbor.manual-lessons.v1']=['test-65'];
  const done={high:4,done:true,started:true};
  await c.addInitScript(()=>{
   window.deviceCalls=0;window.daAudio=[];
   const Native=window.Audio, active=[];
   let counter=0;
   window.Audio=function(url){
    const key=String(url).split('/').pop().replace(/\.mp3$/,'');
    const a=new Native(url);
    if(!/^da-/.test(key))return a;
    const id=++counter;active.push({id,a});window.daAudio.push({id,key,type:'new'});
    for(const type of ['playing','ended','error','pause'])a.addEventListener(type,e=>window.daAudio.push({
     key,id,type,trusted:e.isTrusted,rate:a.playbackRate,simultaneous:type==='playing'?active.filter(k=>k.id!==id&&!k.a.paused&&!k.a.ended).length:0
    }));
    return a;
   };
   if(navigator.mediaDevices)Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:()=>{
    window.deviceCalls++;throw Error('voice capture');
   }});
  });
  const {page,unexpected,errors}=await fixture.setup(c,true,old,{readyTimeout:24000});
  const settings=async()=>{await page.locator('#map-settings-open').tap();await page.locator('#map-progress-settings').tap();};
  const back=async()=>{await page.locator('#map-progress-back').tap();await page.locator('#map-settings-back').tap();};
  await fixture.assertTarget(page,64);await fixture.goLast(page);
  assert.match(await page.locator('[data-node="65"]').innerText(),/打.*待解锁/s);
  assert.equal(await page.locator('button[data-lesson="65"],[data-node="66"] button').count(),0);
  assert(await page.locator('[data-assessment="test-65"]').isDisabled());
  if(width===640){
   await playDuo(page,c,{listen:async p=>{
    await p.waitForFunction(()=>document.querySelector('#wh-duo-books [data-choice]')?.getAttribute('aria-disabled')==='false');
   }});
   assert.deepEqual(await fixture.get(page,fixture.pkey(64)),done);
   assert.equal(await fixture.get(page,fixture.pkey(65)),null);
   assert.equal(await fixture.get(page,'wordharbor.manual-lessons.v1'),null);
  }else{
   await settings();const duo=page.locator('[data-map-progress-lesson="64"]');
   await duo.tap();await page.locator('#map-progress-mark').tap();
   assert.equal(await fixture.get(page,fixture.pkey(64)),null);
   await back();await fixture.assertTarget(page,65);
   await settings();await duo.tap();await page.locator('#map-progress-undo').tap();
   await back();await fixture.assertTarget(page,64);await fixture.goLast(page);
   assert.equal(await page.locator('button[data-lesson="65"]').count(),0);
   await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[fixture.pkey(64),done]);
   await page.reload();await fixture.assertTarget(page,65);
   await settings();const da=page.locator('[data-map-progress-lesson="65"]');
   await da.tap();await page.locator('#map-progress-mark').tap();
   assert.equal(await fixture.get(page,fixture.pkey(65)),null);
   assert.equal(await page.locator('[data-map-progress-assessment="test-65"],[data-map-progress-lesson="66"]').count(),0);
   await da.tap();await page.locator('#map-progress-undo').tap();await back();
  }
  await fixture.assertTarget(page,65);await fixture.goLast(page);
  try{await playDa(page,c,{listen,guide});}catch(error){
   console.error({unexpected,errors,events:await page.evaluate(()=>window.daAudio)});throw error;
  }
  const media=await page.evaluate(()=>window.daAudio);
  assert(media.filter(e=>e.type==='playing'&&e.trusted).every(e=>e.simultaneous===0&&e.rate===1));
  assert.equal(await page.locator('.da-voice,.da-voice-mute').count(),0);
  assert.equal(await page.evaluate(()=>window.deviceCalls),0);
  await page.reload();await fixture.assertTarget(page,'test-65');
  assert.deepEqual(await fixture.get(page,fixture.pkey(65)),done);
  assert.equal(await fixture.get(page,fixture.akey(65)),null);assert.equal(await fixture.get(page,fixture.pkey(66)),null);
  assert.equal(await fixture.get(page,'wordharbor.stars'),null);
  for(const [k,v] of Object.entries(old))assert.deepEqual(await fixture.get(page,k),v,k);
  assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[]);
  console.log(width+'×'+height+': Da ordinary route, authentic workshop/nail/quiz/writing, explicit award, earned Test65 available.');
  await c.close();
 }}finally{await browser.close();fixture.cleanup();cleanupZhiFixture();}
})().catch(err=>{console.error(err);process.exitCode=1;});
