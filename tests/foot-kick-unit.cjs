const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const f=vm.runInNewContext(readFileSync('app/assets/footplay.js','utf8')+'\nFootKick');
const advance=(s,t)=>{for(;s.time<t;)s=f.tick(s,Math.min(33,t-s.time));return s;};
let s=f.kick(f.initial());
assert.equal(s.score,1);assert.equal(s.phase,'run');
assert.equal(f.kick(s).notice,'wait');assert.equal(f.kick(s).score,1);
let sawSpike=false,large=false;
for(let i=0;i<f.ORDER.length;i++){
 s=advance(s,i*f.PERIOD+(870-f.SPOT)/f.SPEED);
 assert.ok(Math.abs(f.incoming(s).x-f.SPOT)<.01);
 const score=s.score;
 s=f.kick(s);
 if(f.ORDER[i]==='spike'){sawSpike=true;assert.equal(s.notice,'skip');assert.equal(s.score,score);}
 else{assert.equal(s.score,score+1);assert.equal(f.kick(s).score,s.score);if(f.ORDER[i]==='large')large=s.shots.some(x=>x.big);}
}
assert.ok(sawSpike&&large);
s=advance(s,f.LIMIT+1340);assert.equal(s.phase,'done');
let low=f.kick(f.initial());low=advance(low,f.LIMIT+1340);assert.equal(low.phase,'done');assert.equal(low.score,1);
console.log('PASS: Foot timed first kick, live target window, no double score, neutral spike, large ball and no fixed pass threshold');
