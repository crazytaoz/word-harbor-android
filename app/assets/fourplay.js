/* EP30: a hand-drawn, connected 四-like rail network; taps guide the train to boxes. */
const FourRail=(()=>{
 'use strict';
 const pts=[[261,146],[348,124],[443,124],[584,124],[722,124],[776,163],[776,259],[776,343],[726,385],[637,385],[440,385],[318,385],[261,355],[261,245],
   [443,181],[426,238],[386,272],[584,191],[589,245],[617,265],[680,265]];
 const tracks=[[0,1,2,3,4,5,6,7,8,9,10,11,12,13,0],[2,14,15,16],[3,17,18,19,20]];
 const boxes=[{node:13,x:211,y:249},{node:16,x:456,y:274},{node:6,x:841,y:241},{node:20,x:673,y:215}];
 const target=9, edges=pts.map(()=>[]);
 tracks.forEach(t=>t.slice(1).forEach((b,i)=>{const a=t[i]; edges[a].push(b);edges[b].push(a);}));
 const dist=(a,b)=>Math.hypot(pts[a][0]-pts[b][0],pts[a][1]-pts[b][1]);
 function route(a,b){
   const remaining=new Set(pts.map((_,i)=>i)),d=pts.map(()=>Infinity),previous=pts.map(()=>-1);
   d[a]=0;
   while(remaining.size){
     const v=Array.from(remaining).reduce((x,y)=>d[x]<d[y]?x:y);
     remaining.delete(v);if(v===b)break;
     for(const w of edges[v]){const z=d[v]+dist(v,w);if(z<d[w]){d[w]=z;previous[w]=v;}}
   }
   const list=[b];while(list[0]!==a){const p=previous[list[0]];if(p<0)throw Error('unconnected rail');list.unshift(p);}
   return list;
 }
 const initial=()=>({node:1,mask:0,phase:'load',time:0,job:null,lastAngle:0});
 function start(s,to,idx){
   const path=route(s.node,to),leg=path.slice(1).map((v,i)=>dist(path[i],v)),total=leg.reduce((a,b)=>a+b,0);
   return {...s,phase:'ride',time:0,job:{path,leg,total,to,idx,ms:Math.max(380,Math.min(2240,total*3.05))}};
 }
 function collect(s,i){return s.phase==='load'&&boxes[i]&&!(s.mask&(1<<i))?start(s,boxes[i].node,i):s;}
 function deliver(s){return s.phase==='deposit'?start(s,target,-1):s;}
 function count(m){let n=0;for(let j=0;j<boxes.length;j++)if(m&(1<<j))n++;return n;}
 function tick(s,dt){
   if(!['ride','lift','finish'].includes(s.phase)||!Number.isFinite(dt)||dt<=0)return s;
   const time=s.time+Math.min(74,dt);
   if(s.phase==='ride'){
     if(time<s.job.ms)return {...s,time};
     const pos=pose({...s,time:s.job.ms});
     return {...s,node:s.job.to,lastAngle:pos.angle,time:0,phase:s.job.idx<0?'finish':'lift'};
   }
   if(s.phase==='lift'){
     if(time<540)return {...s,time};
     const mask=s.mask|(1<<s.job.idx);
     return {...s,mask,time:0,job:null,phase:count(mask)===4?'deposit':'load'};
   }
   return {...s,time,phase:time>=1380?'done':'finish'};
 }
 function pose(s){
   let [x,y]=pts[s.node],angle=s.lastAngle;
   if(s.phase!=='ride'||!s.job.leg.length)return {x,y,angle};
   let remaining=s.job.total*Math.min(1,s.time/s.job.ms);
   const {path,leg}=s.job;
   for(let i=0;i<leg.length;i++){
     if(remaining<=leg[i]||i===leg.length-1){
       const t=Math.min(1,remaining/leg[i]),[a,b]=pts[path[i]],[c,d]=pts[path[i+1]];
       return {x:a+(c-a)*t,y:b+(d-b)*t,angle:Math.atan2(d-b,c-a)*180/Math.PI};
     }
     remaining-=leg[i];
   }
   return {x,y,angle};
 }
 return Object.freeze({pts,tracks,boxes,target,route,initial,collect,deliver,count,tick,pose});
})();
