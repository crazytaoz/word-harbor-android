/* EP26: the saucer steals one correctly made cone; the third customer still needs the retry. */
const TwoCream=(()=>{
  'use strict';
  const orders=Object.freeze([
    Object.freeze({guest:'blue',flavor:'green'}),
    Object.freeze({guest:'purple',flavor:'grape'}),
    Object.freeze({guest:'orange',flavor:'strawberry'})
  ]);
  const ms=Object.freeze({upper:430,lower:470,pour:870,steal:1510,depart:930,arrive:620,finish:1510});
  const initial=()=>({guest:0,phase:'short',stolen:false,time:0});
  function push(s,bar){
    if(s.phase==='short'&&bar==='short')return {...s,phase:'upper',time:0};
    if(s.phase==='long'&&bar==='long')return {...s,phase:'lower',time:0};
    return s;
  }
  function take(s){return s.phase==='serve'?{...s,phase:'depart',time:0}:s;}
  function tick(s,elapsed){
    if(!ms[s.phase]||!Number.isFinite(elapsed)||elapsed<=0)return s;
    const time=s.time+Math.min(75,elapsed);
    if(time<ms[s.phase])return {...s,time};
    if(s.phase==='upper')return {...s,phase:'long',time:0};
    if(s.phase==='lower')return {...s,phase:'pour',time:0};
    if(s.phase==='pour')return {...s,phase:s.guest===2&&!s.stolen?'steal':'serve',time:0};
    if(s.phase==='steal')return {...s,phase:'short',stolen:true,time:0};
    if(s.phase==='depart')return s.guest<2?{...s,guest:s.guest+1,phase:'arrive',time:0}:{...s,phase:'finish',time:0};
    if(s.phase==='arrive')return {...s,phase:'short',time:0};
    return {...s,phase:'done',time:ms.finish};
  }
  const view=s=>({order:orders[s.guest],amount:ms[s.phase]?s.time/ms[s.phase]:0,
    hasCone:s.phase==='serve'||s.phase==='steal'||s.phase==='depart',
    hasShort:!['short','arrive'].includes(s.phase),hasLong:!['short','upper','long','arrive'].includes(s.phase)});
  return Object.freeze({orders,ms,initial,push,take,tick,view});
})();
