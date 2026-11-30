const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const g=vm.runInNewContext(readFileSync('app/assets/twoplay.js','utf8')+'\nTwoCream');
const next=s=>{const phase=s.phase;for(let i=0;i<50&&s.phase===phase;i++)s=g.tick(s,40);return s;};
let s=g.initial();
for(const [i,color] of ['green','grape','strawberry'].entries()){
 assert.equal(g.view(s).order.flavor,color);
 for(let attempt=0;attempt<(i===2?2:1);attempt++){
  assert.equal(s.guest,i);
  assert.equal(s.stolen,i===2&&attempt===1);
  assert.strictEqual(g.push(s,'long'),s);assert.strictEqual(g.take(s),s);
  s=g.push(s,'short');assert.equal(s.phase,'upper');
  s=next(s);assert.equal(s.phase,'long');assert.strictEqual(g.push(s,'short'),s);
  s=g.push(s,'long');assert.equal(s.phase,'lower');
  s=next(s);assert.equal(s.phase,'pour');assert.strictEqual(g.take(s),s);
  s=next(s);assert.ok(g.view(s).hasCone);
  if(i===2&&!attempt){assert.equal(s.phase,'steal');assert.strictEqual(g.take(s),s);s=next(s);assert.equal(s.phase,'short');}
  else{assert.equal(s.phase,'serve');s=g.take(s);assert.equal(s.phase,'handoff');s=next(s);assert.equal(s.phase,'depart');s=next(s);if(i<2){assert.equal(s.phase,'arrive');s=next(s);}}
 }
}
assert.equal(s.phase,'finish');assert.equal(next(s).phase,'done');
console.log('PASS: short/long bars, three ordered customers, saucer steals exactly one correctly made cone, third retry then finish');
