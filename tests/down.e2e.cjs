const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');

(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',
    args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  try{
    const p=await browser.newPage({viewport:{width:960,height:540},hasTouch:true,reducedMotion:'reduce'});
    const errs=[],requests=[];
    p.on('pageerror',e=>errs.push(e.message));
    p.on('request',r=>{if(!r.url().startsWith('file:'))requests.push(r.url());});
    await p.context().setOffline(true);
    await p.addInitScript(()=>{
      localStorage.setItem('wordharbor.lesson.14','{"high":4,"done":true}');
      localStorage.setItem('wordharbor.lesson.15','{"high":4,"done":true}');
      const play=HTMLMediaElement.prototype.play;
      const seen=new WeakSet();
      window.endedCues=[];
      HTMLMediaElement.prototype.play=function(){
        if(!seen.has(this)){
          this.addEventListener('ended',()=>endedCues.push([document.getElementById('stage').dataset.scene,this.src.split('/').pop()]));
          seen.add(this);
        }
        return play.call(this);
      };
    });
    const shots=process.env.TEST_SCREENSHOTS;
    const shot=async name=>{if(shots)await p.screenshot({path:path.join(shots,name+'.png')});};
    await p.goto(pathToFileURL(path.join(__dirname,'../app/assets/index.html')).href);
    assert.equal(await p.locator('[data-lesson="14"].passed,[data-lesson="15"].passed').count(),2);
    await p.getByRole('button',{name:'继续学「下」'}).tap();
    const screen=p.locator('#stage');
    assert.equal(await screen.getAttribute('data-scene'),'learn');
    assert.equal(await screen.getAttribute('data-lesson'),'16');
    assert.equal(await p.locator('.down-treat').count(),4);
    assert.equal(await p.getByRole('button',{name:'进入认字'}).count(),0);
    await shot('01-vine');
    const cdp=await p.context().newCDPSession(p);
    const touch=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[{x:pt[0],y:pt[1],id:0}]:[]});
    async function draw(points){
      await touch('touchStart',points[0]);
      for(let i=1;i<points.length;i++){
        const [x,y]=points[i-1],[u,v]=points[i];
        for(let j=1;j<=8;j++)await touch('touchMove',[x+(u-x)*j/8,y+(v-y)*j/8]);
      }
      await touch('touchEnd');
    }
    await p.locator('[data-vine-food="4"]').tap();
    assert.equal(await p.locator('.down-treat').count(),4,'Do not skip to the bottom');
    await draw([[320,238],[510,238]]);
    await p.waitForFunction(()=>!document.querySelector('[data-vine-food="1"]'));
    for(let i=2;i<=5;i++){await p.locator('[data-vine-food="'+i+'"]').tap();}
    await p.waitForFunction(()=>document.querySelectorAll('.down-runner').length===2&&!!document.querySelector('[data-vine-food="1"]'));
    await shot('02-first-bug-down');
    for(let i=1;i<=5;i++){await p.locator('[data-vine-food="'+i+'"]').tap();}
    await p.getByRole('button',{name:'点藤蔓认识下'}).tap();
    await p.getByText('松鼠掉下来了。',{exact:true}).waitFor();
    assert.equal(await p.locator('.recognize-words').innerText(),'下面\n下去');
    await shot('03-squirrel');
    for(const [word,file] of [['下','xia'],['下面','xiamian'],['下来','xialai']]){
      const mic=p.getByRole('button',{name:'点麦克风跟读 '+word,exact:true});
      await mic.waitFor();
      if(word==='下')await shot('04-follow-along');
      await p.waitForFunction(f=>endedCues.some(e=>e[0]==='read'&&e[1]===f+'.mp3'),file);
      await mic.tap();
    }
    const sets=[['个','下','雨','火'],['人','雨','目','下'],['人','下','目','耳'],['目','下','石','火']];
    for(const [i,set] of sets.entries()){
      await p.waitForFunction(s=>Array.from(document.querySelectorAll('.answer'),x=>x.textContent).join('')===s.join(''),set);
      if(!i){
        await p.locator('[data-answer="个"]').tap();
        assert.equal(await p.locator('.down-stream').count(),0);
        await shot('05-juice');
      }
      await p.locator('[data-answer="下"]').tap();
      await p.locator('.down-stream').waitFor();
      if(i===2)await shot('06-juice-reward');
    }
    const svg=p.locator('#trace');
    await svg.waitFor();
    await shot('07-three-strokes');
    const strokes=[[[66,79],[120,72],[174,65],[229,57],[287,51]],[[177,67],[175,119],[174,175],[174,228],[173,264]],
      [[191,143],[213,151],[232,164],[250,179]]];
    const svgDraw=async set=>draw(await svg.evaluate((s,points)=>points.map(([x,y])=>{
      const pt=s.createSVGPoint();pt.x=x;pt.y=y;const q=pt.matrixTransform(s.getScreenCTM());return [q.x,q.y];
    }),set));
    await svgDraw(strokes[0].slice().reverse());
    assert.equal(await p.locator('.outline.ink').count(),0);
    for(const set of strokes)await svgDraw(set);
    await p.getByText('你会写「下」啦！').waitFor();
    assert.equal(await p.locator('.down-finish-board .ink').count(),3);
    await p.waitForFunction(()=>endedCues.some(e=>e[0]==='win'&&e[1]==='down-win.mp3'));
    await shot('08-celebration');
    const progress=await p.evaluate(()=>[14,15,16].map(id=>JSON.parse(localStorage.getItem('wordharbor.lesson.'+id))));
    assert.deepEqual(progress.map(({high,done})=>({high,done})),
      [{high:4,done:true},{high:4,done:true},{high:4,done:true}]);
    assert.equal(progress[2].started,true);
    await p.reload();
    assert.equal(await p.locator('[data-lesson="16"].passed').count(),1);
    assert.deepEqual(requests,[]);
    assert.deepEqual(errs,[]);
    console.log('PASS: EP16 offline: two vine paths, swipe and taps, recognition vs read-along words, all four juice rounds, exact three strokes and independent map progress');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
