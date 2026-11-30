const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const c=await browser.newContext({hasTouch:true,viewport:{width:960,height:540},offline:true});
  const p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.setContent('<main id="guard" style="position:absolute;inset:0"></main>');
  for(const name of ['two','bambooplay','bamboo'])await p.addScriptTag({path:path.resolve('app/assets',name+'.js')});
  await p.addStyleTag({path:path.resolve('app/assets/bamboo.css')});
  await p.evaluate(()=>{
   let t=1,token=0;const frames=new Map();
   window.requestAnimationFrame=f=>{frames.set(++token,f);return token;};window.cancelAnimationFrame=id=>frames.delete(id);
   window.advance=ms=>{for(let n=0;n<ms;n+=20){const batch=Array.from(frames.values());frames.clear();t+=20;batch.forEach(f=>f(t));}};
   window.events=[];window.guardHidden=false;
   window.stop=BambooGuard.mount(document.getElementById('guard'),{
    art:BambooArt,hidden:()=>window.guardHidden,hit:s=>events.push(s?'spark':'tap'),finish:()=>events.push('finish'),next:()=>events.push('next')
   });
  });
  const scene=p.locator('#guard'),pick=id=>p.locator('[data-bamboo-pick="'+id+'"]');
  const advance=ms=>p.evaluate(n=>window.advance(n),ms);
  await advance(1000);
  assert.equal(await scene.getAttribute('data-bamboo-phase'),'defend');
  assert.equal(await pick(0).count(),1);
  const x=await pick(0).elementHandle();
  await advance(300);
  assert.equal(await pick(0).evaluate((b,old)=>b===old,x),true);
  // Drag off the initial button; only short touches should score.
  const box=await pick(0).boundingBox(), cdp=await c.newCDPSession(p);
  const x0=box.x+box.width*.50,y0=box.y+box.height*.55;
  const finger=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:0}]});
  await finger('touchStart',x0,y0);await finger('touchMove',x0+60,y0-20);await finger('touchEnd');
  assert.equal(await scene.getAttribute('data-bamboo-hits'),'0');
  const before=await p.locator('progress').getAttribute('value');
  await p.evaluate(()=>{window.guardHidden=true;});await advance(16000);
  assert.equal(await p.locator('progress').getAttribute('value'),before);
  await p.evaluate(()=>{window.guardHidden=false;});await advance(17000);
  assert.equal(await scene.getAttribute('data-bamboo-phase'),'retry');
  await p.getByRole('button',{name:'再守一次'}).tap();
  assert.equal(await p.locator('[data-bamboo-hearts]').getAttribute('aria-label'),'还剩 4 颗爱心');
  const rounds=await p.evaluate(()=>BambooGuard.rounds);
  let t=0;
  for(const o of rounds){
   await advance(o.at+220-t);t=o.at+220;
   await pick(o.id).tap({position:{x:44,y:28}});
   assert.equal(await pick(o.id).count(),0);
   if(o.id===3)assert.equal(await scene.evaluate(el=>el.classList.contains('bamboo-special')),true);
  }
  await advance(48200-t);
  assert.equal(await scene.getAttribute('data-bamboo-phase'),'win');
  assert.equal(await p.getByRole('status').textContent(),'守住竹子啦！');
  await advance(1580);
  assert.deepEqual(await p.evaluate(()=>events.slice(-2)),['finish','next']);
  assert.equal(await p.evaluate(()=>events.filter(x=>x==='spark').length),3);
  assert.deepEqual(errors,[]);
  console.log('PASS offline touch: stable moving targets, no background timer, four-heart retry, paired glow, auto advance once');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
