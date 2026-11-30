/* EP32: a timed, friendly soccer drill; the observed score is not a pass threshold. */
const FootKick=(()=>{
 'use strict';
 const LIMIT=20500,PERIOD=1690,SPOT=475,SPEED=.44,ORDER=['ball','ball','ball','ball','spike','ball','large','ball','spike','ball','ball','large'];
 const initial=()=>({phase:'idle',score:0,time:0,used:0,shots:[],notice:'',stamp:0});
 function incoming(s){
   if(s.phase==='idle')return {kind:'ball',x:SPOT,index:-1};
   if(s.phase!=='run')return null;
   const index=Math.min(ORDER.length-1,Math.floor(s.time/PERIOD));
   if(s.used&(1<<index))return null;
   const x=870-(s.time-index*PERIOD)*SPEED;
   return x<369?null:{kind:ORDER[index],x,index};
 }
 function kick(s){
   const ball=incoming(s);
   if(s.phase==='idle')return {phase:'run',score:1,time:0,used:0,shots:[{time:0,x:SPOT,big:false}],notice:'goal',stamp:0};
   if(s.phase!=='run')return s;
   if(!ball||Math.abs(ball.x-SPOT)>61)return {...s,notice:'wait',stamp:s.time};
   if(ball.kind==='spike')return {...s,notice:'skip',stamp:s.time};
   return {...s,score:s.score+1,used:s.used|(1<<ball.index),notice:'goal',stamp:s.time,
     shots:[...s.shots,{time:s.time,x:ball.x,big:ball.kind==='large'}]};
 }
 function tick(s,dt){
   if(!Number.isFinite(dt)||dt<=0||['idle','done'].includes(s.phase))return s;
   const time=s.time+Math.min(78,dt),phase=time>=LIMIT+1340?'done':time>=LIMIT?'finish':'run';
   return {...s,time,phase,shots:s.shots.filter(x=>time-x.time<710),notice:time-s.stamp>610?'':s.notice};
 }
 return Object.freeze({LIMIT,PERIOD,SPOT,SPEED,ORDER,initial,incoming,kick,tick});
})();
