'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fish=JSON.parse(fs.readFileSync(path.resolve('course-packs/yu/lesson.json'),'utf8')).lessons;
const app=pathToFileURL(path.resolve('app/assets/index.html')).href;
const earned={high:4,done:true,started:true};
const started={high:2,done:false,started:true};
const score={best:5,last:4};
const manualKey='wordharbor.manual-lessons.v1';

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',
    args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  try{
    const context=await browser.newContext({hasTouch:true,viewport:{width:640,height:360},offline:true});
    const p=await context.newPage(),errors=[],network=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    await p.addInitScript(({fish,earned,started,score})=>{
      if(!localStorage.getItem('manual-test-data-initialized')){
        localStorage.setItem('wordharbor.lesson.1',JSON.stringify(earned));
        localStorage.setItem('wordharbor.lesson.3',JSON.stringify(started));
        localStorage.setItem('wordharbor.assessment.test-5',JSON.stringify(score));
        localStorage.setItem('manual-test-data-initialized','yes');
      }
      window.WordHarborReading={settings(){window.readingOpened=true;},cancel(){}};
      window.WordHarborContent={lessons(){return JSON.stringify(fish);},media(){return '';}};
    },{fish,earned,started,score});
    const tap=id=>p.locator('#'+id).tap();
    const tile=id=>p.locator('[data-map-progress-lesson="'+id+'"]');
    // WebView 74 can focus a map/settings button without a compatibility click.
    // Send only native touch events to prove the controls still act once.
    const touchOnly=(locator,mode='tap')=>locator.evaluate((node,kind)=>{
      const r=node.getBoundingClientRect();
      let x=r.left+r.width/2,y=r.top+r.height/2;
      const t=()=>new Touch({identifier:1,target:node,clientX:x,clientY:y});
      const emit=(type,list)=>node.dispatchEvent(new TouchEvent(type,
        {bubbles:true,cancelable:true,touches:list?[t()]:[],changedTouches:[t()]}));
      emit('touchstart',true);
      if(kind==='drag'){y+=30;emit('touchmove',true);}
      return emit(kind==='cancel'?'touchcancel':'touchend',false);
    },mode);
    const stored=key=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    const open=async()=>{await tap('map-settings-open');await tap('map-progress-settings');};
    const back=async()=>{await tap('map-progress-back');await tap('map-settings-back');};

    await p.goto(app);
    const settings=p.locator('#map-settings-open');
    assert.equal(await touchOnly(settings,'drag'),true);
    assert.equal(await p.locator('#stage').getAttribute('data-scene'),'map');
    assert.equal(await touchOnly(settings,'cancel'),true);
    assert.equal(await p.locator('#stage').getAttribute('data-scene'),'map');
    assert.equal(await touchOnly(settings),false);
    assert.equal(await touchOnly(p.locator('#map-progress-settings')),false);
    assert.equal(await p.locator('.map-progress-tile').count(),62);
    assert.equal(await tile(63).count(),0,'unreleased preview is not a markable lesson');
    assert.equal(await tile('test-60').count(),0,'assessments never appear as markable lessons');
    assert.equal(await tile(1).isEnabled(),false,'earned completion is immutable');
    assert.equal(await p.locator('#map-progress-mark').isEnabled(),false);
    assert.equal(await touchOnly(tile(2)),false);
    assert.equal(await tile(2).getAttribute('aria-pressed'),'true');
    await tile(3).tap();
    assert.equal(await touchOnly(p.locator('#map-progress-mark')),false);
    assert.deepEqual(await stored(manualKey),[2,3]);
    assert.deepEqual(await stored('wordharbor.lesson.3'),started,'no game score or original progress is overwritten');
    assert.equal(await stored('wordharbor.lesson.2'),null,'no canonical progress is fabricated');
    assert.deepEqual(await stored('wordharbor.assessment.test-5'),score);
    assert.match(await tile(2).textContent(),/手动已学/);
    await back();
    assert.match(await p.locator('[data-lesson="3"]').textContent(),/手动已学/);
    await p.locator('[data-lesson="3"]').tap();
    assert.equal(await p.locator('#stage').getAttribute('data-scene'),'read','a manually marked ongoing lesson still resumes its real stage');
    await p.evaluate(()=>window.wordHarborBack());

    await p.reload();
    await open();
    assert.match(await tile(3).textContent(),/手动已学/,'manual marks persist on reload');
    await tile(2).tap();await tap('map-progress-undo');
    assert.deepEqual(await stored(manualKey),[3]);
    assert.deepEqual(await stored('wordharbor.lesson.1'),earned);
    assert.match(await tile(2).textContent(),/未学/);
    assert.match(await tile(3).textContent(),/手动已学/);
    await tap('map-progress-select-all');await tap('map-progress-mark');
    const batch=await stored(manualKey);
    assert.equal(batch.length,61,'all released characters can be marked at once, excluding earned records');
    assert.equal(batch.includes(63),false);
    assert.deepEqual(await stored('wordharbor.lesson.3'),started);
    assert.equal(await stored('wordharbor.assessment.test-60'),null);
    await p.evaluate(()=>window.wordHarborBack());
    assert.equal(await p.locator('#stage').getAttribute('data-scene'),'map-settings');
    await tap('reading-settings');
    assert.equal(await p.evaluate(()=>window.readingOpened),true,'old native reading setting coexists');
    await p.evaluate(()=>window.wordHarborBack());
    assert.equal(await p.locator('.map-walker').getAttribute('data-target'),'test-10','earliest unanswered assessment is still recommended after all lessons are marked');
    const next=p.getByRole('button',{name:'看后面的汉字',exact:true}),test60=p.locator('[data-assessment="test-60"]');
    let sawTest60=false,sawLastLessons=false;
    for(let i=0;i<65;i++){
      if(await test60.count()){
        assert.equal(await test60.isEnabled(),true,'marked White opens the existing Test60 entry, without forging any score');
        sawTest60=true;
      }
      if(await p.locator('.maptrack [data-node="63"]').count())sawLastLessons=true;
      assert.equal(await p.locator('[data-lesson="61"], [data-lesson="62"], [data-lesson="63"]').count(),0,'manual marks do not skip original Test60 gate or open future lessons');
      if(!await next.isEnabled())break;
      await next.tap();
    }
    assert.ok(sawTest60&&sawLastLessons,'visited pages showing the real assessment and locked future slot');
    assert.deepEqual(await stored('wordharbor.assessment.test-5'),score);
    assert.deepEqual(errors,[]);
    assert.deepEqual(network,[]);
    console.log('PASS offline settings and map: multi/all selection, persisted mark/undo, real replay, native reading route and unchanged assessment gates.');
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1);});
