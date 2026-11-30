/* EP33: a virtual kitchen scanner, not a cutting or real tool manipulation activity. */
const KnifeScan=(()=>{
 'use strict';
 const spots=Object.freeze([{x:823,y:406,rx:56,ry:42,label:'紫桶'},{x:649,y:210,rx:46,ry:45,label:'橙手套'},
  {x:427,y:157,rx:61,ry:37,label:'蓝油烟机'},{x:779,y:135,rx:54,ry:35,label:'右上橱柜'}].map(Object.freeze));
 const initial=()=>({x:497,y:336,mask:0,phase:'scan',flash:0,time:0,last:-1});
 const count=mask=>spots.filter((v,i)=>Boolean(mask&(1<<i))).length;
 function active(s){
  return spots.findIndex((p,i)=>!(s.mask&(1<<i))&&((s.x-p.x)/p.rx)**2+((s.y-p.y)/p.ry)**2<=1);
 }
 function collect(s){
  const i=active(s);
  if(s.phase!=='scan'||i<0)return s;
  const mask=s.mask|(1<<i);
  return {...s,mask,last:i,flash:650,time:0,phase:count(mask)===4?'celebrate':'scan'};
 }
 function move(s,x,y,discover=false){
  if(s.phase!=='scan'||!Number.isFinite(x)||!Number.isFinite(y))return s;
  const p={...s,x:Math.min(897,Math.max(118,x)),y:Math.min(433,Math.max(112,y))};
  return discover?collect(p):p;
 }
 function tick(s,dt){
  if(!Number.isFinite(dt)||dt<=0||s.phase==='done')return s;
  const ms=Math.min(73,dt),flash=Math.max(0,s.flash-ms),time=s.time+ms;
  return {...s,flash,time,phase:s.phase==='celebrate'&&time>=1620?'done':s.phase};
 }
 function mount(root,o){
  let state=initial(),last=0,frame=0,live=true,key='',pointer=null;
  root.innerHTML=KnifeArt.kitchen()+'<div class="knife-controls">'+spots.map((s,i)=>'<button data-knife-spot="'+i+'" class="knife-spot" style="left:'+s.x/10+'%;top:'+s.y/5+'%" aria-label="扫描'+s.label+'"></button>').join('')+
    '<button data-knife-drag class="knife-drag" aria-label="拖动扫描仪"><span aria-hidden="true">☞</span></button>'+
    '<div class="knife-count" role="status"></div><p class="knife-hint"></p></div>';
  const svg=root.querySelector('.knife-picture'),lens=root.querySelector('[data-knife-lens]'),
    cook=root.querySelector('[data-knife-chef]'),effect=root.querySelector('[data-knife-effect]'),
    drag=root.querySelector('[data-knife-drag]'),countEl=root.querySelector('.knife-count'),hint=root.querySelector('.knife-hint'),
    targets=Array.from(root.querySelectorAll('[data-knife-spot]'));
  function paint(){
   const {x,y,mask,phase,flash,last}=state,i=active(state),num=count(mask),k=phase+':'+mask+':'+i+':'+(flash>0);
   lens.setAttribute('transform','translate('+x+' '+y+') scale(.92)');
   drag.style.left=x/10+'%';drag.style.top=y/5+'%';drag.hidden=phase!=='scan';
   if(k!==key){
    key=k;root.dataset.knifeCount=num;root.dataset.knifePhase=phase;root.dataset.knifeLight=flash||i>=0?'green':'red';
    lens.innerHTML=KnifeArt.scanner(Boolean(flash||i>=0),flash?last:i);
    cook.innerHTML=KnifeArt.cook(phase==='celebrate'||flash>0);cook.setAttribute('transform','translate(158 421) scale(.99)');
    effect.innerHTML=phase==='celebrate'?TwoArt.confetti():flash?KnifeArt.a(x,y-80,.65,KnifeArt.faceBlade(false)):'';
    countEl.textContent=num+' / 4';
    hint.textContent=phase==='celebrate'?'四把都找到了！':flash?'扫描到了！继续看看别处。':'拖着扫描仪找藏起来的四把刀。';
    targets.forEach((btn,j)=>{btn.disabled=phase!=='scan'||Boolean(mask&(1<<j));});
   }
  }
  function coords(e){
   const b=svg.getBoundingClientRect();
   return [(e.clientX-b.x)*1000/b.width,(e.clientY-b.y)*500/b.height];
  }
  function change(s){
   const got=s.mask!==state.mask;state=s;paint();if(got)o.found();
  }
  function down(e){
   if(pointer||o.hidden()||state.phase!=='scan'||e.pointerType==='mouse'&&e.button!==0)return;
   const [x,y]=coords(e);pointer={id:e.pointerId,dx:x-state.x,dy:y-state.y};
   try{drag.setPointerCapture(e.pointerId);}catch(_){}
  }
  function pan(e){
   if(!pointer||e.pointerId!==pointer.id||o.hidden())return;
   const [x,y]=coords(e);change(move(state,x-pointer.dx,y-pointer.dy,true));
  }
  function up(e){if(pointer&&e.pointerId===pointer.id){if(e.type==='pointerup')pan(e);pointer=null;}}
  function click(e){
   const b=e.target.closest('[data-knife-spot]');
   if(b&&!b.disabled&&!o.hidden()){const p=spots[Number(b.dataset.knifeSpot)];change(move(state,p.x,p.y,true));}
  }
  const events=[['pointerdown',down],['pointermove',pan],['pointerup',up],['pointercancel',up],['lostpointercapture',up]];
  events.forEach(([e,f])=>drag.addEventListener(e,f));root.addEventListener('click',click);
  function run(now){
   if(!live)return;
   if(last&&!o.hidden()&&(state.flash||state.phase==='celebrate')){state=tick(state,now-last);paint();}
   last=now;if(state.phase==='done'){o.next();return;}frame=requestAnimationFrame(run);
  }
  paint();frame=requestAnimationFrame(run);
  return ()=>{live=false;cancelAnimationFrame(frame);root.removeEventListener('click',click);events.forEach(([e,f])=>drag.removeEventListener(e,f));};
 }
 return Object.freeze({spots,initial,count,active,collect,move,tick,mount});
})();
