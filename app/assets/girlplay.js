/* EP36 single-lane shape runner. The recorded route doesn't expose hidden thresholds. */
const GirlRun=(()=>{
 'use strict';
 const LENGTH=38500,PERIOD=3130,CROSS=2145,WINDOW=410;
 const initial=()=>({phase:'idle',t:0,used:0,hit:0,marker:-3000,matched:false});
 function gate(s){
  if(s.phase==='idle')return {i:0,f:.56,ready:false};
  if(s.phase!=='play')return null;
  const i=Math.floor(s.t/PERIOD),at=s.t-i*PERIOD;
  return {i,f:Math.min(1.16,at/CROSS),ready:Math.abs(at-CROSS)<=WINDOW,matched:Boolean(s.used&(1<<i))};
 }
 function act(s){
  if(s.phase==='idle')return {...s,phase:'play'};
  if(s.phase!=='play'||s.t-s.marker<430)return s;
  const g=gate(s),matched=g.ready&&!g.matched;
  return {...s,marker:s.t,matched,hit:s.hit+Number(matched),used:matched?s.used|(1<<g.i):s.used};
 }
 function tick(s,ms){
  if(!Number.isFinite(ms)||ms<=0||s.phase==='idle'||s.phase==='done')return s;
  const t=s.t+Math.min(80,ms);
  return {...s,t,phase:t>=LENGTH+1440?'done':t>=LENGTH?'cheer':'play'};
 }
 function mount(root,o){
  let s=initial(),frame=0,last=0,live=true,key='';
  root.innerHTML=GirlArt.track()+'<div class="girl-run-ui"><div class="girl-health"><span aria-label="五颗爱心">♥ ♥ ♥ ♥ ♥</span>'+
    '<svg viewBox="0 0 44 44"><circle class="girl-timer-track" cx="22" cy="22" r="17"/><circle data-girl-ring cx="22" cy="22" r="17"/></svg><b data-girl-countdown></b></div>'+
    '<button class="girl-run-btn" data-girl-shape aria-label="摆女字姿势">女</button><p class="girl-run-hint" role="status"></p></div>';
  const q=n=>root.querySelector('[data-girl-'+n+']'),door=q('gate'),player=q('runner'),fx=q('fx'),hint=root.querySelector('.girl-run-hint'),ring=q('ring'),count=q('countdown'),button=q('shape');
  function paint(){
   const g=gate(s), pose=s.t-s.marker<530, flash=pose&&s.matched,remain=Math.max(0,LENGTH-s.t),
    countdown=s.phase==='play'&&remain<=3000?Math.ceil(remain/1000):0,k=[s.phase,pose,flash,g&&g.ready,countdown].join(':');
   if(k!==key){
    key=k;root.dataset.girlPhase=s.phase;root.dataset.girlReady=g&&g.ready?'yes':'no';root.dataset.girlHits=s.hit;
    player.innerHTML=GirlArt.runner(pose);button.hidden=s.phase==='cheer'||s.phase==='done';
    button.classList.toggle('girl-run-ready',Boolean(g&&g.ready));count.textContent=countdown||'';
    ring.classList.toggle('girl-time-red',Boolean(countdown));
    fx.innerHTML=s.phase==='cheer'?TwoArt.confetti():flash?GirlArt.flash(): '';
    hint.textContent=s.phase==='idle'?'点绿色「女」，开始跑。':s.phase==='cheer'?'跑完啦！':flash?'姿势对上啦！':g&&g.ready?'现在点「女」，穿过门！':'等木门靠近，再摆姿势。';
   }
   if(g){
    const f=g.f, k=.08+Math.pow(f,2)*.91,y=162+Math.pow(f,2)*219;
    if(door.dataset.match!==String(g.matched)){
     door.dataset.match=String(g.matched);door.innerHTML=GirlArt.gate(g.matched);
    }
    door.setAttribute('transform','translate(495 '+y+') scale('+k+')');
    door.style.opacity=g.matched?'.46':f>=1.11?'.24':'1';
   }else{door.style.opacity='0';}
   const hop=pose?Math.sin(Math.min(1,(s.t-s.marker)/530)*Math.PI)*51:0;
   const stride=s.phase==='play'&&!pose?Math.sin(s.t/52)*3.7:0;
   player.setAttribute('transform','translate(495 '+(432-hop+stride)+') scale(.82)');
   ring.setAttribute('stroke-dashoffset',String(106.8*Math.min(1,s.t/LENGTH)));
  }
  const click=()=>{if(o.hidden())return;const before=s.hit;s=act(s);paint();if(s.hit>before)o.match();};
  function go(now){
   if(!live)return;
   if(last&&!o.hidden()){s=tick(s,now-last);paint();}
   last=now;if(s.phase==='done'){o.next();return;}frame=requestAnimationFrame(go);
  }
  button.addEventListener('click',click);paint();frame=requestAnimationFrame(go);
  return ()=>{live=false;cancelAnimationFrame(frame);button.removeEventListener('click',click);};
 }
 return Object.freeze({LENGTH,PERIOD,CROSS,WINDOW,initial,gate,act,tick,mount});
})();
