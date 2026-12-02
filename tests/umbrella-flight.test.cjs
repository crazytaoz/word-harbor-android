'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {UmbrellaFlight:f}=require('../app/assets/umbrella-flight.js');
const {UmbrellaData:d}=require('../app/assets/umbrella-data.js');
const to=(s,ms)=>{let all=[];while(s.ms<ms&&!s.finished)all=all.concat(f.advance(s,Math.min(80,ms-s.ms)));return all;};
test('opening, moving to catch a double umbrella and ignoring nearby misses',()=>{
 const s=f.fresh();
 assert.equal(f.steer(s,.4),false);
 assert.deepEqual(f.advance(s,80),[]);
 assert.equal(f.open(s),true);
 assert.equal(f.open(s),false);
 assert.equal(f.visible(s)[0].kind,'double');
 assert.ok(f.visible(s)[0].y<.1);
 f.steer(s,.53);assert.deepEqual(to(s,2000),[{kind:'double',result:'change'}]);
 assert.equal(s.type,'double');assert.equal(s.changes,1);
 f.steer(s,.9);assert.deepEqual(to(s,5100),[{kind:'red',result:'miss'}]);
 assert.equal(s.type,'double');assert.equal(s.changes,1);
});
test('lightning flashes briefly but does not restart or prevent the arrival',()=>{
 const s=f.fresh();
 f.open(s);
 for(const bubble of d.itinerary){
   f.steer(s,bubble.lane);
   const actions=to(s,bubble.time);
   assert.equal(actions[0].result,bubble.kind==='spark'?'flicker':'change');
   if(bubble.kind==='spark')assert.ok(s.hitUntil>s.ms);
 }
 assert.equal(s.changes,6);
 assert.deepEqual(to(s,f.duration),[{kind:'island',result:'land'}]);
 assert.equal(s.finished,true);
 assert.deepEqual(f.advance(s,80),[]);
});
