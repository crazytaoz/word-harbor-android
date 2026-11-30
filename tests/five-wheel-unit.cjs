const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const core=vm.runInNewContext(fs.readFileSync('app/assets/fiveplay.js','utf8')+'\nFiveWheel');
assert.equal(core.route.length,24);
function settle(s,check){let i=0;while(!['ready','done'].includes(s.phase)&&i++<250){check&&check(s);s=core.tick(s,80);}assert.ok(i<250);return s;}
let state=core.initial(),bomb=false,gift=false;
assert.equal(core.spin(state).result,5); assert.equal(core.tick(state,80),state);
while(state.phase!=='done'){
 const before=state.at;
 state=core.spin(state);
 assert.equal(core.spin(state),state);
 state=settle(state,s=>{
  if(s.phase==='bomb'){assert.equal(s.at,before);bomb=true;}
  if(s.phase==='gift'){assert.equal(s.at,core.shellIndex);gift=true;}
 });
}
assert.equal(state.at,23);assert.equal(state.lit,0xffffff);assert.ok(bomb&&gift);
console.log('PASS Five wheel: actual spin states, no-move bomb, shell gift, complete 24-stone path');
