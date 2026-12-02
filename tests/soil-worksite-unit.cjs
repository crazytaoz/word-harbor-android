const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const work=vm.runInNewContext(fs.readFileSync('app/assets/soil-worksite.js','utf8')+'\nSoilWorksite');
let s=work.initial();
const f=()=>{s=work.act(s,'forward');}, load=()=>{s=work.act(s,'soil');};
const unchanged=(control)=>assert.equal(work.act(s,control),s);
for(let round=0;round<3;round++){
  assert.equal(s.round,round);
  unchanged('soil');unchanged('unrelated');f();
  unchanged('forward');load();unchanged('forward');load();unchanged('soil');
  assert.equal(s.cargo,2);f();assert.equal(s.phase,'atPit');
  unchanged('soil');f();assert.equal(s.cargo,1);assert.equal(s.filled,1);
  f();assert.equal(s.cargo,0);assert.equal(s.filled,2);assert.equal(s.phase,'cross');
  f();
}
assert.equal(s.phase,'push');unchanged('soil');f();assert.equal(s.filled,1);
unchanged('soil');f();assert.equal(s.filled,2);f();assert.equal(s.phase,'done');
unchanged('forward');unchanged('soil');
assert.equal(work.recognize.join('|'),'土|挖土|土豆|挖土挖出个大土豆。');
assert.equal(work.read.join('|'),'土|挖土|推土');
assert.equal(work.practice[0].choices.join(''),'一土大花');
assert.equal(work.practice[0].confirmedCar,'bananas');
assert.equal(work.practice[1].choices.join(''),'日天土一');
assert.equal(work.practice[1].confirmedCar,null);
console.log('PASS EP28: three collect/fill/cross sequences, distinct final push-only pit, and known word/question data');
