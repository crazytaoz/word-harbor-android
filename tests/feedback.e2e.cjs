// Progress map, first-time guidance and a non-scoring self-practice timer.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const game=pathToFileURL(path.join(__dirname,'../app/assets/index.html')).href;
const output=process.env.TEST_SCREENSHOTS;
async function shot(p,name){
  if(output){fs.mkdirSync(output,{recursive:true});await p.screenshot({path:path.join(output,name+'.png')});}
}

(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',
    args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  try{
    const context=await browser.newContext({viewport:{width:960,height:540},offline:true,hasTouch:true});
    const p=await context.newPage();
    const errors=[];
    p.on('pageerror',x=>errors.push(String(x)));
    await p.addInitScript(()=>{
      localStorage.setItem('wordharbor.lesson.14','{"high":4,"done":true}');
      localStorage.setItem('wordharbor.lesson.15','{"high":2,"done":false}');
      const play=HTMLMediaElement.prototype.play;window.earGuides=0;
      HTMLMediaElement.prototype.play=function(){
        if(this.src.endsWith('/ear-guide.mp3'))this.addEventListener('playing',()=>window.earGuides++,{once:true});
        return play.call(this);
      };
    });
    await p.goto(game);
    for(const [i,label] of [[13,'未开放'],[14,'✓ 已学'],[15,'学习中'],[16,'未学']]){
      assert.equal(await p.locator('#map-status-'+i).textContent(),label);
    }
    assert.equal(await p.locator('.map-walker').getAttribute('data-target'),'15');
    await p.locator('.map-walker').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
    const gem=await p.locator('[data-lesson="15"]').boundingBox();
    const avatar=await p.locator('.map-walker').boundingBox();
    assert(Math.abs((gem.x+gem.width/2)-(avatar.x+avatar.width/2))<3,'Walker ends centered above next word');
    assert(avatar.y<gem.y,'Guide is above target');
    await shot(p,'map-progress');
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.getByRole('button',{name:'看前面的汉字'}).tap();
    assert.equal(await p.locator('.map-walker').isVisible(),false);
    await p.getByRole('button',{name:'看后面的汉字'}).tap();
    await p.getByRole('button',{name:'打开耳字关卡'}).tap();
    assert.equal(await p.locator('#stage').getAttribute('data-scene'),'read');
    await p.getByRole('button',{name:'听唱片'}).tap();
    await p.getByText('点右边任意一张唱片，听听是什么声音。').waitFor();
    const next=p.getByRole('button',{name:'进入认字'});
    assert.equal(await next.isDisabled(),true);
    await p.waitForFunction(()=>window.earGuides===1);
    await shot(p,'ear-first-hint');
    await p.locator('[data-record]').nth(3).tap();
    await p.getByText('再听一张唱片，或点箭头继续。').waitFor();
    assert.equal(await next.isEnabled(),true);
    await p.getByRole('button',{name:'开口读一读'}).tap();
    const mic=p.getByRole('button',{name:'点麦克风跟读 耳',exact:true});
    await mic.tap();
    const offset=()=>p.locator('#mic-progress').getAttribute('stroke-dashoffset').then(Number);
    const initial=await offset();
    await p.waitForTimeout(800);
    const later=await offset();
    assert(later>initial+20&&later<270,'Arc shrinks continuously, not an on/off halo');
    await shot(p,'ear-read-countdown');
    await p.evaluate(()=>window.wordHarborPauseAudio());
    assert.equal(await p.locator('#mic-progress').count(),0);
    assert.equal(await mic.isDisabled(),true);
    await p.waitForTimeout(4100);
    assert.equal(await p.getByText('练习结束').count(),0,'Backgrounded timer cannot advance');
    await p.evaluate(()=>window.wordHarborResumeAudio());
    await mic.tap();
    await p.getByText('练习结束',{exact:false}).waitFor();
    await p.getByText('不判断发音',{exact:true}).waitFor();
    assert.equal(await p.getByText('👍').count(),0);
    await p.getByRole('button',{name:'点麦克风跟读 耳朵',exact:true}).waitFor();
    assert.deepEqual(errors,[]);
    console.log('PASS: offline statuses and walker alignment; Ear hint text and narration; moving ring, pause cancellation, neutral no-mic practice results');
  } finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
