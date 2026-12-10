'use strict';

const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {setup,seed,get,configs,pkey,akey,allResults,assertTarget,cleanup}=require('./map-touch-fixture.cjs');

(async()=>{
 const browser=await chromium.launch(configs); // Native user taps, no autoplay bypass.
 try{
  for(const kind of ['cold-mute','missing-cue','active-replay']){
   const context=await browser.newContext({...configs,viewport:{width:640,height:360}});
   await context.addInitScript(kind=>{
    // Isolate actual cold decode failure; the new dedicated test covers map warm and transfer.
    if(kind==='missing-cue'){
     window.requestIdleCallback=()=>1;window.cancelIdleCallback=()=>{};
     const t=window.setTimeout.bind(window);
     window.setTimeout=(fn,ms,...args)=>t(fn,ms===300?60000:ms,...args);
    }
    window.mediaEdges=[];
    const Audio=window.Audio;
    window.Audio=function(url){
     const key=String(url).split('/').pop();
     const a=new Audio(url);
     if(key==='duo-kitchen-guide.mp3')for(const type of ['playing','ended','error','pause']){
      a.addEventListener(type,e=>window.mediaEdges.push([type,e.isTrusted,a.currentTime]));
     }
     return a;
    };
   },kind);
   const old=seed(63,true);old[akey(60)]=allResults;
   if(kind==='cold-mute')old['wordharbor.muted']=true;
   const {page,errors,unexpected}=await setup(context,true,old,{readyTimeout:24000});
   if(kind==='missing-cue')await context.route('**/audio/duo-kitchen-guide.mp3',r=>r.abort('failed'));
   await assertTarget(page,64);await page.locator('#start').tap();
   if(kind==='active-replay'){
    await page.getByRole('button',{name:'开始／跳过',exact:true}).tap();
   }
   await page.waitForFunction(()=>document.querySelector('#wh-duo-stage').dataset.phase==='play');
   const stage=page.locator('#wh-duo-stage');
   const reason=kind==='cold-mute'?'muted':kind==='missing-cue'?'unavailable':'skip';
   assert.equal(await stage.getAttribute('data-preroll-exit'),reason);
   assert.equal(await page.locator('.duo-skip').isHidden(),true);
   const separated=await page.locator('.duo-voice-mute').evaluate(button=>{
    const a=button.getBoundingClientRect();
    return ['#wh-duo-score','#wh-duo-dial','#wh-duo-plates'].every(sel=>{
     const b=document.querySelector(sel).getBoundingClientRect();
     return !(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top);
    });
   });
   assert(separated,'mute control must not cover the kitchen score, timer, or belt');

   const dial=page.locator('#wh-duo-dial-hand');
   const rx=()=>dial.getAttribute('transform');
   const read=x=>Number(x.match(/([\d.]+)/)[1]);
   await page.waitForFunction(()=>document.querySelector('#wh-duo-dial-hand').getAttribute('transform')!=='rotate(0)');
   if(kind==='active-replay'){
    const first=await rx();
    const before=await page.evaluate(()=>window.mediaEdges.filter(x=>x[0]==='playing'&&x[1]).length);
    await page.getByRole('button',{name:'🔊 重听玩法',exact:true}).tap();
    await page.waitForFunction(p=>window.mediaEdges.filter(x=>x[0]==='playing'&&x[1]).length>p,before);
    const second=await rx();
    assert(read(second)>read(first)&&read(first)>0,'live replay does not reset or stall the real round');
    await page.evaluate(()=>window.wordHarborPauseAudio());
    // The following frame may paint the final few foreground ms already earned at the pause.
    await page.waitForTimeout(90);
    const held=await rx();
    await page.waitForTimeout(500);assert.equal(await rx(),held,'native background pauses the logical clock');
    await page.evaluate(()=>window.wordHarborResumeAudio());
    await page.waitForFunction(t=>document.querySelector('#wh-duo-dial-hand').getAttribute('transform')!==t,held);
   }else{
    assert.equal(await page.evaluate(()=>window.mediaEdges.filter(e=>e[0]==='playing').length),0);
   }
   await page.locator('#duo-host-home').tap();
   assert.equal(await get(page,pkey(64)),null);
   assert.equal(await page.locator('.duo-voice').count(),0);
   assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);
   await context.close();
   console.log(kind+' PASS: bounded usable kitchen, independent foreground timer and no abandoned save.');
  }
 }finally{await browser.close();cleanup();}
})().catch(err=>{console.error(err);process.exitCode=1;});
