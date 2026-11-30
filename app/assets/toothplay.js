/* EP38: drag three fictional tools over separate mouth targets. */
const ToothCare=(()=>{
 'use strict';
 const bugs=Object.freeze([[343,254],[601,251],[430,355],[560,365]].map(Object.freeze));
 const teeth=Object.freeze([[326,218],[394,203],[464,197],[535,198],[606,206],[671,222],
  [337,334],[405,357],[474,367],[543,367],[611,356],[673,332]].map(Object.freeze));
 const full=(1<<teeth.length)-1;
 const options=[
  {name:'青绿喷雾器',hint:'拖青绿喷雾器，赶走四只小怪。'},
  {name:'粉筒泡沫工具',hint:'拖粉筒工具，给上下两排牙都涂泡沫。'},
  {name:'粉红清洁工具',hint:'拖粉红工具，沿着牙排擦去白泡。'}
 ];
 const initial=()=>({round:0,bugs:0,foam:0,clean:0,time:0,phase:'care'});
 function visit(s,x,y){
  if(s.phase!=='care'||!Number.isFinite(x)||!Number.isFinite(y))return s;
  const list=s.round===0?bugs:teeth, key=['bugs','foam','clean'][s.round], radius=s.round===0?47:42;
  let mask=s[key];
  list.forEach(([tx,ty],i)=>{if(Math.hypot(x-tx,y-ty)<=radius)mask|=1<<i;});
  if(mask===s[key])return s;
  const stageEnd=mask===(s.round===0?15:full);
  return {...s,[key]:mask,time:0,phase:stageEnd?(s.round===2?'cheer':'change'):'care'};
 }
 function sweep(s,ax,ay,bx,by){
  const dx=bx-ax,dy=by-ay,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/12));
  for(let i=1;i<=n&&s.phase==='care';i++)s=visit(s,ax+i*dx/n,ay+i*dy/n);
  return s;
 }
 function tick(s,dt){
  if(!['change','cheer'].includes(s.phase)||!Number.isFinite(dt)||dt<=0)return s;
  const time=s.time+Math.min(dt,80);
  if(s.phase==='change'&&time>=990)return {...s,time:0,round:s.round+1,phase:'care'};
  if(s.phase==='cheer'&&time>=1560)return {...s,time:0,phase:'done'};
  return {...s,time};
 }
 function mount(root,o){
  const home=[850,393];let s=initial(),drag=null,x=home[0],y=home[1],last=0,frame=0,key='',live=true;
  root.innerHTML=ToothArt.clinic(bugs,teeth)+`<div class="tooth-care-ui">
   <button class="tooth-tool" data-tooth-tool><span aria-hidden="true">☞</span></button>
   ${[...bugs,...teeth].map(([px,py],i)=>`<button data-tooth-zone="${i}" class="tooth-zone" style="left:${px/10}%;top:${py/5}%"></button>`).join('')}
   <p class="tooth-care-hint" role="status"></p></div>`;
  const svg=root.querySelector('.tooth-picture'),tool=root.querySelector('[data-tooth-tool]'),
   art=root.querySelector('[data-tooth-tool-art]'),fx=root.querySelector('[data-tooth-care-fx]'),hint=root.querySelector('.tooth-care-hint'),
   bugEls=Array.from(root.querySelectorAll('[data-tooth-bug]')),foamEls=Array.from(root.querySelectorAll('[data-tooth-foam]')),
   stainEls=Array.from(root.querySelectorAll('[data-tooth-stain]')),zones=Array.from(root.querySelectorAll('[data-tooth-zone]'));
  const tally=n=>n.toString(2).replace(/0/g,'').length;
  function paint(){
   const k=[s.round,s.bugs,s.foam,s.clean,s.phase].join(':');
   if(k!==key){
    key=k;root.dataset.toothRound=s.round;root.dataset.toothPhase=s.phase;
    root.dataset.toothBugs=tally(s.bugs);root.dataset.toothFoam=tally(s.foam);root.dataset.toothClean=tally(s.clean);
    bugEls.forEach((el,i)=>{el.style.opacity=s.bugs&(1<<i)?'0':'1';});
    foamEls.forEach((el,i)=>{el.style.opacity=(s.foam&(1<<i))&&!(s.clean&(1<<i))?'1':'0';});
    stainEls.forEach((el,i)=>{el.style.opacity=s.clean&(1<<i)?'0':'1';});
    tool.setAttribute('aria-label','拖动'+options[s.round].name);
    tool.hidden=s.phase!=='care';art.innerHTML=s.phase==='care'?ToothArt.tool(s.round):'';
    zones.forEach((b,i)=>{
     const bug=i<bugs.length,j=bug?i:i-bugs.length,mask=s.round===0?s.bugs:s.round===1?s.foam:s.clean;
     b.hidden=s.phase!=='care'||(s.round===0)!==bug||Boolean(mask&(1<<j));
     b.setAttribute('aria-label',bug?'赶走第'+(j+1)+'只小怪':(s.round===1?'涂泡沫：':'除泡沫：')+(j<6?'上排':'下排')+'第'+((j%6)+1)+'颗牙');
    });
    hint.textContent=s.phase==='cheer'?'两排牙都洗干净啦！':s.phase==='change'?(s.round===0?'四只小怪都走了！':'泡沫涂好了！'):options[s.round].hint;
    fx.innerHTML=s.phase==='cheer'?TwoArt.confetti():s.phase==='change'&&s.round===0?ToothArt.bigGlyph():'';
   }
   art.setAttribute('transform','translate('+x+' '+y+')');
   tool.style.left=x/10+'%';tool.style.top=y/5+'%';
   root.classList.toggle('tooth-tool-active',Boolean(drag&&s.phase==='care'));
  }
  function apply(p){
   if(p===s)return;
   s=p;o.hit();if(s.phase!=='care'){[x,y]=home;drag=null;}paint();
  }
  function unit(e){const b=svg.getBoundingClientRect();return [(e.clientX-b.left)*1000/b.width,(e.clientY-b.top)*500/b.height];}
  function down(e){
   if(drag||o.hidden()||s.phase!=='care'||e.pointerType==='mouse'&&e.button!==0)return;
   const [px,py]=unit(e);drag={id:e.pointerId,ox:px-x,oy:py-y};
   try{tool.setPointerCapture(e.pointerId);}catch(_){}
  }
  function move(e){
   if(!drag||drag.id!==e.pointerId||o.hidden())return;
   const [px,py]=unit(e),nx=px-drag.ox,ny=py-drag.oy;
   const out=sweep(s,x-23,y-31,nx-23,ny-31);x=nx;y=ny;apply(out);paint();
  }
  function up(e){
   if(!drag||drag.id!==e.pointerId)return;
   if(e.type==='pointerup')move(e);
   drag=null;[x,y]=home;paint();
  }
  function click(e){
   const b=e.target.closest('[data-tooth-zone]');
   if(!b||b.hidden||o.hidden())return;
   const i=Number(b.dataset.toothZone),c=i<bugs.length?bugs[i]:teeth[i-bugs.length];
   apply(visit(s,c[0],c[1]));
  }
  const events=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['lostpointercapture',up]];
  events.forEach(([e,f])=>tool.addEventListener(e,f));root.addEventListener('click',click);
  function run(now){
   if(!live)return;
   if(last&&!o.hidden()){s=tick(s,now-last);paint();}
   last=now;if(s.phase==='done'){o.next();return;}frame=requestAnimationFrame(run);
  }
  paint();frame=requestAnimationFrame(run);
  return ()=>{live=false;cancelAnimationFrame(frame);events.forEach(([e,f])=>tool.removeEventListener(e,f));root.removeEventListener('click',click);};
 }
 return Object.freeze({bugs,teeth,initial,visit,sweep,tick,mount});
})();
