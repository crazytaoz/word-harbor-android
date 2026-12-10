'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {setup,seed,assertTarget,get,goLast,configs,pkey,akey,allResults,cleanup}=require('./map-touch-fixture.cjs');
const {playZhi,cleanupZhiFixture}=require('./zhi-map-touch.e2e.cjs');
async function playPian(page,c,{listen,guide}={}){
  const completed={started:true,done:true,high:4};
  const enter=()=>page.locator('button[data-lesson="63"]').tap();
  await enter();
  if(guide)await heard(page,'pian-studio-guide','playing');
  await page.locator('#pian-host-home').tap();
  assert.equal(await get(page,pkey(63)),null);
  await enter();
  const cdp=await c.newCDPSession(page), scene=page.locator('#wh-pian-stage');
  assert.ok(await scene.evaluate(s=>s.getBoundingClientRect().width>=
    document.querySelector('#stage').getBoundingClientRect().width*.9),
    'the studio should fill the landscape stage');

  async function send(t,x,y,selector='#wh-pian-stage'){const pts=t==='touchEnd'||t==='touchCancel'?[]:[await page.locator(selector).evaluate((s,[x,y])=>{let p=s.createSVGPoint();p.x=x;p.y=y;const q=p.matrixTransform(s.getScreenCTM());return {x:q.x,y:q.y,id:1};},[x,y])];await cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts});}
  async function drag(x,y,u,v,last='touchEnd'){await send('touchStart',x,y);for(let i=1;i<=7;i++)await send('touchMove',x+(u-x)*i/7,y+(v-y)*i/7);await send(last,u,v);}
  const action=id=>page.locator('[data-action="'+id+'"]');
  const prop=(id,where)=>page.locator('[data-prop="'+id+'"][data-where="'+where+'"]');
  async function wear(id){assert.equal(await prop(id,'person').count(),1,id);}
  assert.equal(await scene.getAttribute('data-phase'),'intro');
  assert.equal(await page.locator('#wh-pian-shelf-items .prop').count(),0);
  assert.equal(await action('shutter').count(),0);
  if(guide)await guide(page,'pian-studio-guide',action('photographer'),2);
  await action('photographer').tap();
  assert.equal(await scene.getAttribute('data-phase'),'dress');
  if(guide)await guide(page,'pian-dress-guide',scene);
  assert.deepEqual(await page.locator('#wh-pian-shelf-items .prop').evaluateAll(ns=>ns.map(n=>n.dataset.prop)),['blueHair','purpleHair','blueCap','sunHat','darkMoustache','earrings','heartGlasses','bow']);
  await prop('purpleHair','shelf').tap();
  assert.equal(await prop('purpleHair','person').count(),0);
  await drag(774,96,405,260);assert.equal(await prop('purpleHair','person').count(),0);
  await drag(774,96,405,108,'touchCancel');assert.equal(await prop('purpleHair','person').count(),0);
  assert.equal(await action('shutter').count(),0);
  await drag(774,96,395,108);await wear('purpleHair');assert.equal(await prop('pinkHair','shelf').count(),1);
  assert.equal(await action('shutter').count(),1);
  if(guide)await guide(page,'pian-shutter-guide',action('shutter'));
  await drag(395,108,420,119);await wear('purpleHair');
  assert.match(await prop('purpleHair','person').getAttribute('transform'),/420 119/);
  await drag(420,119,545,115);assert.equal(await prop('purpleHair','person').count(),0);
  assert.equal(await prop('pinkHair','shelf').count(),1);
  await drag(685,169,406,105);await wear('blueCap');assert.equal(await prop('bowler','shelf').count(),1);
  await drag(685,242,408,210);await wear('darkMoustache');assert.equal(await prop('goldMoustache','shelf').count(),1);
  await drag(685,315,406,179);await wear('heartGlasses');assert.equal(await prop('frameGlasses','shelf').count(),1);
  await drag(774,242,477,190);await wear('earrings');
  await drag(774,315,405,257);await wear('bow');
  await drag(405,257,253,280);assert.equal(await prop('bow','person').count(),0);
  assert.equal(await scene.evaluate(s=>{
   const p=s.createSVGPoint();p.x=171;p.y=105;
   const q=p.matrixTransform(s.getScreenCTM());
   return document.elementFromPoint(q.x,q.y)?.closest('[data-action],button')?.dataset.action;
  }),'shutter','the actual shutter must not be covered by the map-back button');
  await action('shutter').tap();
  await page.waitForFunction(()=>document.querySelector('#wh-pian-stage').dataset.phase==='photo',null,{timeout:3500});
  assert.equal(await page.locator('[data-shot]').count(),1);
  const photo=page.locator('[data-shot]');
  assert.equal(await photo.getAttribute('data-outfit'),'blueCap,earrings,heartGlasses,darkMoustache');
  assert.match(await photo.getAttribute('transform'),/rotate\(-17\)/);
  await drag(406,105,635,108); // original scene beneath an already frozen photo cannot change it
  assert.equal(await photo.getAttribute('data-outfit'),'blueCap,earrings,heartGlasses,darkMoustache');
  await page.waitForFunction(()=>document.querySelector('#wh-pian-stage').dataset.phase==='know',null,{timeout:6000});
  assert.equal(await page.locator('[data-shot]').count(),0);
  assert.equal(await page.locator('[data-glyph]').count(),0);
  if(guide)await guide(page,'pian-know-photographer-guide',action('know-photographer'));
  await action('know-photographer').tap();
  assert.equal(await page.locator('[data-glyph]').textContent(),'片');
  const follow=page.locator('#wh-pian-recognition');
  const tapFollow=id=>follow.locator('[data-follow="'+id+'"]').tap();
  const next=async stage=>page.waitForFunction(stage=>document.querySelector('#wh-pian-recognition').dataset.stage===stage,stage,{timeout:8500});
  await next('words');
  if(guide)await guide(page,'pian-small-photo-guide',follow.locator('[data-follow=postcard]'));
  await tapFollow('postcard');assert.equal(await follow.getAttribute('data-words'),'1');assert.match(await follow.textContent(),/照片/);
  if(guide)await guide(page,'pian-envelope-guide',follow.locator('[data-follow=postcard]'));
  await tapFollow('postcard');assert.equal(await follow.getAttribute('data-words'),'2');assert.match(await follow.textContent(),/照片卡片/);
  if(guide)await guide(page,'pian-send-guide',follow.locator('[data-follow=seal]'));
  await tapFollow('seal');assert.equal(await follow.getAttribute('data-words'),'3');assert.match(await follow.textContent(),/我把照片寄给奶奶。/);
  await next('read');
  assert.match(await page.locator('#wh-pian-prompt').textContent(),/不会录音，也不判音/);
  if(page.viewportSize().width===640){
   await page.waitForTimeout(4600);assert.equal(await follow.getAttribute('data-stage'),'read','reading requires explicit continuation');
   await tapFollow('optional');assert.match(await follow.textContent(),/自己读一读 · 不录音/);
  }
  await tapFollow('leave-read');await next('quiz');
  if(listen)await listen(page,'pian','片',follow);
  for(const [q,choice,who] of [[0,0,'goose'],[1,1,'pig'],[2,0,'cow']]){
   await page.waitForFunction(q=>document.querySelector('#wh-pian-recognition').dataset.question===String(q),q,{timeout:6500});
   const options=await follow.locator('[data-follow^="choice-"]').allTextContents();
   assert.deepEqual(options,[['片','头','白','男'],['厂','片','皮','头'],['片','飞','厂','白']][q]);
   await tapFollow('choice-3');
   assert.equal(await follow.locator('[data-truck] [data-animal="'+who+'"]').count(),0);
   await tapFollow('choice-'+choice);
   assert.equal(await follow.locator('[data-truck] [data-animal="'+who+'"]').count(),1);
  }
  await page.waitForFunction(()=>document.querySelector('#wh-pian-recognition').dataset.question==='3',null,{timeout:3500});
  assert.equal(await follow.locator('[data-truck] [data-animal]').count(),3);
  assert.equal(await follow.locator('[data-truck] [data-logs]').count(),0);
  assert.equal(await follow.locator('[data-logs]').count(),1);
  await next('write');
  const board=page.locator('.wordharbor-pian .shared-writing-host');
  async function trace(pts,cancel=false){
   const region='#trace';
   await send('touchStart',...pts[0],region);
   for(let i=1;i<pts.length;i++)for(let j=1;j<=6;j++)await send('touchMove',pts[i-1][0]+(pts[i][0]-pts[i-1][0])*j/6,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*j/6,region);
   await send(cancel?'touchCancel':'touchEnd',...pts[pts.length-1],region);
  }
  async function outlines(){
   return board.locator('#trace .outline').evaluateAll(nodes=>nodes.map(e=>e.getAttribute('d').match(/-?\d+(?:\.\d+)?/g).reduce((a,v,i)=>{if(i%2)a.at(-1).push(+v);else a.push([+v]);return a;},[])));
  }
  const lines=await outlines();
  assert.equal(lines.length,4);
  await trace(lines[0].slice().reverse());assert.equal(await board.getAttribute('data-stroke'),'0');
  await trace(lines[0],true);assert.equal(await board.getAttribute('data-stroke'),'0');
  for(let i=0;i<lines.length;i++){
   if(i===3){await trace([lines[i][0],lines[i].at(-1)]);assert.equal(await board.getAttribute('data-stroke'),'3');}
   await trace(lines[i]);
   await page.waitForFunction(n=>document.querySelector('.wordharbor-pian .shared-writing-host')?.dataset.stroke===String(n),i+1);
  }
  await next('reward');assert.equal(await get(page,pkey(63)),null);
  await tapFollow('continue');await assertTarget(page,64);
  assert.deepEqual(await get(page,pkey(63)),completed);
  assert(await page.locator('#start').isEnabled());
  assert.match(await page.locator('[data-node="64"]').innerText(),/多.*未学/s);
}
module.exports={playPian};

