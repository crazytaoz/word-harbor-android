/* Episode 19 chase timeline. The tap accelerates the sun; scenery never penalizes a child. */
const SunChase=(()=>{
  'use strict';
  const FINISH=16000, FOLLOW_THROUGH=1200, BOOST=340, MAX_DELTA=64;
  const initial=()=>({elapsed:0,run:0,flash:0,taps:0,phase:'ready'});
  function tap(state){
    if(state.phase==='finish'||state.phase==='done')return state;
    if(state.phase==='ready')return {...state,phase:'chase',flash:BOOST,taps:1};
    return {...state,flash:BOOST,taps:state.taps+1};
  }
  function tick(state,delta){
    if(state.phase==='ready'||state.phase==='done'||!Number.isFinite(delta)||delta<=0)return state;
    const elapsed=state.elapsed+Math.min(MAX_DELTA,delta);
    if(state.phase==='finish'){
      return elapsed>=FINISH+FOLLOW_THROUGH?
        {...state,elapsed:FINISH+FOLLOW_THROUGH,phase:'done'}:{...state,elapsed};
    }
    const frame=Math.min(MAX_DELTA,delta), boosted=Math.min(frame,state.flash);
    return elapsed>=FINISH?
      {...state,elapsed:FINISH,run:FINISH,flash:0,phase:'finish'}:
      {...state,elapsed,run:Math.min(FINISH-1,state.run+frame+boosted*.19),flash:state.flash-boosted};
  }
  function frame(state){
    const time=state.elapsed/FINISH, road=Math.min(1,time), speed=state.run/FINISH;
    const arrived=state.phase==='finish'||state.phase==='done';
    return {
      landscape: road, sun: arrived?1:Math.min(.97,.05+.92*speed),
      runner: arrived?.93:Math.min(.92,.015+.89*road), flash:state.flash/BOOST,
      settle: arrived?Math.min(1,Math.max(0,(state.elapsed-FINISH)/FOLLOW_THROUGH)):0,
      flames:[.32,.66].map(position=>Math.round(500-(road-position)*2300)),
      hearts:3
    };
  }
  function mount(host,options){
    host.innerHTML=SunArt.canyon()+'<div class="sun-race-ui">'+
      '<div class="sun-race-track" role="progressbar" aria-label="追日进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">'+
      '<i class="sun-race-filled"></i><span class="sun-race-badge hunter" aria-hidden="true"><svg viewBox="-39 -190 95 93">'+SunArt.runner()+'</svg></span>'+
      '<span class="sun-race-badge solar" aria-hidden="true"><svg viewBox="-86 -86 172 172">'+SunArt.face('smile')+'</svg></span></div>'+
      '<div class="sun-race-hearts" aria-hidden="true">♥ ♥ ♥</div>'+
      '<button class="sun-run-button" aria-label="点日字让太阳往前跑">日</button>'+
      '<span class="sun-pointing" aria-hidden="true">☞</span>'+
      '<p class="sun-race-hint" role="status">点右边的「日」，帮太阳往前跑。</p></div>';
    const q=selector=>host.querySelector(selector), art=q('.sun-canyon'), control=q('.sun-run-button');
    const progress=q('.sun-race-track'), hunter=q('.hunter'), solar=q('.solar'), fill=q('.sun-race-filled');
    const caption=q('.sun-race-hint'), pointer=q('.sun-pointing');
    let state=initial(), prior=null, raf=0, alive=true, percent=-1;
    const show=()=>{
      const model=frame(state);
      SunArt.drawCanyon(art,model,state.phase);
      hunter.style.left=100*model.runner+'%';solar.style.left=100*model.sun+'%';
      fill.style.width=100*model.sun+'%';
      const pct=Math.round(model.landscape*100);
      if(percent!==pct){percent=pct;progress.setAttribute('aria-valuenow',String(pct));}
    };
    const step=now=>{
      if(!alive)return;
      if(options.hidden())prior=null;
      else{
        const previousPhase=state.phase;
        if(prior!==null)state=tick(state,now-prior);
        prior=now;
        show();
        if(previousPhase==='chase'&&state.phase==='finish'){
          control.disabled=true;caption.textContent='太阳到终点啦！';options.celebrate();
        }
        if(state.phase==='done'){options.next();return;}
      }
      raf=requestAnimationFrame(step);
    };
    control.onclick=()=>{
      if(!alive||options.hidden())return;
      const ready=state.phase==='ready';
      state=tap(state);
      if(ready){
        options.start();caption.textContent='再点「日」，看太阳加速！';pointer.hidden=true;
        raf=requestAnimationFrame(step);
      }
      show();
    };
    show();
    return ()=>{alive=false;cancelAnimationFrame(raf);control.onclick=null;};
  }
  return Object.freeze({initial,tap,tick,frame,mount});
})();
