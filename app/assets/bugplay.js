/* EP25: preserve each caterpillar's progress. Tap/drag is our touch adaptation, not a known original threshold. */
const HoopPlay=(()=>{
  'use strict';
  const hues=Object.freeze(['桃粉','粉紫','天蓝','橙黄']);
  const cap=5,cheerMs=1260;
  const initial=()=>({steps:[0,0,0,0],focus:0,phase:'play',time:0});
  function boost(s,id,strength=1){
    if(s.phase!=='play'||!Number.isInteger(id)||id<0||id>=hues.length||s.steps[id]>=cap||
      !Number.isFinite(strength)||strength<=0)return s;
    const steps=s.steps.slice();
    steps[id]=Math.min(cap,s.steps[id]+Math.min(1,strength));
    const finished=steps.every(n=>n>=cap);
    return {steps,focus:id,phase:finished?'cheer':'play',time:0};
  }
  function tick(s,ms){
    if(s.phase!=='cheer'||!Number.isFinite(ms)||ms<=0)return s;
    const time=s.time+Math.min(75,ms);
    if(time>=cheerMs)return {...s,phase:'done',time:cheerMs};
    return {...s,time};
  }
  const complete=s=>s.steps.filter(n=>n>=cap).length;
  const suggestion=s=>s.steps.findIndex(n=>n<cap);
  return Object.freeze({hues,cap,cheerMs,initial,boost,tick,complete,suggestion});
})();
