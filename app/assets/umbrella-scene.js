'use strict';
const UmbrellaScene=(()=>{
 function mount(board,session,actions){
  if(!board)return ()=>{};
  const field=board.querySelector('.umbrella-field'),pilot=board.querySelector('.umbrella-flyer');
  const start=board.querySelector('[data-umbrella-open]'),hint=board.querySelector('.umbrella-hint');
  const buttons=Array.from(board.querySelectorAll('[data-umbrella-steer]'));
  const tokens=new Map();
  let active=null,frame=0,last=0,depart=0,disposed=false,display='';
  function notice(value){hint.textContent=value;}
  function paint(){
   const effects=session.started&&!session.finished, withFriend=session.ms>=10200;
   board.dataset.phase=session.finished?'island':session.started?'flying':'waiting';
   board.dataset.umbrella=session.type;
   board.dataset.changes=String(session.changes);
   board.dataset.next=String(session.next);
   board.dataset.result=session.latest;
   board.classList.toggle('umbrella-struck',session.ms<session.hitUntil);
   pilot.hidden=!session.started;
   start.hidden=session.started;
   buttons.forEach(b=>b.hidden=!effects);
   if(!session.started)return;
   pilot.style.left=((session.finished?.53:session.x)*100)+'%';
   const appearance=session.type+'|'+withFriend;
   if(appearance!==display){pilot.innerHTML=UmbrellaArt.pilot(session.type,withFriend);display=appearance;}
   const items=effects?UmbrellaFlight.visible(session):[];
   const still=new Set(items.map(item=>item.id));
   for(const [id,node] of tokens)if(!still.has(id)){node.remove();tokens.delete(id);}
   for(const item of items){
    let el=tokens.get(item.id);
    if(!el){
     el=document.createElement('span');
     el.className='umbrella-token';el.dataset.token=item.kind;
     el.innerHTML=UmbrellaArt.token(item.kind);
     el.style.left=item.lane*100+'%';field.appendChild(el);tokens.set(item.id,el);
    }
    el.style.top=item.y*100+'%';
   }
  }
  function tick(now){
   if(disposed)return;
   if(!actions.hidden()&&last){
    for(const action of UmbrellaFlight.advance(session,now-last)){
     if(action.result==='change'){
      notice('接到了新雨伞！');actions.pickup();
     }else if(action.result==='flicker'){
      notice('闪电掠过，继续飞。');
     }else if(action.result==='land'){
      notice('飞到小岛啦！');actions.arrival();
      const shower=document.createElement('div');shower.className='umbrella-shower';shower.setAttribute('aria-hidden','true');
      for(let i=0;i<16;i++){
       const canopy=document.createElement('i');
       canopy.style.left=(7+i*19%89)+'%';canopy.style.top=(22+i*23%69)+'%';
       canopy.style.animationDelay=(i%5*.08)+'s';canopy.innerHTML=UmbrellaArt.token(UmbrellaData.types[i%5]);shower.appendChild(canopy);
      }
      board.appendChild(shower);
      depart=setTimeout(()=>{if(!disposed)actions.complete();},1850);
     }
    }
   }
   last=now;paint();
   if(!session.finished)frame=requestAnimationFrame(tick);
  }
  function launch(){
   if(actions.hidden()||!UmbrellaFlight.open(session))return;
   notice('左右拖动小猫，接住雨伞泡泡。');paint();frame=requestAnimationFrame(tick);
  }
  function move(x){
   const b=board.getBoundingClientRect();
   if(b.width>0)UmbrellaFlight.steer(session,(x-b.left)/b.width);
   paint();
  }
  function down(e){
   if(actions.hidden()||!session.started||session.finished||active!==null||!e.isPrimary||e.button!==0||e.target.closest('button'))return;
   active=e.pointerId;
   if(board.setPointerCapture)board.setPointerCapture(active);
   move(e.clientX);
  }
  function drag(e){if(e.pointerId===active&&!actions.hidden())move(e.clientX);}
  function up(e){if(e.pointerId===active)active=null;}
  const nudge=e=>{
   if(actions.hidden())return;
   UmbrellaFlight.steer(session,session.x+.13*Number(e.currentTarget.dataset.umbrellaSteer));paint();
  };
  start.addEventListener('click',launch);
  buttons.forEach(b=>b.addEventListener('click',nudge));
  board.addEventListener('pointerdown',down);board.addEventListener('pointermove',drag);
  board.addEventListener('pointerup',up);board.addEventListener('pointercancel',up);
  paint();
  if(session.started&&!session.finished)frame=requestAnimationFrame(tick);
  return ()=>{
   disposed=true;
   cancelAnimationFrame(frame);clearTimeout(depart);
   start.removeEventListener('click',launch);buttons.forEach(b=>b.removeEventListener('click',nudge));
   board.removeEventListener('pointerdown',down);board.removeEventListener('pointermove',drag);
   board.removeEventListener('pointerup',up);board.removeEventListener('pointercancel',up);
  };
 }
 return Object.freeze({mount});
})();
