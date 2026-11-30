/* EP20: independently reconstructed catch-and-grow loop. */
const BigCatch=(()=>{
  'use strict';
  const GOAL=5, DROP=2050, BOTTOM=.77, HALF_WIDTH=.14, ROCK_DELAY=1480;
  const positions=[.55,.72,.37,.62,.43,.75,.31,.60,.52,.72];
  const scripted=[620,1590,3040,4140,5370,6640,7820,9280,10420,11840];
  const hazards=[3690,7230,9790];
  const initial=()=>({phase:'ready',time:0,x:.55,want:.55,hits:0,flash:0,serial:0,hazard:0,balls:[],rock:0});
  const clamp=x=>Math.max(.24,Math.min(.82,x));
  const left=(a,b,v)=>Math.sign(b-a)*Math.min(Math.abs(b-a),v)+a;
  const speed=s=>.00145+s.hits*.000075;
  function guide(s,x){
    if(!Number.isFinite(x)||s.phase==='rescue'||s.phase==='done')return s;
    return {...s,want:clamp(x),phase:'catch'};
  }
  function tick(s,delta){
    if(s.phase==='ready'||s.phase==='done'||!Number.isFinite(delta)||delta<=0)return s;
    const dt=Math.min(64,delta);
    if(s.phase==='rescue'){
      const rock=Math.min(1,s.rock+dt/ROCK_DELAY);
      return {...s,rock,phase:rock>=1?'done':'rescue',flash:Math.max(0,s.flash-dt)};
    }
    const time=s.time+dt, x=left(s.x,s.want,speed(s)*dt);
    const age=b=>(time-b.at)/DROP, prior=b=>(s.time-b.at)/DROP;
    const fresh=s.balls.slice(), later=[];
    let id=s.serial, hazard=s.hazard, hits=s.hits, flash=Math.max(0,s.flash-dt);
    const spawn=i=>scripted[i]||scripted[scripted.length-1]+(i-scripted.length+1)*1450;
    while(time>=spawn(id)){fresh.push({id:'sunny-'+id,x:positions[id%positions.length],at:spawn(id),kind:'letter'});id++;}
    while(hazard<hazards.length&&time>=hazards[hazard]){
      fresh.push({id:'dark-'+hazard,x:positions[(hazard*3+2)%positions.length],at:hazards[hazard],kind:'dark'});
      hazard++;
    }
    for(const ball of fresh){
      const y=age(ball);
      const catchAt=BOTTOM-hits*.047;
      if(ball.kind==='letter'&&y>=catchAt&&prior(ball)<catchAt&&Math.abs(ball.x-x)<=HALF_WIDTH+(hits*.011)){
        hits++;flash=480;
        if(hits>=GOAL)return {...s,phase:'rescue',hits,flash,balls:[],x,rock:0};
      }else if(y<1.12){
        later.push({...ball,y});
      }
    }
    return {...s,time,x,hits,flash,serial:id,hazard,balls:later};
  }
  const view=s=>({x:s.x,growth:.76+s.hits*.16,flash:s.flash/480,balls:s.balls,rock:s.rock,hits:s.hits,goal:GOAL});
  function mount(host,options){
    host.innerHTML=BigArt.quarry()+'<div class="big-play-ui">'+
      '<div class="big-count" aria-label="已接字球"><span>大</span><b>0 / '+GOAL+'</b></div>'+
      '<div class="big-catch-floor" role="group" tabindex="0" aria-label="拖动或点左右地面，移动大力士"></div>'+
      '<p class="big-catch-hint" role="status">拖动大力士，接住发光的「大」。</p></div>';
    const q=sel=>host.querySelector(sel), svg=q('.big-quarry'), controller=q('.big-catch-floor');
    const hero=q('[data-big-hero]'), flash=q('[data-big-flash]'), group=q('[data-big-balls]');
    const friends=q('[data-big-friends]'), crack=q('[data-big-crack]'), pieces=svg.querySelectorAll('[data-rock-side]');
    const hint=q('.big-catch-hint'), count=q('.big-count b'), nodes=new Map();
    let model=initial(), previous=null, frameId=0, alive=true, pointer=null, displayed=-1, phase='';
    function draw(){
      const m=view(model), onRescue=model.phase==='rescue'||model.phase==='done';
      const f=onRescue?m.rock:0;
      const heroX=(onRescue?m.x*(1-f*.44)+.36*f*.44:m.x)*1000;
      hero.setAttribute('transform','translate('+heroX+' 427) scale('+m.growth+')');
      flash.setAttribute('cx',heroX);flash.setAttribute('opacity',String(m.flash*.28));
      crack.setAttribute('opacity',String(Math.max(0,Math.min(1,3*f))));
      friends.setAttribute('opacity',String(Math.max(0,Math.min(1,(f-.28)*2.2))));
      for(const el of pieces){
        const side=Number(el.dataset.rockSide);
        el.setAttribute('transform','translate('+(f*67*side)+' '+(f*f*102)+') rotate('+(f*25*side)+' 150 370)');
        el.setAttribute('opacity',String(Math.min(1,(1-f)*2)));
      }
      for(const b of m.balls){
        let n=nodes.get(b.id);
        if(!n){
          n=document.createElementNS(svg.namespaceURI,'g');
          n.setAttribute('data-ball-kind',b.kind);
          n.innerHTML=BigArt.ball(b.kind==='letter');group.appendChild(n);nodes.set(b.id,n);
        }
        n.setAttribute('transform','translate('+(b.x*1000)+' '+(55+b.y*320)+')');
      }
      const active=new Set(m.balls.map(b=>b.id));
      for(const [id,n] of nodes)if(!active.has(id)){n.remove();nodes.delete(id);}
      if(m.hits!==displayed){displayed=m.hits;count.textContent=m.hits+' / '+m.goal;}
      if(phase!==model.phase){phase=model.phase;svg.dataset.action=phase;}
    }
    function animate(now){
      if(!alive)return;
      if(options.hidden()){previous=null;pointer=null;}
      else{
        const before=model.hits;
        if(previous!==null){
          let d=Math.min(200,Math.max(0,now-previous));
          while(d>0){const step=Math.min(d,40);model=tick(model,step);d-=step;}
        }
        previous=now;
        if(model.hits!==before){
          options.hit();
          if(model.phase==='rescue'){hint.textContent='石头裂开啦，小伙伴出来了！';options.rescue();}
        }
        draw();
        if(model.phase==='done'){options.next();return;}
      }
      frameId=requestAnimationFrame(animate);
    }
    const steer=x=>{
      if(options.hidden()||!alive)return;
      const was=model.phase;
      model=guide(model,x);
      if(was==='ready'&&model.phase==='catch'){
        options.start();hint.textContent='左右移动，接天空中发光的「大」。';
        frameId=requestAnimationFrame(animate);
      }
    };
    const position=e=>{const b=controller.getBoundingClientRect();steer((e.clientX-b.left)/b.width);};
    controller.onkeydown=e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();steer(model.x+(e.key==='ArrowLeft'?-.09:.09));}
      if(e.key===' '||e.key==='Enter'){e.preventDefault();steer(model.x);}
    };
    const release=id=>{if(pointer===id)pointer=null;};
    if(window.PointerEvent){
      controller.onpointerdown=e=>{
        if(pointer!==null||options.hidden()||e.button>0)return;
        pointer=e.pointerId;position(e);
        try{controller.setPointerCapture(pointer);}catch(_){}
      };
      controller.onpointermove=e=>{if(pointer===e.pointerId)position(e);};
      controller.onpointerup=controller.onpointercancel=controller.onlostpointercapture=e=>release(e.pointerId);
    }else{
      controller.addEventListener('touchstart',e=>{
        if(!e.changedTouches.length||options.hidden())return;
        e.preventDefault();
        if(pointer!==null)return;
        const t=e.changedTouches[0];pointer=t.identifier;position(t);
      },{passive:false});
      controller.addEventListener('touchmove',e=>{
        e.preventDefault();
        for(const t of Array.from(e.changedTouches))if(t.identifier===pointer)position(t);
      },{passive:false});
      const end=e=>{for(const t of Array.from(e.changedTouches))release(t.identifier);};
      controller.addEventListener('touchend',end);
      controller.addEventListener('touchcancel',end);
      controller.onmousedown=e=>{if(pointer===null)position(e);};
    }
    draw();
    return ()=>{alive=false;cancelAnimationFrame(frameId);controller.onpointerdown=controller.onpointermove=controller.onkeydown=null;};
  }
  return Object.freeze({initial,guide,tick,view,mount});
})();
