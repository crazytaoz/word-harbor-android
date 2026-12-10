'use strict';
const assert=require('node:assert/strict');
const {create}=require('../app/assets/da-workshop-state.js');
assert.throws(()=>create([2,3,2,0]),RangeError);
assert.throws(()=>create([2,3]),RangeError);
const input=[2,3,2,2],course=create(input);
input[0]=1;
const state=()=>course.snapshot();
assert.deepEqual(state(),{phase:'learn',piece:0,strikes:0,total:0,bird:'branch',locked:false});
assert.equal(course.impact(),false);
assert.equal(course.settle(),false);
assert.equal(course.roof(),false);
assert.equal(course.recognize(),false);
let total=0;
for(const [piece,limit] of [2,3,2,2].entries()){
 assert.equal(state().piece,piece);
 for(let h=1;h<=limit;h++){
  assert.equal(course.begin(),true);
  assert.equal(course.begin(),false,'rapid tap cannot start another hammer animation');
  assert.equal(state().strikes,h-1,'hit counts only on hammer contact');
  assert.equal(course.impact(),true);
  assert.equal(course.impact(),false,'an impact is counted once');
  assert.equal(state().strikes,h);assert.equal(state().total,++total);
  assert.equal(course.settle(),true);
  assert.equal(state().phase,h<limit?'learn':piece<3?'assembly':'welcome');
 }
 if(piece<3){
  assert.equal(course.begin(),false);
  assert.equal(course.nextPiece(),true);
  assert.equal(course.nextPiece(),false);
  assert.equal(state().strikes,0);
  assert.equal(course.begin(),false,'do not strike during placement');
  assert.equal(course.ready(),true);
 }
}
assert.equal(state().bird,'flying');
assert.equal(course.inside(),false);
assert.equal(course.roof(),true);assert.equal(state().bird,'roof');
assert.equal(course.inside(),true);assert.equal(state().bird,'inside');
assert.equal(course.recognize(),true);assert.equal(course.recognize(),false);
assert.equal(state().phase,'recognition');
assert.equal(course.begin(),false);
assert.equal(state().total,9);
console.log('PASS Da workshop: separate impact, assembly lock, configurable counts, and bird flight ordering.');
