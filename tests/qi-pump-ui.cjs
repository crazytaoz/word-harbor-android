const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:960,height:540},hasTouch:true,offline:true});
  await p.setContent('<main id="garage" style="--u:9px;position:fixed;inset:0"></main>');
  for(const f of ['qi.js','qiplay.js'])await p.addScriptTag({path:path.resolve('app/assets',f)});
  await p.addStyleTag({path:path.resolve('app/assets/qi.css')});
  await p.evaluate(()=>{
   window.qa=[];
   QiPump.mount(document.getElementById('garage'),{hidden:()=>false,start:()=>qa.push('start'),filled:()=>qa.push('filled'),celebrate:()=>qa.push('celebrate'),next:()=>qa.push('next')});
   window.savedGarage=document.querySelector('.qi-garage');window.savedGauge=document.querySelector('[data-qi-gauge]');
   window.savedRear=document.querySelector('[data-qi-car="0"] [data-qi-wheel="0"]');
  });
  const g=p.locator('.qi-garage'), knob=p.locator('.qi-push');
  const rear=p.locator('[data-qi-car="0"] [data-qi-wheel="0"] [data-tire-round]');
  assert.equal(await g.getAttribute('data-tire'),'0');
  assert.equal(await rear.getAttribute('visibility'),'hidden');
  const gauge=p.locator('[data-qi-gauge]');
  const low=await gauge.getAttribute('transform');
  await knob.tap();
  assert.equal(await g.getAttribute('data-pressure'),'1');
  assert.notEqual(await gauge.getAttribute('transform'),low);
  await knob.tap();await knob.tap();
  assert.equal(await rear.getAttribute('visibility'),'visible');
  assert.equal(await g.getAttribute('data-filled'),'1');
  await p.locator('.qi-garage[data-tire="1"][data-phase="pump"]').waitFor();
  for(let i=0;i<3;i++)await knob.tap();
  await p.locator('.qi-garage[data-car="1"][data-phase="pump"]').waitFor();
  assert.equal(await g.getAttribute('data-filled'),'0');
  assert(await p.evaluate(()=>savedGarage===document.querySelector('.qi-garage')&&savedGauge===document.querySelector('[data-qi-gauge]')&&savedRear===document.querySelector('[data-qi-car="0"] [data-qi-wheel="0"]')));
  for(let t=0;t<2;t++){
    await p.locator('.qi-garage[data-tire="'+t+'"][data-phase="pump"]').waitFor();
    for(let i=0;i<3;i++)await knob.tap();
  }
  await p.waitForFunction(()=>qa.includes('next'));
  assert.deepEqual(await p.evaluate(()=>qa),['start','filled','filled','filled','filled','celebrate','next']);
  console.log('PASS: both cars, four inflated tires and changing gauge without removing the garage, gauge or tire nodes.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
