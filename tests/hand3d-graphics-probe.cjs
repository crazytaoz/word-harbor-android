/* Small protocol subset shared by Chromium 78 and current Chromium. No mock WebGL, no Internet. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {spawn,spawnSync}=require('node:child_process');
const {setTimeout:sleep}=require('node:timers/promises');

const origin='https://appassets.androidplatform.net', base=origin+'/assets/index.html';
const files={
  'index.html':'text/html; charset=utf-8',
  'preview.css':'text/css; charset=utf-8',
  'hand3d.js':'text/javascript; charset=utf-8',
  'vendor/three.js':'text/javascript; charset=utf-8',
  'vendor/three-r128.js':'text/javascript; charset=utf-8',
  'gestures/fist.svg':'image/svg+xml', 'gestures/victory.svg':'image/svg+xml',
  'gestures/palm.svg':'image/svg+xml', 'gestures/character.svg':'image/svg+xml'
};
const root=path.resolve(process.env.HAND3D_STAGED||'.local/staged-r150');
const output=process.env.TEST_SCREENSHOTS;
const revision=process.env.HAND3D_REVISION||'150';
const primary=process.env.HAND3D_PRIMARY_REVISION||'150';
const gl=process.env.HAND3D_GL||'auto';
const bin=process.env.CHROMIUM_BIN;
if(!bin||!['auto','webgl1','disabled'].includes(gl))throw Error('Set CHROMIUM_BIN and a valid HAND3D_GL.');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'hand3d-headless-'));
const legacy=process.env.LEGACY_CHROMIUM==='1';
const args=[
  '--headless','--remote-debugging-pipe','--user-data-dir='+profile,'--no-first-run',
  '--no-default-browser-check','--disable-background-networking','--disable-component-update',
  '--disable-sync','--disable-extensions','--disable-features=OptimizationHints,MediaRouter',
  '--host-resolver-rules=MAP * ~NOTFOUND','--force-device-scale-factor=1',
  '--window-size=960,540', '--force-prefers-reduced-motion',
  ...(process.env.CHROMIUM_ALLOW_NO_SANDBOX==='1'?['--no-sandbox']:[]),
  ...(gl==='disabled'?['--disable-webgl']:
    legacy?['--use-gl=swiftshader']:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']),
  'about:blank'
];
const child=spawn(bin,args,{stdio:['ignore','ignore','pipe','pipe','pipe']});
let browserStderr='',buffer='',id=0;
let failure=null;
const inflight=new Map(), calls=[],exceptions=[],messages=[],denied=[];
const timeout=setTimeout(()=>{ child.kill('SIGKILL'); },18000);
child.stderr.on('data',data=>{if(browserStderr.length<18000)browserStderr+=data.toString();});
child.stdio[3].on('error',error=>{failure=error;});
child.once('exit',(code,signal)=>{
  for(const wait of inflight.values())wait.reject(Error('Browser exited '+code+' '+signal));
  inflight.clear();
});
function send(method,params={},sessionId){
  return new Promise((resolve,reject)=>{
    const msg={id:++id,method,params};
    if(sessionId)msg.sessionId=sessionId;
    inflight.set(msg.id,{resolve,reject});
    child.stdio[3].write(JSON.stringify(msg)+'\0',err=>{if(err)reject(err);});
  });
}
child.stdio[4].setEncoding('utf8').on('data',chunk=>{
  buffer+=chunk;
  for(;;){
    const end=buffer.indexOf('\0');if(end<0)break;
    const raw=buffer.slice(0,end);buffer=buffer.slice(end+1);
    const m=JSON.parse(raw);
    if(m.id){
      const w=inflight.get(m.id);if(!w)continue;
      inflight.delete(m.id);
      if(m.error)w.reject(Error(m.error.message));else w.resolve(m.result);
    }else if(m.method==='Runtime.exceptionThrown')exceptions.push(m.params.exceptionDetails.text);
    else if(m.method==='Runtime.consoleAPICalled'&&['info','warning','error'].includes(m.params.type))
      messages.push(m.params.args.map(x=>x.value||x.description||'').join(' '));
    else if(m.method==='Fetch.requestPaused'){
      const req=m.params,u=new URL(req.request.url),key=u.pathname.replace(/^\/assets\//,'');
      const eligible=req.request.method==='GET'&&u.origin===origin&&!u.search&&u.pathname==='/assets/'+key&&
        Object.prototype.hasOwnProperty.call(files,key);
      if(!eligible)denied.push(u.href);else calls.push(key);
      const body=eligible?fs.readFileSync(path.join(root,key)).toString('base64'):'';
      const responseHeaders=[
        {name:'Content-Type',value:eligible?files[key]:'text/plain;charset=utf-8'},
        {name:'Cache-Control',value:'no-store'}
      ];
      send('Fetch.fulfillRequest',{requestId:req.requestId,responseCode:eligible?200:403,responseHeaders,body},m.sessionId)
        .catch(err=>{failure=err;});
    }
  }
});
async function main(){
  const build=await send('Browser.getVersion');
  if(legacy)assert.match(build.product,/^(HeadlessChrome|Chrome)\/78\./,'real Chromium 78 instead of changing its UA');
  assert.match(build.product,/(Chrome|Chromium)\//);
  const {targetId}=await send('Target.createTarget',{url:'about:blank'});
  const {sessionId:session}=await send('Target.attachToTarget',{targetId,flatten:true});
  const dev=(m,p={})=>send(m,p,session);
  await dev('Page.enable');
  await dev('Runtime.enable');
  await dev('Fetch.enable',{patterns:[{urlPattern:'*'}]});
  await dev('Emulation.setDeviceMetricsOverride',{width:960,height:540,deviceScaleFactor:1,mobile:false});
  const nav=await dev('Page.navigate',{url:base+(gl==='webgl1'?'#webgl1':'')});
  assert.equal(nav.errorText,undefined);
  async function evaluate(expression){
    const response=await dev('Runtime.evaluate',{expression,returnByValue:true});
    if(response.exceptionDetails)throw Error(JSON.stringify(response.exceptionDetails));
    return response.result.value;
  }
  let observed;
  for(let i=0;i<60&&!observed;i++){
    if(failure)throw failure;
    observed=await evaluate('window.wordHarborReady===true&&document.getElementById("stage").dataset.mode!=="loading"&&window.wordHarborGraphics()');
    if(!observed)await sleep(135);
  }
  assert.ok(observed,'App never loaded');
  assert.equal(await evaluate('window.isSecureContext'),true);
  assert.equal(await evaluate('location.origin'),origin);
  assert.equal(observed.primaryRevision,primary);
  assert.equal(observed.revision,revision);
  assert.deepEqual(denied,[]);
  if(primary==='150'&&revision==='128'){
    assert.ok(calls.includes('vendor/three-r128.js'),'Fallback must be fetched only from pinned assets');
    assert.ok(observed.attempts.some(a=>a.revision==='150'&&a.result==='shader-link-failed'),
      'Expected the measured r150 GLSL3-in-WebGL1 failure');
  }else assert.ok(!calls.includes('vendor/three-r128.js'),'Do not load r128 unless necessary');
  assert.deepEqual(exceptions,[]);
  for(const expected of ['index.html','preview.css','vendor/three.js','hand3d.js'])assert.ok(calls.includes(expected));
  console.log(JSON.stringify({browser:build.product,gl,observed,calls,denied,messages},null,2));
  if(gl==='disabled'){
    assert.equal(observed.mode,'flat');
    assert.ok(['context-unavailable','no-webgl-api'].includes(observed.reason),observed.reason);
    assert.equal(await evaluate("document.querySelectorAll('#scene svg').length"),1);
    assert.equal(await evaluate("document.querySelectorAll('#scene canvas').length"),0);
    console.log('PASS: graphics disabled in real browser gives 2D with zero WebGL canvas');
    return;
  }
  assert.equal(observed.mode,'3d');
  assert.equal(observed.reason,'first-frame-drawn');
  if(gl==='webgl1')assert.equal(observed.attempts.at(-1).kind,'webgl');
  assert.ok(observed.attempts.at(-1).caps.software,'expect SwiftShader for host results, not as proof of hardware');
  assert.ok(observed.frame.heroColors>=3&&observed.frame.drawCalls>0&&observed.frame.triangles>0);
  function screenshot(file){
    return dev('Page.captureScreenshot',{format:'png',fromSurface:true}).then(({data})=>fs.writeFileSync(file,Buffer.from(data,'base64')));
  }
  if(output)fs.mkdirSync(output,{recursive:true});
  const scene=path.join(profile,'scene.png'), hidden=path.join(profile,'hidden.png');
  await screenshot(scene);
  // Same DOM and viewport; only the WebGL canvas is hidden for the compositor control.
  await evaluate("document.querySelector('#scene canvas').style.visibility='hidden'");
  await sleep(120);
  await screenshot(hidden);
  const compare=spawnSync('python3',[
    '-c',
    `from PIL import Image
import sys
a,b=(Image.open(p).convert('RGB') for p in sys.argv[1:])
assert a.size==b.size and a.width>=640 and a.height>=360
x0,y0,x1,y1=(int(a.width*.38),int(a.height*.31),int(a.width*.62),int(a.height*.66))
changes={a.getpixel((x,y)) for x in range(x0,x1,2) for y in range(y0,y1,2) if sum(abs(c-d) for c,d in zip(a.getpixel((x,y)),b.getpixel((x,y))))>38}
changed=sum(sum(abs(c-d) for c,d in zip(a.getpixel((x,y)),b.getpixel((x,y))))>38 for x in range(x0,x1,2) for y in range(y0,y1,2))
print('composited character:',changed,'materially changed sample pixels,',len(changes),'colors')
assert changed>250 and len(changes)>25
`,scene,hidden
  ],{encoding:'utf8'});
  assert.equal(compare.status,0,compare.stdout+compare.stderr+String(compare.error||''));
  console.log(compare.stdout.trim());
  if(output){
    fs.copyFileSync(scene,path.join(output,'scene.png'));
    fs.copyFileSync(hidden,path.join(output,'canvas-hidden-control.png'));
  }
  await evaluate("document.querySelector('#scene canvas').style.visibility=''");
  // Screenshot excludes canvas-only readback success. Renderer loss is tested separately using
  // the real WEBGL_lose_context extension, not by faking a canvas or dispatching a DOM event.
  const lost=await evaluate(`(function(){
    var c=document.querySelector('#scene canvas');
    var gl=c.getContext('${observed.attempts.at(-1).kind}');
    var ext=gl.getExtension('WEBGL_lose_context');
    if(!ext)return false;
    ext.loseContext();return true;
  })()`);
  assert.ok(lost);
  for(let i=0;i<30;i++){
    if(await evaluate("document.getElementById('stage').dataset.renderReason")==='context-lost')break;
    await sleep(100);
  }
  assert.equal(await evaluate("document.getElementById('stage').dataset.renderReason"),'context-lost');
  assert.equal(await evaluate("document.querySelectorAll('#scene svg').length"),1);
  assert.equal(await evaluate("document.querySelectorAll('#scene canvas').length"),0);
  if(output)await screenshot(path.join(output,'real-context-loss-fallback.png'));
  assert.deepEqual(exceptions,[]);
  console.log('PASS: pinned bundle, GPU frame, visible compositor pixels, actual WebGL context loss');
}
main().catch(error=>{
  console.error(error,'\n',browserStderr,'\n',messages);process.exitCode=1;
}).finally(()=>{
  clearTimeout(timeout);
  child.kill('SIGTERM');
  child.once('close',()=>fs.rmSync(profile,{recursive:true,force:true}));
});
