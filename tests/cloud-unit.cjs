const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const all=fs.readFileSync(require('node:path').join(__dirname,'../app/assets/cloudplay.js'),'utf8');
const {CloudLesson,CloudMagic}=vm.runInNewContext(all+'\n;({CloudLesson,CloudMagic})');
const plain=x=>JSON.parse(JSON.stringify(x));
assert.deepEqual(plain(CloudLesson.data.quiz.map(q=>q.choices)),[['云','风','水','月'],['水','云','田','雨'],['田','雨','口','云'],['云','口','风','水']]);
assert.deepEqual(plain(CloudLesson.data.readWords.map(w=>w.word)),['云','白云','云朵']);
assert.deepEqual(plain(CloudLesson.data.strokeNames),['横','横','撇折','点']);
assert.equal(CloudMagic.insideHat(20,68),true);assert.equal(CloudMagic.insideHat(70,50),false);
let s=CloudMagic.initial();
assert.equal(CloudMagic.tick(s,900),s);
for(let n=0;n<3;n++){
 assert.equal(s.round,n);
 const options=CloudMagic.rounds[n];
 const mistake=options.find(o=>!o.shape);
 assert.equal(CloudMagic.choose(s,mistake.id).collected.length,0);
 s=CloudMagic.choose(s,mistake.id);assert.equal(s.misses,n+1);
 for(const o of options.filter(o=>o.shape)){s=CloudMagic.choose(s,o.id);assert.equal(CloudMagic.choose(s,o.id),s);}
 assert.equal(s.phase,'magic');
 for(let i=0;i<40;i++)s=CloudMagic.tick(s,60);
 assert.equal(s.phase,n===2?'reward':'pick');
}
for(let i=0;i<19;i++)s=CloudMagic.tick(s,60);
assert.equal(s.phase,'done');
console.log('PASS Cloud reference choices and stages, accurate read words and stroke order, mist can retry, three magic reveals.');
