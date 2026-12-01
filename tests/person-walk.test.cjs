const assert=require('node:assert/strict');
const journey=require('../app/assets/person-walk.js');
let s=journey.fresh();
assert.equal(s.foot,'right');
assert.equal(journey.step(s,'left').state,s);
assert.equal(journey.step(s,'left').event,'hint');
assert.equal(journey.step(s,'tap').event,'ignored');
const events=[], scenery=[];
for(let i=0;i<journey.total;i++){
  const part=journey.sectionAt(s.index);
  if(!scenery.includes(part.id))scenery.push(part.id);
  const x=journey.step(s,s.foot);
  assert.equal(x.state.index,s.index+1);
  assert.notEqual(x.state.foot,s.foot);
  events.push(x.event);s=x.state;
  if(s.recovery){
    assert.notEqual(journey.step(s,s.foot==='left'?'right':'left').event,'stand');
    const previous=s;const y=journey.step(s,s.foot);
    assert.equal(y.event,'stand');
    s=y.state;assert.equal(s.index,previous.index);assert.equal(s.foot,previous.foot);
  }
}
assert.deepEqual(scenery,['road','pond','ice','peel','flags']);
assert.equal(events.filter(x=>x==='splash').length,4);
assert.equal(events.filter(x=>x==='slip').length,2);
assert.equal(events[events.length-1],'finish');
assert.equal(s.ended,true);assert.equal(journey.step(s,s.foot).event,'ignored');
console.log('PASS Person stilts: alternating feet, pond, two recoverable slips, finish flags');
