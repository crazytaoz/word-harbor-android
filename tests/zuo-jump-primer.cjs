'use strict';

const assert=require('node:assert/strict');
const {create}=require('../app/assets/zuo-jump-primer');
for(const reason of ['unavailable','timeout','interrupted','skipped']){
 const transitions=[];
 const model=create({publish:s=>transitions.push([s.phase,s.reason])});
 assert(model.open());assert.equal(model.open(),false);
 assert.equal(model.signal('playing'),false);
 if(reason==='skipped')assert(model.begin(true));else assert(model.signal(reason));
 assert.equal(model.view().phase,'practice-ready');
 assert.equal(model.view().reason,reason);
 assert.equal(model.signal('heard'),false,'late underlying media cannot bypass the chosen visual route');
 assert.equal(model.tick(8400,true),false,'even long waits are safe until the arrow is pressed');
 assert.equal(model.begin(true),false,'the old start/skip button cannot stand in for the actual arrow');
 assert.equal(model.jump(false),false);
 assert(model.jump(true));assert.equal(model.jump(true),false);
 assert.equal(model.tick(335,true),false);
 const partial=model.view().fraction;
 assert(partial>0&&partial<1);
 assert.equal(model.tick(30000,false),false,'background wall time is not a landing');
 assert.equal(model.view().fraction,partial);
 assert(model.tick(605,true));
 assert.deepEqual(model.view(),{phase:'run',reason:'landed',reduced:false,fraction:0});
 assert.equal(model.signal('heard'),false);assert.equal(model.begin(true),false);assert.equal(model.jump(true),false);
 assert.deepEqual(transitions,[['waiting',''],['practice-ready',reason],['practice-jump',reason],['run','landed']]);
 model.close();assert.equal(model.view().phase,'closed');assert.equal(model.open(),false);assert.equal(model.tick(9000,true),false);
}
let model=create();
model.open();assert(model.signal('heard'));assert.equal(model.jump(true),false);
assert(model.begin(true));assert.equal(model.view().reason,'heard','genuine complete narration may use the original direct start');
model=create({reduced:true});model.open();model.signal('unavailable');model.jump(true);
assert.equal(model.tick(419,true),false);assert.equal(model.view().reduced,true);assert(model.tick(1,true));
model=create();model.open();model.begin(true);model.jump(true);model.close();
assert.equal(model.tick(1000,true),false,'Back disposes an in-flight demonstration');
assert.equal(model.signal('heard'),false);assert.equal(model.view().phase,'closed');
console.log('PASS pure Zuo practice model: authentic heard path, silent/skip routes, one foreground symbol activation and one landing.');
