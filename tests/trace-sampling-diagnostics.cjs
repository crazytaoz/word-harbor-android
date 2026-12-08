// Synthetic input sampling probe; not a substitute for touch testing on a device.
const fs=require('node:fs'),vm=require('node:vm'),A=require('node:assert/strict');
const game=fs.readFileSync('app/assets/game.js','utf8');
const start=game.indexOf('  const distance=(a,b)'),end=game.indexOf('  // Course-specific scenes use',start);
A.ok(start>=0&&end>start,'locate real shared validator');
const v=vm.runInNewContext(game.slice(start,end)+'\n({traceState,tracePoint,tracePass})');
const hook=[[124,89],[123,132],[124,163],[152,165],[206,161],[257,148],[267,155],[259,181],[249,221],[237,256],[216,242]];
const sparse=[[124,89],[123.5,149],[169.9,163.7],[229,155.1],[261.4,173.1],[245.6,230.9],[216,242]];
function replay(samples){
 const s=v.traceState(hook);
 samples.forEach(p=>v.tracePoint(s,p));
 return {passed:v.tracePass(s),corners:s.step,bad:s.bad};
}
function dense(points,spacing){
 const out=[points[0]];
 points.slice(1).forEach(([x,y],i)=>{
  const [px,py]=points[i], steps=Math.ceil(Math.hypot(x-px,y-py)/spacing);
  for(let j=1;j<=steps;j++)out.push([px+(x-px)*j/steps,py+(y-py)*j/steps]);
 });
 return out;
}
const controls={exact:replay(dense(hook,17)),reverse:replay(dense([...hook].reverse(),17)),
 shortcut:replay(dense([hook[0],hook[hook.length-1]],17)),sparse:replay(sparse)};
A.equal(controls.exact.passed,true);
A.equal(controls.reverse.passed,false);
A.equal(controls.shortcut.passed,false);
console.log(JSON.stringify(controls));
if(!controls.sparse.passed)console.log('Known sparse hook miss. Reproduce on Android before changing production tolerance.');
