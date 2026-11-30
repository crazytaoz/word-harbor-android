/* EP34: a center-tap wheel advances a crab along the 五-shaped board. */
const FiveWheel=(()=>{
 'use strict';
 const route=Object.freeze([
  [421,113],[495,113],[572,113],[648,113],[725,113],
  [548,157],[525,190],[497,229],
  [387,216],[442,216],[499,216],[555,216],[611,216],[668,216],
  [647,260],[625,310],
  [280,405],[350,405],[420,405],[492,405],[564,405],[636,405],[708,405],[780,405]
 ].map(Object.freeze));
 const faces=Object.freeze(['一','二','三','四','五','炸弹']);
 // Use a short, child-friendly sequence showing the observed first 五, later
 // no-move bomb, and a final capped landing, not a claim about the original RNG.
 const sequence=Object.freeze([5,3,4,4,0,3,2,4]);
 const shellIndex=18, end=route.length-1;
 const initial=()=>({at:-1,turn:0,result:0,phase:'ready',time:0,left:0,lit:1,gift:false});
 function spin(s){
  if(s.phase!=='ready')return s;
  const result=sequence[s.turn%sequence.length];
  return {...s,phase:'spin',result,left:result,turn:s.turn+1,time:0};
 }
 function tick(s,ms){
  if(!Number.isFinite(ms)||ms<=0||s.phase==='ready'||s.phase==='done')return s;
  const time=s.time+Math.min(ms,80),patch={...s,time};
  if(s.phase==='spin'&&time>=1200)return {...patch,phase:'show',time:0};
  if(s.phase==='show'&&time>=510)return {...patch,phase:s.left?'hop':'bomb',time:0};
  if(s.phase==='bomb'&&time>=580)return {...patch,phase:'ready',time:0};
  if(s.phase==='gift'&&time>=850)return {...patch,phase:s.left?'hop':'ready',time:0};
  if(s.phase==='win'&&time>=1400)return {...patch,phase:'done',time:0};
  if(s.phase==='hop'&&time>=215){
   const at=Math.min(end,s.at+1),left=s.left-1,gift=s.gift||at===shellIndex;
   return {...patch,at,left,lit:s.lit|(1<<at),gift,time:0,
    phase:at===end?'win':at===shellIndex&&!s.gift?'gift':left?'hop':'ready'};
  }
  return patch;
 }
 function mount(root,o){
  let s=initial(),frame=0,last=0,isLive=true,key='';
  root.innerHTML=FiveArt.board(route)+`<div class="five-controls"><div class="five-shade"></div>
   <button class="five-spinner" data-five-spin aria-label="转动转盘"><span class="five-spinner-ring">${FiveArt.wheel()}</span>
   <b class="five-needle" aria-hidden="true"></b><b class="five-hub" aria-hidden="true">☞</b></button>
   <output class="five-result" aria-live="polite"></output><p class="five-board-hint" role="status"></p></div>`;
  const wheel=root.querySelector('[data-five-spin]'),ring=root.querySelector('.five-spinner-ring'),result=root.querySelector('.five-result');
  const hints=root.querySelector('.five-board-hint'),crab=root.querySelector('[data-five-crab]'),fx=root.querySelector('[data-five-fx]');
  const stones=[...root.querySelectorAll('[data-five-stone]')];
  function paint(){
   const k=[s.phase,s.at,s.turn,s.gift].join(':');
   if(k===key)return;key=k;
   root.dataset.fivePhase=s.phase;root.dataset.fiveAt=s.at;root.dataset.fiveTurn=s.turn;
   wheel.disabled=s.phase!=='ready';
   const wheelVisible=['ready','spin','show'].includes(s.phase);
   wheel.hidden=!wheelVisible;
   root.querySelector('.five-shade').hidden=!wheelVisible;
   if(s.phase==='spin'){
    const i=s.result?s.result-1:5, angle=1080+60*(6-i);
    ring.style.transform='rotate('+angle+'deg)';
   }else if(s.phase==='ready'){ring.style.transform='rotate(0deg)';}
   result.textContent=s.phase==='show'?(s.result?faces[s.result-1]:'炸弹'):'';
   hints.textContent=s.phase==='ready'?'点转盘中央，帮小螃蟹沿着「五」走。':
    s.phase==='bomb'?'这次留在原地，下一轮再转。':s.phase==='gift'?'看，贝壳边有个小礼物！':
    s.phase==='win'?'「五」字石路全都点亮啦！':'';
   const [x,y]=route[Math.max(0,s.at)];
   crab.setAttribute('transform','translate('+x+' '+(y-21)+')');
   crab.innerHTML=FiveArt.crab(s.gift&&s.at<=shellIndex+3,s.phase==='bomb',s.phase==='hop'||s.phase==='win');
   stones.forEach((p,i)=>p.classList.toggle('five-lit',Boolean(s.lit&(1<<i))));
   fx.innerHTML=s.phase==='gift'?FiveArt.gift(x,y-72):s.phase==='bomb'?FiveArt.smoke(x,y-60):s.phase==='win'?TwoArt.confetti():'';
  }
  function click(){if(o.hidden()||s.phase!=='ready')return;s=spin(s);paint();}
  function go(now){
   if(!isLive)return;
   if(last&&!o.hidden()){
    const prev=s;s=tick(s,now-last);paint();
    if(prev.at!==s.at&&o.hop)o.hop();
   }
   last=now;
   if(s.phase==='done'){o.next();return;}
   frame=requestAnimationFrame(go);
  }
  wheel.addEventListener('click',click);paint();frame=requestAnimationFrame(go);
  return ()=>{isLive=false;cancelAnimationFrame(frame);wheel.removeEventListener('click',click);};
 }
 return Object.freeze({route,faces,sequence,shellIndex,initial,spin,tick,mount});
})();
