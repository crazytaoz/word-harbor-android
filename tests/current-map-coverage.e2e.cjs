const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 try{
  const c=await browser.newContext({viewport:{width:960,height:540},hasTouch:true,offline:true}),p=await c.newPage();
  const errors=[],network=[];
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('request',r=>{if(!r.url().startsWith('file:'))network.push(r.url());});
  await p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const old=p.getByRole('button',{name:'看前面的汉字'}),next=p.getByRole('button',{name:'看后面的汉字'});
  for(let i=0;i<12&&await old.isEnabled();i++)await old.tap();
  assert.equal(await old.isEnabled(),false);
  const ids=new Map(),route=new Map();
  for(let i=0;i<12;i++){
   for(const [id,aria] of await p.locator('.maptrack [data-node]').evaluateAll(nodes=>nodes.filter(n=>/^\d+$/.test(n.dataset.node)).map(n=>[Number(n.dataset.node),n.firstElementChild.getAttribute('aria-label')])))route.set(id,aria);
   for(const [id,aria] of await p.locator('.maptrack button[data-lesson]').evaluateAll(nodes=>nodes.map(n=>[Number(n.dataset.lesson),n.getAttribute('aria-label')])))ids.set(id,aria);
   if(!await next.isEnabled())break;await next.tap();
  }
  assert.equal(await next.isEnabled(),false);
  const expected=Array.from({length:53},(_,i)=>i+1).concat([54,55]);
  assert.deepEqual([...ids.keys()].sort((a,b)=>a-b),expected);
  assert.deepEqual([...route.keys()].slice(0,10),[1,2,3,4,6,5,7,8,10,9]);
  assert.deepEqual([6,43,44,48].map(id=>route.get(id)),['打开月字关卡','打开九字关卡','打开小字关卡','打开禾字关卡']);
  assert.equal(ids.get(7),'打开风字关卡');assert.equal(ids.get(28),'打开土字关卡');assert.equal(ids.get(44),'打开小字关卡');
  assert.deepEqual([...route.keys()].slice(-6),[51,52,53,50,54,55]);
  assert.equal(ids.get(54),'打开头字关卡');assert.equal(ids.get(55),'打开中字关卡');assert.equal(ids.get(52),'打开妈字关卡');assert.equal(ids.get(53),'打开伞字关卡');
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS offline map: every original playable ID preserved, 55 stable IDs playable in the recorded order; Wind stays at ID 7');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
