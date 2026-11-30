const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const g=vm.runInNewContext(readFileSync('app/assets/threeplay.js','utf8')+'\nThreeJump');
const next=s=>{const phase=s.phase;for(let i=0;i<65&&s.phase===phase;i++)s=g.tick(s,40);return s;};
let s=g.initial();
for(const [i,prize] of ['red','blue','repair'].entries()){
 for(let j=0;j<3;j++){
  assert.equal(g.view(s).from,2-j);
  assert.equal(g.view(s).done,3*i+j);
  assert.equal(g.view(s).trio,i===2);
  s=g.leap(s);assert.equal(s.phase,'jump');assert.strictEqual(g.leap(s),s);
  s=next(s);
 }
 assert.equal(s.phase,prize);assert.strictEqual(g.leap(s),s);
 s=next(s);
}
assert.equal(s.phase,'finish');assert.equal(g.view(s).parts,3);assert.equal(g.view(s).done,9);
assert.equal(next(s).phase,'done');
console.log('PASS: three stable groups, bottom/middle/top, red then blue then repair, three glowing parts then finish');
