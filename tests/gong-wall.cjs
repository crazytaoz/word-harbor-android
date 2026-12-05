'use strict';
const assert=require('node:assert/strict');
const {GongWall:G}=require('../app/assets/gong-wall.js');
let s=G.base(), old=s;
assert.equal(G.swipe(s,[-1,0],[1,1]),s);assert.equal(G.finish(s),s);assert.equal(G.colorAt(s,'pink'),s);
s=G.swipe(s,[.09,.14],[.17,.16]);assert.equal(s.cleaned.size,1);assert.equal(old.cleaned.size,0);
s=G.swipe(s,[.79,.52],[.86,.59]);s=G.swipe(s,[.34,.83],[.43,.83]);assert.equal(s.phase,'primer');
const paint=()=>{
 for(const y of [.04,.21,.38,.55,.72,.89,.97]){
   if(s.phase==='ink'&&!s.ink)break;
   s=G.swipe(s,[.03,y],[.98,y]);
 }
};
paint();assert.equal(s.phase,'ink');assert.equal(G.swipe(s,[0,0],[1,1]),s);
assert.equal(G.colorAt(s,'constructor'),s);s=G.colorAt(s,'yellow');s=G.swipe(s,[.1,.1],[.2,.12]);assert.equal(G.finish(s),s);
s=G.colorAt(s,'green');paint();assert.ok(s.points.some(p=>p.ink==='yellow'));assert.ok(s.points.some(p=>p.ink==='green'));
s=G.finish(s);assert.ok(G.done(s));assert.equal(G.swipe(s,[0,0],[1,1]),s);
console.log('PASS 工刷墙: stains, primer, color permission, actual coverage, multiple colors, and finish');
