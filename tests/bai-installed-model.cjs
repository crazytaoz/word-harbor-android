'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const env={};env.window=env;
const ctx=vm.createContext(env),assets=path.resolve(__dirname,'../app/assets');
for(const p of ['bai-final-model','bai-assessment-model','bai-lesson','map-assessment'])
 vm.runInContext(fs.readFileSync(path.join(assets,p+'.js'),'utf8'),ctx);
const normalized=x=>JSON.parse(JSON.stringify(x));
const lesson=vm.runInContext('BaiLesson',ctx);
const order=Array.from({length:59},(_,i)=>i+1), fish={59:{id:59,han:'鱼'}};
assert.equal(lesson.canMount(order,fish,false),false);
assert.equal(lesson.canMount(order.slice(0,-1),fish,true),false);
assert.equal(lesson.canMount(order,{...fish,60:{han:'白'}},true),false);
assert.equal(lesson.canMount(order,fish,true),true);
assert.equal(lesson.data.id,60);
assert.deepEqual(normalized(lesson.data.readWords),[{word:'白',pinyin:'bái',sound:'bai-han'}]);
assert.deepEqual(normalized(lesson.data.quiz.map(q=>q.choices)),[['伞','厂','白','中'],['爸','白','工','厂'],['妈','白','飞','头']]);
assert.deepEqual(normalized(lesson.data.strokeNames),['撇','竖','横折','横','横']);
const full=env.MapAssessment.route(order.concat(60),env.MapAssessment.all.concat(lesson.assessment));
assert.deepEqual(normalized(full.slice(-3)),[59,60,'test-60']);
const model=env.BaiAssessmentModel;
assert.deepEqual(normalized(model.questions.map(q=>q.voice)),['gong-gong','chang-chang','nan-han','pack-main-yu-han','bai-han']);
const run=model.create();
assert.equal(run.ask(),true);
assert.equal(run.choose('白'),null);
assert.equal(run.choose('飞'),'retry');
assert.equal(run.choose('工'),'board');
assert.equal(run.choose('工'),null);
for(let i=1;i<5;i++){
 assert(run.ride());assert(run.ask());assert.equal(run.choose(model.questions[i].han),'board');
}
assert(run.ride());assert.equal(run.ask(),false);assert.equal(run.percent(),80);
assert.deepEqual(normalized(model.create().state.first),[]);
console.log('PASS production White identity, Fish prerequisite, exact prompts/quiz/strokes, Assessment 60 and retest isolation');
