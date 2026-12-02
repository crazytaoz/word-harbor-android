const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const f=vm.runInNewContext(fs.readFileSync('app/assets/grain-field.js','utf8')+'\nGrainField;');
const expected=[[0,1,5,9,13,14,15],[0,1,2,7,12,13,14,17,18],[0,6,7,8,9,13,14,15,19,20,21,22,23]];
let s=f.initial();
for(let n=0;n<3;n++){
 assert.equal(s.round,n);assert.deepEqual(Array.from(f.cells(n)),expected[n]);
 assert.equal(f.pick(s,3),s);
 s=f.pick(s,0);assert.equal(f.pick(s,expected[n].at(-1)),s);assert.equal(f.pick(s,0),s);assert.equal(f.reap(s),s);
 for(const i of expected[n].slice(1))s=f.pick(s,i);
 assert.equal(s.phase,'harvest');assert.equal(s.cut,0);
 for(const [i] of expected[n].entries()){s=f.reap(s);assert.equal(s.cut,i+1);}
 assert.equal(s.phase,'gathered');s=f.reap(s);
}
assert.equal(s.phase,'done');assert.equal(f.reap(s),s);
console.log('PASS Grain: 4×4/5/6 observed layouts, no blank/gap/duplicate, connected drawing, gradual harvest, all three rounds');
