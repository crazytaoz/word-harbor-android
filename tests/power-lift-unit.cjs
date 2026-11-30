const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const C=vm.runInNewContext(fs.readFileSync('app/assets/powerplay.js','utf8')+'\nPowerLift');
let s=C.initial();
function time(t){for(let n=0;n<t;n+=60)s=C.tick(s,60);}
for(const [r,count] of C.levels.entries()){
 a.equal(s.round,r);a.equal(s.energy,0);
 for(let i=0;i<count;i++){
  s=C.press(s);a.equal(s.energy,i+1);a.equal(C.press(s),s);time(240);
 }
 a.equal(s.phase,'hold');time(1200);
}
a.equal(s.phase,'cheer');time(1440);a.equal(s.phase,'done'); a.equal(C.press(s),s);
console.log('PASS strength activity: two rounds, capped charge, rapid taps guarded, celebration and advance');
