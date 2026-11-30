/* EP33: a virtual kitchen scanner, not a cutting or real tool manipulation activity. */
const KnifeScan=(()=>{
 'use strict';
 const spots=Object.freeze([{x:823,y:406,rx:56,ry:42,label:'紫桶'},{x:649,y:210,rx:46,ry:45,label:'橙手套'},
  {x:427,y:157,rx:61,ry:37,label:'蓝油烟机'},{x:779,y:135,rx:54,ry:35,label:'右上橱柜'}].map(Object.freeze));
 const initial=()=>({x:497,y:336,mask:0,phase:'scan',flash:0,time:0,last:-1});
 const count=mask=>spots.filter((v,i)=>Boolean(mask&(1<<i))).length;
 function active(s){
  return spots.findIndex((p,i)=>!(s.mask&(1<<i))&&((s.x-p.x)/p.rx)**2+((s.y-p.y)/p.ry)**2<=1);
 }
 function collect(s){
  const i=active(s);
  if(s.phase!=='scan'||i<0)return s;
  const mask=s.mask|(1<<i);
  return {...s,mask,last:i,flash:650,time:0,phase:count(mask)===4?'celebrate':'scan'};
 }
 function move(s,x,y,discover=false){
  if(s.phase!=='scan'||!Number.isFinite(x)||!Number.isFinite(y))return s;
  const p={...s,x:Math.min(897,Math.max(118,x)),y:Math.min(433,Math.max(112,y))};
  return discover?collect(p):p;
 }
 function tick(s,dt){
  if(!Number.isFinite(dt)||dt<=0||s.phase==='done')return s;
  const ms=Math.min(73,dt),flash=Math.max(0,s.flash-ms),time=s.time+ms;
  return {...s,flash,time,phase:s.phase==='celebrate'&&time>=1620?'done':s.phase};
 }
 return Object.freeze({spots,initial,count,active,collect,move,tick});
})();
