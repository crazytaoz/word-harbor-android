'use strict';
// Coordinates are fractions of the game board, never of the browser viewport.
const YuGate=(()=>{
  const fish=Object.freeze({x:.721,y:.565}), landing=.683, goal=4, clock=64000;
  const bound=(x,min,max)=>Math.min(max,Math.max(min,x));
  const topAt=(score,elapsed)=>{
    const roof=(.16+.065*Math.sin(elapsed*.0031));
    const top=score>=2?Math.min(roof,.14+.095*Math.sin(elapsed*.0022+1.20)):roof;
    return Object.freeze({left:.347,right:score>=2?.491:.426,top});
  };
  function trajectory(from,to){
    const dx=Math.max(0,from.x-to.x), dy=Math.max(0,from.y-to.y);
    const reach=bound(.085+dx*3.13,.09,.83);
    const lift=bound(.08+dy*1.72+dx*.44,.08,.70);
    return Object.freeze({reach,lift,valid:dx>=.05||dy>=.09});
  }
  function at(tr,fraction){
    const t=bound(fraction,0,1);
    return {x:fish.x-tr.reach*t,y:fish.y+(landing-fish.y)*t-tr.lift*4*t*(1-t)};
  }
  function passes(tr,gate){
    if(!tr.valid||at(tr,1).x>=gate.left-.035)return false;
    const atEdge=x=>at(tr,(fish.x-x)/tr.reach).y;
    return Math.max(atEdge(gate.left),atEdge(gate.right))<=gate.top+.047;
  }
  function initial(now=0){return Object.freeze({score:0,attempts:0,until:now+clock,status:'aim'});}
  function throwFish(state,from,to,now){
    if(state.status!=='aim')return state;
    const path=trajectory(from,to);
    if(!path.valid)return state;
    const gate=topAt(state.score,clock-Math.max(0,state.until-now));
    return Object.freeze({...state, status:'flight', start:now,path, gate, scored:passes(path,gate)});
  }
  function settle(state,now){
    if(state.status!=='flight'||now-state.start<930)return state;
    const score=state.score+(state.scored?1:0);
    // Expiry extends time rather than erasing already earned fish.
    const until=now>=state.until?now+clock:state.until;
    return Object.freeze({score,attempts:state.attempts+1,until,status:score>=goal?'complete':'aim'});
  }
  return Object.freeze({fish,goal,clock,topAt,trajectory,at,passes,initial,throwFish,settle});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=YuGate;
