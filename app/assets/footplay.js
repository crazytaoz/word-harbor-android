/* EP32: a timed, friendly soccer drill; the observed score is not a pass threshold. */
const FootKick=(()=>{
 'use strict';
 const LIMIT=20500,PERIOD=1690,SPOT=475,SPEED=.44,ORDER=['ball','ball','ball','ball','spike','ball','large','ball','spike','ball','ball','large'];
 const initial=()=>({phase:'idle',score:0,time:0,used:0,shots:[],notice:'',stamp:0});
 function incoming(s){
   if(s.phase==='idle')return {kind:'ball',x:SPOT,index:-1};
   if(s.phase!=='run')return null;
   const index=Math.min(ORDER.length-1,Math.floor(s.time/PERIOD));
   if(s.used&(1<<index))return null;
   const x=870-(s.time-index*PERIOD)*SPEED;
   return x<369?null:{kind:ORDER[index],x,index};
 }
 function kick(s){
   const ball=incoming(s);
   if(s.phase==='idle')return {phase:'run',score:1,time:0,used:0,shots:[{time:0,x:SPOT,big:false}],notice:'goal',stamp:0};
   if(s.phase!=='run')return s;
   if(!ball||Math.abs(ball.x-SPOT)>61)return {...s,notice:'wait',stamp:s.time};
   if(ball.kind==='spike')return {...s,notice:'skip',stamp:s.time};
   return {...s,score:s.score+1,used:s.used|(1<<ball.index),notice:'goal',stamp:s.time,
     shots:[...s.shots,{time:s.time,x:ball.x,big:ball.kind==='large'}]};
 }
 function tick(s,dt){
   if(!Number.isFinite(dt)||dt<=0||['idle','done'].includes(s.phase))return s;
   const time=s.time+Math.min(78,dt),phase=time>=LIMIT+1340?'done':time>=LIMIT?'finish':'run';
   return {...s,time,phase,shots:s.shots.filter(x=>time-x.time<710),notice:time-s.stamp>610?'':s.notice};
 }
 function mount(root,options){
  let state=initial(),last=0,frame=0,live=true,stamp='';
  root.innerHTML=FootArt.field()+'<div class="foot-controls"><div class="foot-score" aria-live="polite"><span aria-hidden="true">⚽ </span><b data-foot-score></b>'+
    '<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="14" class="foot-ring-base"/><circle cx="18" cy="18" r="14" data-foot-ring class="foot-ring"/></svg></div>'+
    '<button class="foot-kick" data-foot-kick aria-label="踢足球">足</button><p class="foot-hint" role="status"></p></div>';
  const q=n=>root.querySelector('[data-foot-'+n+']'),robot=q('robot'),ball=q('ball'),shots=q('shots'),fireworks=q('fireworks'),
   board=q('score'),ring=q('ring'),button=q('kick'),hint=root.querySelector('.foot-hint');
  function paint(){
   const {phase,score,notice,time}=state,b=incoming(state),t=b?b.kind:'',
     ready=Boolean(b&&Math.abs(b.x-SPOT)<=61),key=phase+':'+score+':'+notice+':'+ready+':'+t;
   if(key!==stamp){
    stamp=key;root.dataset.footPhase=phase;root.dataset.footScore=score;root.dataset.footTarget=t;root.dataset.footReady=ready?'yes':'no';
    board.textContent=String(score).padStart(2,'0');button.hidden=phase==='finish'||phase==='done';
    button.classList.toggle('foot-ready',ready&&t!=='spike');
    robot.innerHTML=FootArt.robot(notice==='goal');
    ball.innerHTML=t?FootArt.ball(t):'';
    fireworks.innerHTML=phase==='finish'?TwoArt.confetti():'';
    hint.textContent=phase==='idle'?'点紫色「足」，把第一颗球踢进球门。':phase==='finish'?'时间到！这次踢进 '+score+' 球。':
      notice==='goal'?'进球啦！':ready&&t==='spike'?'让带刺球滚过去。':ready?'足球进黄圈了，现在踢。':'等足球滚进黄圈再踢。';
   }
   robot.setAttribute('transform','translate(386 367) scale(1.08)');
   if(b)ball.setAttribute('transform','translate('+b.x+' 381) rotate('+(phase==='idle'?0:(b.x-870)*.74)+') scale('+(b.kind==='large'?1.36:1)+')');
   shots.innerHTML=state.shots.map(v=>{
    const f=Math.min(1,(time-v.time)/710);
    return FootArt.a(v.x+(817-v.x)*f,381-82*f-Math.sin(Math.PI*f)*125,v.big?1.29-.6*f:1-.47*f,FootArt.ball());
   }).join('');
   ring.setAttribute('stroke-dashoffset',String(88*Math.min(1,time/LIMIT)));
   ring.classList.toggle('foot-ring-red',LIMIT-time<5200);
  }
  function input(){
   if(options.hidden())return;
   const old=state.score;state=kick(state);paint();
   if(state.score>old) options.goal();
  }
  function loop(now){
   if(!live)return;
   if(last&&!options.hidden()&&state.phase!=='idle'){state=tick(state,now-last);paint();}
   last=now;
   if(state.phase==='done'){options.next();return;}
   frame=requestAnimationFrame(loop);
  }
  button.addEventListener('click',input);
  paint();frame=requestAnimationFrame(loop);
  return ()=>{live=false;button.removeEventListener('click',input);cancelAnimationFrame(frame);};
 }
 return Object.freeze({LIMIT,PERIOD,SPOT,SPEED,ORDER,initial,incoming,kick,tick,mount});
})();
