/* Run against exactly the build script's staged local assets. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const path=require('node:path');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const loc=path.resolve(process.env.HAND3D_STAGED||'.local/staged-r150');
const output=process.env.TEST_SCREENSHOTS;
const origin='https://appassets.androidplatform.net';
const page=origin+'/assets/index.html';
const allowed=new Set(['index.html','preview.css','hand3d.js','vendor/three.js','vendor/three-r128.js',
  'gestures/fist.svg','gestures/victory.svg','gestures/palm.svg','gestures/character.svg']);
(async()=>{
  if(output)fs.mkdirSync(output,{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:[
    '--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'
  ]});
  const ctx=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true});
  const create=async(remotes,errors)=>{
    const p=await ctx.newPage();
    p.on('pageerror',err=>errors.push(String(err)));
    // Deterministic gameplay timestamps only. WebGL, requests, rAF, screenshots
    // and touch input are real. The separate graphics probe does not fake a clock.
    await p.addInitScript(()=>{
      const nativeNow=performance.now.bind(performance);
      Object.defineProperty(performance,'now',{value:function(){
        return window.__hand3dTestTime===undefined?nativeNow():window.__hand3dTestTime;
      }});
    });
    await p.route('**/*',async route=>{
      const request=route.request(),url=new URL(request.url());
      const rel=url.pathname.replace(/^\/assets\//,'');
      if(request.method()==='GET'&&url.origin===origin&&!url.search&&
          url.pathname==='/assets/'+rel&&allowed.has(rel)){
        return route.fulfill({path:path.join(loc,rel)});
      }
      remotes.push(request.url());
      return route.abort();
    });
    await p.goto(page);
    await p.waitForFunction(()=>window.wordHarborReady===true);
    await p.waitForFunction(()=>document.getElementById('stage').dataset.mode!=='loading');
    return p;
  };
  const shot=async(p,n)=>{if(output)await p.screenshot({path:path.join(output,n+'.png')});};
  const time=(p,value)=>p.evaluate(n=>{window.__hand3dTestTime=n;},value);
  try{
    const remotes=[],errors=[];
    const p=await create(remotes,errors),stage=p.locator('#stage');
    assert.equal(await stage.getAttribute('data-mode'),'3d');
    assert.equal(await stage.getAttribute('data-render-reason'),'first-frame-drawn');
    assert.equal(await p.locator('#scene canvas').count(),1);
    assert.equal(await p.locator('.choice').count(),4);
    await shot(p,'01-stage');
    await time(p,1000);
    await p.getByRole('button',{name:'开始节奏挑战'}).tap();
    await time(p,3150);
    await p.waitForFunction(()=>parseFloat(document.querySelector('#song i').style.width)>10.8);
    assert.equal(await p.locator('.note:not([hidden])').first().isVisible(),false,'Do not double render 2D notes over the mesh');
    await p.getByRole('button',{name:'手掌'}).tap();
    await p.waitForFunction(()=>document.getElementById('score').textContent==='100');
    assert.equal(await stage.getAttribute('data-pose'),'palm');
    await shot(p,'02-hit');
    await p.getByRole('button',{name:'手掌'}).tap();
    await time(p,4080);
    await p.waitForFunction(()=>parseFloat(document.querySelector('#song i').style.width)>16.1);
    await p.getByRole('button',{name:'手字'}).tap();
    assert.equal(await p.locator('#score').textContent(),'100','Repeated and wrong taps cannot score');
    await p.evaluate(()=>window.wordHarborPauseAudio());
    await p.waitForFunction(()=>document.getElementById('stage').dataset.state==='pause');
    const before=await p.locator('#song i').getAttribute('style');
    await time(p,5080);
    await p.waitForTimeout(150);
    assert.equal(await p.locator('#song i').getAttribute('style'),before);
    await p.evaluate(()=>window.wordHarborResumeAudio());
    await p.getByRole('button',{name:'继续挑战'}).tap();
    await time(p,22400);
    await p.waitForFunction(()=>!document.getElementById('start').hidden&&document.getElementById('stage').dataset.state==='done');
    assert.equal(await p.locator('#score').textContent(),'100');
    await p.getByRole('button',{name:'再来一次'}).tap();
    await time(p,24550);
    await p.waitForFunction(()=>parseFloat(document.querySelector('#song i').style.width)>10.8);
    await p.getByRole('button',{name:'手掌'}).tap();
    await p.waitForFunction(()=>document.getElementById('score').textContent==='100');
    const lost=await p.evaluate(()=>{
      const canvas=document.querySelector('#scene canvas');
      const diag=window.wordHarborGraphics();
      const gl=canvas.getContext(diag.attempts[diag.attempts.length-1].kind);
      const extension=gl.getExtension('WEBGL_lose_context');
      if(!extension)return false;
      extension.loseContext();
      return true;
    });
    assert.equal(lost,true);
    await p.waitForFunction(()=>document.getElementById('stage').dataset.renderReason==='context-lost');
    assert.equal(await stage.getAttribute('data-mode'),'flat');
    assert.equal(await p.locator('#scene svg').count(),1);
    assert.equal(await p.locator('#score').textContent(),'100','Changing renderer preserves game state');
    await time(p,25480);
    await p.waitForFunction(()=>parseFloat(document.querySelector('#song i').style.width)>15.65);
    await p.getByRole('button',{name:'拳头'}).tap();
    await p.waitForFunction(()=>document.getElementById('score').textContent==='200');
    await shot(p,'03-fallback');
    await p.evaluate(()=>window.wordHarborBack());
    assert.equal(await stage.getAttribute('data-state'),'idle');
    assert.equal(await p.locator('#score').textContent(),'0');
    assert.deepEqual(errors,[]);assert.deepEqual(remotes,[]);
    console.log('PASS: pinned offline 3D, touch pose and scoring, wrong/duplicate, pause/resume, completion and continued 2D scoring after real WebGL loss');
    await p.close();
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
