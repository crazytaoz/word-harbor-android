const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync('app/assets/tenplay.js','utf8')+';globalThis.test=TenTraffic;',ctx);
const t=ctx.test;
const run=(s,n)=>{for(let i=0;i<n;i++)s=t.tick(s,80);return s;};
let s=t.initial();
for(const b of t.boards){
 const occupied=new Set();
 for(const v of b){
  for(let i=0;i<v.length;i++){
   const n=v.at+i,key=v.axis==='h'?n+',0':'0,'+n;
   assert(!occupied.has(key),'initial collision '+v.id);occupied.add(key);
  }
 }
 assert.equal(b.length,10);
}
s=t.choose(s,'cross-blue');assert.equal(s.blocked,'cross-blue');assert.equal(s.left.length,10);assert.equal(run(s,10).blocked,null);
const release=(s,order)=>{
 for(const id of order){const chosen=t.choose(s,id);assert.equal(chosen.phase,'moving',id);assert.equal(chosen.move,id);s=run(chosen,7);}
 return s;
};
s=release(s,['pink','dump','bus','bottom-blue','red','cross-blue','police','fire','yellow','ambulance']);
assert.equal(s.phase,'pan');s=run(s,16);assert.equal(s.board,1);assert.equal(s.left.length,10);
assert.equal(t.choose(s,'police').blocked,'police');assert.equal(t.choose(s,'tractor').blocked,'tractor');
s=release(s,['dump','bus','yellow','tractor','side-blue','tow','tank','red','bottom-blue','police']);
assert.equal(s.phase,'reveal');assert.equal(run(s,24).phase,'done');
s=release(t.initial(),['bottom-blue','red','cross-blue','police','pink','dump','bus','fire','yellow','ambulance']);
assert.equal(s.phase,'pan','one alternate valid order is also accepted');
console.log('PASS EP45: two original ten-car layouts, assembly constraints and at least two valid solving orders');
