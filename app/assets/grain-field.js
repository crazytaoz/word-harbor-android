'use strict';
const GrainField=(()=>{
 const fields=Object.freeze([
  ['##..','.#..','.#..','.###'],
  ['###..','..#..','..###','..##.'],
  ['#.....','####..','.###..','.#####']
 ].map(Object.freeze));
 const cells=n=>fields[n].join('').split('').reduce((arr,c,i)=>{if(c==='#')arr.push(i);return arr;},[]);
 const initial=(round=0)=>({round,picked:[],cut:0,phase:'select'});
 const adjacent=(a,b,w)=>Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w))===1;
 function pick(state,i){
  if(state.phase!=='select'||!Number.isInteger(i)||!cells(state.round).includes(i)||state.picked.includes(i))return state;
  const w=fields[state.round][0].length;
  if(state.picked.length&&!state.picked.some(j=>adjacent(i,j,w)))return state;
  const picked=state.picked.concat(i);
  return {...state,picked,phase:picked.length===cells(state.round).length?'harvest':'select'};
 }
 function reap(state){
  if(state.phase==='harvest'){
   const cut=state.cut+1;
   return {...state,cut,phase:cut===state.picked.length?'gathered':'harvest'};
  }
  if(state.phase==='gathered')return state.round+1===fields.length?{...state,phase:'done'}:initial(state.round+1);
  return state;
 }
 return Object.freeze({fields,cells,initial,pick,reap});
})();
