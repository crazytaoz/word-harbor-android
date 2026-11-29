/* Timing primitives for a rhythm activity. No recording, network or score persistence. */
const Rhythm=(()=>{
  'use strict';
  // All values are in seconds from one injected monotonic timebase.
  // The chart and hit window are level data, not assumptions about the recording.
  function create({clock,cues,duration,early,late,points}){
    if(typeof clock!=='function'||!Array.isArray(cues)||!cues.length||
        ![duration,early,late,points].every(x=>Number.isFinite(x)&&x>0)){
      throw new Error('Invalid rhythm configuration');
    }
    const chart=cues.map((cue,i)=>{
      if(!cue||!Number.isFinite(cue.at)||cue.at<0||cue.at>=duration||
          (i&&cue.at<=cues[i-1].at)||typeof cue.key!=='string'||!cue.key){
        throw new Error('Invalid rhythm cue at '+i);
      }
      return {at:cue.at,key:cue.key,status:'pending'};
    });
    let offset=0, since=null, last=0, score=0;
    function time(){
      if(since===null)return offset;
      last=Math.min(duration,Math.max(last,offset+clock()-since));
      return last;
    }
    function missExpired(t){
      for(let i=0;i<chart.length;i++){
        if(t<=chart[i].at+late&&t<duration)break;
        if(chart[i].status==='pending')chart[i].status='miss';
      }
    }
    function start(){
      if(since===null&&offset<duration)since=clock();
    }
    function pause(){
      offset=time();
      missExpired(offset);
      since=null;
    }
    function input(key){
      const t=time();
      if(since===null||t===duration)return {outcome:'inactive',score};
      missExpired(t);
      let match=-1, closest=Infinity;
      for(let i=0;i<chart.length;i++){
        const dt=t-chart[i].at;
        if(dt < -early)break;
        if(dt>late)continue;
        // A wrong button must not reach a different beat behind the current one.
        if(Math.abs(dt)<closest){match=i;closest=Math.abs(dt);}
      }
      if(match<0)return {outcome:'offbeat',score};
      const c=chart[match];
      if(c.status!=='pending')return {outcome:'duplicate',score};
      if(c.key!==key)return {outcome:'wrong',score};
      c.status='hit';score+=points;
      return {outcome:'hit',index:match,score};
    }
    function state(){
      const t=time();
      missExpired(t);
      return {time:t,progress:t/duration,score,done:t===duration,
        running:since!==null&&t<duration,cues:chart.map(c=>({at:c.at,key:c.key,status:c.status}))};
    }
    return {start,pause,input,state};
  }
  return {create};
})();
if(typeof module==='object'&&module.exports)module.exports=Rhythm;
