/* EP31: sideways right-to-left horse run; tap timing/heart fallback is our adaptation. */
const HorseRun=(()=>{
 'use strict';
 const obstacle=Object.freeze([
   {d:426,kind:'stone',h:27},{d:890,kind:'fence',h:44},{d:1350,kind:'ring',h:35},
   {d:1780,kind:'stump',h:37},{d:2160,kind:'letter',h:22},{d:2530,kind:'stone',h:27},
   {d:2950,kind:'fence',h:46},{d:3350,kind:'ring',h:35},{d:3770,kind:'stone',h:28}
 ].map(Object.freeze));
 const SPEED=.203,FINISH=4215,JUMP=1030;
 const initial=()=>({phase:'idle',distance:0,hearts:5,next:0,jump:0,wait:0,flash:0,points:0,time:0,hit:0});
 function act(s){
   if(s.phase==='idle'||s.phase==='retry')return {...initial(),phase:'run'};
   if(s.phase==='run'&&!s.jump&&!s.wait)return {...s,jump:1};
   return s;
 }
 function height(t){return t>0&&t<JUMP?105*Math.sin(Math.PI*t/JUMP):0;}
 function tick(s,delta){
   if(!Number.isFinite(delta)||delta<=0)return s;
   const ms=Math.min(76,delta);
   if(s.phase==='finish'){const time=s.time+ms;return {...s,time,phase:time>=1530?'done':'finish'};}
   if(s.phase!=='run')return s;
   const wait=Math.max(0,s.wait-ms),progress=s.distance+Math.max(0,ms-s.wait)*SPEED;
   const jt=s.jump&&s.jump+ms<JUMP?s.jump+ms:0,flash=Math.max(0,s.flash-ms);
   let next=s.next,hearts=s.hearts,points=s.points,hit=s.hit,freeze=wait,glow=flash;
   while(obstacle[next]&&obstacle[next].d<=progress){
     const o=obstacle[next];
     const when=Math.max(0,(o.d-s.distance)/SPEED);
     const altitude=height(s.jump?s.jump+when:0);
     if(o.kind==='letter'){
       if(altitude>=o.h){points++;glow=640;}
     }else if(altitude<o.h){
       hearts--;freeze=470;hit++;glow=430;
     }
     next++;
   }
   const phase=hearts===0?'retry':progress>=FINISH?'finish':'run';
   return {...s,phase,distance:phase==='finish'?FINISH:progress,hearts,jump:jt,wait:freeze,flash:glow,points,next,time:0,hit};
 }
 return Object.freeze({obstacle,SPEED,FINISH,JUMP,initial,act,tick,height});
})();
