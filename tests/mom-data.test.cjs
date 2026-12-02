const assert=require('node:assert/strict');
const {test}=require('node:test');
const {MomData:d}=require('../app/assets/mom-data.js');

test('Mom keeps the reserved stable ID and observed orchard choices',()=>{
  assert.equal(d.id,52);
  assert.deepEqual(d.known.map(k=>k.word),['妈','妈妈','姨妈','我爱我的妈妈！']);
  assert.deepEqual(d.quiz.map(q=>q.fruit),['apple','peach','pear','persimmon']);
  assert.deepEqual(d.quiz.map(q=>q.tiles.indexOf(d.han)),[3,2,1,0]);
  assert.ok(d.quiz.every(q=>new Set(q.tiles).size===4));
});
test('folded strokes remain continuous parts of a six-stroke glyph',()=>{
  assert.deepEqual(d.strokeNames,['撇点','撇','横','横折','竖折折钩','横']);
  assert.equal(d.strokes.length,6);
  assert.ok(d.strokes[4].length>=8);
  assert.ok(d.strokes.flat(2).every(p=>Number.isInteger(p)&&p>=0&&p<=320));
});
test('the four children find distinct silhouetted mothers and a miss does not pass',()=>{
  assert.deepEqual(d.families.map(f=>f.child),['girl','rabbit','cat','squirrel']);
  assert.deepEqual(d.families.map(f=>f.slot),[2,0,3,1]);
  d.families.forEach((family,i)=>{
    for(let n=0;n<4;n++)assert.equal(d.pickCurtain(i,n),n===family.slot?'match':'try-again');
  });
  assert.equal(d.pickCurtain(-1,0),'invalid');
  assert.equal(d.pickCurtain(0,4),'invalid');
});
test('recognition is not conflated with the two recorded kitchen cards',()=>{
  assert.deepEqual(d.reading.map(c=>[c.word,c.pose]),[['妈','back'],['妈妈','front']]);
  assert.deepEqual(d.quiz.map(q=>q.prompt),['♫','♫','姨？','妈？']);
});
