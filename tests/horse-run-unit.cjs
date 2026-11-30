const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const g=vm.runInNewContext(readFileSync('app/assets/horseplay.js','utf8')+'\nHorseRun');
let s=g.act(g.initial());
assert.equal(s.phase,'run');
assert.equal(g.tick(s,-1),s);
for(let i=0;i<160&&s.next===0;i++)s=g.tick(s,36);
assert.equal(s.hearts,4);assert.equal(s.hit,1);assert.ok(s.wait>0);
const before=s.distance;
s=g.tick(s,40);assert.equal(s.distance,before);
for(let i=0;i<2000&&s.phase==='run';i++){
 const next=g.obstacle[s.next];
 if(next&&next.d-s.distance<104&&next.d>s.distance&&!s.wait)s=g.act(s);
 s=g.tick(s,29);
}
assert.equal(s.phase,'finish');assert.equal(s.hearts,4);assert.equal(s.points,1);
for(let i=0;i<71;i++)s=g.tick(s,33);
assert.equal(s.phase,'done');
s=g.act(g.initial());
for(let i=0;i<2300&&s.phase==='run';i++)s=g.tick(s,30);
assert.equal(s.phase,'retry');assert.equal(s.hearts,0);
s=g.act(s);assert.equal(s.phase,'run');assert.equal(s.hearts,5);assert.equal(s.hit,0);assert.equal(s.distance,0);
console.log('PASS Horse: observed obstacle order, height checks, miss/stop, optional letter, remaining-heart finish, retry reset');
