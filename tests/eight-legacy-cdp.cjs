/* Tests the old engine itself rather than spoofing current Chromium's user agent. */
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const chrome=process.env.CHROMIUM_BIN;
 assert(chrome&&fs.existsSync(chrome),'Specify the actual old Chromium binary');
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'wordharbor-legacy-'));
 const proc=spawn(chrome,['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking',
   '--no-first-run','--host-resolver-rules=MAP * ~NOTFOUND','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
 let ws;
 try{
  const ready=path.join(profile,'DevToolsActivePort');
  for(let i=0;i<100&&!fs.existsSync(ready);i++)await sleep(100);
  const port=Number(fs.readFileSync(ready,'utf8').split('\n')[0]);
  const version=await (await fetch('http://127.0.0.1:'+port+'/json/version')).json();
  assert.match(version.Browser,/\/78\./);
  const targets=await (await fetch('http://127.0.0.1:'+port+'/json')).json();
  ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise((ok,fail)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',fail,{once:true});});
  let id=0;const calls=new Map();
  ws.addEventListener('message',m=>{const r=JSON.parse(m.data);if(!r.id||!calls.has(r.id))return;const {ok,fail}=calls.get(r.id);calls.delete(r.id);if(r.error)fail(Error(r.error.message));else ok(r.result);});
  const c=(method,params={})=>new Promise((ok,fail)=>{const n=++id;calls.set(n,{ok,fail});ws.send(JSON.stringify({id:n,method,params}));});
  const js=async expression=>{const r=await c('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
  async function until(expression){
   for(let i=0;i<110;i++){if(await js(expression))return;await sleep(100);}
   throw Error('Timed out: '+expression);
  }
  async function tap(selector){
   const s=JSON.stringify(selector);
   await until('document.querySelector('+s+')&&!document.querySelector('+s+').disabled');
   const [x,y]=await js('(()=>{const r=document.querySelector('+s+').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];})()');
   await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:0}]});
   await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  await c('Page.enable');await c('Emulation.setDeviceMetricsOverride',{width:960,height:540,deviceScaleFactor:1,mobile:false});
  await c('Page.addScriptToEvaluateOnNewDocument',{source:"try{localStorage.setItem('wordharbor.muted','true');for(const i of [1,...Array.from({length:28},(_,j)=>14+j)])localStorage.setItem('wordharbor.lesson.'+i,'{\"high\":4,\"done\":true,\"started\":true}');}catch(e){}"});
  await c('Page.navigate',{url:pathToFileURL(path.resolve('app/assets/index.html')).href});
  await until('window.wordHarborReady===true');
  assert.equal(await js("CSS.supports('inset','0px')"),false);
  await tap('#start');await until("document.getElementById('eight-dress')&&document.getElementById('eight-dress').dataset.eightPhase==='pick'");
  const size=await js("(()=>{const el=document.getElementById('eight-dress'),a=el.getBoundingClientRect(),b=el.parentNode.getBoundingClientRect();return [a.width,a.height,b.width,b.height];})()");
  assert(size[0]>800&&size[1]>400&&size[0]===size[2]&&size[1]===size[3],JSON.stringify(size));
  for(const [k,index] of [3,1,2,0].entries())await tap("#eight-dress[data-eight-category='"+k+"'][data-eight-phase='pick'] [data-eight-item='"+index+"']");
  await until("!!document.querySelector('[data-eight-shutter]')");
  await tap('[data-eight-shutter]');
  await until("!!document.querySelector('.eight-photo')");
  console.log('PASS real Chromium 78: inset unsupported, Eight mount covers viewport, four configuration taps and shutter/photo work.');
 }finally{if(ws)ws.close();proc.kill();await sleep(350);fs.rmSync(profile,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exitCode=1;});
