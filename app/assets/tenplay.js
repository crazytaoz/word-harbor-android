/* EP45 candy-town crossroads. Each vehicle occupies its surveyed lane cells.
 * Only a clear forward path lets it move. The video does not prove a unique solution. */
const TenTraffic=(()=>{
 'use strict';
 const row=(id,kind,axis,at,length=1)=>Object.freeze({id,kind,axis,at,length});
 const make=(...vehicles)=>Object.freeze(vehicles);
 const boards=Object.freeze([
  make(row('ambulance','ambulance','h',-5),row('yellow','yellow','h',-4),row('fire','fire','h',-3),
    row('bus','bus','h',1,2),row('dump','dump','h',3),row('pink','pink','h',4),
    row('police','police','v',-2),row('cross-blue','blue','v',0),row('red','red','v',1),row('bottom-blue','blue','v',2)),
  make(row('tank','tank','h',-5),row('tow','tow','h',-4),row('side-blue','blue','h',-3),
    row('tractor','tractor','h',0),row('yellow','yellow','h',1),row('bus','bus','h',2,2),row('dump','dump','h',4),
    row('police','police','v',-2),row('bottom-blue','blue','v',1),row('red','red','v',2))
 ]);
 const initial=()=>({board:0,left:boards[0].map(v=>v.id),phase:'drive',elapsed:0,move:null,blocked:null});
 function blocking(candidate,onRoad){
  return onRoad.find(v=>v.id!==candidate.id&&(v.axis===candidate.axis
    ? v.at>candidate.at
    : candidate.at<0&&v.at<=0&&v.at+v.length>0))||null;
 }
 function choose(s,id){
   if(s.phase!=='drive'||!s.left.includes(id))return s;
   const onRoad=boards[s.board].filter(v=>s.left.includes(v.id));
   const v=onRoad.find(v=>v.id===id);
   if(blocking(v,onRoad))return {...s,blocked:id,elapsed:0};
   return {...s,phase:'moving',elapsed:0,move:id,blocked:null};
 }
 function tick(s,dt){
   if(!Number.isFinite(dt)||dt<=0||s.phase==='done'||(s.phase==='drive'&&!s.blocked))return s;
   const elapsed=s.elapsed+Math.min(dt,85);
   if(s.phase==='drive'&&elapsed>=700)return {...s,blocked:null,elapsed:0};
   if(s.phase==='moving'&&elapsed>=520){
     const left=s.left.filter(id=>id!==s.move);
     return {...s,left,elapsed:0,move:null,phase:left.length?'drive':s.board===0?'pan':'reveal'};
   }
   if(s.phase==='pan'&&elapsed>=1250)return {...initial(),board:1,left:boards[1].map(v=>v.id)};
   if(s.phase==='reveal'&&elapsed>=1880)return {...s,phase:'done',elapsed:0};
   return {...s,elapsed};
 }
 function mount(root,o){
  let s=initial(),raf=0,last=0,alive=true,key='',start=null,ignoreClickUntil=0;
  const draw=()=>{
   const k=[s.board,s.phase,s.left.join(','),s.move,s.blocked].join('|');
   if(k===key)return;key=k;root.dataset.tenBoard=s.board;root.dataset.tenPhase=s.phase;
   root.dataset.tenLeft=s.left.length;root.innerHTML=o.art(s,boards[s.board]);
  };
  function frame(now){
   if(!alive)return;
   if(last&&!o.hidden())s=tick(s,now-last);
   last=now;if(s.phase==='done'){alive=false;o.next();return;}
   draw();raf=requestAnimationFrame(frame);
  }
  function activate(id){
   if(o.hidden())return;
   const next=choose(s,id);
   if(next===s)return;
   if(next.phase==='moving')o.go();else if(next.blocked)o.bump();
   s=next;draw();
  }
  const car=e=>e.target.closest('[data-ten-car]');
  const click=e=>{
   const b=car(e);if(!b||b.disabled||(e.detail&&performance.now()<ignoreClickUntil))return;
   activate(b.dataset.tenCar);
  };
  const down=e=>{const b=car(e);if(b&&!b.disabled&&s.phase==='drive')start={id:b.dataset.tenCar,axis:b.dataset.axis,x:e.clientX,y:e.clientY,pointer:e.pointerId};};
  const up=e=>{
   if(!start||start.pointer!==e.pointerId)return;
   const dx=e.clientX-start.x,dy=e.clientY-start.y;
   const direction=start.axis==='h'?dx:dy,cross=start.axis==='h'?dy:dx;
   if(Math.max(Math.abs(dx),Math.abs(dy))>=22){
    ignoreClickUntil=performance.now()+400;
    if(direction>=22&&direction>Math.abs(cross))activate(start.id);
   }
   start=null;
  };
  const cancel=()=>{start=null;};
  root.addEventListener('click',click);root.addEventListener('pointerdown',down);
  document.addEventListener('pointerup',up);document.addEventListener('pointercancel',cancel);
  draw();raf=requestAnimationFrame(frame);
  return ()=>{
    alive=false;cancelAnimationFrame(raf);
    root.removeEventListener('click',click);root.removeEventListener('pointerdown',down);
    document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',cancel);
  };
 }
 return Object.freeze({boards,initial,blocking,choose,tick,mount});
})();
