/* EP39: two layouts of the same seven-piece puzzle. */
const SevenTangram=(()=>{
 'use strict';
 const all=127, initial=()=>({round:0,mask:0,phase:'solve',time:0});
 const has=(s,i)=>Boolean(s.mask&(1<<i));
 function drop(s,i,x,y,pieces){
  if(s.phase!=='solve'||!Number.isInteger(i)||i<0||i>=7||has(s,i)||!Number.isFinite(x)||!Number.isFinite(y))return s;
  const d=pieces[i];
  if(!d||Math.hypot(x-d.tx,y-d.ty)>d.snap)return s;
  const mask=s.mask|(1<<i);
  return {...s,mask,time:0,phase:mask===all?(s.round===0?'switch':'win'):'solve'};
 }
 function tick(s,ms){
  if(!Number.isFinite(ms)||ms<=0||s.phase==='solve'||s.phase==='done')return s;
  const t=s.time+Math.min(ms,80);
  if(s.phase==='switch'&&t>=1460)return {round:1,mask:0,phase:'solve',time:0};
  if(s.phase==='win'&&t>=1530)return {...s,time:t,phase:'done'};
  return {...s,time:t};
 }
 function mount(root,o){
  const frames=o.frames,pieces=o.pieces;
  if(pieces.length!==7||frames.length!==2||frames.some(f=>f.length!==7))throw Error('seven pieces, two layouts required');
  let s=initial(),grab=null,selected=-1,raf=0,last=0,live=true,key='',suppress=false;
  root.innerHTML=SevenArt.board(pieces)+`<div class="seven-puzzle-ui"><output class="seven-puzzle-count" aria-live="polite"></output>${
   pieces.map((p,i)=>`<button class="seven-piece-button" data-seven-pick="${i}" aria-label="拿起${p.label}"></button>
    <button data-seven-target="${i}" class="seven-target-button" aria-label="放入${p.label}的位置" style="left:${p.tx/10}%;top:${p.ty/5}%"></button>`).join('')}
    <p class="seven-puzzle-hint" role="status"></p></div>`;
  const svg=root.querySelector('.seven-picture'),labels=root.querySelector('.seven-puzzle-count'),hint=root.querySelector('.seven-puzzle-hint'),
   els=Array.from(root.querySelectorAll('[data-seven-piece]')),touch=Array.from(root.querySelectorAll('[data-seven-pick]')),
   slots=Array.from(root.querySelectorAll('[data-seven-target]')),fx=root.querySelector('[data-seven-puzzle-fx]');
  function paint(){
   const count=pieces.filter((p,i)=>has(s,i)).length;
   const data=[s.round,s.mask,s.phase,selected,grab&&grab.i].join(':');
   if(data!==key){
    key=data;root.dataset.sevenRound=s.round;root.dataset.sevenCount=count;root.dataset.sevenPhase=s.phase;
    labels.textContent='第 '+(s.round+1)+' 轮　'+count+' / 7';
    hint.textContent=s.phase==='switch'?'拼好啦，再用另一种摆法来拼！':s.phase==='win'?'两轮都拼好了！':
     selected>=0?'把「'+pieces[selected].label+'」放到它的轮廓里。':'拖动拼片，拼成「七」。';
    spots();
    fx.innerHTML=s.phase==='switch'?SevenArt.completeOnce():s.phase==='win'?TwoArt.confetti():'';
   }
   function spots(){
    slots.forEach((b,i)=>{b.hidden=s.phase!=='solve'||i!==selected||has(s,i);});
    touch.forEach((b,i)=>{
     const [x,y]=frames[s.round][i];
     b.hidden=has(s,i)||s.phase!=='solve';b.style.left=x/10+'%';b.style.top=y/5+'%';
     b.style.width=(pieces[i].hitW||85)/10+'%';b.style.height=(pieces[i].hitH||83)/5+'%';
     b.setAttribute('aria-pressed',String(i===selected));
    });
   }
   pieces.forEach((p,i)=>{
    const placed=has(s,i),d=grab&&grab.i===i;
    const [sx,sy,rot]=frames[s.round][i];
    const x=d?grab.x:placed?p.tx:sx,y=d?grab.y:placed?p.ty:sy;
    els[i].setAttribute('transform','translate('+x+' '+y+') rotate('+(placed||d?0:rot)+')');
    els[i].classList.toggle('seven-moving',Boolean(d));els[i].classList.toggle('seven-placed',placed);
    const ghost=root.querySelector('[data-seven-outline="'+i+'"]');
    if(ghost)ghost.classList.toggle('seven-slot-highlight',!placed&&(d||selected===i));
   });
  }
  function xy(e){const b=svg.getBoundingClientRect();return [(e.clientX-b.left)*1000/b.width,(e.clientY-b.top)*500/b.height];}
  function commit(i,x,y){
   const next=drop(s,i,x,y,pieces);if(next!==s)o.fit();
   s=next;selected=-1;paint();
  }
  function down(e){
   const b=e.target.closest('[data-seven-pick]');
   if(!b||grab||o.hidden()||e.pointerType==='mouse'&&e.button!==0||s.phase!=='solve')return;
   const i=Number(b.dataset.sevenPick),[sx,sy]=frames[s.round][i],[x,y]=xy(e);
   grab={i,id:e.pointerId,x:sx,y:sy,dx:x-sx,dy:y-sy,start:[x,y],moved:false};
   try{b.setPointerCapture(e.pointerId);}catch(_){}
  }
  function move(e){
   if(!grab||e.pointerId!==grab.id||o.hidden())return;
   const [x,y]=xy(e);grab.x=x-grab.dx;grab.y=y-grab.dy;
   grab.moved=grab.moved||Math.hypot(x-grab.start[0],y-grab.start[1])>10;paint();
  }
  function up(e){
   if(!grab||e.pointerId!==grab.id)return;
   if(e.type==='pointerup')move(e);
   const ended=grab;grab=null;
   if(e.type==='pointerup'&&ended.moved&&!o.hidden()){
    suppress=true;commit(ended.i,ended.x,ended.y);setTimeout(()=>{suppress=false;},0);
   }else paint();
  }
  function click(e){
   if(suppress||o.hidden()||s.phase!=='solve')return;
   const choose=e.target.closest('[data-seven-pick]'),place=e.target.closest('[data-seven-target]');
   if(choose){const i=Number(choose.dataset.sevenPick);selected=i===selected?-1:i;paint();}
   if(place&&Number(place.dataset.sevenTarget)===selected){const p=pieces[selected];commit(selected,p.tx,p.ty);}
  }
  const events=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['lostpointercapture',up],['click',click]];
  events.forEach(([ev,fn])=>root.addEventListener(ev,fn));
  function draw(now){
   if(!live)return;
   if(last&&!o.hidden()){const ns=tick(s,now-last);if(ns!==s){s=ns;paint();}}
   last=now;
   if(s.phase==='done'){o.next();return;}
   raf=requestAnimationFrame(draw);
  }
  paint();raf=requestAnimationFrame(draw);
  return ()=>{live=false;cancelAnimationFrame(raf);events.forEach(([ev,fn])=>root.removeEventListener(ev,fn));};
 }
 return Object.freeze({initial,has,drop,tick,mount});
})();
