const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const k=vm.runInNewContext(readFileSync('app/assets/knifeplay.js','utf8')+'\nKnifeScan');
for(const order of [[0,1,2,3],[3,0,2,1]]){
 let s=k.initial();
 assert.strictEqual(k.collect(s),s);
 s=k.move(s,1100,1050,true);assert.equal(s.mask,0);
 for(const [n,i] of order.entries()){
  const p=k.spots[i];
  s=k.move(s,p.x,p.y);
  assert.equal(k.active(s),i);
  s=k.collect(s);assert.equal(k.count(s.mask),n+1);assert.equal(s.last,i);
  assert.strictEqual(k.collect(s),s);
 }
 assert.equal(s.phase,'celebrate');for(let i=0;i<54;i++)s=k.tick(s,33);assert.equal(s.phase,'done');
}
console.log('PASS: four scanner regions exactly once, flexible order, outside move and clean finish');
