'use strict';

const assert=require('node:assert/strict');
const {budget,createPreroll}=require('../app/assets/duo-preroll.js');
function setup(){
 const runs=[];
 const g=createPreroll(t=>runs.push(t));
 g.tick(0,true);
 return {g,runs};
}
{
 const {g,runs}=setup();
 // 1994.4ms inferred overhead from B's failed pin, not a measured constructor duration.
 // B measured canplay +4045ms and a distinct warm playing→ended span of 6572ms.
 // The gap between canplay and playing here is a hypothetical stress fixture.
 g.media('play-intent',1994.4,true);
 g.tick(5000,true);assert.deepEqual(runs,[],'old mount-anchored timer cancels before native readiness');
 g.media('canplay',6039.4,true);
 g.media('playing',8700,true);
 g.tick(15271,true);assert.deepEqual(runs,[]);
 g.media('ended',15272,true);
 assert.deepEqual(runs,['ended']);
 assert.equal(g.snapshot().startedAt,1994.4);
 g.media('interrupted',15300,true);g.skip(15400,true);
 assert.deepEqual(runs,['ended'],'start marks active before clearing audio');
}
{
 const {g,runs}=setup();
 g.tick(7499,true);assert.deepEqual(runs,[]);
 g.tick(7500,true);assert.deepEqual(runs,['construct-timeout']);
 g.media('play-intent',7550,true);g.media('playing',8100,true);
 assert.deepEqual(runs,['construct-timeout'],'late construction cannot open twice');
}
{
 const {g,runs}=setup();
 g.media('play-intent',3750,true);
 g.media('play-intent',8000,true); // Replay cannot reset the initial native intent.
 g.media('canplay',12740,true);g.media('canplay',13600,true);g.media('loadedmetadata',14200,true);
 assert.equal(g.snapshot().deadline,15750,'canplay cannot extend twice and overrun startup cap');
 g.tick(15749,true);assert.deepEqual(runs,[]);
 g.tick(15750,true);assert.deepEqual(runs,['startup-timeout']);
}
{
 const {g,runs}=setup();
 g.media('play-intent',3700,true);g.media('canplay',3850,true);
 assert.equal(g.snapshot().deadline,12700,'early ready cannot reduce normal time to start');
 g.tick(12699,true);assert.deepEqual(runs,[]);
 g.tick(12700,true);assert.deepEqual(runs,['startup-timeout']);
}
{
 const {g,runs}=setup();
 g.media('play-intent',7499,true);g.media('canplay',16490,true);g.media('playing',19498,true);
 g.media('playing',20400,true);
 assert.equal(g.snapshot().deadline,27698);
 g.tick(27697,true);assert.deepEqual(runs,[]);
 g.tick(27698,true);assert.deepEqual(runs,['finish-timeout']);
}
{
 const {g,runs}=setup();
 g.media('play-intent',100,true);
 // d396 native observed waiting at +6492ms and old timeout at +6936ms, no readiness.
 g.media('waiting',6592,true);g.tick(7036,true);assert.deepEqual(runs,[]);
 // Subsequent exact native cold latency was not measured: this is a bounded test fixture.
 g.media('canplay',8570,true);g.media('playing',9540,true);g.media('ended',16348,true);
 assert.deepEqual(runs,['ended']);
}
{
 const {g,runs}=setup();
 g.media('play-intent',1200,true);g.media('playing',1800,true);
 g.tick(10000,true);
 assert.deepEqual(runs,['finish-timeout'],'playing without canplay is allowed but bounded');
}
{
 const {g,runs}=setup();
 g.tick(1100,false);g.media('play-intent',70000,false);
 g.tick(71000,true);g.media('play-intent',72500,true);
 assert.equal(g.snapshot().startedAt,2600,'intent uses foreground accumulator, not raw wall time');
 g.media('canplay',74000,true);
 g.tick(75000,false);g.media('ended',90000,false);g.skip(91000,false);
 assert.equal(g.snapshot().elapsed,5100);assert.deepEqual(runs,[]);
 g.tick(95000,true);g.tick(95300,true);assert.deepEqual(runs,[]);
 g.media('playing',95500,true);g.media('ended',99844,true);
 assert.deepEqual(runs,['ended'],'background time did not expire an audible guide');
}
for(const type of ['muted','unavailable','interrupted']){
 const {g,runs}=setup();g.media(type,110,true);assert.deepEqual(runs,[type]);
}
{
 const {g,runs}=setup();
 g.media('canplay',200,true);g.media('playing',300,true);g.media('ended',900,true);
 assert.deepEqual(runs,[],'unowned media and ended without playing cannot satisfy the guide');
 g.skip(901,true);assert.deepEqual(runs,['skip']);
}
{
 const {g,runs}=setup();
 g.dispose();g.media('play-intent',500,true);g.media('playing',1000,true);
 g.media('ended',1500,true);g.skip(1501,true);g.tick(23000,true);assert.deepEqual(runs,[]);
}
{
 const {g,runs}=setup();
 g.media('play-intent',900,true);g.media('playing',6000,true);
 g.media('ended',15701,true);
 assert.deepEqual(runs,['finish-timeout'],'an overdue EOF is fail-open, not a qualified ending');
}
{
 const {g,runs}=setup();
 // a957's exact native failure: mount 69558.8 → intent 74290.0, ~4.731s
 // elapsed before the actual playback edge. Later points are a test fixture.
 g.tick(4730,true);assert.deepEqual(runs,[]);
 g.media('play-intent',4731.2,true);
 assert.equal(g.snapshot().startedAt,4731.2);
 g.tick(4731.2+6936,true);assert.deepEqual(runs,[]);
 g.media('canplay',4731.2+8000,true);g.media('playing',4731.2+9400,true);
 g.media('ended',4731.2+9400+6808,true);
 assert.deepEqual(runs,['ended']);
}
assert(budget.hard>=budget.construct+budget.maxStartup+budget.playingToEnded);
assert.equal(budget.hard,27700);
console.log('PASS Duo foreground play-intent anchoring, native timing stress, bounded construct/start/finish, stale/replay/skip/background/error.');
