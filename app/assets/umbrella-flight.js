(function(root){
  'use strict';
  const d=root.UmbrellaData||(typeof module==='object'?require('./umbrella-data.js').UmbrellaData:null);
  const duration=23100, approach=2400, recovery=650;
  const fresh=()=>({ms:0,x:.53,started:false,finished:false,type:'pink',next:0,changes:0,hitUntil:0,latest:''});
  function open(state){
    if(state.started)return false;
    state.started=true;
    return true;
  }
  function steer(state,x){
    if(!state.started||state.finished||!Number.isFinite(x))return false;
    state.x=Math.max(.08,Math.min(.92,x));
    return true;
  }
  function advance(state,elapsed){
    if(!state.started||state.finished||!Number.isFinite(elapsed)||elapsed<=0)return [];
    state.ms=Math.min(duration,state.ms+Math.min(elapsed,100));
    const actions=[];
    while(state.next<d.itinerary.length&&d.itinerary[state.next].time<=state.ms){
      const bubble=d.itinerary[state.next++],result=d.outcome(bubble.kind,state.x,bubble.lane);
      if(result==='change'){state.type=bubble.kind;state.changes++;}
      if(result==='flicker')state.hitUntil=state.ms+recovery;
      state.latest=result;
      actions.push({kind:bubble.kind,result});
    }
    if(state.ms===duration){state.finished=true;actions.push({kind:'island',result:'land'});}
    return actions;
  }
  function visible(state){
    return d.itinerary.map((b,id)=>({...b,id,y:.54+(state.ms-b.time)*.000253}))
      .filter(b=>b.id>=state.next&&b.time-state.ms<=approach);
  }
  root.UmbrellaFlight=Object.freeze({fresh,open,steer,advance,visible,duration,approach});
})(typeof module==='object'?module.exports:window);
