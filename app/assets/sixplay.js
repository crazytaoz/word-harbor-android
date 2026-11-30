/* EP40. The video shows the ride, not exact input, speed, hit or loss rules.
   Adapt it as a short single-touch hop with no heart loss on a missed obstacle. */
const SixRide=(()=>{
 'use strict';
 const duration=29000, jumpTime=950, settle=2550;
 const obstacles=Object.freeze([
  [3120,'grate'],[6100,'melon'],[9200,'grate'],[12750,'stone'],
  [15550,'melon'],[18500,'grate'],[21400,'melon'],[25200,'stone']
 ].map(Object.freeze));
 const initial=()=>({time:0,phase:'ride',jumpAt:-10000,done:0,jumped:0,finishAt:null,event:null});
 const inAir=(s)=>s.time-s.jumpAt<jumpTime;
 function tap(s){
  if(s.phase!=='ride'||inAir(s))return s;
  return {...s,jumpAt:s.time,event:null};
 }
 const counters=(s,time)=>{
  let done=s.done,jumped=s.jumped,event=null;
  while(done<obstacles.length&&time>=obstacles[done][0]){
   const travel=obstacles[done][0]-s.jumpAt;
   const over=travel>=170&&travel<=790;
   event={obstacle:done++,over};
   if(over)jumped++;
  }
  return {...s,time,done,jumped,event};
 };
 function tick(s,dt){
  if(s.phase==='done'||!Number.isFinite(dt)||dt<=0)return s;
  const t=s.time+Math.min(dt,86);
  if(s.phase==='party')return t-s.finishAt>=settle?{...s,time:t,phase:'done',event:null}:{...s,time:t,event:null};
  if(t>=duration)return {...counters(s,t),phase:'party',finishAt:t};
  return counters(s,t);
 }
 function model(s){
  const x=(s.time-s.jumpAt)/jumpTime;
  const lift=inAir(s)?Math.sin(Math.PI* Math.max(0,Math.min(1,x)))*106:0;
  return {lift,flame:lift>12,glow:s.jumped>0,hearts:5,done:s.done,jumped:s.jumped};
 }
 function mount(root,o){
  let s=initial(),alive=true,last=0,key='',raf=0,eventSeen=null;
  root.innerHTML=o.scenery()+ '<button class="six-track-tap" data-six-hop aria-label="点路面，让草莓跳起来"></button><p class="six-ride-hint" role="status">点路面，让草莓跳起来。</p>';
  const input=root.querySelector('[data-six-hop]'),hint=root.querySelector('p'),track=root.querySelector('[data-six-track]'),
    rider=root.querySelector('[data-six-rider]'),riderFx=root.querySelector('[data-six-riderfx]'),
    actors=root.querySelector('[data-six-obstacles]'),shop=root.querySelector('[data-six-party]');
  function paint(){
   const m=model(s);
   const k=[s.phase,s.done,s.jumped,m.flame].join(':');
   if(k!==key){
    key=k;root.dataset.sixPhase=s.phase;root.dataset.sixCleared=s.jumped;root.dataset.sixProcessed=s.done;
    riderFx.innerHTML=o.fx(m);
    shop.innerHTML=s.phase==='party'?o.party():'';
    hint.textContent=s.phase==='party'?'水果伙伴来庆祝啦！':m.glow?'草莓滑板继续前进。':'点路面，让草莓跳起来。';
    input.disabled=s.phase!=='ride';
   }
   if(s.phase==='ride'){
    track.setAttribute('transform','translate('+(-(s.time*.13)%1000)+' 0)');
    actors.innerHTML=obstacles.slice(s.done,s.done+3).map(([t,kind])=>[kind,221+(t-s.time)*.18]).filter(v=>v[1]<1075).map(v=>o.obstacle(v[0],v[1])).join('');
   }else{
    actors.innerHTML='';track.setAttribute('transform','translate(-655 0)');
   }
   const partyX=s.phase==='party'? Math.min(485,221+(s.time-s.finishAt)*.24):221;
   rider.setAttribute('transform','translate('+partyX+' '+(338-m.lift)+' )');
  }
  function frame(now){
   if(!alive)return;
   if(last&&!o.hidden())s=tick(s,now-last);
   last=now;paint();
   if(s.event&&s.event!==eventSeen&&s.event.over)o.hit();eventSeen=s.event;
   if(s.phase==='done'){o.next();return;}
   raf=requestAnimationFrame(frame);
  }
  const click=()=>{if(!o.hidden()){s=tap(s);paint();}};
  input.addEventListener('click',click);paint();raf=requestAnimationFrame(frame);
  return ()=>{alive=false;cancelAnimationFrame(raf);input.removeEventListener('click',click);};
 }
 return Object.freeze({initial,tap,tick,model,mount,obstacles,duration});
})();
