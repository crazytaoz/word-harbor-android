const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const pump=vm.runInNewContext(fs.readFileSync('app/assets/qiplay.js','utf8')+'\nQiPump');
let p=pump.initial();
const run=(s,n)=>{for(let i=0;i<n;i++)s=pump.tick(s,32);return s;};
for(let car=0;car<2;car++){
 for(let tire=0;tire<2;tire++){
  assert.equal(p.car,car);assert.equal(p.tire,tire);
  p=pump.push(p);assert.equal(pump.view(p).pressure,1/3);
  p=pump.push(p);assert.equal(pump.view(p).pressure,2/3);
  p=pump.push(p);assert.equal(pump.view(p).pressure,1);
  assert.equal(p.filled[car],tire===0?1:3);
  assert.equal(p.phase,tire===0?'shift':'depart');
  assert.strictEqual(pump.push(p),p);
  assert.ok(pump.tick(p,60000).age<=64);
  p=run(p,tire===0?22:30);
 }
}
assert.equal(p.phase,'finish');assert.equal(p.filled.join(','),'3,3');
p=run(p,42);assert.equal(p.phase,'done');
console.log('PASS: Qi pump uses independent back/front tires, visible pressure steps, car change and one finish.');
