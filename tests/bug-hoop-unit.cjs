const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const g=vm.runInNewContext(fs.readFileSync('app/assets/bugplay.js','utf8')+'\nHoopPlay');
let s=g.initial();
assert.equal(g.suggestion(s),0);
for(const bad of [-1,4,.5,null])assert.strictEqual(g.boost(s,bad),s);
assert.strictEqual(g.boost(s,1,NaN),s);
assert.strictEqual(g.boost(s,0,-1),s);
s=g.boost(s,0,.65);s=g.boost(s,2,500);s=g.boost(s,2,.5);s=g.boost(s,1);
assert.deepEqual([...s.steps],[.65,1,1.5,0]);
assert.equal(s.focus,1);assert.equal(g.complete(s),0);
for(const i of [2,0,1,3]){
 for(let j=0;j<6;j++)s=g.boost(s,i);
 assert.equal(s.steps[i],g.cap);
 assert.strictEqual(g.boost(s,i),s);
}
assert.equal(s.phase,'cheer');assert.equal(g.complete(s),4);
for(let i=0;i<32;i++)s=g.tick(s,40);
assert.equal(s.phase,'done');assert.equal(g.suggestion(s),-1);
console.log('PASS: all four independent hoops, bounded boost, partial progress persists, one finish');
