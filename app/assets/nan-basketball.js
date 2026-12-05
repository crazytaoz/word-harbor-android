'use strict';
// Pure timing logic: animation draws the visible window from the same clock as input.
const NanBasketball=(()=>{
  // The reference establishes three sequential taps and a retry. The wider window
  // is intentional for younger players; after two misses the active target waits for the child.
  const BEATS=3, LEAD=[1300,520,520], OPEN=1550, ASSIST_AFTER=2;
  const make=(now,misses=0,beat=0)=>Object.freeze({
    beat,misses,start:now+LEAD[beat],status:'play'
  });
  const assisted=state=>state.misses>=ASSIST_AFTER;
  function phase(state,now){
    if(state.status!=='play')return state.status;
    if(now<state.start)return 'ready';
    return assisted(state)||now<=state.start+OPEN?'open':'miss';
  }
  function progress(state,now){
    return assisted(state)?0:Math.max(0,Math.min(1,(now-state.start)/OPEN));
  }
  function press(state,button,now){
    const p=phase(state,now);
    if(p==='miss')return tick(state,now);
    if(p!=='open'||button!==state.beat)return state;
    if(state.beat+1===BEATS)return Object.freeze({...state,status:'score'});
    return make(now,state.misses,state.beat+1);
  }
  function tick(state,now){
    return phase(state,now)==='miss'?Object.freeze({...state,misses:state.misses+1,status:'retry'}):state;
  }
  function restart(state,now){return state.status==='retry'?make(now,state.misses):state;}
  return Object.freeze({make,phase,progress,press,tick,restart,assisted,BEATS});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=NanBasketball;
