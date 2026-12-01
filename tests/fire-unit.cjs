const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {FireLesson:L,FireFlight:F}=vm.runInNewContext(fs.readFileSync('app/assets/fireplay.js','utf8')+'\n({FireLesson,FireFlight})');
const normalize=x=>JSON.parse(JSON.stringify(x));
assert.deepEqual(normalize(L.data.words.map(x=>x.word)),['火','大火','火锅']);
assert.deepEqual(normalize(L.data.readWords.map(x=>x.word)),['火','火山','火车']);
assert.equal(L.data.sentence,'火锅真好吃。');
assert.deepEqual(normalize(L.data.quiz.map(q=>[q.prompt,q.choices.join('')])),[['♫','水口火云'],['♫','山云火月'],['？锅','山火风云'],['大？','田风云火']]);
assert.deepEqual(normalize(L.data.strokeNames),['点','撇','撇','捺']);
assert.deepEqual(normalize(F.stops.map(x=>[x.target,x.color])),[['stones','red'],['parasol','yellow'],['truck','blue'],['cabin','blue']]);
const advance=(s,phase)=>{for(let i=0;i<80&&s.phase===phase;i++)s=F.tick(s,40);return s;};
let s=F.initial();
for(let i=0;i<4;i++){assert.equal(s.round,i);assert.equal(F.command(s,'flame'),s);
 s=F.command(s,'bubble');assert.equal(s.phase,'aim');assert.equal(F.command(s,'bubble'),s);
 s=F.command(s,'flame');assert.equal(s.phase,'drop');assert.equal(s.rescued,i);
 s=advance(s,'drop');assert.equal(s.phase,'smoke');assert.equal(s.rescued,i+1);
 s=advance(s,'smoke');s=advance(s,'travel');
}
assert.equal(s.phase,'reward');s=advance(s,'reward');assert.equal(s.phase,'done');
console.log('PASS 火: verified words, quiz and strokes; exact target order; four isolated rescues');
