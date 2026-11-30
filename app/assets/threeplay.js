/* EP27 observable order: bottom/middle/top, two gift outcomes and one three-part repair. */
const ThreeJump=(()=>{
  'use strict';
  const stages=['red','blue','repair'],ms=Object.freeze({jump:710,red:1280,blue:1280,repair:2320,finish:1260});
  const initial=()=>({group:0,steps:0,phase:'ready',time:0});
  function leap(s){return s.phase==='ready'?{...s,phase:'jump',time:0}:s;}
  function tick(s,dt){
    if(!ms[s.phase]||!Number.isFinite(dt)||dt<=0)return s;
    const time=s.time+Math.min(72,dt);
    if(time<ms[s.phase])return {...s,time};
    if(s.phase==='jump'){
      const steps=s.steps+1;
      return {...s,steps,phase:steps===3?stages[s.group]:'ready',time:0};
    }
    if(s.phase==='red'||s.phase==='blue')return {...s,group:s.group+1,steps:0,phase:'ready',time:0};
    if(s.phase==='repair')return {...s,phase:'finish',time:0};
    return {...s,phase:'done',time:ms.finish};
  }
  function view(s){
    const done=s.group*3+s.steps;
    return {done,trio:s.group===2,from:s.steps<3?2-s.steps:-1,
      ratio:ms[s.phase]?s.time/ms[s.phase]:0,parts:s.phase==='finish'||s.phase==='done'?3:s.phase==='repair'?Math.min(3,Math.floor(s.time/580)):0};
  }
  return Object.freeze({initial,leap,tick,view,ms});
})();
