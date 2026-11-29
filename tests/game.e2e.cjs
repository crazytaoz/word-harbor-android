/* Run: PLAYWRIGHT_MODULE=playwright CHROMIUM_BIN=chromium node tests/game.e2e.cjs */
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

(async () => {
  const browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',
    args:['--no-sandbox','--disable-dev-shm-usage']});
  try {
    const page = await browser.newPage({viewport:{width:960,height:540}, reducedMotion:'reduce',hasTouch:true});
    const failures = [];
    const exceptions = [];
    page.on('pageerror', e=> exceptions.push(e.message));
    page.on('requestfailed',req=>failures.push([req.url(),req.failure()?.errorText]));
    await page.addInitScript(()=>{
       window.voiceEvents=[];
       window.voiceEnds=[];
       window.voiceDurations={};
       const seen=new WeakSet();
       document.addEventListener('playing', e=>{if(e.target instanceof HTMLMediaElement)window.voiceEvents.push(e.target.currentSrc);},true);
       const play=HTMLMediaElement.prototype.play;
       HTMLMediaElement.prototype.play=function(){
         this.addEventListener('playing',()=>window.voiceEvents.push(this.currentSrc),{once:true});
         if(!seen.has(this)){
           seen.add(this);
           this.addEventListener('loadedmetadata',()=>{window.voiceDurations[this.currentSrc.split('/').pop()]=this.duration;});
           this.addEventListener('ended',()=>window.voiceEnds.push({
             url:this.currentSrc,scene:document.getElementById('stage').dataset.scene
           }),{capture:true});
         }
         return play.call(this);
       };
    });
    await page.goto(pathToFileURL(path.join(__dirname,'../app/assets/index.html')).href);
    const scene=()=>page.locator('#stage').getAttribute('data-scene');
    assert.equal(await scene(),'map');
    assert.equal(await page.locator('.maptrack i').count(),7);
    assert.equal(await page.locator('.map-walker .actor-dog,.maptoys .actor-alpaca,.maptoys .actor-swing').count(),3);
    assert.equal(await page.getByRole('heading',{name:'字趣港湾'}).count(),1);
    const shots=process.env.TEST_SCREENSHOTS;
    const shot=async stage=>{if(shots)await page.screenshot({path:path.join(shots,stage+'.png')});};
    await shot('01-map');
    assert.equal(await page.locator('#next').count(),0);
    await page.getByRole('button',{name:'出发认字'}).tap();
    assert.equal(await scene(),'learn');
    await page.waitForFunction(()=>window.voiceEvents.some(x=>x.endsWith('/learn1.mp3')));
    assert.equal(await page.locator('.learntoys .mascot').count(),5);
    assert.equal(await page.locator('#stage.speaking').count(),1);
    await shot('02-learn');
    await page.getByRole('button',{name:'放大左侧通缉照片'}).tap();
    await page.getByRole('button',{name:'关闭放大照片'}).tap();
    await page.getByRole('button',{name:'绿衣黄帽'}).tap();
    await page.getByText('再看看左边的照片。').waitFor();
    assert.equal(await page.locator('.wanted-board .wanted-shades').count(),1);
    for(const [portrait,label] of [['shades','紫色墨镜'],['monocle','黄色独眼'],['radio','红色耳机']]){
      await page.locator('.wanted-board .wanted-'+portrait).waitFor();
      await page.getByRole('button',{name:label}).tap();
      await page.locator('.capture-capsule.capsule-'+portrait).waitFor();
    }
    await page.locator('.all-posters').waitFor();
    assert.equal(await page.locator('.all-posters .stamped').count(),3);
    await page.locator('.recognize-main').waitFor();
    assert.equal(await scene(),'know');
    assert.equal(await page.locator('.actor-boy').count(),1);
    await page.getByRole('button',{name:'目光',exact:true}).waitFor();
    await page.locator('.eye-beam').waitFor();
    await page.getByRole('button',{name:'眉目',exact:true}).waitFor();
    await page.getByRole('button',{name:'他被气得怒目圆睁。'}).waitFor();
    await shot('03-know');
    await page.locator('.wing-mic').waitFor();
    assert.equal(await scene(),'read');
    assert.equal(await page.locator('.hearts span').count(),3);
    await shot('04-read');
    for(const [actor,word,file] of [['monocle','目','mu'],['robot','目光','muguang'],['pink','眉目','meimu']]){
      await page.locator('.actor-'+actor+'.readtoy').waitFor();
      await page.waitForFunction(name=>window.voiceEnds.some(e=>e.scene==='read'&&e.url.endsWith('/'+name+'.mp3')),file);
      await page.getByRole('button',{name:'点麦克风跟读 '+word,exact:true}).tap();
      await page.getByText('现在自己念一遍（不录音）。').waitFor();
      await page.locator('.read-spark').waitFor();
    }
    await page.locator('.answers').waitFor();
    assert.equal(await scene(),'quiz');
    assert.equal(await page.locator('#next').count(),0);
    assert((await page.evaluate(()=>window.voiceDurations['mu.mp3']))>=1.8,'Single character cue must include both copies and pause');
    await shot('05-quiz');
    await page.getByRole('button',{name:'火',exact:true}).click();
    await page.getByText('再听一听，试试另一张。').waitFor();
    for(const i of [1,2,3,4]){
      const sets=[['雨','目','火','风'],['火','目','上','个'],['目','石','月','田'],['风','目','人','田']];
      await page.waitForFunction(expected=>Array.from(document.querySelectorAll('.answer'))
        .map(x=>x.textContent).join('')===expected.join(''),sets[i-1]);
      assert.deepEqual(await page.locator('.answer').allTextContents(),sets[i-1]);
      await page.getByRole('button',{name:'目',exact:true}).tap();
      await page.getByText('答对啦！伙伴上船。').waitFor();
      assert.equal(await page.locator('.passenger.board').count(),1);
    }
    await page.locator('#stage.ship-departing').waitFor();
    await page.locator('#trace').waitFor();
    assert.equal(await scene(),'write');
    const correctEnds=await page.evaluate(()=>window.voiceEnds.filter(e=>e.url.endsWith('/correct.mp3')));
    assert.deepEqual(correctEnds.map(e=>e.scene),['quiz','quiz','quiz','quiz'],
      'All boarding narration must finish before advancing, including the last round');
    await page.waitForFunction(()=>window.voiceEnds.some(e=>e.url.endsWith('/stroke.mp3')&&e.scene==='write'));
    await shot('06-write');
    const handStart=await page.locator('#hintHand').getAttribute('transform');
    await page.getByRole('button',{name:'看这一笔'}).click();
    await page.waitForFunction(start=>document.getElementById('hintHand').getAttribute('transform')!==start,handStart);
    await page.waitForFunction(start=>document.getElementById('hintHand').getAttribute('transform')===start,handStart);
    const paths=[
      [[100,64],[102,126],[101,187],[99,248]],
      [[103,65],[153,64],[202,64],[252,64],[253,125],[253,187],[253,250]],
      [[105,124],[153,124],[202,123],[250,123]],
      [[106,183],[153,184],[202,184],[249,183]],
      [[106,243],[153,241],[202,241],[249,242]]
    ];
    const svg=page.locator('#trace');
    const cdp=await page.context().newCDPSession(page);
    const draw = async(points)=>{
      const ps=await svg.evaluate((s,points)=>points.map(([x,y])=>{
        const p=s.createSVGPoint();p.x=x;p.y=y; const o=p.matrixTransform(s.getScreenCTM());return [o.x,o.y];
      }),points);
      const event=(type,p)=>cdp.send('Input.dispatchTouchEvent',{
        type,touchPoints:p?[{x:p[0],y:p[1],id:0}]:[]
      });
      await event('touchStart',ps[0]);
      for(let i=1;i<ps.length;i++){
        const [ax,ay]=ps[i-1], [bx,by]=ps[i];
        for(let t=1;t<=8;t++)await event('touchMove',[ax+(bx-ax)*t/8,ay+(by-ay)*t/8]);
      }
      await event('touchEnd');
    };
    await draw(paths[0].slice().reverse());
    assert.equal(await page.locator('.outline.ink').count(),0);
    await draw(paths[0].slice(0,2));
    assert.equal(await page.locator('.outline.ink').count(),0);
    await draw([[100,64],[165,77],[160,162],[99,248]]);
    assert.equal(await page.locator('.outline.ink').count(),0);
    for(let i=0;i<paths.length;i++){
      await draw(paths[i]);
      if(i<4)assert.equal(await page.locator('.outline.ink').count(),i+1);
    }
    await page.getByRole('heading',{name:'胜利过关'}).waitFor();
    assert.equal(await scene(),'win');
    await page.waitForFunction(()=>window.voiceEnds.some(e=>e.url.endsWith('/win.mp3')&&e.scene==='win'));
    assert.equal(await page.evaluate(()=>localStorage.getItem('wordharbor.finished')),'true');
    await shot('07-win');
    await page.getByRole('button',{name:'回到字卡地图'}).click();
    assert.equal(await scene(),'map');
    await page.reload();
    await page.getByRole('button',{name:'继续学「耳」'}).waitFor();
    const assets=await page.evaluate(()=>window.voiceEvents.length);
    assert(Number.isInteger(assets));
    const unexpected=failures.filter(([url,reason])=>!url.startsWith('file:')||reason!=='net::ERR_ABORTED');
    assert.deepEqual(unexpected,[]);
    assert.deepEqual(exceptions,[]);
    for(const viewport of [{width:813,height:375},{width:1024,height:768},{width:640,height:360}]){
      await page.setViewportSize(viewport);
      const card=await page.getByRole('button',{name:'继续学「耳」'}).boundingBox();
      assert(card.x>=0&&card.y>=0&&card.x+card.width<=viewport.width&&card.y+card.height<=viewport.height);
    }
    await page.getByRole('button',{name:'打开目字关卡'}).click();
    assert.equal(await scene(),'learn');
    await page.setViewportSize({width:960,height:540});
    await page.getByRole('button',{name:'回到地图'}).tap();
    await page.getByRole('button',{name:'看前面的汉字'}).tap();
    await page.getByRole('button',{name:'看前面的汉字'}).tap();
    assert.deepEqual(await page.locator('.maptrack span').evaluateAll(items=>items.map(i=>i.firstChild.textContent)),['口','云','山','水','火','…','风']);
    await page.getByRole('button',{name:'看后面的汉字'}).tap();
    await page.getByRole('button',{name:'看后面的汉字'}).tap();
    assert.equal(await page.locator('.map-gem.passed').count(),1);
    await page.getByRole('button',{name:'打开耳字关卡'}).tap();
    assert.equal(await page.locator('#stage').getAttribute('data-lesson'),'15');
    assert.equal(await scene(),'intro');
    await shot('08-ear-intro');
    await page.locator('[data-record]').first().waitFor();
    assert.equal(await page.getByRole('button',{name:'机器人找字'}).isDisabled(),true);
    assert.equal(await page.locator('[data-record]').count(),6);
    assert.equal(await page.locator('[data-ear-next]').isDisabled(),true);
    for(const i of [3,4,5,0,1,2]){
      await page.locator('[data-record="'+i+'"]').tap();
      assert.equal(await page.locator('[data-record="'+i+'"].spinning').count(),1);
    }
    await shot('08-ear-records');
    await page.getByRole('button',{name:'进入认字'}).tap();
    await page.getByRole('button',{name:'我喜欢小鸟悦耳的歌声。'}).waitFor();
    await shot('09-ear-recognize');
    for(const [actor,word,file] of [['hat','耳','er'],['guitar','耳朵','erduo'],['headphones','悦耳','yueer']]){
      await page.locator('.ear-'+actor).waitFor();
      await page.waitForFunction(name=>window.voiceEnds.some(e=>e.scene==='read'&&e.url.endsWith('/'+name+'.mp3')),file);
      await shot('10-ear-read-'+actor);
      await page.getByRole('button',{name:'点麦克风跟读 '+word,exact:true}).tap();
      await page.locator('.read-spark').waitFor();
    }
    await page.locator('.ear-machine').waitFor();
    assert.equal(await scene(),'quiz');
    const sets=[['耳','上','雨','风'],['个','石','耳','火'],['雨','目','上','耳'],['人','石','月','耳']];
    for(const [i,choices] of sets.entries()){
      await page.waitForFunction(expected=>Array.from(document.querySelectorAll('.answer'))
        .map(x=>x.textContent).join('')===expected.join(''),choices);
      await shot('11-ear-quiz-'+i);
      if(i===0){
        await page.getByRole('button',{name:'风',exact:true}).tap();
        assert.equal(await page.locator('.ear-reward').count(),0);
      }
      await page.getByRole('button',{name:'耳',exact:true}).tap();
      await page.locator('.ear-reward').waitFor();
    }
    await page.locator('#trace').waitFor();
    assert.equal(await scene(),'write');
    assert.equal(await page.locator('.outline').count(),6);
    await shot('12-ear-write');
    const earPaths=[
      [[94,54],[145,50],[195,46],[251,40]],
      [[116,55],[118,96],[119,130],[121,164]],
      [[204,47],[204,101],[205,156],[205,207],[203,266]],
      [[122,92],[146,91],[174,88]],[[122,126],[148,125],[175,121]],
      [[65,174],[119,167],[176,162],[234,156],[286,159]]
    ];
    for(let i=0;i<earPaths.length;i++){
      await draw(earPaths[i]);
      if(i<5)assert.equal(await page.locator('.outline.ink').count(),i+1);
    }
    await page.getByRole('heading',{name:'胜利过关'}).waitFor();
    await page.waitForFunction(()=>window.voiceEnds.some(e=>e.url.endsWith('/ear-win.mp3')&&e.scene==='win'));
    await shot('13-ear-win');
    const saved=await page.evaluate(()=>[14,15].map(i=>JSON.parse(localStorage.getItem('wordharbor.lesson.'+i))));
    assert.deepEqual(saved,[{high:4,done:true,started:true},{high:4,done:true,started:true}]);
    await page.getByRole('button',{name:'回到字卡地图'}).tap();
    const errors=failures.filter(([url,reason])=>!url.startsWith('file:')||reason!=='net::ERR_ABORTED');
    assert.deepEqual(errors,[]);
    assert.deepEqual(exceptions,[]);
    const upgrade=await browser.newPage({viewport:{width:960,height:540},reducedMotion:'reduce',hasTouch:true});
    await upgrade.addInitScript(()=>{
      localStorage.setItem('wordharbor.progress','4');
      localStorage.setItem('wordharbor.finished','true');
    });
    await upgrade.goto(pathToFileURL(path.join(__dirname,'../app/assets/index.html')).href);
    assert.equal(await upgrade.locator('[data-lesson="14"].passed').count(),1);
    assert.equal(await upgrade.locator('[data-lesson="15"].passed').count(),0);
    await upgrade.getByRole('button',{name:'继续学「耳」'}).tap();
    assert.equal(await upgrade.locator('#stage').getAttribute('data-lesson'),'15');
    assert.equal(await upgrade.locator('#stage').getAttribute('data-scene'),'intro');
    await upgrade.locator('[data-record]').first().waitFor();
    assert.equal(await upgrade.getByRole('button',{name:'沿着亮点描「耳」'}).count(),0);
    await upgrade.close();
    for(const interruption of ['muted','rejected','stalled']){
      const fallback=await browser.newPage({viewport:{width:960,height:540},reducedMotion:'reduce'});
      await fallback.addInitScript(mode=>{
        localStorage.setItem('wordharbor.progress','3');
        localStorage.setItem('wordharbor.muted',String(mode==='muted'));
        const play=HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play=function(){
          if(this.src.endsWith('/correct.mp3')){
            if(mode==='rejected')return Promise.reject(new Error('QA decoder rejected audio'));
            if(mode==='stalled')return new Promise(()=>{});
          }
          return play.call(this);
        };
      },interruption);
      await fallback.goto(pathToFileURL(path.join(__dirname,'../app/assets/index.html')).href);
      await fallback.getByRole('button',{name:'继续学习'}).click();
      await fallback.getByRole('button',{name:'目',exact:true}).click();
      await fallback.getByRole('button',{name:'个',exact:true}).waitFor({timeout:8500});
      await fallback.close();
    }
    console.log('PASS: two reference lessons via touch, automatic offline follow-along cues, four questions apiece, 5+6 traces, animated map, independent saves and legacy migration, mute/error/stall recovery');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
