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
      localStorage.setItem('wordharbor.progress','2');
      const play=HTMLMediaElement.prototype.play;
      window.guide=null;window.guideStarts=0;window.guideEnds=0;
      const watch=new WeakSet();
      HTMLMediaElement.prototype.play=function(){
        if(this.src.endsWith('/muguang.mp3')){
          window.guide=this;window.guideStarts++;
          if(!watch.has(this)){
            watch.add(this);
            this.addEventListener('ended',()=>window.guideEnds++);
          }
        }
        return play.call(this);
      };
    });
    await p.goto(pathToFileURL(path.join(__dirname,'../app/assets/index.html')).href);
    await p.getByRole('button',{name:'继续学习'}).tap();
    await p.getByRole('button',{name:'点麦克风跟读 目',exact:true}).tap();
    await p.waitForFunction(()=>window.guide&&window.guide.currentTime>0.10&&!window.guide.ended);
    const mic=p.getByRole('button',{name:'点麦克风跟读 目光',exact:true});
    assert.equal(await mic.isDisabled(),true);
    await p.evaluate(()=>{
      window.wordHarborPauseAudio();
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await p.waitForTimeout(5700); // More than the current codec fallback deadline.
    assert.equal(await mic.isDisabled(),true,'Backgrounding cannot consume the prompt');
    assert.deepEqual(await p.evaluate(()=>[guideStarts,guideEnds,guide.paused]),[1,0,true]);
    await p.evaluate(()=>{
      if(window.wordHarborResumeAudio)window.wordHarborResumeAudio();
    });
    assert.equal(await mic.isDisabled(),true);
    assert.equal(await p.evaluate(()=>guideStarts),1,'Native resume alone is not yet visible');
    await p.evaluate(()=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:false});
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await p.waitForFunction(()=>guideStarts===2&&guideEnds===1);
    await p.waitForFunction(()=>!document.querySelector('[data-mic]').disabled);
    assert.equal(await mic.isEnabled(),true);
    console.log('PASS: clipped 目光 stays gated while backgrounded; exactly one complete replay unlocks the microphone');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
