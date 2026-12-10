'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const asset=name=>fs.readFileSync(path.resolve(__dirname,'../app/assets',name),'utf8');
const css=asset('ji-course.css'), global=asset('style.css'), host=asset('game.js');
const mount='#ji-course-mount.wh-ji', child=mount+' [data-ji-id="stage"]';
const rule=(sheet,selector)=>sheet.split('\n').filter(line=>line.startsWith(selector+'{'))[0].split('{')[1].split('}')[0];
const read=(decl,key)=>decl.split(';').find(s=>s.startsWith(key+':')).slice(key.length+1);
assert(host.includes('<section id="ji-course-mount"'));
assert.equal(rule(css,mount),'width:100%;height:100%');
assert.equal(read(rule(css,child),'width'),'100%');
assert(Math.abs(parseFloat(read(rule(css,child),'height'))/100-(420/960)/(9/16))<1e-8);
assert.equal(read(rule(global,'#stage'),'overflow'),'hidden');
assert.equal(read(rule(css,'.wh-ji [data-ji-id="stage"]'),'width'),'100vw','standalone unchanged');
const [x,y,w,h]=asset('ji-course.js').match(/const eggButton=\[(\d+),(\d+),(\d+),(\d+)\]/).slice(1).map(Number);
for(const [vw,vh] of [[640,360],[823,393],[932,430],[720,480]]){
 const available=Math.min(vw,vh*16/9), sceneHeight=available*420/960, scale=available/960;
 assert(available<=(vw+.001)&&sceneHeight<=vh);
 assert((x+w)*scale<available&&(y+h)*scale<=sceneHeight,'full egg area in host');
 assert(w*scale>=44&&h*scale>=44,'physical usable target');
 if(vw===823)assert((x+w)*vw/960>available,'reproduces old viewport-based clip');
}
console.log('Ji-only host sizing, no distortion or right-edge clipping across four dimensions');
