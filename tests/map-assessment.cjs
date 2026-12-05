'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const A=require('../app/assets/map-assessment.js').MapAssessment;
const {five,fortyFive,fifty}=A;
assert.deepEqual(A.pageOffsets(50),[0,5,10,15,20,25,30,35,40,43]);
for(const total of [0,1,7,8,50,51,52,300,360]){
 const offsets=A.pageOffsets(total), seen=new Set(), display=Array.from({length:total},(_,i)=>i+1);
 for(const offset of offsets)for(const id of display.slice(offset,offset+7))seen.add(id);
 assert.deepEqual([...seen],display);
 assert.equal(offsets.at(-1),Math.max(0,total-7));
 assert.ok(offsets.every((o,i)=>i===0||o>offsets[i-1]));
}
const ids=[1,2,3,4,6,5,...Array.from({length:294},(_,i)=>i+7)];
const route=A.route(ids,[...A.all,{...five,after:50,id:'future-test'}]);
assert.deepEqual(route.slice(0,8),[1,2,3,4,6,'test-5',5,7]);
assert.deepEqual(route.filter(x=>typeof x==='number'),ids);
assert.equal(route[route.indexOf(45)+1],'test-45');
assert.equal(route[route.indexOf(50)+1],'future-test');
assert.equal(route.length,ids.length+A.all.length+1);
assert.deepEqual(A.route([10,9,11,12,13,14,15,16],[A.ten,A.fifteen]),[10,9,'test-10',11,12,13,14,15,'test-15',16]);
assert.equal(A.ten.adapted,true);
const browser={window:{}};
require('node:vm').runInNewContext(fs.readFileSync('app/assets/curriculum.js','utf8'),browser);
const installed=Array.from(browser.window.CurriculumOrder);
assert.deepEqual(installed.slice(35,41),[36,37,40,38,39,41]);
assert.deepEqual(A.route(installed,A.all).filter(id=>typeof id==='string'),Array.from({length:11},(_,i)=>'test-'+(i+1)*5));
for(const quiz of A.all){
 assert.equal(installed.indexOf(quiz.after)+1,Number(quiz.han.slice(1)),quiz.han+' uses route rank, not stable ID');
}
assert.deepEqual(A.route([19,20,21],[A.twenty]),[19,20,'test-20',21]);
assert.deepEqual(A.twenty.questions.map(q=>[q.answer,q.tiles,q.panel]),[
 ['下',['耳','下','雨','上'],'teal'],['手',['雨','个','目','手'],'lime'],['鸟',['雨','鸟','上','手'],'lime'],
 ['日',['日','下','石','田'],'pink'],['大',['耳','人','大','日'],'pink']]);
assert.deepEqual(A.fifteen.questions.map(q=>q.answer),['人','个','上','目','耳']);
assert.equal(fortyFive.returnToMap,true);
assert.equal(fortyFive.certificate,false);
assert.deepEqual(fortyFive.questions.map(q=>q.answer),['木','八','九','小','十']);
assert.ok(A.all.includes(fifty),'the independently verified Dad cue now allows 测50');
assert.equal(fifty.after,51);
const extended=A.route([47,48,49,51,52,53,50],[fifty]);
assert.deepEqual(extended,[47,48,49,51,'test-50',52,53,50]);
assert.deepEqual(fifty.questions.map(q=>[q.answer,q.tiles]),[
 ['贝',['八','十','女','贝']],['竹',['八','牙','竹','九']],['禾',['贝','禾','十','六']],
 ['画',['牙','画','小','十']],['爸',['八','爸','七','小']]
]);
assert.equal(fifty.questions[4].audio,'dad-ba');
for(const test of A.all)for(const q of test.questions){
 assert.equal(q.tiles.length,4);assert.equal(new Set(q.tiles).size,4);
 assert.ok(q.tiles.includes(q.answer));
 assert.ok(fs.existsSync(path.resolve('app/assets/audio',q.audio+'.mp3')));
}
let state=A.initial();
assert.strictEqual(A.answer(five,state,'耳'),state);
assert.equal(A.record(null,state,5),null);
const results=[true,false,true,false,true];
five.questions.forEach((q,i)=>{
 assert.equal(q.tiles.length,4);assert.equal(new Set(q.tiles).size,4);
 assert.ok(fs.existsSync(path.resolve('app/assets/audio',q.audio+'.mp3')));
 const picked=results[i]?q.answer:q.tiles.find(tile=>tile!==q.answer);
 state=A.answer(five,state,picked);
 assert.strictEqual(A.answer(five,state,q.answer),state);
 state=A.next(five,state);
});
assert.deepEqual(state.answers,results);
assert.equal(state.phase,'results');
assert.deepEqual(A.record({last:5,best:5,total:5},state,5),{last:3,best:5,total:5});
assert.equal(A.record(null,state,4),null);
console.log('PASS assessment score/best, tap locking, 300+ route slots, unchanged original IDs');
const test55=A.fiftyFive;
assert.equal(test55.certificate,false);
assert.equal(test55.returnToMap,true);
assert.equal(test55.theme,'juice');
assert.deepEqual(test55.questions.map(q=>[q.answer,q.tiles]),[
 ['妈',['十','妈','画','木']],['伞',['伞','爸','十','九']],['飞',['画','飞','妈','禾']],
 ['头',['爸','竹','头','贝']],['中',['头','竹','中','禾']]
]);
assert.deepEqual(A.route([51,52,53,50,54,55,56],[fifty,test55]),
 [51,'test-50',52,53,50,54,55,'test-55',56]);
let result55=A.initial();
test55.questions.forEach(q=>{result55=A.next(test55,A.answer(test55,result55,q.answer));});
assert.deepEqual(A.record(null,result55,5),{last:5,best:5,total:5});
assert.equal(A.all.includes(test55),fs.existsSync(path.resolve('app/assets/audio/umbrella-san.mp3')),
  'release 测55 only when the umbrella cue has been bundled');
