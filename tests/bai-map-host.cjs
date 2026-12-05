'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assets=path.resolve(__dirname,'../app/assets');
const file=name=>fs.readFileSync(path.join(assets,name),'utf8');
const scripts=[...file('index.html').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
function boot({enable,fish,complete}){
 const storage=new Map();
 for(let i=1;i<=59;i++)storage.set('wordharbor.lesson.'+i,JSON.stringify({done:true,started:true,high:4}));
 for(let i=5;i<=55;i+=5)storage.set('wordharbor.assessment.test-'+i,JSON.stringify({best:5,last:5}));
 if(complete)storage.set('wordharbor.lesson.60',JSON.stringify({done:true,started:true,high:4}));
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
assert(!boot({enable:false,fish:true,complete:true}).includes('data-node="test-60"'));
assert(!boot({enable:true,fish:false,complete:true}).includes('data-node="test-60"'));
let map=boot({enable:true,fish:true,complete:false});
assert(map.includes('data-node="60"')&&map.includes('data-node="test-60"'));
assert(/disabled data-assessment="test-60"/.test(map));
map=boot({enable:true,fish:true,complete:true});
assert(map.includes('开始「测60」')&&!/disabled data-assessment="test-60"/.test(map));
console.log('PASS actual map boot: default gate off, signed Fish prerequisite, Test 60 hidden/open state and recommendation');
