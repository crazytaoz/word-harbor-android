const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const g=vm.runInNewContext(readFileSync('app/assets/fourplay.js','utf8')+'\nFourRail');
const finish=(s)=>{for(let j=0;j<160&&['ride','lift','finish'].includes(s.phase);j++)s=g.tick(s,33);return s;};
assert.ok(g.route(16,20).includes(2));assert.ok(g.route(16,20).includes(3));
const linked=(a,b)=>g.tracks.some(t=>t.slice(1).some((to,i)=>(t[i]===a&&to===b)||(t[i]===b&&to===a)));
const onLink=({x,y},a,b)=>{
  const [x0,y0]=g.pts[a],[x1,y1]=g.pts[b],dx=x1-x0,dy=y1-y0;
  return Math.abs((x-x0)*dy-(y-y0)*dx)<1e-6&&
    (x-x0)*dx+(y-y0)*dy>=-1e-7&&(x-x1)*dx+(y-y1)*dy<=1e-7;
};
for(let a=0;a<g.pts.length;a++)for(let b=0;b<g.pts.length;b++){
 const path=g.route(a,b);
 assert.equal(path[0],a);assert.equal(path[path.length-1],b);
 assert.ok(path.slice(1).every((to,i)=>linked(path[i],to)));
}
for(const order of [[0,1,2,3],[3,0,2,1]]){
 let s=g.initial();
 assert.strictEqual(g.deliver(s),s);
 for(const [j,i] of order.entries()){
   s=g.collect(s,i);assert.equal(s.phase,'ride');
   assert.strictEqual(g.collect(s,i),s);
   assert.equal(g.pose(s).x,g.pts[s.node][0]);
   for(const f of [.05,.19,.42,.67,.9,1]){
    const pose=g.pose({...s,time:s.job.ms*f});
    assert.ok(s.job.path.slice(1).some((to,i)=>onLink(pose,s.job.path[i],to)));
   }
   s=finish(s);assert.equal(s.node,g.boxes[i].node);assert.equal(g.count(s.mask),j+1);
   assert.strictEqual(g.collect(s,i),s);
 }
 assert.equal(s.phase,'deposit');s=g.deliver(s);
 assert.equal(finish(s).phase,'done');
}
console.log('PASS: real branched rail routes, four unique pickups, no off-rail teleport, delivery and finish');
