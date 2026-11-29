/* Run against exactly the build script's staged local assets. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const loc=path.resolve(process.env.HAND3D_STAGED||'.local/hand3d-staged');
const output=process.env.TEST_SCREENSHOTS;
(async()=>{
  if(output)fs.mkdirSync(output,{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:[
    '--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'
  ]});
  const ctx=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true});
  const create=async(webgl,remotes=[],errors=[])=>{
    const p=await ctx.newPage();
    p.on('request',r=>{if(/^https?:/.test(r.url()))remotes.push(r.url());});
    p.on('pageerror',err=>errors.push(String(err)));
    if(!webgl)await p.addInitScript(()=>{
      const original=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(mode){return /webgl/.test(mode)?null:original.apply(this,arguments);};
    });
    await p.goto(pathToFileURL(path.join(loc,'index.html')).href);
    await p.waitForFunction(()=>window.wordHarborReady===true);
    return p;
  };
  const shot=async(p,n)=>{if(output)await p.screenshot({path:path.join(output,n+'.png')});};
  try{
    const remotes=[],errors=[];
    const p=await create(true,remotes,errors),stage=p.locator('#stage');
    assert.equal(await stage.getAttribute('data-mode'),'3d');
    assert.equal(await stage.getAttribute('data-render-reason'),'first-frame-drawn');
    assert.equal(await p.locator('#scene canvas').count(),1);
    assert.equal(await p.locator('.choice').count(),4);
    await shot(p,'01-stage');
    await p.getByRole('button',{name:'开始节奏挑战'}).tap();
    await p.waitForFunction(()=>parseFloat(document.querySelector('#song i').style.width)>10.8);
    assert.equal(await p.locator('.note:not([hidden])').first().isVisible(),false,'Do not double render 2D notes over the mesh');
    await p.getByRole('button',{name:'手掌'}).tap();
    await p.waitForFunction(()=>document.getElementById('score').textContent==='100');
    assert.equal(await stage.getAttribute('data-pose'),'palm');
    await shot(p,'02-hit');
    await p.getByRole('button',{name:'手掌'}).tap();
    await p.waitForFunction(()=>parseFloat(document.querySelector('#song i').style.width)>16.1);
    await p.getByRole('button',{name:'手字'}).tap();
    assert.equal(await p.locator('#score').textContent(),'100','Repeated and wrong taps cannot score');
    await p.evaluate(()=>window.wordHarborPauseAudio());
    await p.waitForFunction(()=>document.getElementById('stage').dataset.state==='pause');
    const before=await p.locator('#song i').getAttribute('style');
    await p.waitForTimeout(600);
    assert.equal(await p.locator('#song i').getAttribute('style'),before);
    await p.evaluate(()=>window.wordHarborResumeAudio());
    await p.getByRole('button',{name:'继续挑战'}).tap();
    await p.waitForFunction(()=>!document.getElementById('start').hidden&&document.getElementById('stage').dataset.state==='done');
    assert.equal(await p.locator('#score').textContent(),'100');
    await p.evaluate(()=>{
      const canvas=document.querySelector('#scene canvas');
      canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true}));
    });
    assert.equal(await stage.getAttribute('data-mode'),'flat');
    assert.equal(await stage.getAttribute('data-render-reason'),'context-lost');
    assert.equal(await p.locator('#score').textContent(),'100','Changing renderer preserves game state');
    await p.evaluate(()=>window.wordHarborBack());
    assert.equal(await stage.getAttribute('data-state'),'idle');
    assert.equal(await p.locator('#score').textContent(),'0');
    assert.deepEqual(errors,[]);assert.deepEqual(remotes,[]);
    console.log('PASS: offline WebGL scene, touch hand pose and score, repeat/wrong controls, paused clock, resumable play and completion');
    await p.close();
    const p2=await create(false);
    assert.equal(await p2.locator('#stage').getAttribute('data-mode'),'flat');
    assert.equal(await p2.locator('#stage').getAttribute('data-render-reason'),'unavailable-graphics');
    assert.equal(await p2.locator('#scene svg').count(),1);
    await shot(p2,'03-fallback');
    await p2.getByRole('button',{name:'开始节奏挑战'}).tap();
    await p2.waitForFunction(()=>parseFloat(document.querySelector('#song i').style.width)>10.8);
    await p2.getByRole('button',{name:'手掌'}).tap();
    await p2.waitForFunction(()=>document.getElementById('score').textContent==='100');
    console.log('PASS: no-WebGL fallback uses same chart, controls and scoring');
    const legacy=await browser.newContext({offline:true,userAgent:'Mozilla/5.0 (Linux; Android 9) AppleWebKit/537.36 Chrome/66.0.3359.158 Mobile Safari/537.36'});
    const old=await legacy.newPage();
    await old.goto(pathToFileURL(path.join(loc,'index.html')).href);
    assert.equal(await old.locator('#stage').getAttribute('data-mode'),'flat');
    assert.equal(await old.locator('#stage').getAttribute('data-render-reason'),'legacy-webview');
    assert.equal(await old.locator('#scene svg').count(),1);
    console.log('PASS: legacy Android WebView avoids a blank 3D canvas');
    await legacy.close();
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
