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
    if(!localStorage.getItem('test55-fixture')){
      for(let id=1;id<=56;id++)localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}');
      for(const id of [5,10,15,20,25,30,35,40,45,50])localStorage.setItem('wordharbor.assessment.test-'+id,'{"last":5,"best":5,"total":5}');
      localStorage.setItem('test55-fixture','ready');
    }
    const play=HTMLMediaElement.prototype.play;
    window.test55Audio=[];
    HTMLMediaElement.prototype.play=function(){
      const key=this.src.split('/').pop();
      test55Audio.push(key);
      return play.call(this);
    };
  });
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  assert.equal(await p.locator('#start').textContent(),'开始「测55」',
    'a previously completed profile must find the new final quiz via the map main control');
  await p.locator('#start').tap();
  assert.equal(await p.locator('.assessment-juice .assessment-cup').count(),1);
  const five=['妈','伞','飞','头','中'];
  const options=['十妈画木','伞爸十九','画飞妈禾','爸竹头贝','头竹中禾'];
  const cues=['mom-ma','umbrella-san','fly-fei','head-tou','middle-zhong'];
  async function answer(i,word){
    await p.getByText('0'+(i+1)+'/05',{exact:true}).waitFor();
    assert.deepEqual(await p.locator('[data-assessment-choice]').allTextContents(),options[i].split(''));
    await p.waitForFunction(k=>test55Audio.includes(k+'.mp3'),cues[i]);
    await p.getByRole('button',{name:word,exact:true}).tap();
  }
  for(const [i,word] of ['十',...five.slice(1)].entries())await answer(i,word);
  const results=p.getByRole('region',{name:'测验成绩'});
  await results.waitFor();assert.match(await results.innerText(),/80%/);
  await p.getByRole('button',{name:'再测一次'}).tap();
  for(const [i,word] of five.entries()){
    await answer(i,word);await p.locator('.assessment-pour').waitFor();
  }
  await results.waitFor();assert.match(await results.innerText(),/100% · 获得 ★1/);
  assert.deepEqual(await results.locator('li span').allTextContents(),five);
  assert.equal(await p.getByRole('region',{name:'识字小达人证书'}).count(),0);
  await p.getByRole('button',{name:'继续学习',exact:true}).tap();
  const last=p.locator('[data-node="55"] + [data-node="test-55"]');
  await last.waitFor();assert.match(await last.innerText(),/已测 100%/);
  await p.reload();
  assert.equal(await p.locator('#start').textContent(),'再玩一次');
  assert.equal(await p.evaluate(()=>localStorage.getItem('wordharbor.assessment.test-55')),'{"last":5,"best":5,"total":5}');
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS Test 55: completed-profile cold start, five offline prompts, 80→100 retry, no certificate, and replay fallback.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
