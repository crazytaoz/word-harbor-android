'use strict';
// EP28 has no verified writing/victory source. This module is deliberately not
// registered in the production map until the source and end-to-end QA are complete.
const SoilWorksite=(()=>{
  // Scoop quantities are interaction tuning, not measured original requirements.
  const capacities=Object.freeze([2,2,2,2]);
  const initial=()=>({round:0,phase:'approach',cargo:0,filled:0});
  function act(s,action){
    const limit=capacities[s.round];
    if(s.phase==='done')return s;
    if(action==='soil'){
      if(s.phase==='collect'&&s.cargo<limit)return {...s,cargo:s.cargo+1};
      return s;
    }
    if(action!=='forward')return s;
    if(s.phase==='approach')return {...s,phase:'collect'};
    if(s.phase==='collect'){
      if(s.cargo<limit)return s;
      return {...s,phase:'atPit'};
    }
    if(s.phase==='atPit'||s.phase==='push'){
      const loaded=s.phase==='atPit';
      const filled=s.filled+1;
      return {...s,phase:filled===limit?'cross':s.phase,filled,cargo:loaded?s.cargo-1:0};
    }
    if(s.phase==='cross'){
      return s.round===3?{...s,phase:'done'}:
        {round:s.round+1,phase:s.round===2?'push':'approach',cargo:0,filled:0};
    }
    return s;
  }
  const recognize=Object.freeze(['土','挖土','土豆','挖土挖出个大土豆。']);
  const read=Object.freeze(['土','挖土','推土']);
  const practice=Object.freeze([
    Object.freeze({choices:Object.freeze(['一','土','大','花']),answer:1,confirmedCar:'bananas'}),
    Object.freeze({choices:Object.freeze(['日','天','土','一']),answer:2,confirmedCar:null})
  ]);
  return {initial,act,capacities,recognize,read,practice};
})();
