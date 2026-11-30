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
  return Object.freeze({initial,guide,tick,view});
})();
