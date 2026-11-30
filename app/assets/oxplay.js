/* EP29: cartoon contest, three consecutive challengers. Fill with a few taps or an easy hold. */
const OxPush=(()=>{
  'use strict';
  const timing=Object.freeze({arrive:570,pushback:1040,finish:1200});
  const initial=()=>({round:0,power:0,phase:'arrive',time:0});
  function add(s,amount=.24){
    if(s.phase!=='ready'||!Number.isFinite(amount)||amount<=0)return s;
    const charge=Math.min(1,s.power+amount);
    return {...s,power:charge,phase:charge>=1?'pushback':'ready',time:0};
  }
  function tick(s,dt,held=false){
    if(!Number.isFinite(dt)||dt<=0)return s;
    dt=Math.min(72,dt);
    if(s.phase==='ready')return held?add(s,dt*.00059):s;
    const time=s.time+dt;
    if(!timing[s.phase]||time<timing[s.phase])return {...s,time};
    if(s.phase==='arrive')return {...s,phase:'ready',time:0};
    if(s.phase==='pushback')return s.round>=2?{...s,phase:'finish',time:0}:{round:s.round+1,power:0,phase:'arrive',time:0};
    return {...s,phase:'done',time:timing.finish};
  }
  const step=s=>timing[s.phase]?s.time/timing[s.phase]:0;
  const beaten=s=>s.round+(s.phase==='finish'||s.phase==='done'?1:0);
  return Object.freeze({initial,add,tick,step,beaten,timing});
})();
