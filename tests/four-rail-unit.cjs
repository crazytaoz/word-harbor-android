const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const g=vm.runInNewContext(readFileSync('app/assets/fourplay.js','utf8')+'\nFourRail');
const finish=(s)=>{for(let j=0;j<160&&['ride','lift','finish'].includes(s.phase);j++)s=g.tick(s,33);return s;};
assert.ok(g.route(16,20).includes(2));assert.ok(g.route(16,20).includes(3));
for(const order of [[0,1,2,3],[3,0,2,1]]){
 let s=g.initial();
 assert.strictEqual(g.deliver(s),s);
 for(const [j,i] of order.entries()){
   s=g.collect(s,i);assert.equal(s.phase,'ride');
   assert.strictEqual(g.collect(s,i),s);
   assert.equal(g.pose(s).x,g.pts[s.node][0]);
   s=finish(s);assert.equal(s.node,g.boxes[i].node);assert.equal(g.count(s.mask),j+1);
   assert.strictEqual(g.collect(s,i),s);
 }
 assert.equal(s.phase,'deposit');s=g.deliver(s);
 assert.equal(finish(s).phase,'done');
}
console.log('PASS: real branched rail routes, four unique pickups, no off-rail teleport, delivery and finish');
