'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assets=path.resolve(__dirname,'../app/assets');
const file=name=>fs.readFileSync(path.join(assets,name),'utf8');
const scripts=[...file('index.html').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
function boot({enable=true,fish=true,pi=false,zhi=false,pian=false,duo=false,da=false,test60=true}={}){
 const storage=new Map();
 for(let i=1;i<=59;i++)storage.set('wordharbor.lesson.'+i,JSON.stringify({done:true,started:true,high:4}));
 for(let i=5;i<=55;i+=5)storage.set('wordharbor.assessment.test-'+i,JSON.stringify({best:5,last:5}));
 const done=JSON.stringify({done:true,started:true,high:4});
 storage.set('wordharbor.lesson.60',done);
 if(test60)storage.set('wordharbor.assessment.test-60',JSON.stringify({best:5,last:4}));
 if(pi)storage.set('wordharbor.lesson.61',done);
 if(zhi)storage.set('wordharbor.lesson.62',done);
 if(pian)storage.set('wordharbor.lesson.63',done);
 if(duo)storage.set('wordharbor.lesson.64',done);
 if(da)storage.set('wordharbor.lesson.65',done);
 const shell={innerHTML:'',dataset:{},setAttribute(){},addEventListener(){},classList:{toggle(){}},
  querySelector(sel){return sel==='.map-walker'?{dataset:{target:'x'}}:null;}};
 const env={document:{getElementById(id){return id==='stage'?shell:null;},addEventListener(){}},
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}};
 env.window=env;vm.createContext(env);
 for(const name of scripts){
  let code=file(name);
  if(name==='bai-release.js')code=code.replace(/enabled:(?:true|false)/,'enabled:'+String(enable));
  if(name==='game.js'&&fish){
   const real=env.ContentPackView;
   env.ContentPackView={mount(...args){
    const base=real.mount(...args);
    return {...base,order:base.order.concat(59),lessons:[{
     id:59,han:'鱼',sound:'pack-main-yu-han',knowSounds:[],words:[],quiz:[],activity:'鱼跃龙门'
    }]};
   }};
  }
  vm.runInContext(code,env,{filename:name});
 }
 assert.equal(env.wordHarborReady,true);
 return shell.innerHTML;
}

const closed=boot();
assert.match(closed,/data-node="62"><span title="完成「皮」后解锁"[^>]*>只<small[^>]*>待解锁<\/small>/);
assert.doesNotMatch(closed,/data-lesson="62"/);
assert.match(closed,/data-target="61"/);
const missingTest=boot({pi:true,test60:false});
assert.match(missingTest,/data-target="test-60"/);
assert.doesNotMatch(missingTest,/data-lesson="6[12]"/);
assert.doesNotMatch(boot({fish:false}),/data-node="6[123]"/);
const open=boot({pi:true});
assert.match(open,/data-lesson="62"/);
assert.match(open,/data-target="62"/);
assert.doesNotMatch(open,/data-lesson="63"/);
const completed=boot({pi:true,zhi:true});
assert.match(completed,/data-lesson="62"[^>]*>只<small[^>]*>✓ 已学/);
assert.match(completed,/data-target="63"/);
assert.match(completed,/id="start"[^>]*>继续学「片」/);
assert.match(completed,/data-lesson="63"/);
const after=boot({pi:true,zhi:true,pian:true});
assert.match(after,/data-target="64"/);
assert.match(after,/id="start"[^>]*>继续学「多」/);
assert.match(after,/data-lesson="64"/);
const afterDuo=boot({pi:true,zhi:true,pian:true,duo:true});
assert.match(afterDuo,/data-target="65"/);
assert.match(afterDuo,/id="start"[^>]*>继续学「打」/);
assert.match(afterDuo,/data-lesson="65"/);
const afterDa=boot({pi:true,zhi:true,pian:true,duo:true,da:true});
assert.match(afterDa,/data-target="test-65"/);
assert.match(afterDa,/id="start"[^>]*disabled[^>]*>「测65」尚未开放/);
assert.doesNotMatch(afterDa,/data-assessment="test-65"|data-node="66"/);
console.log('PASS ordinary map boot: original gates, earned Pian/Duo/Da and inert Test65.');
