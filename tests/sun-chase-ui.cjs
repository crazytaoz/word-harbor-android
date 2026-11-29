const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try {
  const p=await browser.newPage({viewport:{width:960,height:540},hasTouch:true,offline:true});
  await p.setContent('<main id="chase" style="--u:9px;position:fixed;inset:0"></main>');
  for(const f of ['sun.js','sunplay.js'])await p.addScriptTag({path:path.resolve('app/assets',f)});
  await p.addStyleTag({path:path.resolve('app/assets/sun.css')});
  await p.evaluate(()=>{
    let queue=new Map(),now=0,seq=0;
    window.requestAnimationFrame=fn=>{queue.set(++seq,fn);return seq;};
    window.cancelAnimationFrame=id=>queue.delete(id);
    window.frames=(count,delta=16)=>{for(let i=0;i<count;i++){const pending=queue;queue=new Map();now+=delta;pending.forEach(fn=>fn(now));}};
    window.calls=[0,0,0];window.hiddenForGame=false;
    window.removeChase=SunChase.mount(document.getElementById('chase'),{
      start:()=>calls[0]++,celebrate:()=>calls[1]++,next:()=>calls[2]++,hidden:()=>hiddenForGame
    });
  });
  const button=p.getByRole('button',{name:'点日字让太阳往前跑',exact:true});
  const bar=p.getByRole('progressbar');
  const run=n=>p.evaluate(n=>frames(n),n);
  const action=()=>p.locator('.sun-canyon').getAttribute('data-action');
  const percent=()=>bar.getAttribute('aria-valuenow');
  const calls=()=>p.evaluate(()=>window.calls);
  assert.equal(await p.getByRole('status').textContent(),'点右边的「日」，帮太阳往前跑。');
  assert.equal(await action(),'ready');
  await run(37);
  assert.equal(await percent(),'0');
  await button.tap();
  await run(102);
  assert.equal(await action(),'chase');
  assert.equal(await percent(),'10');
  assert.deepEqual(await calls(),[1,0,0]);
  await p.evaluate(()=>{window.hiddenForGame=true;});
  await run(1200);
  assert.equal(await percent(),'10');
  await p.evaluate(()=>{window.hiddenForGame=false;});
  await button.tap();
  const glow=p.locator('[data-sun-layer=glow]');
  assert.equal(await glow.getAttribute('opacity'),'1');
  assert.deepEqual(await calls(),[1,0,0]);
  await run(1000);
  assert.equal(await action(),'done');
  assert.equal(await percent(),'100');
  assert.equal(await button.isDisabled(),true);
  assert.deepEqual(await calls(),[1,1,1]);
  await p.evaluate(()=>removeChase());
  await run(100);
  assert.deepEqual(await calls(),[1,1,1]);
  console.log('PASS: stationary Sun tap, hidden-frame pause, boost, finish, path to the next scene once');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
