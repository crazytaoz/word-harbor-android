// Run with CHROMIUM_BIN and PLAYWRIGHT_MODULE as in game.e2e.cjs.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',
    args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  try{
    const p=await browser.newPage({viewport:{width:960,height:540},hasTouch:true,reducedMotion:'reduce'});
    await p.addInitScript(()=>{
      const create=AudioContext.prototype.createOscillator;
      window.playedNotes=[];
      AudioContext.prototype.createOscillator=function(){
        const node=create.call(this),stop=node.stop,disconnect=node.disconnect;
        const trace={stops:0,disconnects:0};
        playedNotes.push(trace);
        node.stop=function(){trace.stops++;return stop.apply(this,arguments);};
        node.disconnect=function(){trace.disconnects++;return disconnect.apply(this,arguments);};
        return node;
      };
    });
    await p.goto(pathToFileURL(path.join(__dirname,'../app/assets/index.html')).href);
    await p.getByRole('button',{name:'打开耳字关卡'}).tap();
    const record=p.locator('[data-record="3"]');
    const stage=p.locator('#stage');
    const next=p.getByRole('button',{name:'进入认字'});
    await record.tap();
    assert.match(await stage.getAttribute('class'),/ear-playing/);
    assert.match(await record.getAttribute('class'),/spinning/);
    await p.evaluate(()=>window.wordHarborPauseAudio());
    assert.doesNotMatch(await stage.getAttribute('class'),/ear-playing/);
    assert.doesNotMatch(await record.getAttribute('class'),/spinning/);
    const check=()=>p.evaluate(()=>playedNotes.map(n=>n.disconnects));
    assert.deepEqual(await check(),Array(6).fill(1),'All sounding and queued nodes are disconnected at pause');
    await p.evaluate(()=>window.wordHarborResumeAudio());
    assert.equal(await next.isEnabled(),true,'The record heard before Home remains seen');
    assert.equal((await check()).length,6,'Resume cannot replay a stale record');
    // Start a new record just before the old record would have reset.
    // Its fresh animation must not be stopped by that old reset.
    await p.waitForTimeout(1800);
    await record.tap();
    await p.waitForTimeout(850);
    assert.match(await record.getAttribute('class'),/spinning/);
    await p.waitForFunction(()=>!document.querySelector('.ear-record.spinning'));
    assert.doesNotMatch(await stage.getAttribute('class'),/ear-playing/);
    assert.deepEqual(await check(),Array(12).fill(1),'Naturally ended notes are cleaned up too');
    console.log('PASS: record pause immediately disconnects all notes, clears animation and does not leave a stale reset');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
