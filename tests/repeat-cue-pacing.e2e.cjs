/* Exercise the eight repaired local MP3s through the reading screen, not TTS. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const repaired=[
  [14,'目','mu',2.95],[16,'下','xia',3.13],[19,'日','ri',5.36],[23,'一','yi',4.34],
  [33,'刀','knife-dao',2.98],[37,'车','car-che',4.91],[42,'八','eight-ba',2.41],[45,'十','ten-shi',3.02]
];

(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',
    args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  try {
    async function check([id,word,key,expected]) {
      const c=await b.newContext({viewport:{width:960,height:540},offline:true,hasTouch:true,reducedMotion:'reduce'});
      try {
        const p=await c.newPage(), requests=[], errors=[];
        p.on('request',req=>{if(!req.url().startsWith('file:'))requests.push(req.url());});
        p.on('pageerror',err=>errors.push(err.message));
        await p.addInitScript(({id,key})=>{
          localStorage.setItem('wordharbor.lesson.'+id,'{"high":2,"done":false,"started":true}');
          window.repeatCue=[];
          const original=HTMLMediaElement.prototype.play, watched=new WeakSet();
          HTMLMediaElement.prototype.play=function(){
            const a=this;
            if(a.src.endsWith('/'+key+'.mp3')&&!watched.has(a)){
              watched.add(a);
              a.addEventListener('playing',()=>window.repeatCue.push({type:'playing',duration:a.duration,
                rate:a.playbackRate, micDisabled:!!document.querySelector('[data-mic]:disabled')}));
              a.addEventListener('ended',()=>window.repeatCue.push({type:'ended',duration:a.currentTime,rate:a.playbackRate}));
            }
            return original.call(a);
          };
        },{id,key});
        await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
        await p.getByRole('button',{name:'打开'+word+'字关卡'}).tap();
        await p.waitForFunction(()=>window.repeatCue.some(v=>v.type==='ended'));
        const mic=p.getByRole('button',{name:'点麦克风跟读 '+word,exact:true});
        await mic.waitFor();
        await p.waitForFunction(()=>!document.querySelector('[data-mic]').disabled);
        assert.equal(await mic.isEnabled(),true);
        const state=await p.evaluate(()=>window.repeatCue);
        assert.deepEqual(state.map(item=>item.type),['playing','ended']);
        assert(state[0].micDisabled,word+' must finish its cue before the mic can be pressed');
        for(const v of state){
          assert.equal(v.rate,1,'Playback stays at normal speed; the MP3 itself is repaired');
          assert(Math.abs(v.duration-expected)<.14,{word,expected,observed:v.duration});
        }
        assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
        console.log('PASS',word,key,state[1].duration.toFixed(2)+'s','finished offline at 1×');
      } finally {await c.close();}
    }
    for(let i=0;i<repaired.length;i+=2)await Promise.all(repaired.slice(i,i+2).map(check));
  } finally {await b.close();}
})().catch(err=>{console.error(err);process.exit(1);});
