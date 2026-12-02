'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 try{
  const c=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true}),p=await c.newPage();
  const url=pathToFileURL(path.resolve('app/assets/index.html')).href;
  const errors=[],network=[],cues=[];
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('request',r=>{if(!r.url().startsWith('file:'))network.push(r.url());});
  await c.exposeFunction('recordAssessmentCue',src=>cues.push(new URL(src).pathname.split('/').pop()));
  await c.addInitScript(()=>{
   const real=window.Audio;
   window.Audio=function(src){const a=new real(src);a.addEventListener('playing',()=>window.recordAssessmentCue(a.src));return a;};
   if(!localStorage.getItem('wordharbor.lesson.1'))localStorage.setItem('wordharbor.lesson.1',JSON.stringify({started:true,high:4,done:true}));
   if(!localStorage.getItem('wordharbor.lesson.14'))localStorage.setItem('wordharbor.lesson.14',JSON.stringify({started:true,high:2,done:false}));
  });
  await p.goto(url);
  const old=p.getByRole('button',{name:'看前面的汉字'}),entry=p.getByRole('button',{name:'打开测5摸底测验'});
  for(let i=0;i<12&&await old.isEnabled();i++)await old.tap();
  assert.equal(await old.isEnabled(),false);
  assert.deepEqual(await p.locator('.maptrack > i').evaluateAll(nodes=>nodes.map(n=>n.dataset.node)),
   ['1','2','3','4','6','test-5','5']);
  await entry.tap();
  let elapsed=0;
  while(!cues.includes('mouth-kou.mp3')&&elapsed<3500){await p.waitForTimeout(100);elapsed+=100;}
  assert.ok(cues.includes('mouth-kou.mp3'),'initial question should actually play offline');
  await p.getByRole('button',{name:'再听一遍'}).tap();
  async function tryQuiz(wrongFirst){
   for(const [i,tile] of ['口','云','山','水','月'].entries()){
    const progress='0'+(i+1)+'/05';
    await p.getByText(progress,{exact:true}).waitFor();
    assert.equal(await p.locator('.assessment-tile:not(:disabled)').count(),4);
    await p.getByRole('button',{name:i===0&&wrongFirst?'火':tile,exact:true}).tap();
    assert.equal(await p.locator('.assessment-tile:not(:disabled)').count(),0);
    assert.equal(await p.locator('.assessment-pour').count(),i===0&&wrongFirst?0:1);
   }
   await p.getByRole('region',{name:'测验成绩'}).waitFor();
  }
  await tryQuiz(true);
  assert.ok((await p.locator('.assessment-result').innerText()).includes('80%'));
  assert.equal(await p.getByLabel('答错',{exact:true}).count(),1);
  await p.getByRole('button',{name:'再测一次'}).tap();
  await tryQuiz(false);
  assert.ok((await p.locator('.assessment-result').innerText()).includes('100%'));
  await p.getByRole('button',{name:'继续学习',exact:true}).tap();
  await p.getByRole('region',{name:'识字小达人证书'}).waitFor();
  await p.getByRole('button',{name:'继续学习',exact:true}).tap();
  await p.locator('#stage[data-lesson="5"]').waitFor();
  assert.equal(await p.evaluate(()=>localStorage.getItem('wordharbor.assessment.test-5')),'{"last":5,"best":5,"total":5}');
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('wordharbor.lesson.14'))),{started:true,high:2,done:false});
  await p.reload();
  for(let i=0;i<12&&await old.isEnabled();i++)await old.tap();
  assert.ok((await entry.innerText()).includes('已测 100%'));
  assert.ok((await p.locator('.mapcard').innerText()).includes('1 / 51'));
  const forward=p.getByRole('button',{name:'看后面的汉字'});
  const space=p.getByRole('button',{name:'打开测45摸底测验'});
  const recorded=[
   ['木',['足','车','女','木']],['八',['八','六','五','刀']],['九',['牙','七','九','五']],
   ['小',['七','牙','车','小']],['十',['九','木','小','十']]
  ];
  assert.equal(await p.getByRole('button',{name:'打开测50摸底测验'}).count(),0);
  for(let i=0;i<15&&!(await space.count())&&await forward.isEnabled();i++)await forward.tap();
  await space.tap();
  assert.equal(await p.locator('.assessment-library .assessment-world').count(),1);
  await p.getByRole('button',{name:'再听一遍'}).tap();
  for(const [i,[word,choices]] of recorded.entries()){
   await p.getByText('0'+(i+1)+'/05',{exact:true}).waitFor();
   assert.deepEqual(await p.locator('[data-assessment-choice]').allTextContents(),choices);
   await p.getByRole('button',{name:word,exact:true}).tap();
   assert.equal(await p.locator('.assessment-library-match .al-check').count(),1);
   assert.equal(await p.locator('.assessment-tile-hidden').count(),3);
   assert.equal(await p.locator('.assessment-pour').count(),0);
  }
  await p.getByRole('region',{name:'测验成绩'}).waitFor();
  assert.ok(cues.includes('wood-mu.mp3'));
  assert.ok((await p.locator('.assessment-result').innerText()).includes('100% · 获得 ★1'));
  await p.getByRole('button',{name:'继续学习',exact:true}).tap();
  await p.getByRole('button',{name:'打开贝字关卡'}).waitFor();
  assert.equal(await p.getByRole('region',{name:'识字小达人证书'}).count(),0);
  assert.equal(await p.evaluate(()=>localStorage.getItem('wordharbor.assessment.test-45')),'{"last":5,"best":5,"total":5}');
  assert.equal(await p.evaluate(()=>localStorage.getItem('wordharbor.assessment.test-5')),'{"last":5,"best":5,"total":5}');
  assert.ok((await p.locator('.mapcard').innerText()).includes('1 / 51'));
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS offline touch: both recorded assessments, 5 questions each, audio, scoring, independent persistence, certificate only in 测5, next map/Bay, and no network');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
