'use strict';
// In the reference a tiny pepper goes under hanging utensils, then through
// the blue cup into a little car. Frame timing below is an accessibility tuning.
const SmallRun=(()=>{
 const stages=Object.freeze(['hose','sticks','pan','whisk','cup']);
 const approachMs=1300,gateMs=850,leaveMs=470;
 const initial=()=>({stage:0,clock:0,elapsed:0,smallUntil:0,hearts:5,phase:'ready',faults:0});
 function shrink(s){
   if(s.phase==='done')return s;
   if(s.phase==='ready'||s.phase==='retry')return {...s,phase:'run',elapsed:0,hearts:s.hearts||5};
   if(s.phase!=='run')return s;
   return {...s,smallUntil:s.clock+1000};
 }
 function tick(s,dt){
   if(!Number.isFinite(dt)||dt<=0||s.phase==='ready'||s.phase==='retry'||s.phase==='done')return s;
   const shift=Math.min(dt,65),clock=s.clock+shift,elapsed=s.elapsed+shift;
   if(s.phase==='run'&&elapsed>=approachMs+gateMs){
      if(clock>s.smallUntil){
        const hearts=Math.max(0,s.hearts-1);
        return {...s,stage:hearts?s.stage:0,clock,elapsed:0,smallUntil:0,hearts,phase:'retry',faults:s.faults+1};
      }
      return {...s,clock,elapsed:0,phase:'passed'};
   }
   if(s.phase==='passed'&&elapsed>=leaveMs){
      const last=s.stage===stages.length-1;
      return {...s,stage:last?s.stage:s.stage+1,clock,elapsed:0,smallUntil:0,phase:last?'done':'run'};
   }
   return {...s,clock,elapsed};
 }
 const proximity=s=>s.phase==='run'&&s.elapsed>=approachMs;
 const small=s=>s.phase==='passed'||s.clock<s.smallUntil||s.phase==='done';
 return {stages,initial,shrink,tick,small,proximity,approachMs,gateMs,leaveMs};
})();
