'use strict';
const assert=require('node:assert/strict');
const gate=require('../app/assets/yu-gate.js');
let s=gate.initial();
assert.equal(gate.throwFish(s,gate.fish,gate.fish,0),s);
let low=gate.throwFish(s,gate.fish,{x:.43,y:.56},75);
assert.equal(low.status,'flight');
assert.equal(low.scored,false);
assert.equal(gate.throwFish(low,gate.fish,{x:.43,y:.2},80),low);
assert.equal(gate.settle(low,100),low);
s=gate.settle(low,1500);assert.equal(s.score,0);
while(s.score<gate.goal){
 const n=s.score, t=76000+s.score*2000;
 const shot=gate.throwFish(s,gate.fish,{x:.38,y:.18},t);
 assert.equal(shot.scored,true);
 assert.equal(gate.at(shot.path,0).x,gate.fish.x);
 assert.ok(gate.at(shot.path,1).x<shot.gate.left);
 s=gate.settle(shot,t+1000);assert.equal(s.score,n+1);
 assert.ok(s.until>t);
}
assert.equal(s.status,'complete');assert.equal(s.attempts,5);
assert.equal(gate.throwFish(s,gate.fish,{x:.38,y:.18},90000),s);
console.log('PASS fish gate: a low jump does not score, four cleared jumps finish, timeout preserves earned fish');
