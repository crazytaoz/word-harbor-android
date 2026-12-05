'use strict';
const assert=require('node:assert/strict');
const {ContentPackMap:{extend}}=require('../app/assets/content-pack-map.js');
const vm=require('node:vm'),fs=require('node:fs');
const sandbox={window:{}};
for(const script of ['curriculum.js','map-assessment.js'])
  vm.runInNewContext(fs.readFileSync('app/assets/'+script,'utf8'),sandbox);
const {Curriculum:glyphs,CurriculumOrder:order,MapAssessment:assessment}=sandbox.window;
const legacy=Array.from(assessment.route(order,assessment.all));
const first={id:59,position:59,han:'晶'},second={id:60,position:60,han:'森'};
const map1=extend(order,glyphs,[first]),map2=extend(order,glyphs,[second,first]);
assert.deepEqual(Array.from(assessment.route(map1.order,assessment.all)),legacy.concat(59));
assert.deepEqual(Array.from(assessment.route(map2.order,assessment.all)),legacy.concat(59,60));
assert.deepEqual(Array.from(map2.additions),[first,second]);
assert.ok(Object.isFrozen(map2.additions[0]));
const progress=new Map([[50,'old lesson'],[59,'pack 1 lesson']]);
assert.equal(progress.get(map2.order.at(-2)),'pack 1 lesson');
assert.equal(progress.get(map2.order[order.indexOf(50)]),'old lesson');
for(const broken of [[second], [first,{...second,position:59}], [first,{...second,id:59}],
  [first,{...second,han:'晶'}],[{...first,han:'飞'}],[{...first,id:50}],[{...first,han:'<'}],[null],{}]){
  const rejected=extend(order,glyphs,broken);
  assert.deepEqual(Array.from(rejected.order),Array.from(order));
  assert.equal(rejected.additions.length,0);
}
console.log('PASS append-only curriculum: original map/tests unchanged, two cumulative revisions and direct skip, bad order and ID collisions rejected');
