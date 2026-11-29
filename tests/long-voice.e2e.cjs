/* Exercise both cue pathways with a real local long clip, without changing lesson content. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
  const clip=process.env.HAND_LONG_CLIP||process.argv[2];
  assert(clip&&fs.existsSync(clip),'Pass the selected long 挥手 MP3 as the first argument');
  const work=fs.mkdtempSync(path.join(os.tmpdir(),'wh-long-voice-'));
  let browser;
  try {
    fs.cpSync(process.env.VOICE_TEST_ASSET_ROOT||path.join(__dirname,'../app/assets'),work,{recursive:true});
    fs.copyFileSync(clip,path.join(work,'audio/muguang.mp3'));
    browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',
      args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
    const check=async(mode,stall)=>{
      const context=await browser.newContext({viewport:{width:960,height:540},offline:true,hasTouch:true,reducedMotion:'reduce'});
      const p=await context.newPage();
      await p.addInitScript(({mode,stall})=>{
        localStorage.setItem('wordharbor.progress',mode==='read'?'2':'1');
        window.longVoice=null;window.longEnded=[];
        const original=HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play=function(){
          if(this.src.endsWith('/muguang.mp3')){
            const a=this;
            a.addEventListener('ended',()=>window.longEnded.push({
              scene:document.getElementById('stage').dataset.scene,
              mic:a.ended&&!!document.querySelector('[data-mic]:disabled'),
              t:a.currentTime
            }),{once:true,capture:true});
            a.addEventListener('playing',()=>{
              window.longVoice={start:performance.now(),duration:a.duration};
              if(stall)setTimeout(()=>a.pause(),220);
            },{once:true});
          }
          return original.call(this);
        };
      },{mode,stall});
      await p.goto(pathToFileURL(path.join(work,'index.html')).href);
      await p.getByRole('button',{name:'继续学习'}).tap();
      if(mode==='read')await p.getByRole('button',{name:'点麦克风跟读 目',exact:true}).tap();
      await p.waitForFunction(()=>longVoice&&longVoice.duration>5.5);
      if(mode==='read'){
        await p.waitForFunction(()=>document.querySelector('[data-mic]')&&!document.querySelector('[data-mic]').disabled);
      }else await p.getByRole('button',{name:'眉目',exact:true}).waitFor();
      const data=await p.evaluate(()=>({ends:longEnded,elapsed:performance.now()-longVoice.start}));
      if(stall){
        assert.equal(data.ends.length,0);
        assert(data.elapsed>6200&&data.elapsed<12000,'A playback that starts and stalls must have a finite fallback');
      }else{
        assert.equal(data.ends.length,1,'The complete long example must end before this stage is ready');
        assert.equal(data.ends[0].scene,mode);
        assert(data.ends[0].t>5.5);
        if(mode==='read')assert(data.ends[0].mic,'Microphone remains gated at the clip ended event');
      }
      await context.close();
    };
    await check('know',false);
    await check('read',false);
    await check('know',true);
    console.log('PASS: full >5.5 s clip in recognition and reading; a started decoder stall still advances safely');
  }finally{
    if(browser)await browser.close();
    fs.rmSync(work,{recursive:true,force:true});
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
