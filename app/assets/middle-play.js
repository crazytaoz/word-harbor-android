'use strict';
const MiddlePlay=(()=>{
 const data=MiddleData;
 const pace=4200, interval=980, flight=120, cooldown=420;
 const shapes=['plain','green','purple','orange','green','orange','plain','purple','orange','green'];
 const fresh=()=>({ms:0,score:0,attemptAt:-cooldown,result:'',lastCatch:null,collected:new Set()});
 function inFlight(state){
  const first=Math.max(0,Math.floor((state.ms-pace)/interval));
  const last=Math.floor(state.ms/interval);
  const items=[];
  for(let i=first;i<=last;i++){
   const age=state.ms-i*interval;
   if(age>pace||state.collected.has(i))continue;
   items.push({id:i,food:shapes[i%shapes.length],x:position(age),y:i%2===0?.34:.27});
  }
  return items;
 }
 function position(age){return -.08+1.17*age/pace;}
 function advance(state,elapsed){
  state.ms=Math.min(data.roundMs,state.ms+Math.max(0,Math.min(100,Number.isFinite(elapsed)?elapsed:0)));
 }
 function skewer(state){
  if(state.ms>=data.roundMs||state.ms-state.attemptAt<cooldown)return '';
  state.attemptAt=state.ms;
  const items=inFlight(state).map(i=>({...i,x:position(state.ms-i.id*interval+flight)}))
   .filter(i=>i.x>=0&&i.x<=1).sort((a,b)=>Math.abs(a.x-data.targetX)-Math.abs(b.x-data.targetX));
  const closest=items[0];
  const result=closest?data.judgeSkewer(closest.food,closest.x):'miss';
  if(result==='toast'){
   state.score++;
   state.collected.add(closest.id);state.lastCatch=closest;
  }
  state.result=result;
  return result;
 }
 function mount(board,session,actions){
  if(!board)return ()=>{};
  const field=board.querySelector('.middle-toast-field'), button=board.querySelector('[data-middle-skewer]');
  const score=board.querySelector('.middle-bake-score'), time=board.querySelector('.middle-bake-clock');
  const hint=board.querySelector('.middle-bake-hint'), result=board.querySelector('.middle-bake-result');
  const visible=new Map(), caught=board.querySelector('.middle-toast-caught');
  let prev=0,frame=0,over=false,closing=false,endTimer=0;
  function paint(){
   const items=inFlight(session), keep=new Set(items.map(item=>item.id));
   for(const [id,n] of visible)if(!keep.has(id)){n.remove();visible.delete(id);}
   for(const item of items){
    let node=visible.get(item.id);
    if(!node){
     node=document.createElement('i');node.dataset.food=item.food;node.innerHTML=MiddleArt.bread(item.food);
     node.style.top=(item.y*100)+'%';visible.set(item.id,node);field.appendChild(node);
    }
    node.style.transform='translate3d('+((item.x-.5)*board.clientWidth)+'px,-50%,0)';
   }
   board.dataset.score=String(session.score);
   board.dataset.result=session.result;
   button.classList.toggle('is-ready',items.some(item=>data.judgeSkewer(item.food,position(session.ms-item.id*interval+flight))==='toast'));
   button.classList.toggle('is-raised',session.ms-session.attemptAt<295);
   const seconds=Math.ceil((data.roundMs-session.ms)/1000);
   if(time.textContent!==String(seconds))time.textContent=String(seconds);
   if(score.textContent!==String(session.score))score.textContent=String(session.score);
   time.classList.toggle('middle-last-seconds',seconds<=5);
   if(session.ms>=data.roundMs&&!over){
    over=true;button.disabled=true;result.hidden=false;result.textContent='串好了 '+session.score+' 片吐司！';
    endTimer=setTimeout(()=>{if(!closing)actions.complete();},2250);
   }
  }
  function tick(now){
   if(closing)return;
   if(prev&&!actions.hidden())advance(session,now-prev);
   prev=now;paint();
   if(!over)frame=requestAnimationFrame(tick);
  }
  function tap(){
   if(closing||over||actions.hidden())return;
   const value=skewer(session);
   if(!value)return;
   if(value==='toast'&&session.lastCatch){
    const chip=document.createElement('i');
    chip.style.top=(session.lastCatch.y*100)+'%';chip.innerHTML=MiddleArt.bread(session.lastCatch.food);caught.textContent='';caught.appendChild(chip);
    chip.addEventListener('animationend',()=>{if(chip.parentNode===caught)chip.remove();},{once:true});
   }
   hint.textContent=value==='toast'?'串到吐司啦！':value==='not-toast'?'这不是吐司，再等下一片。':'等吐司来到木签正上方。';
   paint();actions.feedback(value);
  }
  button.addEventListener('click',tap);
  paint();frame=requestAnimationFrame(tick);
  return ()=>{closing=true;button.removeEventListener('click',tap);cancelAnimationFrame(frame);clearTimeout(endTimer);};
 }
 return Object.freeze({fresh,inFlight,advance,skewer,mount,pace,interval,flight,cooldown});
})();
if(typeof module==='object')module.exports={MiddlePlay};
