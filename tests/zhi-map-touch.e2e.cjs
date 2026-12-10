'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const host='https://wordharbor-map-local.test',entry=host+'/index.html';
const ROOT=path.resolve(__dirname,'../app/assets');
const {execFileSync}=require('node:child_process');
const FISH=fs.mkdtempSync(path.join(os.tmpdir(),'wordharbor-zhi-fish-'));
execFileSync('unzip',['-q',path.join(ROOT,'course-seed/main-r1.zip'),'-d',FISH]);
const fakeBridge={};
const fishFile=path.join(FISH,'lesson.json');
const fishRows=JSON.parse(fs.readFileSync(fishFile,'utf8')).lessons;
assert.equal(fishRows[0].id,59);
for(const dir of ['audio','images'])for(const name of fs.readdirSync(path.join(FISH,dir))) {
 const mime=dir==='audio'?'audio/mpeg':'image/png';
 fakeBridge[dir+'/'+name]='data:'+mime+';base64,'+fs.readFileSync(path.join(FISH,dir,name),'base64');
}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.mp3':'audio/mpeg','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
const packed={rows:JSON.stringify(fishRows),files:fakeBridge};
const allResults={last:5,best:5,total:5};
const pkey=id=>'wordharbor.lesson.'+id, akey=id=>'wordharbor.assessment.test-'+id;
function seed(count,readyFish=false,setup='main') {
 const done={high:4,done:true,started:true},values={'wordharbor.progress':4,'wordharbor.finished':true};
 for(let i=1;i<=count;i++)values[pkey(i)]=done;
 if(!readyFish&&count===58)values[pkey(59)]={high:1,started:true,done:false};
 for(let i=5;i<=55;i+=5)values[akey(i)]=i===20?{last:3,best:4,total:5}:allResults;
 if(setup==='legacy'){
   delete values[pkey(14)];
   values['wordharbor.progress']=2;
   values[pkey(10)]={high:3,done:false,started:true};
   values[pkey(9)]=done;
 }
 return values;
}
const configs={executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-gpu'],
 viewport:{width:960,height:540},hasTouch:true,offline:true,permissions:[]};
