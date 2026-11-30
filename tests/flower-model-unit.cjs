const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const g=vm.runInNewContext(fs.readFileSync('app/assets/flowerplay.js','utf8')+'\nFlowerGrow');
let p=g.initial();
const run=(s,n)=>{for(let i=0;i<n;i++)s=g.tick(s,32);return s;};
assert.equal(g.tint.join(','),'blue,rose,blue');
assert.equal(g.patches.length,6);
assert.equal(g.blooms.length,5);
assert.equal(g.water(p,0,0).mask,0);
for(let r=0;r<3;r++){
 assert.equal(p.phase,'water');assert.equal(p.round,r);assert.equal(p.mask,0);
 assert.strictEqual(g.open(p,.34,.26),p);
 for(const {x,y} of g.patches)p=g.water(p,x,y);
 assert.equal(p.phase,r===2?'blossom-ready':'between');
 assert.equal(p.mask,63);
 assert.equal(g.tick(p,50000).progress,72);
 p=run(p,28);
}
assert.equal(p.phase,'blossom');
assert.equal(p.spray,false);
assert.strictEqual(g.water(p,.4,.5),p);
for(const {x,y} of g.blooms)p=g.open(p,x,y);
assert.equal(p.phase,'finish');
p=run(p,57);
assert.equal(p.phase,'done');
assert.equal(p.opened,31);
console.log('PASS: Flower shows three separate watering passes, then five blossom touches and one finish.');
