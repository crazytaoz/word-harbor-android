const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const k=vm.runInNewContext(fs.readFileSync('app/assets/small-run.js','utf8')+'\nSmallRun');
const step=(s,n)=>{for(let i=0;i<n;i++)s=k.tick(s,50);return s;};
assert.equal(k.tick(k.initial(),50).phase,'ready');
let s=k.shrink(k.initial());s=step(s,43);assert.equal(s.phase,'retry');assert.equal(s.hearts,4);
s=k.shrink(s);assert.equal(s.hearts,4);
for(let i=0;i<5;i++){
 assert.equal(s.stage,i);
 s=step(s,27);assert(k.proximity(s));
 s=k.shrink(s);assert(k.small(s));
 s=step(s,16);assert.equal(s.phase,'passed');
 s=step(s,10);assert.equal(s.phase,i===4?'done':'run');
}
assert.strictEqual(k.tick(s,60),s);assert.strictEqual(k.shrink(s),s);
console.log('PASS Small kitchen: 5 obstacles, timed shrink, missed pass consumes a heart, cup into car, no change after completion.');
