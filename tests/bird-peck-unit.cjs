const assert=require('node:assert/strict');
const {create}=require('../app/assets/birdplay.js');
const game=create();
for(const [i,worm] of ['yellow','green','blue','green','green'].entries()){
 const s=game.state();
 assert.equal(s.index,i);
 assert.equal(s.step.worm,worm);
 assert.equal(s.visibleHoles.length,i===3?1:0,'The second mark on the third tree must preserve its lower hole');
 assert.equal(s.step.companions,i===4?3:0);
 assert.equal(game.act().outcome,'peck');
 assert.equal(game.act().outcome,'ignored','Double tap while animating must not count twice');
 assert.equal(game.settle(),'ready');
 assert.equal(game.act().outcome,'reveal');
 assert.equal(game.act().outcome,'ignored');
 assert.equal(game.settle(),'worm');
 assert.equal(game.act().outcome,'catch');
 assert.equal(game.act().outcome,'ignored');
 assert.equal(game.settle(),i===4?'done':'between');
 if(i<4){
  assert.equal(game.state().moved,i!==2);
  assert.equal(game.act().outcome,'ignored');
  assert.equal(game.settle(),'ready');
 }
}
assert.equal(game.act().outcome,'ignored');
console.log('PASS: five worm reveals in order, third tree retains both holes, duplicate input is ignored');
