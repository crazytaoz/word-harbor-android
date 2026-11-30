const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const context=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true});
  const p=await context.newPage(),err=[],network=[];
  p.on('pageerror',e=>err.push(e.message));
  p.on('request',r=>{if(!r.url().startsWith('file:'))network.push(r.url());});
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const old=p.getByRole('button',{name:'看前面的汉字'}),next=p.getByRole('button',{name:'看后面的汉字'});
  for(let i=0;i<12&&await old.isEnabled();i++)await old.tap();
  assert.equal(await old.isEnabled(),false);
  const ids=new Set();
  for(let i=0;i<12;i++){
   for(const id of await p.locator('.maptrack button[data-lesson]').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.lesson))))ids.add(id);
   if(!await next.isEnabled())break;
   await next.tap();
  }
  assert.equal(await next.isEnabled(),false);
  const expected=[1,...Array.from({length:14},(_,i)=>14+i),...Array.from({length:14},(_,i)=>29+i),45];
  assert.deepEqual([...ids].sort((a,b)=>a-b),expected);
  assert.deepEqual(err,[]);assert.deepEqual(network,[]);
  console.log('PASS preview map has exactly 30 playable entries; previous 25 plus 口、六、木、八、十.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
