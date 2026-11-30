const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync('app/assets/eightplay.js','utf8')+';globalThis.test=EightDress;',ctx);
const d=ctx.test;
const run=(s,n)=>{for(let i=0;i<n;i++)s=d.tick(s,80);return s;};
let s=d.initial();
assert.equal(s.phase,'pick');
for(const [step,opt] of [3,1,2,0].entries()){
 assert.equal(s.step,step);assert.equal(s.phase,'pick');
 assert.equal(d.choose(s,d.items[step].length),s);
 s=d.choose(s,opt);assert.equal(s.phase,'fit');
 assert.equal(d.choose(s,0),s);
 s=run(s,10);
}
assert.deepEqual(Array.from(s.selected),[3,1,2,0]);
assert.equal(s.phase,'shutter');
assert.equal(run(s,100),s);
s=d.shutter(s);
assert.equal(s.phase,'pose');
s=run(s,14);assert.equal(s.phase,'photo');
s=run(s,26);assert.equal(s.phase,'done');
console.log('PASS EP42 four categories, no invalid skips or extra touch, one shutter tap, then pose and photo.');
