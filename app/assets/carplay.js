/* EP37: pointer-capture puzzle engine; scene provides ten source/target positions. */
const CarAssembly=(()=>{
 'use strict';
 const TRAY=[262,381,500,619,738],trayY=428;
 const count=10,complete=(1<<count)-1,placed=(s,i)=>Boolean(s.mask&(1<<i));
 const initial=()=>({mask:0,phase:'build',time:0});
 function fit(s,i,x,y,pieces){
  if(!Number.isInteger(i)||i<0||i>=count||!Number.isFinite(x)||!Number.isFinite(y)||s.phase!=='build'||placed(s,i))return s;
  const q=pieces[i];
  if(!q||Math.hypot(x-q.tx,y-q.ty)>q.radius)return s;
  const mask=s.mask|(1<<i);
  return {...s,mask,time:0,phase:mask===complete?'cheer':'build'};
 }
 function tick(s,dt){
  if(s.phase!=='cheer'||!Number.isFinite(dt)||dt<=0)return s;
  const time=s.time+Math.min(80,dt);
  return {...s,time,phase:time>=1360?'done':'cheer'};
 }
 function mount(root,o){
  const pieces=o.pieces;
  if(pieces.length!==count)throw Error('car puzzle must provide 10 positions');
  let s=initial(),drag=null,selected=-1,snap=-1,timer=0,running=true,frame=0,last=0,key='';
  root.innerHTML=CarArt.board(pieces)+`<div class="car-assembly-ui"><output class="car-assembly-progress" role="status"></output>${
   pieces.map(({x,y,tx,ty,label},i)=>`<button class="car-drag" data-car-grab="${i}" aria-label="拿起${label}" style="left:${x/10}%;top:${y/5}%"></button>
    <button class="car-drop" data-car-target="${i}" aria-label="放到${label}的位置" style="left:${tx/10}%;top:${ty/5}%"></button>`).join('')
  }<p class="car-assembly-hint"></p></div>`;
  const svg=root.querySelector('.car-picture'),output=root.querySelector('.car-assembly-progress'),hint=root.querySelector('.car-assembly-hint'),
   parts=Array.from(root.querySelectorAll('[data-car-part]')),grabs=Array.from(root.querySelectorAll('[data-car-grab]')),drops=Array.from(root.querySelectorAll('[data-car-target]')),
   fx=root.querySelector('[data-car-assembly-fx]');
  function paint(){
   const k=[s.mask,s.phase,selected,snap].join(':');
   if(k!==key){
    key=k;const n=pieces.filter((q,i)=>placed(s,i)).length;
    root.dataset.carProgress=n;root.dataset.carPhase=s.phase;
    output.textContent=n+' / '+count;
    hint.textContent=s.phase==='cheer'?'十个零件都装好啦！':selected>=0?'选中「'+pieces[selected].label+'」，点它在车上的轮廓。':'拖动零件，把它们放进合适的轮廓。';
    drops.forEach((b,i)=>{b.hidden=selected!==i||s.phase!=='build';});
    const tray=pieces.map((q,i)=>i).filter(i=>!placed(s,i)).slice(0,TRAY.length);
    grabs.forEach((b,i)=>{
     const idx=tray.indexOf(i);b.hidden=idx<0||s.phase!=='build';
     if(idx>=0){b.style.left=TRAY[idx]/10+'%';b.style.top=trayY/5+'%';}
     b.setAttribute('aria-pressed',String(selected===i));
    });
    const carGlyph=root.querySelector('[data-car-glyph-fill]');
    if(carGlyph)carGlyph.setAttribute('height',String(n*10));
    if(carGlyph)carGlyph.setAttribute('y',String(349-n*10));
    const vehicle=root.querySelector('[data-car-build-car]');
    vehicle.classList.toggle('car-drive-off',s.phase==='cheer');
    fx.innerHTML=s.phase==='cheer'?CarArt.boardPassenger()+TwoArt.confetti():'';
   }
   const tray=pieces.map((q,i)=>i).filter(i=>!placed(s,i)).slice(0,TRAY.length);
   pieces.forEach((q,i)=>{
    const slot=tray.indexOf(i),dropped=placed(s,i);
    const v=drag&&drag.i===i?drag:dropped?{x:q.tx,y:q.ty}:{x:TRAY[Math.max(slot,0)],y:trayY};
    parts[i].style.display=slot<0&&!dropped?'none':'';
    parts[i].classList.toggle('car-affixed',dropped);
    parts[i].classList.toggle('car-moving',Boolean(drag&&drag.i===i));
    const ghost=root.querySelector('[data-car-outline="'+i+'"]');
    if(ghost)ghost.style.display=!dropped&&(selected===i||drag&&drag.i===i)?'':'none';
    parts[i].setAttribute('transform','translate('+v.x+' '+v.y+')');
    parts[i].classList.toggle('car-piece-snap',snap===i);
   });
  }
  function xy(ev){const b=svg.getBoundingClientRect();return [(ev.clientX-b.left)*1000/b.width,(ev.clientY-b.top)*500/b.height];}
  function apply(i,x,y){
   const prev=s;s=fit(s,i,x,y,pieces);selected=-1;
   if(prev!==s){snap=i;timer=390;o.fit();}
   paint();
  }
  function down(ev){
   const b=ev.target.closest('[data-car-grab]');
   if(!b||drag||o.hidden()||s.phase!=='build'||ev.pointerType==='mouse'&&ev.button!==0)return;
   const i=Number(b.dataset.carGrab),[x,y]=xy(ev);
   const tray=pieces.map((q,j)=>j).filter(j=>!placed(s,j)).slice(0,TRAY.length),slot=tray.indexOf(i);
   if(slot<0)return;
   const of=TRAY[slot];
   drag={i,id:ev.pointerId,b,x:of,y:trayY,ox:x,oy:y,dx:x-of,dy:y-trayY,moved:false};
   try{b.setPointerCapture(ev.pointerId);}catch(_){}
  }
  function move(ev){
   if(!drag||drag.id!==ev.pointerId||o.hidden())return;
   const [x,y]=xy(ev);drag.x=x-drag.dx;drag.y=y-drag.dy;
   drag.moved=drag.moved||Math.hypot(x-drag.ox,y-drag.oy)>10;paint();
  }
  let suppress=false;
  function up(ev){
   if(!drag||drag.id!==ev.pointerId)return;
   if(ev.type==='pointerup')move(ev);
   const d=drag;drag=null;
   if(ev.type==='pointerup'&&d.moved&&!o.hidden()){suppress=true;apply(d.i,d.x,d.y);setTimeout(()=>{suppress=false;},0);}
   else paint();
  }
  function click(ev){
   if(suppress||o.hidden())return;
   const target=ev.target.closest('[data-car-target]'),grab=ev.target.closest('[data-car-grab]');
   if(target){
    const i=Number(target.dataset.carTarget),q=pieces[i];
    if(i===selected)apply(i,q.tx,q.ty);
   }else if(grab){
    const i=Number(grab.dataset.carGrab);
    if(!placed(s,i)){selected=i===selected?-1:i;paint();}
   }
  }
  const events=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['lostpointercapture',up],['click',click]];
  events.forEach(([ev,fn])=>root.addEventListener(ev,fn));
  function go(now){
   if(!running)return;
   if(last&&!o.hidden()&&(timer||s.phase==='cheer')){
    const delta=now-last;s=tick(s,delta);timer=Math.max(0,timer-delta);
    if(!timer)snap=-1;
    paint();
   }
   last=now;if(s.phase==='done'){o.next();return;}frame=requestAnimationFrame(go);
  }
  paint();frame=requestAnimationFrame(go);
  return ()=>{running=false;cancelAnimationFrame(frame);events.forEach(([ev,fn])=>root.removeEventListener(ev,fn));};
 }
 return Object.freeze({count,initial,placed,fit,tick,mount});
})();
