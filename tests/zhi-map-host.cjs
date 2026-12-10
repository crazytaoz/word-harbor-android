'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assets=path.resolve(__dirname,'../app/assets');
const file=name=>fs.readFileSync(path.join(assets,name),'utf8');
const scripts=[...file('index.html').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
function boot({enable=true,fish=true,pi=false,zhi=false,pian=false,duo=false,da=false,zhan=false,zuo=false,test60=true,test65=null,marks=[]}={}){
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
 if(zhan)storage.set('wordharbor.lesson.66',done);
 if(zuo)storage.set('wordharbor.lesson.67',done);
 if(marks.length)storage.set('wordharbor.manual-lessons.v1',JSON.stringify(marks));
 if(test65!==null)storage.set('wordharbor.assessment.test-65',JSON.stringify(test65));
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
assert.match(afterDa,/id="start"[^>]*>开始「测65」/);
assert.equal((afterDa.match(/data-node="test-65"/g)||[]).length,1);
assert.match(afterDa,/data-assessment="test-65"/);
assert.doesNotMatch(afterDa,/data-lesson="66"/);
const badTest65=boot({pi:true,zhi:true,pian:true,duo:true,da:true,test65:{last:4,best:5,total:8}});
assert.match(badTest65,/data-target="test-65"/);

const prerequisites={pi:true,zhi:true,pian:true,duo:true};
const legal={last:0,best:0,total:5};
const completed65=boot({...prerequisites,da:true,test65:legal});
assert.match(completed65,/data-target="66"/);
assert.match(completed65,/id="start"[^>]*>继续学「站」/);
assert.match(completed65,/data-lesson="66"/);
assert.doesNotMatch(completed65,/test65-recorded passed/);
const manually=boot({...prerequisites,da:true,marks:['test-65']});
assert.match(manually,/data-target="66"/);
assert.match(manually,/data-lesson="66"/);
assert.doesNotMatch(manually,/test65-recorded/);
const stale=boot({...prerequisites,test65:legal,marks:['test-65',66]});
assert.match(stale,/data-target="65"/);
assert.doesNotMatch(stale,/data-lesson="66"/);
const afterZhan=boot({...prerequisites,da:true,zhan:true,test65:legal});
assert.match(afterZhan,/data-target="67"/);
assert.match(afterZhan,/id="start"[^>]*>继续学「坐」/);
assert.match(afterZhan,/data-lesson="67"/);
const afterManualZhan=boot({...prerequisites,da:true,test65:legal,marks:[66]});
assert.match(afterManualZhan,/data-target="67"/);
assert.match(afterManualZhan,/data-lesson="67"/);
const withoutZhan=boot({...prerequisites,da:true,test65:legal,marks:[67]});
assert.doesNotMatch(withoutZhan,/data-lesson="67"/);
const afterZuo=boot({...prerequisites,da:true,zhan:true,zuo:true,test65:legal});
assert.match(afterZuo,/data-target="68"/);
assert.match(afterZuo,/id="start"[^>]*disabled[^>]*>「开」尚未开放/);
assert.doesNotMatch(afterZuo,/data-lesson="68"/);
console.log('PASS ordinary map boot: old gates, eligible Test65, real/manual 站 route with prerequisite guard, earned/reversible 站 → 坐, inert 开.');
