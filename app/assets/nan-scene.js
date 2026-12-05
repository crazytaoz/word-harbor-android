'use strict';
const NanScene=(()=>{
  function learn(){
    return '<section class="nan-court" id="nan-basketball" aria-label="男字投篮游戏">'+NanArt.court()+
      '<div class="nan-player" aria-hidden="true">'+NanArt.player()+'</div><div class="nan-ball" aria-hidden="true">'+NanArt.ball()+'</div>'+
      '<div class="nan-cameo" aria-hidden="true"><svg viewBox="0 0 124 120"><path d="M25 29q25 5 66-4M14 54q44 3 98-5M55 32q6 35-31 70m33-47q15 24 40 42" stroke="#73d9e8" fill="none" stroke-width="14" stroke-linecap="round"/><ellipse cx="70" cy="24" rx="8" ry="10" fill="#fff"/><ellipse cx="84" cy="23" rx="8" ry="10" fill="#fff"/><circle cx="70" cy="25" r="4" fill="#3c5071"/><circle cx="83" cy="24" r="4" fill="#3c5071"/><path d="M73 33q8 11 15-1" stroke="#bd726d" fill="none" stroke-width="4" stroke-linecap="round"/></svg></div>'+
      '<div class="nan-rhythm" role="group" aria-label="灯亮时点男字">'+[0,1,2].map(i=>'<div class="nan-beat-wrap"><span class="nan-time" aria-hidden="true"><i></i></span><button type="button" class="nan-beat" data-nan-beat="'+i+'" aria-label="男，第 '+(i+1)+' 拍">男</button></div>').join('')+
      '</div><p class="nan-prompt" role="status">亮起来，就点「男」！</p></section>';
  }
  function mount(el,events){
    const tips=el.querySelector('.nan-prompt'), buttons=Array.from(el.querySelectorAll('[data-nan-beat]'));
    let frame=0,stopped=false,paused=events.hidden(),last=performance.now(),logical=0,waitUntil=Infinity,untilDone=Infinity;
    let state=NanBasketball.make(0),lastPaint='';
    function updateClock(now){
      if(!paused)logical+=Math.max(0,now-last);
      last=now;paused=events.hidden();
      return logical;
    }
    function paint(now){
      const mode=NanBasketball.phase(state,now);
      const key=mode+':'+state.beat;
      if(key!==lastPaint){
        el.dataset.nanState=mode;el.dataset.nanStep=state.beat;
        buttons.forEach((b,i)=>{
          const active=mode==='open'&&state.beat===i;
          b.disabled=!active;
          b.parentElement.classList.toggle('open',active);
          b.parentElement.classList.toggle('tapped',i<state.beat);
        });
        lastPaint=key;
      }
      if(mode==='open'){
        const timing=buttons[state.beat].parentElement.querySelector('.nan-time i');
        timing.style.transform='scaleX('+NanBasketball.progress(state,now)+')';
      }
    }
    function animate(stamp){
      if(stopped)return;
      const now=updateClock(stamp);
      if(!paused){
        if(now>=untilDone){
          untilDone=Infinity;stopped=true;events.done();return;
        }
        if(now>=waitUntil){
          waitUntil=Infinity;
          state=NanBasketball.restart(state,now);
          tips.textContent=NanBasketball.assisted(state)?'紫色会一直亮着，准备好再点「男」。':'亮起来，就点「男」！';
        }
        const next=NanBasketball.tick(state,now);
        if(next!==state){
          state=next;waitUntil=now+1200;
          tips.textContent='球滚走了，等它回来再试！';events.retry();
        }
      }
      paint(now);
      frame=requestAnimationFrame(animate);
    }
    function tap(event){
      const b=event.target.closest('[data-nan-beat]');
      if(!b||stopped||events.hidden())return;
      const now=updateClock(performance.now());
      const next=NanBasketball.press(state,Number(b.dataset.nanBeat),now);
      // The next animation frame owns expiry and the retry announcement.
      if(next===state||next.status==='retry')return;
      state=next;events.hit();
      if(state.status==='score'){
        tips.textContent='投进啦！';
        untilDone=now+2050;events.score();
      }
      paint(now);
    }
    el.addEventListener('click',tap);
    paint(logical);
    frame=requestAnimationFrame(animate);
    return ()=>{stopped=true;cancelAnimationFrame(frame);el.removeEventListener('click',tap);};
  }
  return Object.freeze({learn,mount});
})();
