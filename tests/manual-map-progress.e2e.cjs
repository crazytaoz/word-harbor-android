'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {setup,cleanup}=require('./map-touch-fixture.cjs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fish=JSON.parse(fs.readFileSync(path.resolve('course-packs/yu/lesson.json'),'utf8')).lessons;
const earned={high:4,done:true,started:true};
const started={high:2,done:false,started:true};
const score={best:5,last:4};
const manualKey='wordharbor.manual-lessons.v1';

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',
    args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  try{
    const context=await browser.newContext({hasTouch:true,viewport:{width:640,height:360},offline:true});
    await context.addInitScript(({fish,earned,started,score})=>{
      if(!localStorage.getItem('manual-test-data-initialized')){
        localStorage.setItem('wordharbor.lesson.1',JSON.stringify(earned));
        localStorage.setItem('wordharbor.lesson.3',JSON.stringify(started));
        localStorage.setItem('wordharbor.assessment.test-5',JSON.stringify(score));
        localStorage.setItem('manual-test-data-initialized','yes');
      }
      window.WordHarborReading={settings(){window.readingOpened=true;},cancel(){}};
      window.WordHarborContent={lessons(){return JSON.stringify(fish);},media(){return '';}};
    },{fish,earned,started,score});
    const {page:p,errors,unexpected:network}=await setup(context,false,null,{readyTimeout:24000});
    const tap=id=>p.locator('#'+id).tap();
    const tile=id=>p.locator('[data-map-progress-lesson="'+id+'"]');
    const testTile=id=>p.locator('[data-map-progress-assessment="test-'+id+'"]');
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

    const settings=p.locator('#map-settings-open');
    assert.equal(await touchOnly(settings,'drag'),true);
    assert.equal(await p.locator('#stage').getAttribute('data-scene'),'map');
    assert.equal(await touchOnly(settings,'cancel'),true);
    assert.equal(await p.locator('#stage').getAttribute('data-scene'),'map');
    assert.equal(await touchOnly(settings),false);
    assert.equal(await touchOnly(p.locator('#map-progress-settings')),false);
    assert.equal(await p.locator('[data-map-progress-lesson]').count(),65);
    assert.equal(await p.locator('[data-map-progress-assessment]').count(),12,'each released five-character assessment is markable');
    assert.equal(await tile(66).count(),0,'unreleased preview is not a markable lesson');
    assert.equal(await testTile(65).count(),0,'new assessment is not selectable before Da eligibility');
    assert.equal(await testTile(5).isEnabled(),false,'real score cannot be marked or undone');
    assert.equal(await testTile(60).isEnabled(),true);
    await touchOnly(testTile(60));await tap('map-progress-mark');
    assert.deepEqual(await stored(manualKey),['test-60']);
    assert.equal(await stored('wordharbor.assessment.test-60'),null,'manual test must never fabricate a result');
    await back();
    assert.equal(await p.locator('[data-lesson="61"]').count(),0,'manual Test60 alone does not remove Fish or White prerequisites');
    await open();
    assert.equal(await testTile(60).getAttribute('aria-label'),'测60，手动已完成');
    await testTile(60).tap();await tap('map-progress-undo');
    assert.deepEqual(await stored(manualKey),[]);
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
    assert.equal(batch.filter(id=>typeof id==='number').length,64,'all released characters can be marked at once, excluding earned records');
    assert.equal(batch.filter(id=>typeof id==='string').length,11,'batch includes all untested released assessments');
    assert.ok(batch.includes('test-60'));
    assert.equal(batch.includes('test-5'),false,'genuine Test5 is not modified');
    assert.equal(batch.includes(63),true);assert.equal(batch.includes(66),false);assert.equal(batch.includes('test-65'),false);
    assert.deepEqual(await stored('wordharbor.lesson.3'),started);
    assert.equal(await stored('wordharbor.assessment.test-60'),null);
    await p.evaluate(()=>window.wordHarborBack());
    assert.equal(await p.locator('#stage').getAttribute('data-scene'),'map-settings');
    await tap('reading-settings');
    assert.equal(await p.evaluate(()=>window.readingOpened),true,'old native reading setting coexists');
    await p.evaluate(()=>window.wordHarborBack());
    assert.equal(await p.locator('.map-walker').getAttribute('data-target'),'test-65','earlier tests stop blocking the newly eligible next assessment');
    const test60=p.locator('[data-assessment="test-60"]');
    const pageForward=p.getByRole('button',{name:'看后面的汉字',exact:true});
    const pageBack=p.getByRole('button',{name:'看前面的汉字',exact:true});
    const showTest60=async()=>{
      // With the added assessment and gray Zhan, the legacy Test60 is not
      // necessarily one of the seven visible tiles on the final page.
      const both=async()=>await test60.count()&&await p.locator('[data-node="61"]').count();
      for(let i=0;i<20&&!await both()&&await pageForward.isEnabled();i++)await pageForward.tap();
      for(let i=0;i<20&&!await both()&&await pageBack.isEnabled();i++)await pageBack.tap();
      assert(await both(),'check the Test60 route and Pi gate on their shared visible map page');
    };
    await showTest60();
    assert.match(await test60.innerText(),/手动已完成/);
    assert.equal(await test60.isEnabled(),true,'a manually completed assessment can still be taken');
    assert.equal(await p.locator('[data-lesson="61"]').isEnabled(),true,'manually completed Test60 opens Pi when Fish and White are done');
    assert.equal(await p.locator('[data-lesson="66"]').count(),0,'manual selection still cannot open unreleased Zhan');
    assert.deepEqual(await stored('wordharbor.assessment.test-5'),score);
    await p.reload();await open();
    assert.match(await testTile(60).innerText(),/手动已完成/,'test marks survive ordinary restart');
    await testTile(60).tap();await tap('map-progress-undo');await back();
    assert.equal(await stored('wordharbor.assessment.test-60'),null);
    assert.equal((await stored(manualKey)).includes('test-60'),false);
    assert.equal(await p.locator('.map-walker').getAttribute('data-target'),'test-60','undo brings back the gate and recommendation');
    assert.equal(await p.locator('[data-lesson="61"]').count(),0);
    await showTest60();
    assert.equal(await test60.isEnabled(),true,'real Test60 remains playable after undo');
    await test60.tap();
    assert.match(await p.locator('#stage').getAttribute('aria-label'),/测60/);
    assert.deepEqual(await stored('wordharbor.assessment.test-5'),score);
    assert.deepEqual(errors,[]);
    assert.deepEqual(network,[]);
    console.log('PASS offline settings and map: multi/all selection, persisted mark/undo, real replay, native reading route and manual assessment completion and reversible gates without fake scores.');
  }finally{await browser.close();cleanup();}
})().catch(err=>{console.error(err);process.exit(1);});
