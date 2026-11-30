/* EP21 greenhouse interaction: an accessible reconstruction of the shown sequence. */
const FlowerGrow=(()=>{
  'use strict';
  const patches=[{x:.36,y:.28},{x:.57,y:.27},{x:.39,y:.51},{x:.61,y:.50},
    {x:.42,y:.69},{x:.65,y:.66}].map(Object.freeze);
  const blooms=[{x:.34,y:.26},{x:.54,y:.26},{x:.62,y:.44},{x:.67,y:.63},{x:.41,y:.60}].map(Object.freeze);
  const tint=['blue','rose','blue'];
  const MASK=(1<<patches.length)-1,FULL=(1<<blooms.length)-1;
  const initial=()=>({phase:'water',round:0,mask:0,opened:0,progress:0,spray:false,x:.79,y:.18});
  const distance2=(a,x,y)=>(a.x-x)**2+(a.y-y)**2;
  function nearest(list,x,y,done,limit){
    let best=-1,min=limit*limit;
    list.forEach((p,i)=>{
      if(done&(1<<i))return;
      const dist=distance2(p,x,y);
      if(dist<=min){min=dist;best=i;}
    });
    return best;
  }
  function water(s,x,y){
    if(s.phase!=='water'||!Number.isFinite(x)||!Number.isFinite(y))return s;
    const i=nearest(patches,x,y,s.mask,.126);
    const mask=i<0?s.mask:s.mask|(1<<i);
    const flow={...s,x,y,spray:true,mask};
    if(mask!==MASK)return flow;
    return {...flow,phase:s.round===2?'blossom-ready':'between',progress:0};
  }
  function open(s,x,y){
    if(s.phase!=='blossom'||!Number.isFinite(x)||!Number.isFinite(y))return s;
    const i=nearest(blooms,x,y,s.opened,.129);
    if(i<0)return s;
    const opened=s.opened|(1<<i);
    return {...s,opened,phase:opened===FULL?'finish':'blossom',progress:0};
  }
  function tick(s,dt){
    if(!Number.isFinite(dt)||dt<=0)return s;
    const span={between:560,'blossom-ready':800,finish:1450}[s.phase];
    if(!span)return s;
    const progress=s.progress+Math.min(dt,72);
    if(progress<span)return {...s,progress};
    if(s.phase==='between')return {...s,phase:'water',round:s.round+1,progress:0,mask:0,spray:false,x:.79,y:.18};
    if(s.phase==='blossom-ready')return {...s,phase:'blossom',progress:0,spray:false,x:.79,y:.18};
    return {...s,phase:'done',progress:span};
  }
  function stop(s){return s.spray?{...s,spray:false}:s;}
  return Object.freeze({initial,tick,water,open,stop,patches:Object.freeze(patches),blooms:Object.freeze(blooms),tint:Object.freeze(tint)});
})();
