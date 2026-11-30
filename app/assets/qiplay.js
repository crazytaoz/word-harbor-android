/* Two cars and four individual tires; pump taps drive the pressure gauge. */
const QiPump=(()=>{
 'use strict';
 const PUSHES=3, SHIFT=650, EXIT=900, END=950;
 const initial=()=>({car:0,tire:0,phase:'pump',pumps:0,age:0,filled:[0,0]});
 function push(s){
   if(s.phase!=='pump')return s;
   const count=s.pumps+1;
   if(count<PUSHES)return {...s,pumps:count};
   const filled=s.filled.slice();filled[s.car]|=1<<s.tire;
   return {...s,filled,pumps:PUSHES,phase:s.tire===0?'shift':'depart',age:0};
 }
 function tick(s,dt){
   if(!Number.isFinite(dt)||dt<=0)return s;
   const target={shift:SHIFT,depart:EXIT,finish:END}[s.phase];
   if(!target)return s;
   const age=s.age+Math.min(64,dt);
   if(age<target)return {...s,age};
   if(s.phase==='shift')return {...s,tire:1,phase:'pump',age:0,pumps:0};
   if(s.phase==='depart'&&s.car<1)return {...s,car:1,tire:0,phase:'pump',age:0,pumps:0};
   if(s.phase==='depart')return {...s,phase:'finish',age:0,pumps:0};
   return {...s,phase:'done',age:target};
 }
 const view=s=>({car:s.car,tire:s.tire,pressure:s.pumps/PUSHES,filled:s.filled.slice(),transition:s.age/({shift:SHIFT,depart:EXIT,finish:END}[s.phase]||1)});
 return Object.freeze({initial,push,tick,view});
})();
