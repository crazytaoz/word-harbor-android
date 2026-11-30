const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const g=vm.runInNewContext(fs.readFileSync('app/assets/sevenplay.js','utf8')+'\nSevenTangram');
const pieces=Array.from({length:7},(_,i)=>({tx:i*34,ty:2*i,snap:25}));
let s=g.initial();
for(let r=0;r<2;r++){
 a.equal(s.round,r);a.equal(s.mask,0);a.equal(g.drop(s,0,60,95,pieces),s);
 for(let i=0;i<7;i++){s=g.drop(s,i,pieces[i].tx+6,pieces[i].ty+3,pieces);a.ok(g.has(s,i));}
 a.equal(s.mask,127);a.equal(s.phase,r?'win':'switch');
 for(let i=0;i<20;i++)s=g.tick(s,80);
}
a.equal(s.phase,'done');console.log('PASS Seven: seven matches per layout, rejects outside drop, reopens same target for round two');
