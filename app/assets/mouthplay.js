/* EP1. Any of the three mouths may receive food; exact original assignment
   rules cannot be inferred from the recording. */
const MouthFeed=(()=>{
 'use strict';
 const trays=Object.freeze([Object.freeze(['green-chili','pizza','grapes']),
  Object.freeze(['cake','drumstick','red-chili']),Object.freeze(['grapes','cake','drumstick'])]);
 const initial=()=>({tray:0,remaining:[0,1,2],phase:'feed',recipient:null,food:null});
 function drop(s,slot,recipient){
  if(s.phase!=='feed'||!Number.isInteger(recipient)||recipient<0||recipient>2||!s.remaining.includes(slot))return s;
  return {...s,remaining:s.remaining.filter(i=>i!==slot),phase:'react',recipient,food:trays[s.tray][slot]};
 }
 function advance(s){
  if(s.phase!=='react')return s;
  if(s.remaining.length)return {...s,phase:'feed',recipient:null,food:null};
  if(s.tray===trays.length-1)return {...s,phase:'done',recipient:null,food:null};
  return {...initial(),tray:s.tray+1};
 }
 function mount(root,o){
  let model=initial(),drag=null,timer=0,alive=true;
  function paint(){root.dataset.mouthTray=model.tray;root.dataset.mouthPhase=model.phase;root.innerHTML=o.art(model);}
  function clear(){if(!drag)return;const node=drag.node;drag=null;node.style.transform='';node.classList.remove('mouth-dragging');}
  function down(e){
   if(!alive||drag||o.hidden()||model.phase!=='feed'||e.button!==0)return;
   const node=e.target.closest('[data-mouth-food]');
   if(!node||!root.contains(node))return;
   drag={id:e.pointerId,node,x:e.clientX,y:e.clientY};
   try{node.setPointerCapture(e.pointerId);}catch(_){}
   e.preventDefault();node.classList.add('mouth-dragging');
  }
  function move(e){
   if(!drag||drag.id!==e.pointerId)return;
   if(o.hidden()){clear();return;}
   const b=root.getBoundingClientRect();
   if(!b.width||!b.height)return;
   drag.node.style.transform='translate('+((e.clientX-drag.x)*1000/b.width)+'px,'+((e.clientY-drag.y)*500/b.height)+'px)';
  }
  function up(e){
   if(!drag||drag.id!==e.pointerId)return;
   const slot=Number(drag.node.dataset.mouthFood);
   const hit=Array.from(root.querySelectorAll('[data-mouth-target]')).find(el=>{
    const b=el.getBoundingClientRect();return e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom;
   });
   clear();if(!hit||o.hidden())return;
   const next=drop(model,slot,Number(hit.dataset.mouthTarget));if(next===model)return;
   model=next;paint();o.hit(model.food);
   const resume=()=>{
    if(!alive)return;
    if(o.hidden()){timer=setTimeout(resume,160);return;}
    model=advance(model);if(model.phase==='done'){o.next();return;}paint();
   };
   timer=setTimeout(resume,model.food.includes('chili')?1040:680);
  }
  const events={pointerdown:down,pointermove:move,pointerup:up,pointercancel:clear};
  Object.keys(events).forEach(k=>root.addEventListener(k,events[k]));paint();
  return ()=>{alive=false;clearTimeout(timer);clear();Object.keys(events).forEach(k=>root.removeEventListener(k,events[k]));};
 }
 return Object.freeze({trays,initial,drop,advance,mount});
})();
