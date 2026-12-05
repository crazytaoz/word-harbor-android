'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const packRow=(id,han,cue,pinyin)=>({
  id,position:id,han,template:'picture-word-v1',cover:'images/test.png',
  read:[{word:han,pinyin,audio:'audio/pack-main-'+cue+'.mp3'}],
  quiz:[{audio:'audio/pack-main-'+cue+'.mp3',tiles:[han,'口','手','目']}],
  strokes:[[[60,125],[145,125],[230,125]]]
});
const first=packRow(59,'晶','jing','jīng'),second=packRow(60,'森','sen','sēn');
const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/w8AAgIB/UG1eKcAAAAASUVORK5CYII=';
const audio='data:audio/mpeg;base64,'+fs.readFileSync('app/assets/audio/mu.mp3').toString('base64');
const app=pathToFileURL(path.resolve('app/assets/index.html')).href;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',
    args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  try{
    async function open(data,firstDone=false){
      const ctx=await browser.newContext({hasTouch:true,viewport:{width:960,height:540},offline:true});
      const p=await ctx.newPage(), net=[],errors=[];
      p.on('request',r=>{if(/^https?:/.test(r.url()))net.push(r.url());});
      p.on('pageerror',r=>errors.push(r.message));
      await p.addInitScript(({data,firstDone,png,audio})=>{
        localStorage.setItem('wordharbor.lesson.50','{"high":4,"done":true,"started":true}');
        if(firstDone)localStorage.setItem('wordharbor.lesson.59','{"high":4,"done":true,"started":true}');
        window.packCalls=[];
        window.WordHarborContent={lessons(){return JSON.stringify(data);},media(name){
          packCalls.push(name);
          return name==='images/test.png'?png:
             /^audio\/pack-main-(jing|sen)\.mp3$/.test(name)?audio:'';
        }};
        window.WordHarborReading={settings(){},cancel(){},start(ticket){window.startedTicket=ticket;},
          prompt(ticket,word,cue){window.scoring=[ticket,word,cue];}};
        const play=HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play=function(){
          if(this.src.startsWith('data:audio'))window.playedPack=true;
          return play.apply(this,arguments);
        };
      },{data,firstDone,png,audio});
      await p.goto(app);
      return {ctx,p,net,errors};
    }
    const a=await open([first]), p=a.p;
    await p.evaluate(()=>window.wordHarborReading(0,'enabled'));
    const next=p.getByRole('button',{name:'看后面的汉字',exact:true});
    const newWord=p.getByRole('button',{name:'打开晶字关卡',exact:true});
    for(let i=0;i<12&&!(await newWord.count())&&await next.isEnabled();i++)await next.tap();
    assert.equal(await newWord.count(),1);
    assert.equal(await p.locator('.maptrack [data-node="59"]').count(),1);
    await newWord.tap();
    await p.getByRole('heading',{name:'晶',exact:true}).waitFor();
    assert.ok((await p.locator('.pack-card img').getAttribute('src')).startsWith('data:image/png'));
    await p.getByRole('button',{name:'认一认',exact:true}).tap();
    await p.getByRole('heading',{name:'认识「晶」',exact:true}).waitFor();
    await p.getByRole('button',{name:'开始跟读',exact:true}).tap();
    await p.waitForFunction(()=>window.scoring&&window.scoring[1]==='晶');
    assert.equal(await p.evaluate(()=>window.scoring[2]),'pack-main-jing');
    const ticket=await p.evaluate(()=>window.scoring[0]);
    await p.evaluate(k=>{window.wordHarborReading(k,'guard');window.wordHarborReading(k,'armed');},ticket);
    assert.equal(await p.evaluate(()=>window.startedTicket),ticket);
    await p.evaluate(k=>{window.wordHarborReading(k,'recording');window.wordHarborReading(k,'match');},ticket);
    await p.getByText('读得真棒！',{exact:false}).waitFor();
    await p.getByRole('heading',{name:'听音选字'}).waitFor();
    await p.getByRole('button',{name:'听题目',exact:true}).tap();
    assert.equal(await p.evaluate(()=>window.playedPack),true);
    await p.getByRole('button',{name:'晶',exact:true}).tap();
    await p.locator('#trace').waitFor();
    assert.equal(await p.locator('#stage').getAttribute('data-lesson'),'59');
    assert.deepEqual(a.net,[]);assert.deepEqual(a.errors,[]);
    const b=await open([first,second],true), q=b.p;
    const advance=q.getByRole('button',{name:'看后面的汉字',exact:true});
    for(let i=0;i<12&&await advance.isEnabled();i++)await advance.tap();
    assert.equal(await q.getByRole('button',{name:'打开森字关卡',exact:true}).count(),1);
    assert.match(await q.getByRole('button',{name:'打开晶字关卡',exact:true}).textContent(),/已学/);
    assert.deepEqual(b.net,[]);assert.deepEqual(b.errors,[]);
    const bad=await open([{...first,id:50}],true);
    assert.equal(await bad.p.evaluate(()=>document.querySelector('.kicker').textContent.includes('/ 58')),true);
    assert.deepEqual(bad.net,[]);assert.deepEqual(bad.errors,[]);
    console.log('PASS real offline map mounts authenticated projection: new pack learning/read/quiz/write, old IDs/progress, later pack, reject collision; native bridge mocked.');
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1);});