async function setup(context,fish,values){
 const unexpected=[],errors=[];
 await context.route('**/*',async r=>{
  const u=new URL(r.request().url()),name=u.pathname.slice(1);
  if(u.origin!==host||r.request().method()!=='GET'||!name||
    !/^[a-zA-Z0-9._/-]+$/.test(name)||name.split('/').includes('..')){
   unexpected.push(r.request().url());await r.abort();return;
  }
  if(name==='favicon.ico'){await r.fulfill({status:404,body:''});return;}
  const file=path.join(ROOT,name),type=mime[path.extname(name)];
  if(!type||!fs.existsSync(file)){unexpected.push(name);await r.fulfill({status:404,body:''});return;}
  await r.fulfill({status:200,contentType:type,body:fs.readFileSync(file)});
 });
 await context.addInitScript(({fish,packed,values})=>{
    if(fish)window.WordHarborContent={lessons:()=>packed.rows,media:p=>packed.files[p]||''};
    if(values){
      for(const [k,v] of Object.entries(values))localStorage.setItem(k,JSON.stringify(v));
    }
 },{fish,packed,values});
 const page=await context.newPage();
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(entry);
 try{await page.waitForFunction(()=>window.wordHarborReady===true,{}, {timeout:5000});}catch(e){throw Error(JSON.stringify({errors,unexpected})+' '+e.message);}
 return {page,unexpected,errors};
}
const assertTarget=(p,target)=>p.waitForFunction(target=>document.querySelector('.map-walker')?.dataset.target===String(target),target,{timeout:6000});
const get=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
async function goLast(p) {
 const next=p.getByRole('button',{name:'看后面的汉字'});
 for(let i=0;i<15&&await next.isEnabled();i++)await next.tap();
}
const choiceLayoutOnly=process.argv.includes('--choice-layout');
const reproduceOriginal=process.argv.includes('--reproduce-original-layout');
const spokenGuideOnly=process.argv.includes('--spoken-guide');
async function playSpokenGuides(browser){
 for(const [width,height] of [[640,360],[823,393]]){
  const context=await browser.newContext({...configs,viewport:{width,height}});
  try{
   await context.addInitScript(()=>{
    const Audio=window.Audio;
    window.guideEvents=[];
    window.Audio=function(src){
     const audio=new Audio(src);
     if(/(?:bai-flight|pi-lantern)-guide\.mp3$/.test(src||'')){
      for(const type of ['playing','pause','error'])audio.addEventListener(type,()=>window.guideEvents.push({src,type,ready:audio.readyState}));
     }
     return audio;
    };
   });
   const u=await setup(context,true,{...seed(60,true),[akey(60)]:{best:5,last:4}}),p=u.page;
   const white='bai-flight-guide',pi='pi-lantern-guide',speaker='再听一次玩法';
   const count=(key,type)=>p.evaluate(([key,type])=>window.guideEvents.filter(e=>e.src.endsWith(key+'.mp3')&&e.type===type).length,[key,type]);
   const event=(key,type,n)=>p.waitForFunction(([key,type,n])=>window.guideEvents.filter(e=>e.src.endsWith(key+'.mp3')&&e.type===type).length>=n,[key,type,n]);
   const replay=()=>p.getByRole('button',{name:speaker}).tap();
   await goLast(p);
   await p.getByRole('button',{name:'打开白字关卡'}).tap();
   await event(white,'playing',1);
   const box=await p.getByRole('button',{name:speaker}).boundingBox();
   assert(box.x>=0&&box.y>=0&&box.width>=44&&box.y+box.height<=height);
   await replay();await event(white,'playing',2);
   await p.getByRole('button',{name:'关闭声音'}).tap();
   await replay();assert.equal(await count(white,'playing'),2);
   await p.getByRole('button',{name:'打开声音'}).tap();
   await replay();await event(white,'playing',3);
   await p.getByRole('button',{name:'回到地图'}).tap();await event(white,'pause',1);
   await p.getByRole('button',{name:'打开皮字关卡'}).tap();
   await event(pi,'playing',1);
   const pause=await count(pi,'pause');
   await replay();await event(pi,'playing',2);
   await p.locator('#pi-pause').tap();await event(pi,'pause',pause+1);
   assert(await p.getByRole('button',{name:speaker}).isDisabled());
   await p.locator('#pi-resume').tap();assert.equal(await count(pi,'playing'),2);
   await replay();await event(pi,'playing',3);
   await p.evaluate(()=>window.wordHarborPauseAudio());await event(pi,'pause',pause+2);
   await replay();assert.equal(await count(pi,'playing'),3);
   await p.evaluate(()=>window.wordHarborResumeAudio());
   await replay();await event(pi,'playing',4);
   assert.equal(await p.locator('#pi-count').getAttribute('aria-valuenow'),'0');
   assert.equal(await p.getByRole('button',{name:/录音|麦克风|判音/}).count(),0);
   await p.getByRole('button',{name:'回到地图'}).tap();await event(pi,'pause',pause+3);
   assert.deepEqual(u.errors,[]);assert.deepEqual(u.unexpected,[]);
   console.log(width+'x'+height+' actual MP3 playing PASS: 白 and 皮 entry/replay, mute/pause/exit, no microphone action.');
  }finally{await context.close();}
 }
}
async function choiceGeometry(page){
 return page.evaluate(()=>{
  const rect=n=>{const r=n.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
  const items=Array.from(document.querySelectorAll('#wh-zhi-follow [data-action^="choice-"]'));
  const prompt=document.querySelector('#wh-zhi-prompt');
  const foot=rect(prompt), stage=rect(document.getElementById('stage'));
  const rects=items.map(g=>rect(g.querySelector('rect')));
  const intersects=r=>r.left<foot.right&&r.right>foot.left&&r.top<foot.bottom&&r.bottom>foot.top;
  const overlap=rects.map(intersects);
  const hits=rects.map((r,i)=>{
   const y=(r.top+r.bottom)/2, x=(r.left+r.right)/2;
   return [[x,y],[x,r.top+3],[x,r.bottom-3],[r.left+3,y],[r.right-3,y]].every(([px,py])=>{
    const hit=document.elementFromPoint(px,py);
    return hit&&hit.closest('[data-action^="choice-"]')===items[i];
   });
  });
  return {foot,stage,rects,overlap,hits};
 });
}
async function assertChoiceGeometry(page){
 const m=await choiceGeometry(page), within=(r,s)=>r.left>=s.left-1&&r.right<=s.right+1&&r.top>=s.top-1&&r.bottom<=s.bottom+1;
 assert.equal(m.rects.length,4);
 assert(m.foot.height>0&&within(m.foot,m.stage),JSON.stringify(m));
 for(const r of m.rects){
  assert(within(r,m.stage),JSON.stringify(m));
  assert(r.width>=35&&r.height>=30,JSON.stringify(m));
  assert(r.bottom+3<=m.foot.top,JSON.stringify(m));
 }
 assert.deepEqual(m.overlap,[false,false,false,false]);
 assert.deepEqual(m.hits,[true,true,true,true]);
 return m;
}
async function playZhi(page,context,{full=false}={}){
 const I=page,scene=I.locator('#wh-zhi-scene');
 await scene.waitFor();
 const f=page;
 const position={x:0,y:0};
 const cdp=await context.newCDPSession(page);
 async function send(t,x,y){const p=t==='touchEnd'||t==='touchCancel'?[]:[await scene.evaluate((s,[x,y,ox,oy])=>{let p=s.createSVGPoint();p.x=x;p.y=y;const q=p.matrixTransform(s.getScreenCTM());return {x:q.x+ox,y:q.y+oy,id:1};},[x,y,position.x,position.y])];await cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:p});}
 async function drag(x,y,u,v){await send('touchStart',x,y);for(let i=1;i<=5;i++)await send('touchMove',x+(u-x)*i/5,y+(v-y)*i/5);await send('touchEnd',u,v);}
 const status=async(id,state,place='')=>{let p=I.locator('[data-id="'+id+'"]');assert.equal(await p.getAttribute('data-status'),state,id);assert.equal(await p.getAttribute('data-place'),place,id);};
 async function phase(p,trip){await f.waitForFunction(([p,t])=>document.querySelector('#wh-zhi-scene').dataset.phase===p&&document.querySelector('#wh-zhi-scene').dataset.trip===String(t),[p,trip],{timeout:8000});}
 function cell(c,r){return [383+c*75+35,107+r*75+35];}
 async function load(x,y,c,r){await drag(x,y,...cell(c,r));}
 function boat(x,y){return [226+x*75+35,107+y*75+35];}
 await phase('load',1);
 await send('touchStart',840,133);await send('touchEnd',840,133);await status('giraffe','shore');
 await load(840,133,2,1);await status('giraffe','shore'); // too tall on the bottom
 await send('touchStart',840,133); await send('touchMove',568,142); await send('touchCancel',568,142);await status('giraffe','shore');
 await load(840,133,2,0);await status('giraffe','board','2,0');
 await load(766,279,1,0);await status('elephant','shore'); // overlaps neck
 await load(766,279,0,0);await status('elephant','board','0,0');
 await load(801,194,0,1);await status('rabbit','board','0,1');
 await load(854,298,1,1);await status('frog','board','1,1');await phase('unload',1);
 await drag(...boat(2,0),433,347);await status('giraffe','board','2,0'); // water
 await send('touchStart',...boat(0,0));await send('touchEnd',...boat(0,0));await status('elephant','board','0,0');
 for(const [id,c,r] of [['giraffe',2,0],['elephant',0,0],['rabbit',0,1],['frog',1,1]]){await drag(...boat(c,r),116,239);await status(id,'delivered');}
 await phase('load',2);
 await load(826,134,2,0);await status('dino','shore');
 await load(749,194,0,1);await status('tiger','board','0,1');
 await load(790,299,1,1);await status('frog','board','1,1');
 await load(865,308,2,1);await status('bird','board','2,1');
 await load(826,134,1,0);await status('dino','shore'); // bottom cells blocked
 await drag(...cell(2,1),...cell(0,0));await status('bird','board','0,0');
 await drag(...cell(1,1),790,299);await status('frog','shore'); // rework puzzle, no reset
 await load(826,134,1,0);await status('dino','board','1,0');
 await load(790,299,2,0);await status('frog','board','2,0');await phase('unload',2);await status('frog','board','2,0'); // L concavity stays free
 // Hit the dinosaur on its bottom-right body rather than its top-left head.
 await drag(...boat(2,1),116,239);await status('dino','delivered');
 for(const [id,c,r] of [['tiger',0,1],['bird',0,0],['frog',2,0]]){await drag(...boat(c,r),116,239);await status(id,'delivered');}
 await phase('recognize',2);
 await send('touchStart',450,218);await new Promise(r=>setTimeout(r,90));await send('touchEnd',450,218);
 await f.waitForFunction(()=>document.querySelector('#wh-zhi-recognize-boat').classList.contains('active'));
 const follow=I.locator('#wh-zhi-follow');
 async function later(stage){await f.waitForFunction(s=>document.querySelector('#wh-zhi-follow').dataset.stage===s,stage,{timeout:13000});}
 const tap=id=>follow.locator('[data-action="'+id+'"]').tap();
 await later('words');
 for(let i=1;i<=3;i++){await tap('boat-window'); assert.equal(await follow.getAttribute('data-words'),String(i));}
 assert.match(await follow.textContent(),/一只小鸡落水啦！/);
 await later('read');
 await tap('optional-read');
 assert.match(await follow.textContent(),/补编自读 · 不录音/);
 assert.equal(await I.getByRole('button',{name:/录音|麦克风|判音/}).count(),0);
 
 if(!full){await page.getByRole('button',{name:'回到地图'}).tap();return;}
 await tap('read-next');
 await later('quiz');
 if(reproduceOriginal){
  const first=await choiceGeometry(page);
  assert(first.overlap.some(Boolean),JSON.stringify(first));
  console.log('REPRODUCED original '+page.viewportSize().width+'x'+page.viewportSize().height+': '+JSON.stringify(first));
  return;
 }
 for(let i=0;i<3;i++){
  await f.waitForFunction(q=>document.querySelector('#wh-zhi-follow').dataset.question===String(q),i);
  if(choiceLayoutOnly){
   const initial=await assertChoiceGeometry(page);
   if(i===0){
    const text='先点喇叭，再选正确的字。听完题目读音以后，请在四张字卡中仔细选择合适的字。需要时可以再点一次喇叭重新听。请确认每一张字卡都在画面内。';
    const prompt=I.locator('#wh-zhi-prompt'), saved=await prompt.textContent();
    await prompt.evaluate((element,text)=>{element.textContent=text;},text);
    const long=await assertChoiceGeometry(page);
    assert(long.foot.height>initial.foot.height,'fixture must make the footer wrap');
    assert.equal(await prompt.textContent(),text);
    await prompt.evaluate((element,saved)=>{element.textContent=saved;},saved);
   }
  }
  if(i===0){
   await page.evaluate(()=>{
    window.zhiCueEnds=0;
    const audio=window.Audio;
    window.Audio=function(url){
      const player=new audio(url);
      if(url==='audio/zhi-classifier.mp3')player.addEventListener('ended',()=>window.zhiCueEnds++);
      return player;
    };
   });
   for(let j=1;j<=2;j++){
    await tap('play-listening');
    await page.waitForFunction(count=>window.zhiCueEnds===count,j);
    if(choiceLayoutOnly)await assertChoiceGeometry(page);
   }
  }
  const opts=await follow.locator('[data-action^="choice-"]').allTextContents();
  assert.deepEqual(opts,[['皮','伞','只','男'],['白','厂','只','伞'],['只','厂','鱼','中']][i]);
  if(choiceLayoutOnly){
   const q=await follow.getAttribute('data-question'), good=i===2?0:2, wrong=i===2?3:0;
   const goodX=218+good*121+43, wrongX=218+wrong*121+43;
   await send('touchStart',goodX,391);await send('touchCancel',goodX,391);
   assert.equal(await follow.getAttribute('data-question'),q);
   assert.equal(await follow.locator('.falling').count(),0);
   // Tap at the former overlap, including the 4-unit lower edge of the cards.
   await send('touchStart',wrongX,391);await send('touchEnd',wrongX,391);
   assert.match(await I.locator('#wh-zhi-prompt').textContent(),/再看看题目/);
   await assertChoiceGeometry(page);
   assert.equal(await follow.getAttribute('data-question'),q);
   assert.equal(await follow.locator('.falling').count(),0);
   await send('touchStart',goodX,391);await send('touchEnd',goodX,391);
   assert.equal(await follow.locator('.falling').count(),5);
  }else{
   await tap('choice-'+(i===2?3:0));assert.equal(await follow.getAttribute('data-question'),String(i));assert.equal(await follow.locator('.falling').count(),0);
   await tap('choice-'+(i===2?0:2));assert.equal(await follow.locator('.falling').count(),5);
  }
 }
 await later('write');
 const writing=I.locator('.shared-writing-host'), board=writing.locator('#trace');
 assert.equal(await board.getAttribute('aria-label'),'只字描红田字格');
 assert.equal(await writing.locator('#demo').textContent(),'看这一笔');
 async function sendWriting(type,x,y){
  const pt=type==='touchEnd'||type==='touchCancel'?[]:[await board.evaluate((svg,[x,y])=>{
   const p=svg.createSVGPoint();p.x=x;p.y=y;
   const q=p.matrixTransform(svg.getScreenCTM());return {x:q.x,y:q.y,id:1};
  },[x,y])];
  await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt});
 }
 async function trace(pts, cancel=false){
  await sendWriting('touchStart',...pts[0]);
  for(let i=1;i<pts.length;i++)for(let j=1;j<=6;j++)await sendWriting('touchMove',pts[i-1][0]+(pts[i][0]-pts[i-1][0])*j/6,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*j/6);
  await sendWriting(cancel?'touchCancel':'touchEnd',...pts[pts.length-1]);
 }
 const strokes=[[[401,113],[405,133],[410,158],[415,179]],[[403,112],[445,107],[489,103],[481,129],[472,167]],[[415,176],[444,172],[474,168]],[[421,216],[398,239],[372,260],[346,278]],[[475,213],[492,233],[508,254],[526,279]]]
  .map(stroke=>stroke.map(([x,y])=>[x-275,y-47]));
 await trace(strokes[0].slice().reverse());assert.equal(await writing.getAttribute('data-stroke'),'0');
 await trace(strokes[0],true);assert.equal(await writing.getAttribute('data-stroke'),'0');
 for(let i=0;i<5;i++){
  if(i===1){await trace([strokes[i][0],strokes[i].at(-1)]);assert.equal(await writing.getAttribute('data-stroke'),'1','diagonal shortcut is not a horizontal fold');}
  await trace(strokes[i]);assert.equal(await writing.getAttribute('data-stroke'),String(i+1));
 }
 await later('reward');
 assert.equal(await get(page,pkey(62)),null,'five strokes without explicit continue cannot save');
 
 await tap('continue');
 await scene.waitFor({state:'detached',timeout:8500});
}


