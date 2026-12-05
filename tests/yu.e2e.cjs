'use strict';
// The native bridge projects a signed pack after validation. This test simulates only
// the bridge, not touch input: all learning interactions use touchscreen events.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const pack=path.resolve(process.argv[2]||'.local/yu-pack/input');
const row=JSON.parse(fs.readFileSync(path.join(pack,'lesson.json'),'utf8')).lessons[0];
const audioList=[...row.read.map(x=>x.audio),...row.quiz.map(x=>x.audio),...Object.values(row.cues)];
const media=Object.fromEntries([[row.cover,'image/png'],...audioList.map(a=>[a,'audio/mpeg'])].map(([file,mime])=>
  [file,'data:'+mime+';base64,'+fs.readFileSync(path.join(pack,file)).toString('base64')]));
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',
    args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  try{
    const ctx=await browser.newContext({hasTouch:true,viewport:{width:960,height:540},offline:true});
    const p=await ctx.newPage(), net=[],errors=[];
    p.setDefaultTimeout(25000);
    p.on('request',r=>{if(/^https?:/.test(r.url()))net.push(r.url());});
    p.on('pageerror',r=>errors.push(r.message));
    await p.addInitScript(({row,media})=>{
      if(!localStorage.getItem('wordharbor.lesson.58')){
        for(let i=1;i<=58;i++)localStorage.setItem('wordharbor.lesson.'+i,'{"high":4,"done":true,"started":true}');
        for(let i=5;i<=55;i+=5)localStorage.setItem('wordharbor.assessment.test-'+i,'{"last":5,"best":5,"total":5}');
      }
      window.packCalls=[];
      if(location.hash!=='#before')window.WordHarborContent={lessons:()=>JSON.stringify([row]),media(name){packCalls.push(name);return media[name]||'';}};
    },{row,media});
    const app=pathToFileURL(path.resolve('app/assets/index.html')).href;
    await p.goto(app+'#before');assert.match(await p.locator('.kicker').textContent(),/58 \/ 58/);
    await p.goto(app+'?pack=1');assert.match(await p.locator('.kicker').textContent(),/58 \/ 59/);
    assert.match(await p.locator('#start').textContent(),/鱼/);
    const cdp=await ctx.newCDPSession(p);
    const finger=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[pt]:[]});
    async function swipe(pts){
      await finger('touchStart',pts[0]);
      for(const pt of pts.slice(1))await finger('touchMove',pt);
      await finger('touchEnd');
    }
    await p.locator('#start').tap();
    const board=p.locator('#yu-gate');await board.waitFor();
    const fish=p.locator('.yu-fish');
    for(let i=1;i<=4;i++){
      await p.waitForFunction(()=>!document.querySelector('.yu-fish').classList.contains('flight'));
      const F=await fish.boundingBox(),B=await board.boundingBox();
      const from={x:F.x+F.width/2,y:F.y+F.height/2,id:0},to={x:B.x+B.width*.48,y:B.y+B.height*.21,id:0};
      await swipe([from,{x:(from.x+to.x)/2,y:(from.y+to.y)/2,id:0},to]);
      await board.locator('.yu-counter').getByText('🐟 0'+i,{exact:true}).waitFor();
    }
    for(let i=0;i<4;i++)await p.locator('.yu-know[data-yu-step="'+i+'"] [data-yu-next]:enabled').tap();
    for(const word of row.read.map(w=>w.word)){
      await p.getByRole('button',{name:'播放 '+word+' 的读音',exact:true}).waitFor();
      await p.locator('[data-mic]:enabled').tap();
    }
    for(let i=0;i<3;i++){
      const target=p.locator('.yu-train-controls [data-yu-answer="鱼"]:enabled');
      await target.waitFor();
      assert.deepEqual(await p.locator('.yu-train-controls .answer').allTextContents(),row.quiz[i].tiles);
      if(i===0){
        await p.locator('.yu-train-controls [data-yu-answer="画"]').tap();
        await p.getByText('再听一遍，找出正确的字。',{exact:true}).waitFor();
        await target.waitFor();
      }
      await target.tap();
      await p.locator('.yu-track-load[data-yu-spur="'+(i+1)+'"]').waitFor();
    }
    await p.getByText('三节货车都到齐啦！一起开进城堡。',{exact:true}).waitFor();
    const trace=p.locator('#trace');await trace.waitFor();
    for(const [i] of row.strokes.entries()){
      await p.waitForFunction(n=>document.querySelector('.writebar .kicker').textContent.includes('第 '+(n+1)+' /'),i);
      const pts=await trace.evaluate((svg,i)=>{const a=svg.querySelectorAll('.outline')[i],m=svg.getScreenCTM();return Array.from({length:29},(_,j)=>{
        const q=a.getPointAtLength(a.getTotalLength()*j/28),pt=svg.createSVGPoint();pt.x=q.x;pt.y=q.y;const v=pt.matrixTransform(m);return {x:v.x,y:v.y,id:0};});},i);
      await swipe(pts);
    }
    await p.getByRole('heading',{name:/胜利过关/}).waitFor();
    assert.deepEqual(await p.evaluate(()=>[57,58,59].map(id=>JSON.parse(localStorage.getItem('wordharbor.lesson.'+id)).done)),[true,true,true]);
    assert.ok((await p.evaluate(()=>packCalls)).includes(row.cover));
    for(const file of [...new Set(audioList)])assert.ok((await p.evaluate(()=>packCalls)).includes(file),file);
    await p.reload();assert.match(await p.locator('.kicker').textContent(),/59 \/ 59/);
    assert.deepEqual(net,[]);assert.deepEqual(errors,[]);
    console.log('PASS 鱼: offline touchscreen, four dragon-gate jumps, cat word cards, sea pronunciation rehearsal, three spurs and eight traced strokes; pack media and progress persisted. Bridge injected.');
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1);});
