const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {data,WaterGarden:g}=vm.runInNewContext(fs.readFileSync('app/assets/waterplay.js','utf8')+'\n({data:WaterLesson.data,WaterGarden})');
const normalize=x=>JSON.parse(JSON.stringify(x));
assert.deepEqual(normalize(data.words.map(x=>x.word)),['水','踩水','河水']);
assert.deepEqual(normalize(data.readWords.map(x=>x.word)),['水','喝水','水流']);
assert.equal(data.sentence,'水里有条小鱼。');
assert.deepEqual(normalize(data.quiz.map(q=>[q.prompt,q.choices.join('')])),[['♫','月水田火'],['♫','火田水月'],['河？','水风雨田'],['踩？','月火水口']]);
assert.deepEqual(normalize(data.strokeNames),['竖钩','横撇','撇','捺']);
assert.equal(g.nearest(0,0),-1);
let s=g.initial();
for(const f of g.flowers){
 assert.equal(g.nearest(f.x,f.y),f.id);
 assert.equal(g.water(s,-1),s);
 for(let j=1;j<=3;j++){s=g.water(s,f.id);assert.equal(s.levels[f.id],j);}
 assert.equal(g.water(s,f.id),s);
}
assert.equal(s.blooms,16);assert.equal(s.phase,'reward');assert.equal(g.tick(s,4000).phase,'reward');
for(let i=0;i<122;i++)s=g.tick(s,16);
assert.equal(s.phase,'done');
console.log('PASS 水: exact words, quiz and four strokes; sixteen plants grow through four stages');