async function verifyCommonWriting(page,context,han,strokes,names,scope=null){
 const board=page.locator('#trace'), demo=page.getByRole('button',{name:'看这一笔'});
 const labels=page.locator('#trace-status'), cdp=await context.newCDPSession(page);
 const count=async()=>await board.locator('.outline.ink').count();
 assert.equal(await board.getAttribute('aria-label'),han+'字描红田字格');
 assert.equal(await board.locator('.outline').count(),strokes.length);
 async function send(type,x,y){
  const pt=type==='touchEnd'||type==='touchCancel'?[]:[await board.evaluate((svg,[x,y])=>{
   const p=svg.createSVGPoint();p.x=x;p.y=y;
   const q=p.matrixTransform(svg.getScreenCTM());return {x:q.x,y:q.y,id:1};
  },[x,y])];
  await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt});
 }
 async function trace(pts,cancel=false){
  await send('touchStart',...pts[0]);
  for(let i=1;i<pts.length;i++)for(let j=1;j<=6;j++)
   await send('touchMove',pts[i-1][0]+(pts[i][0]-pts[i-1][0])*j/6,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*j/6);
  await send(cancel?'touchCancel':'touchEnd',...pts.at(-1));
 }
 assert.equal(await labels.textContent(),'这一笔：'+names[0]);
 await demo.tap();
 await page.waitForFunction(([x,y])=>{
  const d=document.querySelector('#hintDot');return d&&Math.hypot(Number(d.getAttribute('cx'))-x,Number(d.getAttribute('cy'))-y)>3;
 },strokes[0][0]);
 await page.waitForFunction(([x,y])=>{
  const d=document.querySelector('#hintDot');return d&&d.getAttribute('cx')===String(x)&&d.getAttribute('cy')===String(y);
 },strokes[0][0]);
 assert.equal(await count(),0,'demonstration does not complete a stroke');
 await trace(strokes[0].slice().reverse());assert.equal(await count(),0);
 await trace(strokes[0],true);assert.equal(await count(),0);
 for(let i=0;i<strokes.length;i++){
  if(i>0)assert.equal(await labels.textContent(),'这一笔：'+names[i]);
  await trace(strokes[i]);assert.equal(await count(),i+1,han+' stroke '+(i+1));
  if(scope)assert.equal(await scope.getAttribute('data-stroke'),String(i+1));
 }
}
async function playPiLantern(page,context){
 const cdp=await context.newCDPSession(page), canvas=page.locator('#pi-field');
 const rect=await canvas.boundingBox();
 assert(rect,'real lantern canvas visible');
 let count=0;
 for(const [x,y] of [[179,216],[559,151],[877,213],[390,344],[815,378]]){
  const point=u=>({x:rect.x+u*rect.width/1000,y:rect.y+y*rect.height/500,id:1});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(x-65)]});
  for(let i=1;i<=6;i++){
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point(x-65+65*i/6)]});
   await new Promise(resolve=>setTimeout(resolve,28));
  }
  await page.waitForFunction(count=>document.querySelector('#pi-count').getAttribute('aria-valuenow')===String(count),++count,{timeout:3500});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await new Promise(resolve=>setTimeout(resolve,740));
 }
 await page.locator('#pi-reveal').waitFor({timeout:5000});
}

