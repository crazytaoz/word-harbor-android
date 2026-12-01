const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const c=await browser.newContext({hasTouch:true,viewport:{width:1280,height:720},offline:true,reducedMotion:'reduce'}),p=await c.newPage();
  const issues=[],errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{
   for(const id of [1,2,3,4,5,7,8,9,10])if(!localStorage.getItem('wordharbor.lesson.'+id))localStorage.setItem('wordharbor.lesson.'+id,'{"high":4,"done":true,"started":true}');
   localStorage.setItem('wordharbor.muted','true');
  });
  const open=()=>p.goto(pathToFileURL(path.resolve('app/assets/index.html')).href);
  const scene=s=>p.locator('#stage[data-scene="'+s+'"]');
  async function measure(name,selector){
   const b=p.locator(selector);await b.waitFor();
   const before=await b.boundingBox();
   await p.mouse.move(before.x+before.width/2,before.y+before.height/2);
   await p.mouse.down();
   const after=await b.boundingBox();
   const offset=[Math.round(after.x-before.x),Math.round(after.y-before.y)];
   await p.mouse.move(8,710);await p.mouse.up();
   if(Math.abs(offset[0])>1||Math.abs(offset[1])>1)issues.push([name,...offset]);
   console.log(name,offset);
  }
  async function seed(id,high){await p.evaluate(([id,high])=>localStorage.setItem('wordharbor.lesson.'+id,JSON.stringify({high,started:true,done:false})),[id,high]);}
  async function openLesson(id,han){for(let i=0;i<3;i++){const q=p.getByRole('button',{name:'打开'+han+'字关卡',exact:true});if(await q.isVisible()){await q.tap();return;}await p.locator('[data-map-move="1"]').tap();}throw Error('map entry missing: '+id);}
  await open();
  await openLesson(9,'石');await scene('learn').waitFor();
  await measure('Stone hammer','[data-stone-hammer]');
  await seed(9,1);await open();await openLesson(9,'石');await scene('know').waitFor();
  await measure('Stone recognition','[data-stone-know]');
  await open();await openLesson(11,'人');await scene('learn').waitFor();
  await measure('Person right foot','[data-ren-foot="right"]');
  await measure('Person left foot','[data-ren-foot="left"]');
  await seed(11,1);await open();await openLesson(11,'人');await scene('know').waitFor();
  await measure('Person recognition','[data-ren-know]');
  assert.deepEqual(errs,[]);assert.deepEqual(issues,[],'pressed targets must not jump away from a finger');
  console.log('PASS Stone and Person: all five pressed target bounds stable');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
