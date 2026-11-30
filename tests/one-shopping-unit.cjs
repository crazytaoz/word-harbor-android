const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const g=vm.runInNewContext(fs.readFileSync('app/assets/oneplay.js','utf8')+'\nOneShop');
const run=(s,n)=>{for(let i=0;i<n;i++)s=g.tick(s,40);return s;};
const rows=[[0,4],[2,5],[1,0]];
let s=g.initial();
assert.strictEqual(g.choose(s,-1,0),s);
for(const [i,[r,c]] of rows.entries()){
 assert.equal(s.round,i);assert.equal(s.phase,'choose');
 assert.equal(g.view(s).target.row,r);assert.equal(g.view(s).target.item,c);
 const miss=g.choose(s,r,(c+1)%6);
 assert.equal(miss.phase,'miss');
 assert.equal(run(miss,14).phase,'choose');
 assert.equal(run(miss,14).round,i);
 s=g.choose(s,r,c);assert.equal(s.phase,'pickup');
 assert.strictEqual(g.choose(s,r,c),s);
 s=run(s,22);assert.equal(s.phase,'depart');assert.equal(g.view(s).cartHasItem,true);
 s=run(s,20);assert.equal(s.phase,i===2?'finish':'arrive');
 if(i<2)s=run(s,15);
}
assert.equal(run(s,34).phase,'done');
console.log('PASS: three exact shopping targets, retry stays on round, then pickup, cart departure and one finish.');