async function playBaiAndPiWriting(browser){
 const context=await browser.newContext(configs);
 try {
  const values={...seed(59,true),[pkey(60)]:{high:4,done:false,started:true},[akey(60)]:{best:5,last:4}};
  const u=await setup(context,true,values),page=u.page;
  await goLast(page);
  await page.locator('button[data-lesson="60"]').tap();
  const bai=require('../app/assets/bai-final-model.js').paths;
  const move=data=>data.map(p=>p.map(([x,y])=>[x+25,y+5]));
  await verifyCommonWriting(page,context,'白',bai,['撇','竖','横折','横','横']);
  await page.locator('[data-bai-finish]').waitFor();
  assert.equal((await get(page,pkey(60))).done,false,'White reward must be accepted before progress is earned');
  const released=await page.locator('[data-bai-finish]').evaluate(button=>{
    const rect=button.getBoundingClientRect();
    const t=new Touch({identifier:1,target:button,clientX:rect.left+rect.width/2,clientY:rect.top+rect.height/2});
    const event=(type,touches)=>new TouchEvent(type,{bubbles:true,cancelable:true,touches,changedTouches:[t]});
    button.dispatchEvent(event('touchstart',[t]));
    return button.dispatchEvent(event('touchend',[]));
  });
  assert.equal(released,false,'native White reward tap consumes the duplicate browser click');
  assert.equal((await get(page,pkey(60))).done,true);
  await page.locator('button[data-lesson="61"]').tap();
  await playPiLantern(page,context);
  await page.locator('#pi-reveal').tap();
  await page.locator('#pi-recognize-next').tap();
  await page.locator('#pi-extra-reading').tap();
  await page.locator('#pi-read-skip').tap();
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'礼盒 皮'}).tap();
  const pi=[[[89,104],[127,98],[162,93],[196,86],[213,86],[199,102]],
   [[92,103],[90,127],[84,164],[74,196],[54,227],[38,245]],
   [[150,44],[150,70],[149,104],[147,136],[143,143]],
   [[120,147],[141,144],[163,141],[184,142],[174,165],[156,192],[136,215],[111,236]],
   [[125,161],[142,175],[162,195],[189,220],[221,242],[255,252]]];
  await verifyCommonWriting(page,context,'皮',move(pi),['横钩','撇','竖','横撇','捺'],page.locator('#pi-shared-writing'));
  await page.locator('#pi-course-continue').waitFor();
  assert.equal(await get(page,pkey(61)),null,'Pi reward must be accepted before progress is earned');
  await page.locator('#pi-course-continue').tap();
  assert.equal((await get(page,pkey(61))).done,true);
  await assertTarget(page,62);
  assert.deepEqual(u.errors,[]);assert.deepEqual(u.unexpected,[]);
  console.log('PASS production WebView assets in Chromium: White/Pi use the shared demo, rejects reverse/cancel, five strokes, explicit reward save and unchanged next-lesson gates.');
 } finally {await context.close();}
}

