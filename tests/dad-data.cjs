'use strict';
const assert=require('node:assert/strict');
const D=require('../app/assets/dad-data.js').DadData;
assert.equal(D.id,51);
assert.equal(D.referenceReading,'author-verified');
assert.deepEqual(D.known,['爸','爸爸','老爸','我爱我的老爸。']);
assert.deepEqual(D.trail,['orange','green','pink','red','blue']);
assert.deepEqual(D.boat.map(q=>[q.prompt,q.tiles]),[
 ['♫',['木','爸','画','七']],['老？',['竹','小','爸','九']],['爸？',['禾','爸','十','画']]
]);
assert.equal(D.strokes.length,8);
assert.equal(D.strokeNames[7],'竖弯钩');
let s=D.initial();
assert.strictEqual(D.choose(s,'unknown'),s);
s=D.choose(s,'blue');assert.equal(s.miss,'blue');assert.equal(s.round,0);
for(const id of D.trail){
 s=D.choose(s,id);assert.equal(s.phase,'reunion');
 assert.strictEqual(D.choose(s,id),s);
 s=D.advance(s);
 assert.strictEqual(D.choose(s,id),s);
}
assert.equal(s.phase,'done');
assert.deepEqual(s.paired,D.trail);
console.log('PASS Dad reference data, matching/reunion lock, three recorded quiz sets and eight-stroke series');
