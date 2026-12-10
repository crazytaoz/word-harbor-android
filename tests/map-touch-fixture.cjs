'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const host='https://wordharbor-map-local.test',entry=host+'/index.html';
const ROOT=path.resolve(__dirname,'../app/assets');
const {execFileSync}=require('node:child_process');
const FISH=fs.mkdtempSync(path.join(os.tmpdir(),'wordharbor-zhi-fish-'));
execFileSync('unzip',['-q',path.join(ROOT,'course-seed/main-r1.zip'),'-d',FISH]);
const fakeBridge={};
const fishFile=path.join(FISH,'lesson.json');
const fishRows=JSON.parse(fs.readFileSync(fishFile,'utf8')).lessons;
assert.equal(fishRows[0].id,59);
for(const dir of ['audio','images'])for(const name of fs.readdirSync(path.join(FISH,dir))) {
 const mime=dir==='audio'?'audio/mpeg':'image/png';
 fakeBridge[dir+'/'+name]='data:'+mime+';base64,'+fs.readFileSync(path.join(FISH,dir,name),'base64');
}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.mp3':'audio/mpeg','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
const packed={rows:JSON.stringify(fishRows),files:fakeBridge};
const allResults={last:5,best:5,total:5};
const pkey=id=>'wordharbor.lesson.'+id, akey=id=>'wordharbor.assessment.test-'+id;
function seed(count,readyFish=false,setup='main') {
 const done={high:4,done:true,started:true},values={'wordharbor.progress':4,'wordharbor.finished':true};
 for(let i=1;i<=count;i++)values[pkey(i)]=done;
 if(!readyFish&&count===58)values[pkey(59)]={high:1,started:true,done:false};
 for(let i=5;i<=55;i+=5)values[akey(i)]=i===20?{last:3,best:4,total:5}:allResults;
 if(setup==='legacy'){
   delete values[pkey(14)];
   values['wordharbor.progress']=2;
   values[pkey(10)]={high:3,done:false,started:true};
   values[pkey(9)]=done;
 }
 return values;
}
const configs={executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-gpu'],
 viewport:{width:960,height:540},hasTouch:true,offline:true,permissions:[]};
async function setup(context,fish,values,{staged=false,entryUrl=entry,readyTimeout=5000,stagedVoice=false}={}){
 const unexpected=[],errors=[];
 await context.route('**/*',async r=>{
  const u=new URL(r.request().url()),name=u.pathname.slice(1);
  if(u.origin!==host||r.request().method()!=='GET'||!name||
    !/^[a-zA-Z0-9._/-]+$/.test(name)||name.split('/').includes('..')){
   unexpected.push(r.request().url());await r.abort();return;
  }
  if(name==='favicon.ico'){await r.fulfill({status:404,body:''});return;}
  const file=path.join(ROOT,name),type=mime[path.extname(name)];
  if(!type||!fs.existsSync(file)){unexpected.push(name);await r.fulfill({status:404,body:''});return;}
  await r.fulfill({status:200,contentType:type,body:fs.readFileSync(file)});
 });
 await context.addInitScript(({fish,packed,values,staged,stagedVoice})=>{
    if(staged)window.__WORD_HARBOR_LOCAL_COURSE_STAGING__=true;
    if(stagedVoice)window.__WORD_HARBOR_LOCAL_COURSE_VOICE__=true;
    if(fish)window.WordHarborContent={lessons:()=>packed.rows,media:p=>packed.files[p]||''};
    if(values){
      for(const [k,v] of Object.entries(values))localStorage.setItem(k,JSON.stringify(v));
    }
 },{fish,packed,values,staged,stagedVoice});
 const page=await context.newPage();
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(entryUrl);
 try{await page.waitForFunction(()=>window.wordHarborReady===true,{}, {timeout:readyTimeout});}catch(e){throw Error(JSON.stringify({errors,unexpected})+' '+e.message);}
 return {page,unexpected,errors};
}
const assertTarget=(p,target)=>p.waitForFunction(target=>document.querySelector('.map-walker')?.dataset.target===String(target),target,{timeout:6000});
const get=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
async function goLast(p) {
 const next=p.getByRole('button',{name:'看后面的汉字'});
 for(let i=0;i<15&&await next.isEnabled();i++)await next.tap();
}
module.exports={entry,setup,seed,assertTarget,get,goLast,configs,pkey,akey,allResults,cleanup:()=>fs.rmSync(FISH,{recursive:true,force:true})};