module.exports={playZhi,cleanupZhiFixture:()=>fs.rmSync(FISH,{recursive:true,force:true})};
if(require.main===module)(async()=>{
 const browser=await chromium.launch(configs);
 try{
  if(spokenGuideOnly){await playSpokenGuides(browser);return;}
  if(choiceLayoutOnly||reproduceOriginal){
   for(const [width,height] of [[640,360],[823,393]]){
    const context=await browser.newContext({...configs,viewport:{width,height}});
    try{
     const old={...seed(61,true),[akey(60)]:{best:5,last:4}};
     const u=await setup(context,true,old),p=u.page;
     await assertTarget(p,62);
     await p.getByRole('button',{name:/打开只/}).tap();
     await playZhi(p,context,{full:true});
     if(!reproduceOriginal){
      await assertTarget(p,63);
      assert.deepEqual(await get(p,pkey(62)),{high:4,done:true,started:true});
      assert.equal(await get(p,pkey(63)),null);
      console.log(width+'x'+height+' layout PASS: true edges, cancel, replay, long Chinese footer, genuine completion.');
     }
     assert.deepEqual(u.errors,[]);assert.deepEqual(u.unexpected,[]);
    }finally{await context.close();}
   }
   return;
  }
  await playBaiAndPiWriting(browser);
  for(const fish of [false,true]){
   const context=await browser.newContext(configs);
   try{
    const old={...seed(60,true),[akey(60)]:{best:5,last:4}};
    const u=await setup(context,fish,old),p=u.page;
    await goLast(p);
    assert.equal(await p.locator('[data-node="62"]').count(),fish?1:0);
    if(!fish)continue;
    assert.equal(await p.locator('button[data-lesson="62"]').count(),0);
    await assertTarget(p,61);
    await p.evaluate(k=>localStorage.setItem(k,JSON.stringify({high:4,done:true,started:true})),pkey(61));
    await p.reload();
    await assertTarget(p,62);
    await p.locator('button[data-lesson="62"]').tap();
    await p.getByRole('button',{name:'回到地图'}).tap();
    assert.equal(await get(p,pkey(62)),null);
    await p.locator('button[data-lesson="62"]').tap();
    await playZhi(p,context,{full:true});
    await assertTarget(p,63);
    assert(await p.locator('#start').isEnabled());
    assert(await p.locator('[data-node="63"] button[data-lesson="63"]').isEnabled());
    assert.equal(await get(p,pkey(63)),null);
    const complete={high:4,done:true,started:true};
    assert.deepEqual(await get(p,pkey(62)),complete);
    await p.reload();await assertTarget(p,63);
    assert.deepEqual(await get(p,pkey(62)),complete);
    for(const [k,v] of Object.entries(old))assert.deepEqual(await get(p,k),v,k);
    assert.deepEqual(u.errors,[]);
    assert.deepEqual(u.unexpected,[]);
   }finally{await context.close();}
  }
  console.log('PASS production WebView assets in Chromium: Pi gate, two ferry puzzles, recognition, self-read, Serena playback/replay, quiz, strokes and explicit completion, legacy progress and earned Pian access after reload. Android device acceptance remains separate.');
 }finally{await browser.close();fs.rmSync(FISH,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exitCode=1;});
