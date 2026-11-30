/* EP35: two accessible tap-to-lift rounds. Thresholds are our tuning. */
const PowerLift=(()=>{
 'use strict';
 const levels=Object.freeze([5,10]);
 const initial=()=>({round:0,energy:0,beat:0,time:0,phase:'play'});
 function press(s){
  if(s.phase!=='play'||s.beat>0)return s;
  const energy=Math.min(levels[s.round],s.energy+1);
  return {...s,energy,time:0,beat:235,phase:energy===levels[s.round]?'hold':'play'};
 }
 function tick(s,ms){
  if(!Number.isFinite(ms)||ms<=0||s.phase==='done'||s.phase==='play'&&!s.beat)return s;
  ms=Math.min(80,ms);
  const beat=Math.max(0,s.beat-ms),time=s.time+ms;
  if(s.phase==='hold'&&time>=1140){
   if(s.round===0)return {...s,round:1,energy:0,time:0,beat:0,phase:'play'};
   return {...s,phase:'cheer',time:0,beat:0};
  }
  if(s.phase==='cheer'&&time>=1400)return {...s,phase:'done'};
  return {...s,beat,time};
 }
 function mount(root,o){
  let s=initial(),raf=0,last=0,key='',live=true;
  root.innerHTML=PowerArt.gym()+'<div class="power-gym-controls"><button data-power-lift class="power-lift-button" aria-label="点力举哑铃">力</button><p class="power-gym-hint" aria-live="polite"></p></div>';
  const btn=root.querySelector('[data-power-lift]'), athlete=root.querySelector('[data-power-athlete]'), tank=root.querySelector('[data-power-tank]'), fx=root.querySelector('[data-power-fx]'),hint=root.querySelector('.power-gym-hint');
  const palette=['#b6cd7e','#91c8de'];
  function paint(){
   const {round,energy,phase}=s, k=round+':'+energy+':'+phase+':'+Boolean(s.beat);
   if(k===key)return;key=k;root.dataset.powerRound=round;root.dataset.powerEnergy=energy;root.dataset.powerPhase=phase;
   btn.disabled=phase!=='play';btn.hidden=phase!=='play';
   tank.innerHTML=PowerArt.tank(energy,palette[round]);
   athlete.innerHTML=PowerArt.athlete(round,energy/levels[round],phase==='hold'||phase==='cheer',Boolean(s.beat));
   fx.innerHTML=phase==='hold'&&round===0?PowerArt.glyph():phase==='cheer'?TwoArt.confetti():'';
   hint.textContent=phase==='cheer'?'两种哑铃都举起来啦！':phase==='hold'?'棒极了！':round===0?'点「力」，帮运动员举起绿色哑铃。':'再点「力」，试试蓝色大哑铃。';
  }
  const click=()=>{if(!o.hidden()){const before=s;s=press(s);paint();if(s!==before)o.bump();}};
  function go(now){
   if(!live)return;
   if(last&&!o.hidden()){s=tick(s,now-last);paint();}
   last=now;if(s.phase==='done'){o.next();return;}raf=requestAnimationFrame(go);
  }
  btn.addEventListener('click',click);paint();raf=requestAnimationFrame(go);
  return ()=>{live=false;cancelAnimationFrame(raf);btn.removeEventListener('click',click);};
 }
 return Object.freeze({levels,initial,press,tick,mount});
})();
