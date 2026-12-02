'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {UmbrellaData:d}=require('../app/assets/umbrella-data.js');
test('umbrella retains map identity, three real orchard rounds and six strokes',()=>{
 assert.equal(d.id,53);
 assert.deepEqual(d.quiz.map(q=>q.fruit),['peach','pear','persimmon']);
 assert.deepEqual(d.quiz.map(q=>q.tiles.join('')),['小禾伞八','十伞禾八','画伞十八']);
 assert.deepEqual(d.quiz.map(q=>q.prompt),['♫','撑？','雨？']);
 assert.deepEqual(d.strokeNames,['撇','捺','点','撇','横','竖']);
 assert.ok(d.strokes.flat(2).every(p=>Number.isInteger(p)&&p>=0&&p<=320));
});
test('recorded reading is not conflated with the explicitly adapted tail',()=>{
 assert.deepEqual(d.read.map(r=>[r.word,!!r.adapted]),[['伞',false],['撑伞',true],['雨伞',true]]);
 assert.deepEqual(d.known.map(r=>r.word),['伞','打伞','红伞','空中有好多雨伞。']);
});
test('lane overlap changes umbrella or gives a non-blocking lightning effect',()=>{
 for(const item of d.itinerary){
   assert.equal(d.outcome(item.kind,item.lane,item.lane),item.kind==='spark'?'flicker':'change');
   assert.equal(d.outcome(item.kind,item.lane>.5?.1:.9,item.lane),'miss');
 }
 assert.equal(d.outcome('pink',NaN,.5),'invalid');assert.equal(d.outcome('other',.5,.5),'invalid');
});
