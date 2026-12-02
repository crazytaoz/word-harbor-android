'use strict';
const assert=require('node:assert/strict');
const {HeadData:h}=require('../app/assets/head-data.js');
assert.equal(h.id,54);
assert.deepEqual(h.reading.map(x=>x.word),['头','点头','摇头']);
assert.deepEqual(h.known,['头','摆头','头发','头盔能保护我们的头部。']);
assert.deepEqual(h.quiz.map(q=>q.tiles),[['贝','头','禾','飞'],['爸','画','头','竹'],['十','头','小','飞']]);
assert.deepEqual(h.strokeNames,['点','点','横','撇','捺']);
assert.equal(h.strokes.length,5);
for(const actor of h.cast){
 for(let lane=0;lane<h.lanes.length;lane++){
  const x=h.lanes[lane];
  assert.equal(h.judgeDrop(actor.shape,actor.shape,lane,x),'fit');
  assert.equal(h.judgeDrop(actor.shape,actor.shape,lane,x-.08),'miss');
  const other=h.cast.find(x=>x.shape!==actor.shape);
  assert.equal(h.judgeDrop(actor.shape,other.shape,lane,x),'wrong-shape');
 }
}
assert.equal(h.judgeDrop('cone','cone',10,.45),'invalid');
assert.equal(h.judgeDrop('cone','cone',1,NaN),'invalid');
console.log('PASS head reference data and timed helmet matching');
global.HeadData=h;
const {HeadPlay:play}=require('../app/assets/head-play');
const g=play.fresh();
assert.equal(play.drop(g,2),'miss');
assert.equal(g.won,0);
while(g.turn===0)play.advance(g,80);
for(let goal=1;goal<=play.maxWins;goal++){
 const slot=play.racks(g).indexOf(play.castAt(g).shape);
 while(play.xAt(g.ms+play.flight)<h.lanes[slot])play.advance(g,60);
 assert.equal(play.drop(g,slot),'fit');
 assert.equal(g.won,goal);
 assert.equal(play.drop(g,slot),'');
 const turn=g.turn;
 while(!g.done&&g.turn===turn)play.advance(g,80);
}
assert.equal(g.done,true);
console.log('PASS deterministic race cycling, missed drops and three timed matches');