const created=(p,key)=>p.evaluate(key=>window.mediaProof.filter(e=>e.key===key&&e.type==='created').length,key);
const heard=(p,key,type,n=1)=>p.waitForFunction(([key,type,n])=>window.mediaProof.filter(e=>{
 return e.key===key&&e.type===type&&e.trusted;
}).length>=n,[key,type,n],{timeout:15000});

async function guide(page,key,target,n=1){
 assert(await target.isVisible(),'offer the instruction only after actual visual target is present');
 assert(await page.locator('.pian-voice[data-kind=guide]').isVisible());
 const replay=page.getByRole('button',{name:'🔊 重听玩法',exact:true});
 await heard(page,key,'playing',n);
 if(key==='pian-studio-guide'){
  await replay.tap();await heard(page,key,'playing',n+1);
 }
 if(target.locator&&key==='pian-shutter-guide'){
  assert.equal(await target.evaluate(node=>{
   const b=node.getBoundingClientRect();
   return node.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
  }),true,'replay and text do not cover the actual shutter');
 }
}
async function listen(page,keyName,han,visual){
 const key=keyName+'-han', ui=page.locator('.pian-voice[data-kind=target]');
 const cards=visual.locator('[data-follow^="choice-"]');
 const replay=page.getByRole('button',{name:'🔊 再听题目',exact:true});
 const txt=()=>ui.locator('p').textContent();
 const enabled=()=>cards.first().getAttribute('aria-disabled');
 assert(await ui.isVisible());
 assert(!new RegExp('找「'+han+'」').test(await txt()));
 assert.equal(await cards.count(),4);
 const rowLayout=async()=>{
  const results=await cards.evaluateAll(ns=>ns.map(card=>{
   const r=card.getBoundingClientRect(), footer=document.querySelector('#wh-pian-prompt').getBoundingClientRect();
   const panel=document.querySelector('.pian-voice').getBoundingClientRect();
   const overlaps=(u,v)=>u.left<v.right&&u.right>v.left&&u.top<v.bottom&&u.bottom>v.top;
   const box=x=>[x.left,x.top,x.right,x.bottom];
   const corner=[r.left+5,r.right-5].flatMap(x=>[r.top+5,r.bottom-5].map(y=>{
    const hit=document.elementFromPoint(x,y);
    return card.contains(hit)?null:hit&&[hit.id,hit.getAttribute('class'),hit.tagName];
   }));
   return {card:box(r), footer:box(footer),panel:box(panel),corner,
    ok:r.width>=38&&r.height>=38&&r.top>=0&&r.bottom<=innerHeight&&!overlaps(r,footer)&&!overlaps(r,panel)&&corner.every(x=>x===null)};
  }));
  assert(results.every(x=>x.ok),JSON.stringify(results));
 };
 await rowLayout();
 await heard(page,key,'playing');
 await heard(page,key,'ended');
 assert.equal(await enabled(),'false');
 if(page.viewportSize().width===640){
  await page.context().route('**/audio/pian-han.mp3',r=>r.abort('failed'));
  await replay.tap();await heard(page,key,'error');
  assert.match(await txt(),/暂时播不了/);
  assert.equal(await enabled(),'true');assert(!new RegExp('找「'+han+'」').test(await txt()));
  const help=page.getByRole('button',{name:'文字帮助',exact:true});
  await help.tap();assert.match(await txt(),/文字帮助：找「片」。/);assert.equal(await enabled(),'false');
  await page.context().unroute('**/audio/pian-han.mp3');
  await replay.tap();await heard(page,key,'playing',2);
  assert(!new RegExp('找「'+han+'」').test(await txt()));
  await page.evaluate(()=>window.wordHarborPauseAudio());
  await page.evaluate(()=>window.wordHarborResumeAudio());
  assert.equal(await enabled(),'true');
  await page.getByRole('button',{name:'关闭声音',exact:true}).tap();
  assert.match(await txt(),/声音已关闭/);
  assert.equal(await replay.isDisabled(),true);
  assert(!new RegExp('找「'+han+'」').test(await txt()));
  await page.getByRole('button',{name:'打开声音',exact:true}).tap();
 }
 const starts=await created(page,key);
 const ended=await page.evaluate(key=>window.mediaProof.filter(e=>e.key===key&&e.type==='ended'&&e.trusted).length,key);
 await replay.tap();
 assert.equal(await enabled(),'true','pending replay has not qualified');
 // Click/touch at the muted/playing layout must not complete the first row.
 const first=cards.first(), box=await first.boundingBox();
 await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
 assert.equal(await cards.count(),4);
 await heard(page,key,'ended',ended+1);assert.equal(await enabled(),'false');
 assert.equal(await created(page,key),starts+1,'replay uses one unmodified source');
 await rowLayout();
}
if(require.main===module)(async()=>{
 const browser=await chromium.launch(configs); // no special autoplay flags
 try{for(const viewport of [{width:640,height:360},{width:823,height:393}]){
  const c=await browser.newContext({...configs,viewport});
  const old=seed(61,true);
  old[akey(60)]={...allResults,last:3};
  await c.addInitScript(()=>{
   window.deviceCalls=0;window.mediaProof=[];
   const Native=window.Audio;
   window.Audio=function(url){
    const player=new Native(url), key=String(url).split('/').pop().replace(/\.mp3$/,'');
    if(!/^pian-/.test(key))return player;
    const id=window.mediaProof.length;
    window.mediaProof.push({id,key,type:'created'});
    for(const type of ['playing','ended','error','pause'])player.addEventListener(type,e=>
     window.mediaProof.push({id,key,type,trusted:e.isTrusted,rate:player.playbackRate}));
    return player;
   };
   if(navigator.mediaDevices)Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:()=>{
    window.deviceCalls++;throw Error('Unexpected capture');
   }});
  });
  const {page,unexpected,errors}=await setup(c,true,old,{readyTimeout:24000});
  await goLast(page);
  assert.match(await page.locator('[data-node="63"]').innerText(),/片.*待解锁/s);
  assert.equal(await page.locator('button[data-lesson="63"]').count(),0);
  const completed={started:true,done:true,high:4};
  const settings=async()=>{
   await page.locator('#map-settings-open').tap();await page.locator('#map-progress-settings').tap();
  };
  const back=async()=>{
   await page.locator('#map-progress-back').tap();await page.locator('#map-settings-back').tap();
  };
  if(viewport.width===640){
   await page.getByRole('button',{name:'打开只字关卡'}).tap();
   await playZhi(page,c,{full:true});
   assert.deepEqual(await get(page,pkey(62)),completed);
   assert.equal(await get(page,pkey(63)),null);
   assert.equal(await get(page,'wordharbor.manual-lessons.v1'),null);
  }else{
   await settings();
   const zhiTile=page.locator('[data-map-progress-lesson="62"]');
   await zhiTile.tap();await page.locator('#map-progress-mark').tap();
   assert.match(await zhiTile.innerText(),/手动已学/);assert.equal(await get(page,pkey(62)),null);
   await back();await assertTarget(page,63);
   assert(await page.locator('#start').isEnabled());
   await settings();await zhiTile.tap();await page.locator('#map-progress-undo').tap();
   await back();await assertTarget(page,62);await goLast(page);
   assert.equal(await page.locator('button[data-lesson="63"]').count(),0);
   await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[pkey(62),completed]);
   await page.reload();await assertTarget(page,63);
   await settings();
   const tile=page.locator('[data-map-progress-lesson="63"]');
   assert(await tile.isEnabled());
   assert.equal(await page.locator('[data-map-progress-lesson="64"],[data-map-progress-assessment="test-65"]').count(),0);
   await tile.tap();await page.locator('#map-progress-mark').tap();
   assert.match(await tile.innerText(),/手动已学/);assert.equal(await get(page,pkey(63)),null);
   await tile.tap();await page.locator('#map-progress-undo').tap();
   await back();
  }
  await assertTarget(page,63);
  await goLast(page);
  try{await playPian(page,c,{listen,guide});}catch(error){console.error({unexpected,errors});throw error;}
  assert(await page.locator('button[data-lesson="64"]').isEnabled());
  assert.equal(await page.locator('button[data-lesson="65"],[data-node="test-65"]').count(),0);
  assert.equal(await page.locator('.pian-voice, .pian-voice-mute').count(),0);
  assert.equal(await page.evaluate(()=>window.deviceCalls),0);
  assert(await page.evaluate(()=>window.mediaProof.every(e=>!e.rate||e.rate===1)));
  await page.reload();await assertTarget(page,64);
  assert.deepEqual(await get(page,pkey(63)),completed);
  for(const [k,v] of Object.entries(old))assert.deepEqual(await get(page,k),v,k);
  assert.equal(await get(page,pkey(64)),null);assert.equal(await get(page,akey(65)),null);
  assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[]);
  console.log(viewport.width+'x'+viewport.height+' PASS: ordinary earned Pian, guides, explicit reading, playback-gated quiz, writing/reward, durable progress and earned Duo, locked Da and assessment.');
  await c.close();
 }}finally{await browser.close();cleanup();}
})().catch(err=>{console.error(err);process.exitCode=1;});
