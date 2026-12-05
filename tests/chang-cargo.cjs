'use strict';
const assert=require('node:assert/strict');
const {ChangLesson:{data}}=require('../app/assets/chang-lesson.js');
const {ChangCargo:C}=require('../app/assets/chang-cargo.js');
assert.equal(data.id,57);
assert.deepEqual(data.quiz.map(q=>q.choices.join('')),['飞厂中伞','爸伞妈厂','画厂妈中']);
assert.deepEqual(data.strokeNames,['横','撇']);
let s=C.base();const initial=s;
assert.equal(C.advance(s),s);
assert.equal(C.drop(s,'mixed-wide','mixed-tall'),s);
assert.equal(C.drop(s,'sock-wide','sock-tiny'),s);
assert.equal(C.drop(s,'__proto__','shirt'),s);
for(const slot of C.rounds[0].slots)s=C.drop(s,slot.id,slot.id);
assert.deepEqual(initial.placed,{});
assert.ok(C.done(s)); s=C.advance(s);
s=C.drop(s,'pop-2','pop');
assert.equal(C.drop(s,'pop','pop'),s);
assert.equal(C.drop(s,'pop-2','star'),s);
assert.equal(C.drop(s,'star','cane'),s);
for(const slot of C.rounds[1].slots.slice(1))s=C.drop(s,slot.id,slot.id);
assert.ok(C.done(s)); s=C.advance(s);
const tiles=Array.from({length:4},()=>Array(8).fill(''));
for(const slot of C.rounds[2].slots){
  assert.equal(slot.cells.length,4);
  for(const [x,y] of slot.cells){
    const row=slot.y/25+y,col=slot.x/12.5+x;
    assert.equal(tiles[row][col],'');
    tiles[row][col]=slot.id;
  }
  s=C.drop(s,slot.id,slot.id);
}
assert.deepEqual(tiles.map(r=>r.join('')),['GGGYPPAV','GBYYPPAV','BBBYCAAV','HHHHCCCV']);
assert.ok(C.done(s));
assert.equal(C.advance(s).n,3);
console.log('PASS 厂: three trays, shape mismatches, spare candy, exact 32-cell tiling and course data');
