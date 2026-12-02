'use strict';
const NineTrack=(()=>{
 const shapes=Object.freeze({
  purple:'M111 -40V73C110 143 96 179 78 216Q43 261 0 266H-39',
  red:'M-40 65H223Q272 64 246 122L195 241Q183 268 212 268H311Q343 266 348 221L352 197'
 });
 // Quarter turns reproduce the nine-tile layout. The solution is not inferred
 // from a desired score: the two lanes must both join the reference crossings.
 const start=Object.freeze([1,1,2,2,2,2,1,2,3]);
 const paths=Object.freeze([[0,1,2,5,8,7],[1,4,3,6]].map(Object.freeze));
 const links=Object.freeze([0,1,2,3,4,5,6,7,8]);
 const initial=()=>start.slice();
 function turn(rot,i){
   if(!Number.isInteger(i)||i<0||i>8||solved(rot))return rot;
   const next=rot.slice();next[i]=(next[i]+1)%4;return next;
 }
 function solved(rot){return rot.length===9&&rot.every(x=>x===0);}
 function connected(rot,i){
   if(rot[i]!==0)return false;
   return paths.some(line=>line.includes(i)&&line.slice(0,line.indexOf(i)+1).every(k=>rot[k]===0));
 }
 return {shapes,start,paths,links,initial,turn,solved,connected};
})();
