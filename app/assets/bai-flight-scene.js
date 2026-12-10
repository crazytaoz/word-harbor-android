/* APK-bundled flight component. The game host owns transitions and saved progress. */
const BaiFlightScene=(()=>{
  'use strict';
  function html(){
    return '<section class="bai-flight" aria-label="白字飞行">'+
      '<canvas width="1000" height="455" aria-label="拖动飞行舱收集飘来的白字"></canvas>'+
      '<div class="bai-meter" role="progressbar" aria-label="飞行收集" aria-valuemin="0" aria-valuemax="10" aria-valuenow="0">'+
      '<span class="bai-meter-fill"></span><b class="bai-meter-mark" aria-hidden="true">白</b></div>'+
      '<span class="bai-compass" aria-hidden="true"><i></i></span>'+
      '<button class="bai-guide-play" type="button" aria-label="再听一次玩法"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M7 19h9l12-9v28l-12-9H7z"/><path d="M34 17q7 7 0 14m5-20q13 12 0 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button>'+
      '<p class="bai-tip" role="status">按住飞行舱，拖动收集白字</p></section>';
  }
  function mount(el,events){
    const select=s=>el.querySelector(s), canvas=select('canvas'), ctx=canvas.getContext('2d',{alpha:false});
    const meter=select('.bai-meter'),fill=select('.bai-meter-fill'),mark=select('.bai-meter-mark'),tip=select('.bai-tip');
    const guide=select('.bai-guide-play');
    const replay=()=>{if(!stopped&&!events.hidden()&&events.guide)events.guide();};
    guide.hidden=!events.guide;
    guide.addEventListener('click',replay);
    let last=0,frame=0,stopped=false,score=-1,phase='',wasHidden=false;
    const flight=BaiFlightState.create((name,current)=>{
      if(name==='launch')tip.textContent='拖动飞行舱接住飘来的白字';
      if(name==='collect'){
        tip.textContent=current===10?'白字收齐啦！前面有旋涡':'接到了「白」！';
        if(events.collect)events.collect(current);
      }
      if(name==='portal')tip.textContent='飞向旋涡';
      if(name==='warp'||name==='stars'){tip.hidden=true;guide.hidden=true;}
      if(name==='complete'){
        dispose();
        events.done();
      }
    });
    function point(e){
      const b=canvas.getBoundingClientRect();
      if(b.width<=0||b.height<=0)return null;
      return [(e.clientX-b.left)*BaiFlightState.WIDTH/b.width,(e.clientY-b.top)*BaiFlightState.HEIGHT/b.height];
    }
    function down(e){
      if(stopped||events.hidden()||!e.isPrimary||e.button!==0)return;
      const p=point(e);
      if(!p||!flight.down(e.pointerId,p[0],p[1]))return;
      canvas.setPointerCapture(e.pointerId);e.preventDefault();
    }
    function move(e){
      if(stopped||events.hidden())return;
      const p=point(e);
      if(p&&flight.move(e.pointerId,p[0],p[1]))e.preventDefault();
    }
    function up(e){flight.up(e.pointerId);}
    const listeners=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['lostpointercapture',up]];
    function dispose(){
      if(stopped)return;
      stopped=true;cancelAnimationFrame(frame);flight.setPaused(true);
      guide.removeEventListener('click',replay);
      listeners.forEach(pair=>canvas.removeEventListener(pair[0],pair[1]));
    }
    function draw(ts){
      if(stopped)return;
      if(!el.isConnected){dispose();return;}
      const hidden=!!events.hidden();
      if(hidden!==wasHidden){flight.setPaused(hidden);wasHidden=hidden;last=0;}
      if(!hidden)flight.update(last?(ts-last)/1000:0);
      if(stopped)return;
      last=ts;
      const s=flight.state;
      if(score!==s.score){
        score=s.score;meter.setAttribute('aria-valuenow',String(score));
        fill.style.width=score*10+'%';mark.style.left=Math.max(2,Math.min(98,score*10))+'%';
        el.classList.toggle('bai-full',score===10);
      }
      if(phase!==s.phase){phase=s.phase;el.setAttribute('data-bai-phase',phase);}
      if(!hidden)BaiFlightArt.paint(ctx,s,ts/1000);
      frame=requestAnimationFrame(draw);
    }
    listeners.forEach(pair=>canvas.addEventListener(pair[0],pair[1]));
    frame=requestAnimationFrame(draw);
    return dispose;
  }
  return Object.freeze({html,mount});
})();
