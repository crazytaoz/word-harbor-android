'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const core=require('../app/assets/test65-contract.js');
const {data,rows,validResult,createLedger}=core;
const expected=[
 ['pi-han',['妈','厂','皮','伞'],2],['zhi-classifier',['工','只','鱼','中'],1],
 ['pian-han',['只','皮','头','片'],3],['duo-han',['只','片','头','多'],3],['da-han',['皮','男','片','打'],3]
];
assert.deepEqual(rows.map(r=>[r.key,r.choices,r.answer]),expected);
assert.equal(data.id,'test-65');assert.equal(data.after,65);assert.equal(data.questions,rows);
assert.equal(rows.length,5);assert(!rows.some(r=>r.key==='da'));
for(const row of rows){
 const file=path.resolve(__dirname,'../app/assets/audio/'+row.key+'.mp3');
 assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),row.sha256);
 const [s]=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',file],{encoding:'utf8'})).streams;
 assert.deepEqual([s.codec_name,s.sample_rate,s.channels,s.bit_rate],['mp3','24000',1,'80000']);
}
for(const bad of [null,0,[],{}, {last:1,best:3}, {last:1,best:3,total:7}, {last:1,best:6,total:5},
 {last:3,best:1,total:5},{last:-2,best:2,total:5},{last:0.1,best:2,total:5},{last:'1',best:2,total:5}]){
 assert.equal(validResult(bad),false);assert.equal(createLedger(bad).describe(),null);
}
assert(validResult({last:0,best:0,total:5}));
const medias=[];
function transport(key,emit){
 const m={key,emit,muted:false,volume:1,seeking:false,paused:true,ended:false,
  play(){this.paused=false;return Promise.resolve();},
  stop(){this.paused=true;emit('pause');}};
 medias.push(m);return m;
}
const current=()=>medias.at(-1), heard=m=>{
 m.emit('playing');m.ended=true;m.paused=true;m.emit('pause');m.emit('ended');
};
const ledger=createLedger(), secondary=createLedger();
function round(answer){
 const session=ledger.start(transport);let earlier=null;
 for(const [i,[key,choices,right]] of expected.entries()){
  const v=session.view();
  assert.deepEqual(Object.keys(v),['number','token','choices','canChoose','status']);
  assert.deepEqual(v.choices,choices);
  assert.equal(session.select(v.token,right),false);assert.equal(session.receipt(),null);
  if(earlier)assert.equal(session.select(earlier,right),false);
  session.request(v.token);
  assert.equal(current().key,key);
  assert.equal(session.select(v.token,right),false,'play() resolution is not listening');
  if(i===0){
   const stale=current();session.request(v.token);heard(stale);
   assert.equal(session.view().canChoose,false);
   current().emit('error');assert.equal(session.select(v.token,right),false);
   session.request(v.token);session.interrupt();heard(current());
   assert.equal(session.select(v.token,right),false);
   session.mute(true);const n=medias.length;session.request(v.token);assert.equal(medias.length,n);
   session.mute(false);session.request(v.token);
  }
  heard(current());assert.equal(session.view().canChoose,true);
  assert.equal(session.select(v.token,4),false);
  assert.equal(session.select(v.token,answer(i,right)),true);earlier=v.token;
 }
 const result=session.receipt();
 assert.equal(secondary.record(result),null);assert.equal(ledger.record({...result}),null);
 const canonical=ledger.record(result);assert.equal(ledger.record(result),null);session.dispose();
 return canonical;
}
const baseline=ledger.describe();assert.equal(baseline,null);
assert.deepEqual(round((_,right)=>(right+1)%4),{last:0,best:0,total:5},'zero is a completed attempt, never a pass flag');
assert.deepEqual(round((_,right)=>right),{last:5,best:5,total:5});
assert.deepEqual(round((i,right)=>i===1?0:right),{last:4,best:5,total:5});
const abandoned=ledger.start(transport), v=abandoned.view();
abandoned.request(v.token);abandoned.dispose();heard(current());
assert.equal(abandoned.receipt(),null);
assert.deepEqual(ledger.describe(),{last:4,best:5,total:5});
console.log('PASS five exact installed-format files, genuine per-row hearing, one-use score receipts including zero, durable best policy, no manual/award coupling.');
