const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const play=vm.runInNewContext(fs.readFileSync('app/assets/mouthplay.js','utf8')+'\nMouthFeed');
let s=play.initial();
assert.equal(play.drop(s,0,3),s);
for(let r=0;r<3;r++){
 for(const slot of [2,0,1]){
  const start=s;
  s=play.drop(s,slot,(slot+r)%3);
  assert.notEqual(s,start);
  assert.equal(s.food,play.trays[r][slot]);
  assert.equal(s.phase,'react');
  assert.equal(play.drop(s,slot,0),s);
  s=play.advance(s);
 }
 assert.equal(s.phase,r===2?'done':'feed');
}
assert.equal(play.advance(s),s);
console.log('PASS: three exact trays and valid drag/drop state transitions');
