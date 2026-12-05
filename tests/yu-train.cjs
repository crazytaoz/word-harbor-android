'use strict';
const assert=require('node:assert/strict');
const {YuTrain}=require('../app/assets/yu-train.js');
const {YuLesson}=require('../app/assets/yu-lesson.js');
const l=YuLesson.data;
assert.equal(new Set(YuTrain.routes).size,4);
assert.deepEqual(l.quiz.map(q=>q.choices.join('')),['画爸厂鱼','伞鱼中头','伞厂鱼画']);
assert.equal(l.strokes.length,8);
let s=YuTrain.initial();
for(let i=0;i<3;i++){
  const old=s.cargo;
  s=YuTrain.answer(s,l.quiz[i].choices.find(c=>c!==l.han),l.han);
  assert.equal(s.mode,'retry');
  assert.equal(s.cargo,old);
  s=YuTrain.settle(s);
  s=YuTrain.answer(s,l.han,l.han);
  assert.equal(s.mode,'collect');
  assert.equal(s.track,i+1);
  assert.equal(YuTrain.answer(s,l.han,l.han),s);
  s=YuTrain.settle(s);
  assert.equal(s.round,i+1);
  assert.deepEqual(s.cargo.slice(0,i),old);
}
assert.equal(s.mode,'castle');
assert.deepEqual(s.cargo,['logs','giraffe','windmill']);
console.log('PASS Yu three independent branch tracks, correct cargo, retries, and final castle');
