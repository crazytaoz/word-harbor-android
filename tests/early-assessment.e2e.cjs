'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const c=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true}),p=await c.newPage();
  const errors=[],network=[];
  p.setDefaultTimeout(7500);
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('request',r=>{if(!r.url().startsWith('file:'))network.push(r.url());});
  await c.addInitScript(()=>{
    if(!localStorage.getItem('early-assessment-fixture')){
      for(let id=1;id<=41;id++)localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}');
      localStorage.setItem('wordharbor.assessment.test-5','{"last":5,"best":5,"total":5}');
      localStorage.setItem('early-assessment-fixture','ready');
    }
    const play=HTMLMediaElement.prototype.play;
    window.heardCues=[];
    HTMLMediaElement.prototype.play=function(){
      this.addEventListener('ended',()=>window.heardCues.push(this.src.split('/').pop()),{once:true});
      return play.call(this);
    };
  });
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  for(const test of [
   {n:10,anchor:9,style:'lantern',win:'.lan-post',answers:'火风雨田石',options:['山火水风','风雨云火','月云雨风','口田目石','山水田石'],cues:['fire-huo','wind-feng','rain-yu','field-tian','stone-shi']},
   {n:15,style:'truck',win:'.tr-window',answers:'人个上目耳',options:['田人火山','云石雨个','风水上人','风田目火','田火目耳'],cues:['person-ren','ge-ge','shang-shang','mu','er']},
   {n:20,style:'library',answers:'下手鸟日大',options:['耳下雨上','雨个目手','雨鸟上手','日下石田','耳人大日'],cues:['xia','shou','niao','ri','da'],palettes:['teal','lime','lime','pink','pink']},
   {n:25,style:'capsule',effect:'.assessment-capsule-match .ac-prize',answers:'花气一天虫',options:['鸟花大人','耳鸟上气','目上下一','气下耳天','大手耳虫'],cues:['hua','qi','yi','tian','chong']},
   {n:30,style:'juice',effect:'.assessment-pour',answers:'二三土牛四',options:['二鸟气天','气三花天','虫气土大','牛一花二','四三虫气'],cues:['two-er','three-san','soil-tu','niu','four-si']},
   {n:35,style:'gondola',effect:'.assessment-gondola-match .ga-cabin-rider',answers:'马足刀五力',options:['虫四三马','虫二天足','三天二刀','足五天牛','刀力虫三'],cues:['horse-ma','foot-zu','knife-dao','five-wu','power-li']},
   {n:40,anchor:39,next:41,style:'truck',win:'.tr-window[y="178"]',answers:'女车六牙七',options:['马力女足','土车三女','五六马刀','四女牙五','七四足力'],cues:['girl-nv','car-che','six-liu','tooth-ya','seven-qi']}
  ]){
   assert.equal(await p.locator('#start').textContent(),'开始「测'+test.n+'」');
   await p.locator('#start').tap();
   await p.locator('.assessment-'+test.style).waitFor();
   assert.equal(await p.getByText('补编测验',{exact:true}).count(),test.n===10?1:0);
   async function pass(mistake){
    await p.evaluate(()=>{window.heardCues.length=0;});
    for(let i=0;i<5;i++){
     await p.getByText('0'+(i+1)+'/05',{exact:true}).waitFor();
     assert.deepEqual(await p.locator('[data-assessment-choice]').allTextContents(),test.options[i].split(''));
     if(test.palettes)assert.equal(await p.locator('.assessment-library').getAttribute('data-panel-palette'),test.palettes[i]);
     await p.waitForFunction(k=>window.heardCues.includes(k+'.mp3'),test.cues[i]);
     const correct=!mistake||i>0;
     const word=correct?test.answers[i]:test.options[i][0];
     await p.getByRole('button',{name:word,exact:true}).tap();
     if(correct&&test.win){
      await p.locator('.assessment-light-match '+test.win+'.just-lit').waitFor();
      assert.equal(await p.locator(test.win+'.is-lit').count(),i+(mistake?0:1));
     }else if(correct){
      await p.locator(test.effect||'.assessment-library-match .al-check').waitFor();
     }else{
      assert.equal(await p.locator('.assessment-tile.wrong').count(),1);
      assert.equal(await p.locator(test.win+'.is-lit').count(),0);
     }
    }
   }
   const result=p.getByRole('region',{name:'测验成绩'});
   if(test.n===10){
    await pass(true);await result.waitFor();assert.match(await result.innerText(),/80%/);
    await p.getByRole('button',{name:'再测一次'}).tap();
   }
   await pass(false);
   await result.waitFor();assert.match(await result.innerText(),/100% · 获得 ★1/);
   assert.deepEqual(await result.locator('li span').allTextContents(),test.answers.split(''));
   await p.getByRole('button',{name:'继续学习',exact:true}).tap();
   await p.locator('.maptrack').waitFor();
   const before=p.locator('[data-map-move="-1"]'), after=p.locator('[data-map-move="1"]');
   for(let page=0;page<16&&await before.isEnabled();page++)await before.tap();
   const triple=p.locator('[data-node="'+(test.anchor||test.n)+'"] + [data-node="test-'+test.n+'"] + [data-node="'+(test.next||test.n+1)+'"]');
   for(let page=0;page<16&&!(await triple.count())&&await after.isEnabled();page++)await after.tap();
   assert.equal(await triple.count(),1,'both map neighbours in ' + test.n);
   assert.equal(await p.evaluate(n=>localStorage.getItem('wordharbor.assessment.test-'+n),test.n),'{"last":5,"best":5,"total":5}');
   await p.reload();
  }
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.41')).done),true);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS early tests: audio ended, 80 to 100, correct-only lights, route, independent progress and reload');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
