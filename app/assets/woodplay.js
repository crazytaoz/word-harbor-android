/* EP41 preserved the moving-then-still challenge. Exact original target
   scoring/move timing is unknown; these small cohorts are an adaptation. */
const WoodFreeze=(()=>{
 'use strict';
 const rounds=Object.freeze([
   {count:4,targets:Object.freeze([3])},{count:6,targets:Object.freeze([1,3])},{count:8,targets:Object.freeze([1,5,7])}
 ].map(Object.freeze));
 const initial=()=>({round:0,phase:'dance',found:[],miss:null,time:0});
 function choose(s,index){
  if(s.phase!=='choose'||!Number.isInteger(index)||index<0||index>=rounds[s.round].count||s.found.includes(index))return s;
  if(!rounds[s.round].targets.includes(index))return {...s,miss:index,time:0};
  const found=s.found.concat(index);
  return {...s,found,miss:null,time:0,phase:found.length===rounds[s.round].targets.length?'clear':'choose'};
 }
 function tick(s,dt){
  if(s.phase==='done'||!Number.isFinite(dt)||dt<=0)return s;
  const t=s.time+Math.min(dt,85);
  if(s.phase==='dance'&&t>=2350)return {...s,phase:'choose',time:0};
  if(s.phase==='clear'&&t>=960)return s.round===rounds.length-1?{...s,time:0,phase:'done'}:{...initial(),round:s.round+1};
  return {...s,time:t,miss:t>470?null:s.miss};
 }
 function mount(root,o){
  let s=initial(),raf=0,alive=true,last=0,key='';
  function render(){
   const next=[s.round,s.phase,s.found.join(','),s.miss].join('|');
   if(next!==key){
    key=next;root.dataset.woodRound=s.round;root.dataset.woodPhase=s.phase;root.dataset.woodFound=s.found.length;
    root.innerHTML=o.art(s,rounds[s.round]);
   }
  }
  function frame(now){
   if(!alive)return;
   if(last&&!o.hidden())s=tick(s,now-last);
   last=now;if(s.phase==='done'){o.next();return;}
   render();raf=requestAnimationFrame(frame);
  }
  const click=e=>{
   const actor=e.target.closest('[data-wood-pick]');
   if(!actor||actor.disabled||o.hidden())return;
   const before=s.found.length;
   s=choose(s,Number(actor.dataset.woodPick));
   if(s.found.length>before)o.hit();
   render();
  };
  root.addEventListener('click',click);render();raf=requestAnimationFrame(frame);
  return ()=>{alive=false;cancelAnimationFrame(raf);root.removeEventListener('click',click);};
 }
 return Object.freeze({initial,choose,tick,mount,rounds});
})();
