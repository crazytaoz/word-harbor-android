const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const game=vm.runInNewContext(fs.readFileSync('app/assets/woodplay.js','utf8')+'\nWoodFreeze');
const advance=(s,n)=>{for(let i=0;i<n;i++)s=game.tick(s,62);return s;};
let state=game.initial();
for(const [i,expectedCount] of [4,6,8].entries()){
 const row=game.rounds[i];assert.equal(row.count,expectedCount);
 assert.equal(state.phase,'dance');assert.equal(game.choose(state,row.targets[0]),state);
 state=advance(state,40);assert.equal(state.phase,'choose');
 const decoy=Array.from({length:expectedCount},(_,i)=>i).find(x=>!row.targets.includes(x));
 const miss=game.choose(state,decoy);assert.equal(miss.found.length,0);assert.equal(miss.miss,decoy);
 state=advance(miss,10);assert.equal(state.miss,null);
 assert.equal(game.choose(state,99),state);
 for(const target of row.targets){state=game.choose(state,target);assert.equal(game.choose(state,target),state);}
 assert.equal(state.phase,'clear');
 state=advance(state,18);
}
assert.equal(state.phase,'done');assert.equal(game.tick(state,100),state);
console.log('PASS Wood: 4/6/8 rounds, dance/choice/exit, decoy retry, distinct target completion');
