const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const c=await b.newContext({hasTouch:true,viewport:{width:960,height:540},offline:true}),p=await c.newPage();
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.setContent('<main style="position:absolute;inset:0;--u:1vw"><div id="flight"></div></main>');
  const asset=f=>path.resolve('app/assets',f);
  await p.addStyleTag({path:asset('fire.css')});
  for(const name of ['two.js','fireplay.js','fire.js'])await p.addScriptTag({path:asset(name)});
  await p.evaluate(()=>{window.rescued=[];window.done=false;window.victory=false;
   FireFlightView.mount(document.querySelector('#flight'),{art:FireArt,hidden:()=>false,cue:()=>{},rescue:n=>rescued.push(n),finish:()=>victory=true,next:()=>done=true});});
  const board=p.locator('#flight'),ready=(round,phase)=>p.locator('#flight[data-fire-round="'+round+'"][data-fire-state="'+phase+'"]');
  for(let n=0;n<4;n++){
    await ready(n,'collect').waitFor();
    if(process.env.TEST_SCREENSHOTS)await p.screenshot({path:process.env.TEST_SCREENSHOTS+'/flight-'+n+'.png'});
    await p.getByRole('button',{name:'收集水球'}).tap();await ready(n,'aim').waitFor();
    await p.getByRole('button',{name:'点动画火苗'}).tap();await ready(n,'drop').waitFor();
    await ready(n,'smoke').waitFor();assert.equal(await board.getAttribute('data-fire-rescued'),String(n+1));
  }
  await ready(3,'reward').waitFor();assert.equal(await p.evaluate(()=>victory),true);
  if(process.env.TEST_SCREENSHOTS)await p.screenshot({path:process.env.TEST_SCREENSHOTS+'/flight-win.png'});
  await p.waitForFunction(()=>done===true);
  assert.deepEqual(await p.evaluate(()=>rescued),[1,2,3,4]);assert.deepEqual(errors,[]);
  console.log('PASS Fire rescue: offline actual touch, four water-ball targets, smoke and auto advance');
 }finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
