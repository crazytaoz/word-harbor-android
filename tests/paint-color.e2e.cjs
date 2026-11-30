const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const c=await browser.newContext({hasTouch:true,viewport:{width:960,height:540},offline:true});
  const p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.setContent('<main id="easel" style="position:absolute;inset:0"></main>');
  for(const name of ['two','paintplay','paint'])await p.addScriptTag({path:path.resolve('app/assets',name+'.js')});
  await p.addStyleTag({path:path.resolve('app/assets/paint.css')});
  await p.evaluate(()=>{
   let t=1,token=0;const frames=new Map();
   window.requestAnimationFrame=f=>{frames.set(++token,f);return token;};window.cancelAnimationFrame=id=>frames.delete(id);
   window.advance=ms=>{for(let n=0;n<ms;n+=20){const batch=Array.from(frames.values());frames.clear();t+=20;batch.forEach(f=>f(t));}};
   window.events=[];window.sceneHidden=false;
   window.stop=PaintColor.mount(document.getElementById('easel'),{
    art:PaintArt.coloring,hidden:()=>window.sceneHidden,stroke:()=>events.push('fill'),
    finish:()=>events.push('finish'),next:()=>events.push('next')
   });
  });
  const scene=p.locator('#easel');
  const advance=ms=>p.evaluate(n=>window.advance(n),ms);
  const cdp=await c.newCDPSession(p);
  const control=(name,id)=>'[data-paint-'+name+'="'+id+'"]';
  async function tap(name,id){
   const xy=await p.locator(control(name,id)).evaluate(e=>{
    const z=e.getBoundingClientRect();
    for(const dy of [.5,.4,.6,.25,.75,.1,.9])for(const dx of [.5,.4,.6,.25,.75,.1,.9]){
     const x=Math.round(z.x+z.width*dx),y=Math.round(z.y+z.height*dy),top=document.elementFromPoint(x,y);
     if(top&&e.contains(top))return {x,y,id:0};
    }
    return null;
   });
   assert.ok(xy,'reach a visible part of '+id);
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[xy]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  assert.equal(await scene.locator('[data-paint-crayon]').count(),8);
  assert.equal(await scene.getAttribute('data-paint-subjects'),'0');
  await tap('region','bird-body');assert.deepEqual(await p.evaluate(()=>events),[]);
  await tap('crayon','yellow');assert.equal(await scene.locator(control('crayon','yellow')).getAttribute('aria-pressed'),'true');
  await tap('region','bird-body');assert.equal(await scene.locator(control('region','bird-body')).getAttribute('fill'),'#f4d86c');
  await tap('crayon','green');await tap('region','crop-ne');await tap('region','bird-body');
  assert.equal(await scene.locator(control('region','bird-body')).getAttribute('fill'),'#a8cc77');
  assert.equal(await scene.locator('[data-paint-confirm]').count(),0);
  await tap('crayon','violet');await tap('region','sprite-body');
  await tap('crayon','orange');await tap('region','face');
  assert.equal(await scene.getAttribute('data-paint-subjects'),'3');
  assert.equal(await scene.locator(control('region','hat')).getAttribute('fill'),'#fff9ef');
  if(process.env.PAINT_SHOT)await p.screenshot({path:process.env.PAINT_SHOT});
  await p.getByRole('button',{name:'完成这一幅画'}).tap();
  assert.equal(await scene.getAttribute('data-paint-phase'),'animate');
  await p.evaluate(()=>{window.sceneHidden=true;});await advance(8000);
  assert.equal(await scene.getAttribute('data-paint-phase'),'animate');
  await p.evaluate(()=>{window.sceneHidden=false;});await advance(3760);
  assert.equal(await scene.getAttribute('data-paint-phase'),'reward');
  assert.equal(await p.locator('[data-stage-star=learn]').textContent(),'★ +1');
  await advance(1200);await advance(1500);
  assert.deepEqual(await p.evaluate(()=>events),['fill','fill','fill','fill','fill','finish','next']);
  assert.deepEqual(errors,[]);
  console.log('PASS offline touch: crayon selection, shaped regions, repaint, earlier locked confirmation, animated cast and next once');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1);});
