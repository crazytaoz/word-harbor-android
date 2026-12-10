'use strict';
const assert=require('node:assert/strict');
const {create}=require('../app/assets/da-practice-state.js');
const run=create();
assert.equal(run.choose(6),'ignored');
assert.equal(run.next(),false);
assert.equal(run.finish(),false);
for(const [i,expected] of [
 {slots:['片','皮','打','鱼'],right:2,word:'打'},
 {slots:['打','鱼','工','多'],right:0,word:'打扫'},
 {slots:['厂','打','中','男'],right:1,word:'敲打'}
].entries()){
 assert.deepEqual(run.snapshot().question.slots,expected.slots);
 assert.equal(run.snapshot().phase,'quiz');
 assert.equal(run.choose((expected.right+1)%4),'wrong');
 assert.equal(run.snapshot().robots,i);
 assert.equal(run.snapshot().index,i);
 assert.equal(run.choose(expected.right),'correct');
 assert.equal(run.snapshot().robots,i+1);
 assert.equal(run.snapshot().question.word,expected.word);
 assert.equal(run.choose(expected.right),'ignored');
 assert.equal(run.next(),true);
 assert.equal(run.next(),false);
}
assert.equal(run.snapshot().phase,'robot-flight');
assert.equal(run.snapshot().robots,3);
assert.equal(run.choose(0),'ignored');
assert.equal(run.finish(),true);
assert.equal(run.finish(),false);
console.log('PASS Da practice: exact option order, wrong answer safe, single robot reward, group flight.');
