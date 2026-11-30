const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const C=vm.runInNewContext(fs.readFileSync('app/assets/toothplay.js','utf8')+'\nToothCare');
let s=C.initial();
A.equal(C.visit(s,740,480),s);
for(const [x,y] of C.bugs)s=C.visit(s,x,y);
A.equal(s.bugs,15); A.equal(s.foam,0);A.equal(s.clean,0);A.equal(s.phase,'change');
function wait(){for(let i=0;i<20;i++)s=C.tick(s,80);}
wait();
for(const [x,y] of C.teeth)s=C.visit(s,x,y);
A.equal(s.foam,4095);A.equal(s.clean,0);
wait();
for(const [x,y] of C.teeth)s=C.visit(s,x,y);
A.equal(s.clean,4095);A.equal(s.phase,'cheer');
wait();A.equal(s.phase,'done');console.log('PASS Tooth care: four bugs, separate upper/lower foam and clean, complete with no skipped step');
