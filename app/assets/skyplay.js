/* EP24: guided recreation of the observed ten picks, not original error logic. */
const SkyRepair=(()=>{
  'use strict';
  const colors=['黄','橙红','蓝','绿松','冰白'];
  // Color order here is wheel order; these slots are the visible left-to-right choices (1-based).
  const route=Object.freeze([[0,1],[1,2],[2,4],[4,3],[0,2],[1,4],[3,1],[2,5],[4,1],[0,4]].map(Object.freeze));
  const phases=Object.freeze({hand:680,throw:760,finish:1450,miss:540});
  const initial=()=>({piece:0,color:4,phase:'choose',slot:null,time:0});
  const expected=s=>route[s.piece]||null;
  const rotate=(s,by)=>{
    if(s.phase!=='choose'||!Number.isInteger(by))return s;
    return {...s,color:((s.color+by)%colors.length+colors.length)%colors.length};
  };
  function paintColor(s,index){
    if(!Number.isInteger(index)||index<0||index>=colors.length)return s;
    return rotate(s,index-s.color);
  }
  function place(s,slot){
    if(s.phase!=='choose'||!Number.isInteger(slot)||slot<1||slot>5)return s;
    const goal=expected(s);
    return {...s,slot,time:0,phase:goal&&goal[0]===s.color&&goal[1]===slot?'hand':'miss'};
  }
  function tick(s,delay){
    const budget=phases[s.phase];
    if(!budget||!Number.isFinite(delay)||delay<=0)return s;
    const time=s.time+Math.min(76,delay);
    if(time<budget)return {...s,time};
    if(s.phase==='miss')return {...s,phase:'choose',slot:null,time:0};
    if(s.phase==='hand')return {...s,phase:'throw',time:0};
    if(s.phase==='throw'){
      const piece=s.piece+1;
      return {...s,piece,phase:piece===route.length?'finish':'choose',slot:null,time:0};
    }
    return {...s,phase:'done',time:budget};
  }
  return Object.freeze({colors:Object.freeze(colors),route,phases,initial,expected,rotate,paintColor,place,tick});
})();
