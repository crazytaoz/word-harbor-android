'use strict';

const assert=require('node:assert/strict');
const {source,create,release}=require('../app/assets/duo-audio-prewarm.js');
function setup(){
 let allowed=false,time=0;
 const jobs=[],log=[],objects=[];
 const m=create({eligible:()=>allowed,now:()=>time,
  schedule:fn=>{const job={fn,cancelled:false};jobs.push(job);return job;},
  cancel:job=>{job.cancelled=true;},
  makeMedia:key=>{
   const media={key,preload:'none',currentTime:0,paused:true,ended:false,
    error:null,readyState:0,play(){log.push('play');throw Error('map must never play');},
    pause(){log.push('pause');},removeAttribute(name){assert.equal(name,'src');log.push('release');},
    load(){log.push('load-on-release');}};
   objects.push(media);return media;
  }
 });
 return {m,jobs,log,objects,allow:on=>{allowed=on;},time:ms=>{time=ms;}};
}
{
 const {m,jobs,log,objects,allow,time}=setup();
 m.sync();assert.equal(jobs.length,0);
 allow(true);m.sync();m.sync();assert.equal(jobs.length,1);
 time(23);jobs[0].fn();m.sync();assert.equal(objects.length,1);
 assert.equal(objects[0].key,source);
 assert.equal(objects[0].preload,'auto');assert.deepEqual(log,[],'no play, fake media or restarting an already selected source');
 objects[0].readyState=4;
 const borrowed=m.take();assert.equal(borrowed.startedAt,23);
 assert.equal(borrowed.audio,objects[0],'transfer the identical media object, not just its URL');
 assert.equal(borrowed.origin,'map');assert.equal(m.snapshot().state,'held');
 assert.equal(m.take(),null,'cannot borrow again');
 m.clear();assert.deepEqual(log,[],'after take, map does not close the scene-owned object');
 release(borrowed.audio);assert.deepEqual(log,['pause','release','load-on-release']);
}
{
 const {m,jobs,allow,objects,log}=setup();
 allow(true);m.sync();allow(false);m.sync();
 assert(jobs[0].cancelled);jobs[0].fn();assert.equal(objects.length,0,'stale idle callback cannot create an invisible/muted player');
 allow(true);m.sync();jobs[1].fn();allow(false);m.sync();
 assert.equal(m.take(),null);assert.deepEqual(log,['pause','release','load-on-release']);
 allow(true);m.sync();jobs[2].fn();assert.equal(objects.length,2,'a fresh eligible visit can warm independently');
}
{
 const {m,jobs,allow,objects,log}=setup();
 allow(true);m.sync();assert.equal(m.take(),null,'a fast entry can fall back without delaying the user');
 assert(jobs[0].cancelled);jobs[0].fn();assert.equal(objects.length,0);
 m.sync();jobs[1].fn();objects[0].error={code:4};
 assert.equal(m.take(),null);assert.deepEqual(log,['pause','release','load-on-release']);
 m.sync();jobs[2].fn();objects[1].currentTime=1;
 assert.equal(m.take(),null,'cannot reuse any already-heard/played audio position');
}
{
 const {m,jobs,objects,allow,time,log}=setup();
 allow(true);time(8);m.sync();assert.equal(m.snapshot().state,'scheduled');
 assert.equal(m.snapshot().scheduledAt,8);
 time(15);assert.equal(m.take(),null);
 const early=m.prepareEntry();assert.equal(early.origin,'entry');assert.equal(early.startedAt,15);
 assert.equal(early.audio,objects[0]);jobs[0].fn('bounded-task');assert.equal(objects.length,1);
 assert.deepEqual(log,[],'legitimate fresh entry creates early but does not play or restart');
 release(early.audio);
 time(33);m.sync();time(35);jobs[1].fn('bounded-task');
 assert.deepEqual({...m.snapshot()},{state:'held',scheduledAt:33,dispatchAt:35,via:'bounded-task'});
}
console.log('PASS Duo silent idle map lifecycle: eligibility, cancel, identical single-use handoff, no playback, stale/fault rejection.');
