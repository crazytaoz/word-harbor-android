const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const g=vm.runInNewContext(readFileSync('app/assets/oxplay.js','utf8')+'\nOxPush');
const next=(s,held=false)=>{const phase=s.phase;for(let i=0;i<90&&s.phase===phase;i++)s=g.tick(s,40,held);return s;};
let s=g.initial();
assert.strictEqual(g.add(s),s);
for(let round=0;round<3;round++){
  s=next(s);assert.equal(s.phase,'ready');assert.equal(s.round,round);assert.equal(s.power,0);
  assert.strictEqual(g.add(s,NaN),s);
  if(round===1)s=next(s,true);
  else for(let i=0;i<5;i++)s=g.add(s);
  assert.equal(s.phase,'pushback');assert.equal(s.power,1);
  assert.strictEqual(g.add(s),s);
  s=next(s);
}
assert.equal(s.phase,'finish');assert.equal(g.beaten(s),3);
assert.equal(next(s).phase,'done');
console.log('PASS: three independent power bars, taps or maintainable hold, no carryover, single finish');
