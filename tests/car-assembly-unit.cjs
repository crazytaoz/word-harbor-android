const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const p=vm.runInNewContext(fs.readFileSync('app/assets/carplay.js','utf8')+'\nCarAssembly');
const d=Array.from({length:10},(_,i)=>({tx:34*i,ty:i%2*50,radius:22}));
let s=p.initial();
A.equal(p.fit(s,-1,0,0,d),s);A.equal(p.fit(s,0,44,50,d),s);
for(let i=9;i>=0;i--){
 s=p.fit(s,i,d[i].tx+10,d[i].ty+8,d);
 A.equal(p.placed(s,i),true);
 A.equal(p.fit(s,i,d[i].tx,d[i].ty,d),s);
}
A.equal(s.phase,'cheer');
for(let i=0;i<17;i++)s=p.tick(s,80);
A.equal(s.phase,'done');
console.log('PASS Car assembly: 10 independent pieces, mismatched drop and repeats rejected, automatic celebration');
