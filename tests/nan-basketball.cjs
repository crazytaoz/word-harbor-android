'use strict';
const assert=require('node:assert/strict');
const game=require('../app/assets/nan-basketball.js');
let s=game.make(0);
assert.equal(game.phase(s,1299),'ready');
assert.equal(game.press(s,0,1299),s);
assert.equal(game.press(s,1,1600),s); // Only the active purple character counts.
for(let i=0;i<game.BEATS;i++) {
  assert.equal(s.beat,i);
  s=game.press(s,i,s.start+700);
}
assert.equal(s.status,'score');
assert.equal(game.press(s,2,9000),s);
s=game.make(10000);
for (let i=0;i<2;i++) {
  const end=s.start+1550;
  assert.equal(game.phase(s,end),'open');
  assert.equal(game.progress(s,end),1);
  const retry=game.tick(s,end+1);
  assert.equal(retry.status,'retry');
  assert.equal(retry.misses,i+1);
  assert.equal(game.press(retry,0,end+5),retry);
  s=game.restart(retry,end+1500);
}
assert.equal(s.beat,0);
assert.equal(game.phase(s,s.start+2300),'open');
assert.equal(game.press(s,0,s.start+2300).beat,1);
for(let i=0;i<game.BEATS;i++) {
  assert.equal(s.beat,i);
  const late=s.start+30000;
  assert.equal(game.phase(s,late),'open');
  assert.equal(game.progress(s,late),0);
  assert.equal(game.tick(s,late),s);
  assert.equal(game.press(s,(i+1)%game.BEATS,late),s);
  s=game.press(s,i,late);
}
assert.equal(s.status,'score');
console.log('PASS Nan three-beat basketball, retry and child-friendly assisted timing');
const {data}=require('../app/assets/nan-lesson.js').NanLesson;
assert.deepEqual(data.words.map(({word})=>word),['男','男人','男声']);
assert.deepEqual(data.quiz.map(({choices})=>choices.join('')),['爸伞工男','中飞男伞','男工中禾']);
assert.deepEqual(data.quiz.map(({prize})=>prize),['bear','toy-car','yellow']);
assert.deepEqual(data.strokeNames,['竖','横折','横','竖','横','横折钩','撇']);
assert.equal(data.strokes.length,7);
assert.equal(data.maze.gates.length,3);
console.log('PASS Nan source-verified word, three challenge options and rewards, and seven strokes');
