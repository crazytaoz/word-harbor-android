'use strict';
const assert=require('node:assert/strict');
const {open,count}=require('../app/assets/duo-kitchen-state.js');
assert.throws(()=>open(NaN),RangeError);
const run=open(90000);
let time=0;
function begin(slot,id=1){return run.begin(id,slot,run.plate(slot).x,393,time);}
assert.equal(begin(0),true);
assert.equal(run.drop(1,run.plate(0).x,393,time),'miss','a tap does not feed');
assert.equal(begin(0),true);
run.move(2,479,253,time);
assert.equal(run.snapshot().drag.moved,false,'do not route a different finger');
assert.equal(run.drop(2,479,253,time),'ignored');
assert.equal(run.cancel(1),true);
assert.equal(run.plate(0).spent,false);
assert.equal(begin(1),true);
assert.equal(run.drop(1,479,253,time),'wrong');
assert.equal(run.snapshot().score,0);
assert.equal(run.plate(1).spent,true);
assert.equal(begin(1),false);
for(const expected of [12,15]){
 for(;time<89000&&run.snapshot().score<expected;time+=250){
  run.advance(time);
  for(let i=0;i<count&&run.snapshot().score<expected;i++){
   const p=run.plate(i);
   if(p.x<0||p.x>900||p.spent||p.type!=='meat')continue;
   assert.equal(begin(i),true);
   assert.equal(run.drop(1,479,253,time),'correct');
   assert.equal(begin(i),false,'a used plate cannot score twice in its current rotation');
  }
 }
 assert.equal(run.snapshot().score,expected);
 assert.equal(run.snapshot().phase,'play','neither observed score defines the end of the round');
}
run.advance(90000);
assert.equal(run.snapshot().phase,'result');
assert.equal(run.snapshot().score,15);
assert.equal(begin(0),false);
const zero=open(25);
assert.equal(zero.begin(0,0,190,393,0),true);
assert.equal(zero.drop(0,479,253,25),'ignored','deadline clears a drag rather than counting it');
assert.equal(zero.snapshot().score,0);
assert.equal(zero.snapshot().phase,'result');
console.log('PASS Duo kitchen: moving plate accounting, true drags, wrong food, cancellation, deadline and no score-based finish.');
