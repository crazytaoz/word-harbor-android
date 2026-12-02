'use strict';
const HeadPlay=(()=>{
 const data=HeadData;
 const ordered=data.cast.map(a=>a.shape);
 const fresh=()=>({turn:0,ms:0,won:0,dropped:-1,result:'',notice:'',done:false});
 const maxWins=3;
 const run=7400, flight=300;
 const xAt=ms=>-.1+1.23*Math.max(0,ms)/run;
 const castAt=state=>data.cast[state.turn%data.cast.length];
 function racks(state){
  const turn=state.turn, focus=turn%3;
  return data.lanes.map((_,lane)=>ordered[(turn+(lane-focus+3)%3)%ordered.length]);
 }
 function advance(state,elapsed){
  if(state.done)return;
  state.ms+=Math.min(80,Math.max(0,elapsed))*(state.result==='fit'?1.85:1);
  if(state.ms>=run){
   if(state.won>=maxWins){state.done=true;return;}
   state.turn++;state.ms=0;state.dropped=-1;state.result='';state.notice='';
  }
 }
 function drop(state,lane){
  if(state.done||state.dropped!==-1||!Number.isInteger(lane)||lane<0||lane>=3)return '';
  state.dropped=lane;
  const helmet=racks(state)[lane], driver=castAt(state);
  const position=xAt(state.ms+flight);
  state.result=data.judgeDrop(driver.shape,helmet,lane,position);
  if(state.result==='fit'){state.won++;state.notice='戴对啦！赛车加速！';}
  else state.notice=state.result==='miss'?'等车到夹子下方再点。':'找跟赛车手头形一样的头盔。';
  return state.result;
 }
 function mount(board,session,actions){
  if(!board)return ()=>{};
  const car=board.querySelector('.head-race-car'), slots=Array.from(board.querySelectorAll('[data-head-claw]'));
  const mark=board.querySelector('.head-race-status'), tips=board.querySelector('.head-race-tip');
  let previous=0,frame=0,lastTurn=-1,ended=false,closing=false;
  function paint(){
   const current=castAt(session);
   if(lastTurn!==session.turn){
    lastTurn=session.turn;
    car.innerHTML=HeadArt.driver(current,false);
    racks(session).forEach((shape,lane)=>{
     const item=data.cast.find(actor=>actor.shape===shape);
     slots[lane].innerHTML=HeadArt.claw(item);
     slots[lane].classList.remove('head-drop');
     slots[lane].disabled=false;
     slots[lane].setAttribute('aria-label','投下'+HeadArt.name(shape)+'头盔');
    });
   }
   board.dataset.shape=current.shape;
   board.dataset.result=session.result;
   board.dataset.won=String(session.won);
   const p=xAt(session.ms);
   car.style.left=(100*p)+'%';
   slots.forEach((s,lane)=>s.classList.toggle('head-over',Math.abs(data.lanes[lane]-xAt(session.ms+flight))<=.075));
   if(session.dropped>=0){
    slots.forEach(s=>s.disabled=true);
    slots[session.dropped].classList.add('head-drop');
   }
   if(session.result==='fit'&&!car.querySelector('.head-helmet-worn'))car.innerHTML=HeadArt.driver(current,true);
   const score='已戴好 '+session.won+' / '+maxWins+' 顶';
   const hint=session.notice||'车到对应头盔下方时，点一下夹子。';
   if(mark.textContent!==score)mark.textContent=score;
   if(tips.textContent!==hint)tips.textContent=hint;
   if(session.done&&!ended){ended=true;actions.complete();}
  }
  function tick(now){
   if(closing)return;
   if(!actions.hidden()&&previous)advance(session,now-previous);
   previous=now;paint();
   if(!session.done)frame=requestAnimationFrame(tick);
  }
  function tap(e){
   if(actions.hidden())return;
   const hit=e.target.closest('[data-head-claw]');
   if(!hit||!board.contains(hit)||hit.disabled)return;
   const result=drop(session,Number(hit.dataset.headClaw));
   if(result){paint();actions.feedback(result);}
  }
  board.addEventListener('click',tap);
  paint();frame=requestAnimationFrame(tick);
  return ()=>{closing=true;cancelAnimationFrame(frame);board.removeEventListener('click',tap);};
 }
 return Object.freeze({fresh,advance,drop,castAt,racks,xAt,flight,run,maxWins,mount});
})();
if(typeof module==='object')module.exports={HeadPlay};
