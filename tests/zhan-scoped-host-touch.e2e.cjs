'use strict';

const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const source=path.resolve(__dirname,'../prototypes/zhan-scoped-host/index.html');
const order=['cap','bowtie','headbow','shades'];
const stops=['bowtie','shades','headbow','cap'];
const xs={cap:313,bowtie:388,headbow:463,shades:538};
const phase='[data-zhan-id="stage"]';
const locate=id=>'[data-zhan-id="'+id+'"]';

async function capture(target){
   await target.addInitScript(()=>{
    window.clips=[];window.denyHan=false;window.signals=[];
    const AudioOriginal=window.Audio;
    window.Audio=function(url){
     const key=String(url).split('/').pop().replace(/\.mp3$/,'');
     const missing=window.denyHan&&key==='zhan-han';
     const a=new AudioOriginal(missing?'audio/no-such-clip-fixture.mp3':url);
     const id=window.clips.length;
     const log=(event,trust)=>window.clips.push({id,key,event,trust,rate:a.playbackRate,
       phase:document.querySelector('[data-zhan-id="stage"]')?.dataset.phase});
     log('new',false);
     for(const event of ['playing','ended','error','pause'])a.addEventListener(event,e=>log(event,e.isTrusted));
     window.currentClip=a;
     return a;
    };
    if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=()=>{window.signals.push('mic');throw Error('mic');};
    window.addEventListener('message',()=>window.signals.push('message'));
   });
}
async function playZhan(page,context,{width,height,checkUnclaimed,finish,remount,exit,checkAfterExit}){
   const g=id=>page.locator(locate(id)), stage=page.locator(phase);
   const cdp=await context.newCDPSession(page);
   const wait=(expected,stop)=>page.waitForFunction(([selector,expected,stop])=>{
    const d=document.querySelector(selector)?.dataset;
    return d&&d.phase===expected&&(!stop||d.stop===stop);
   },[phase,expected,stop],{timeout:10000});
   const geometry=()=>stage.evaluate((s,who)=>who.map(id=>{
    const n=s.querySelector('[data-zhan-id="'+id+'"] .touchBox'), b=n.getBoundingClientRect();
    const points=[3,b.width/2,b.width-3].flatMap(x=>[3,b.height/2,b.height-3].map(y=>
      document.elementFromPoint(b.left+x,b.top+y)?.closest('[data-zhan-id]')?.dataset.zhanId));
    return {id,points,left:b.left,right:b.right,width:b.width,height:b.height};
   }),order);
   const attr=k=>stage.getAttribute('data-'+k);
   const pts=(surface,vertices)=>surface.evaluate((s,vertices)=>vertices.map(([x,y])=>{
    const p=s.createSVGPoint();p.x=x;p.y=y;
    const q=p.matrixTransform(s.getScreenCTM());return {x:q.x,y:q.y,id:1};
   }),vertices);
   const media=(key,event)=>page.waitForFunction(([key,event])=>window.clips.some(a=>a.key===key&&a.event===event&&a.trust),[key,event]);
   const touch=(type,p=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:p});
   const tap=async(x,y,end='touchEnd')=>{await touch('touchStart',await pts(stage,[[x,y]]));await touch(end);};
   await wait('waiting','bowtie');
   await media('zhan-bus-guide','playing');
   const windows=await geometry();
   for(const [i,w] of windows.entries()){
    assert(w.width>=44&&w.height>=44,JSON.stringify(w));
    assert(w.points.every(id=>id===w.id),JSON.stringify(w));
    if(i>0)assert(w.left>windows[i-1].right);
   }
   await tap(xs.bowtie,246,'touchCancel');
   await tap(458,362);
   await tap(xs.cap,246);
   assert.equal(await attr('remaining'),'4');
   for(const [i,id] of stops.entries()){
    await wait('waiting',id);await tap(xs[id],246);await wait('dismounting',id);
    assert.equal(await attr('remaining'),String(3-i));
    assert.equal(await g(id).getAttribute('visibility'),'hidden');
   }
   await wait('recognition-ready');
   await media('zhan-sign-guide','playing');
   await tap(458,362);assert.equal(await attr('phase'),'recognition-ready');
   await tap(480,195,'touchCancel');assert.equal(await attr('phase'),'recognition-ready');
   await tap(480,195);
   await wait('recognition-word');
   await wait('recognition-queue');
   assert.deepEqual(await g('rec-cards').locator('text').allTextContents(),['站','站队']);
   await wait('recognition-complete');
   assert.deepEqual(await g('rec-cards').locator('text').allTextContents(),['站','站队','进站','公交车出站了。']);
   await wait('read-card');
   await page.waitForTimeout(3000);assert.equal(await attr('phase'),'read-card','read must never auto-advance');
   assert.equal(await g('claim').isVisible(),false);
   await g('continue').tap();
   await wait('ice-question');
   await media('zhan-han','playing');
   assert.equal(await attr('answer-ready'),'false');
   await tap(694,406);assert.equal(await attr('phase'),'ice-question','audible playing is not completion');
   assert.match(await g('ice-cue').textContent(),/听音选字/);
   assert.equal(await g('zhan-voice-text').isVisible(),false);
   const choices=g('practice').locator('[data-ice-choice]');
   if(width===640){
    await media('zhan-han','ended');
    const clips=await page.evaluate(()=>window.clips);
    const played=clips.find(a=>a.key==='zhan-han'&&a.event==='playing');
    assert(clips.some(a=>a.id===played.id&&a.event==='ended'&&a.trust&&a.rate===1));
   }else{
    await page.evaluate(()=>{window.denyHan=true;});
    await g('zhan-voice-replay').tap();
    await media('zhan-han','error');
    await tap(694,406);assert.equal(await attr('answer-ready'),'false');
    await g('zhan-voice-mute').tap();
    assert.equal(await g('zhan-voice-text').isVisible(),false);
    assert.equal(await attr('answer-ready'),'false','silent and failed are not completion');
    await g('zhan-voice-help').tap();
    assert.equal(await g('zhan-voice-text').textContent(),'文字提示：站。');
   }
   assert.equal(await attr('answer-ready'),'true');
   for(const [i,expected] of [
    ['男 工 白 站',3],['皮 站 片 白',1],['工 男 站 打',2]
   ].entries()){
    await wait('ice-question');
    assert.equal(await attr('question'),String(i));
    assert.deepEqual(await choices.evaluateAll(n=>n.map(x=>x.getAttribute('aria-label'))),expected[0].split(' '));
    await tap(334+120*((expected[1]+1)%4),406);
    assert.equal(await attr('phase'),'ice-question');
    await tap(334+120*expected[1],406);
    await wait('ice-reward');
   }
   await wait('writing');
   const drawpad=g('writing-overlay'), trace=drawpad.locator('#trace');
   const paths=await trace.locator('path.outline').evaluateAll(nodes=>nodes.map(node=>
     node.getAttribute('d').match(/-?\d+(?:\.\d+)?/g).reduce((out,v,i)=>{if(i%2)out[out.length-1].push(+v);else out.push([+v]);return out;},[])));
   async function draw(vertices,kind='touchEnd'){
    const points=await pts(trace,vertices);
    await touch('touchStart',[points[0]]);
    for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i],n=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/6);
     for(let j=1;j<=n;j++)await touch('touchMove',[{x:a.x+(b.x-a.x)*j/n,y:a.y+(b.y-a.y)*j/n,id:1}]);
    }
    await touch(kind);
   }
   assert.equal(paths.length,10);
   await draw(paths[7]);await draw(paths[0].slice().reverse());await draw(paths[0],'touchCancel');
   assert.equal(await drawpad.getAttribute('data-stroke'),'0');
   for(const [i,vertices] of paths.entries()){
    await draw(vertices);
    assert.equal(await drawpad.getAttribute('data-stroke'),String(i+1));
   }
   assert.equal(await attr('written'),'10');
   await checkUnclaimed();
   assert.equal(await g('claim').isVisible(),false);
   await wait('claim');
   await g('claim').evaluate(b=>b.click());assert.equal(await attr('phase'),'claim','synthetic claim is ignored');
   const before=await stage.getAttribute('id');
   await checkUnclaimed();
   await g('claim').tap();
   await finish();
   assert.equal(await stage.count(),0);
   await remount();
   await wait('waiting','bowtie');assert.notEqual(await stage.getAttribute('id'),before);
   assert.equal(await attr('remaining'),'4');
   await exit();
   await page.waitForTimeout(1800);
   assert.equal(await stage.count(),0);
   await checkAfterExit();
   await cdp.detach();
}
module.exports={capture,playZhan};
if(require.main===module)(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,headless:true,
   args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[640,360],[823,393]]){
   const context=await browser.newContext({viewport:{width,height},offline:true,hasTouch:true});
   const page=await context.newPage(), requests=[], errors=[];
   page.on('request',req=>{if(!req.url().startsWith('file:'))requests.push(req.url());});
   page.on('pageerror',err=>errors.push(err.stack));
   await capture(page);
   await page.goto(pathToFileURL(source).href,{waitUntil:'domcontentloaded'});
   const button=id=>page.locator('#'+id).tap();
   await button('zhan-start');
   const noClaim=async()=>assert.equal(await page.locator('#zhan-completed').textContent(),'');
   await playZhan(page,context,{width,height,checkUnclaimed:noClaim,
      finish:async()=>assert.match(await page.locator('#zhan-completed').textContent(),/1/),
      remount:()=>button('zhan-start'),exit:()=>button('zhan-exit'),checkAfterExit:noClaim});
   assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length,window.signals]),[0,0,[]]);
   assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
   await context.close();
   console.log(width+'×'+height+': scoped host, 36 window seam probes, real listening gates, ten real strokes, single claim, clean remount and no persistence');
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
