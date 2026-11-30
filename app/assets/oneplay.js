/* EP23: match the exact pictured object, never any merely similar long shape. */
const OneShop=(()=>{
 'use strict';
 const requests=Object.freeze([{row:0,item:4,kind:'tan rod'},{row:2,item:5,kind:'dark cucumber'},{row:1,item:0,kind:'purple eggplant'}].map(Object.freeze));
 const times={pickup:850,depart:740,arrive:560,finish:1300,miss:500};
 const initial=()=>({round:0,phase:'choose',row:null,item:null,time:0});
 function choose(s,row,item){
   if(s.phase!=='choose'||!Number.isInteger(row)||!Number.isInteger(item)||row<0||row>2||item<0||item>5)return s;
   const t=requests[s.round];
   return {...s,row,item,time:0,phase:t.row===row&&t.item===item?'pickup':'miss'};
 }
 function tick(s,dt){
   if(!Number.isFinite(dt)||dt<=0||!times[s.phase])return s;
   const time=s.time+Math.min(72,dt);
   if(time<times[s.phase])return {...s,time};
   if(s.phase==='miss')return {...s,phase:'choose',row:null,item:null,time:0};
   if(s.phase==='pickup')return {...s,phase:'depart',time:0};
   if(s.phase==='depart')return s.round===2?{...s,phase:'finish',time:0}:{...s,round:s.round+1,phase:'arrive',row:null,item:null,time:0};
   if(s.phase==='arrive')return {...s,phase:'choose',time:0};
   return {...s,phase:'done',time:times.finish};
 }
 const view=s=>({target:requests[s.round],travel:times[s.phase]?s.time/times[s.phase]:0,cartHasItem:s.phase==='depart'});
 return Object.freeze({initial,choose,tick,view,requests});
})();
