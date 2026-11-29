/* Episode 19 chase timeline. The tap accelerates the sun; scenery never penalizes a child. */
const SunChase=(()=>{
  'use strict';
  const FINISH=16000, FOLLOW_THROUGH=1200, BOOST=340, MAX_DELTA=64;
  const initial=()=>({elapsed:0,run:0,flash:0,taps:0,phase:'ready'});
  function tap(state){
    if(state.phase==='finish'||state.phase==='done')return state;
    if(state.phase==='ready')return {...state,phase:'chase',flash:BOOST,taps:1};
    return {...state,flash:BOOST,taps:state.taps+1};
  }
  function tick(state,delta){
    if(state.phase==='ready'||state.phase==='done'||!Number.isFinite(delta)||delta<=0)return state;
    const elapsed=state.elapsed+Math.min(MAX_DELTA,delta);
    if(state.phase==='finish'){
      return elapsed>=FINISH+FOLLOW_THROUGH?
        {...state,elapsed:FINISH+FOLLOW_THROUGH,phase:'done'}:{...state,elapsed};
    }
    const frame=Math.min(MAX_DELTA,delta), boosted=Math.min(frame,state.flash);
    return elapsed>=FINISH?
      {...state,elapsed:FINISH,run:FINISH,flash:0,phase:'finish'}:
      {...state,elapsed,run:Math.min(FINISH-1,state.run+frame+boosted*.19),flash:state.flash-boosted};
  }
  function frame(state){
    const time=state.elapsed/FINISH, road=Math.min(1,time), speed=state.run/FINISH;
    const arrived=state.phase==='finish'||state.phase==='done';
    return {
      landscape: road, sun: arrived?1:Math.min(.97,.05+.92*speed),
      runner: arrived?.93:Math.min(.92,.015+.89*road), flash:state.flash/BOOST,
      settle: arrived?Math.min(1,Math.max(0,(state.elapsed-FINISH)/FOLLOW_THROUGH)):0,
      flames:[.32,.66].map(position=>Math.round(1300-(road-position+.06)*1800)),
      hearts:3
    };
  }
  return Object.freeze({initial,tap,tick,frame});
})();
