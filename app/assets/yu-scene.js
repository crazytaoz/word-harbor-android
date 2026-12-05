'use strict';
const YuScene=(()=>{
  function learn(){
    const shoal=Array.from({length:5},(_,i)=>'<span class="yu-shoal-fish" style="--row:'+i+';--start:'+(-4.3*i)+'s">'+YuArt.fish(i)+'</span>').join('');
    return '<section id="yu-gate" aria-label="鱼跃龙门">'+YuArt.lake()+shoal+
      '<div class="yu-gate-roof">'+YuArt.gate()+'</div><div class="yu-water-fall" hidden></div>'+
      '<span class="yu-fish-splash" aria-hidden="true"></span><svg class="yu-path" viewBox="0 0 960 432" preserveAspectRatio="none" aria-hidden="true"><polyline /></svg>'+
      '<button class="yu-fish" type="button" aria-label="小鱼，按住拖动瞄准；也可以点击辅助跳过龙门">'+YuArt.fish(0)+'</button>'+
      '<div class="yu-clock" aria-label="本轮时间" aria-hidden="true"><span></span></div>'+
      '<output class="yu-counter" aria-live="polite">🐟 00</output><p class="yu-tip" role="status">拖着小鱼往左上瞄准，松手跳过龙门。</p></section>';
  }
  function mount(el,events){
    const select=s=>el.querySelector(s), fish=select('.yu-fish'), counter=select('.yu-counter'),tip=select('.yu-tip'), hand=select('.yu-clock span'),
      roof=select('.yu-gate-roof'), waterfall=select('.yu-water-fall'), path=select('.yu-path polyline');
    let logical=0,last=performance.now(),paused=events.hidden(),frame=0,stopped=false,pointer=null,flightEnd=Infinity,didDrag=false;
    let state=YuGate.initial();
    function clock(now){
      if(!paused)logical+=Math.max(0,now-last);
      paused=events.hidden();last=now;
      return logical;
    }
    function pos(e){
      const b=el.getBoundingClientRect();
      return {x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height};
    }
    function drawPath(tr){
      const sample=tr?Array.from({length:33},(_,i)=>YuGate.at(tr,i/32)).map(q=>Math.round(q.x*960)+','+Math.round(q.y*432)).join(' '):'';
      path.setAttribute('points',sample);
    }
    function locate(q){
      fish.style.left=(q.x*100)+'%';fish.style.top=(q.y*100)+'%';
    }
    function countdown(now){
      const remaining=Math.max(0,state.until-now);
      hand.style.transform='rotate('+(360*(1-remaining/YuGate.clock))+'deg)';
      el.classList.toggle('yu-clock-low',remaining<5500);
    }
    function anim(now){
      if(stopped)return;
      const t=clock(now);
      if(!paused){
        countdown(t);
        const field=state.status==='flight'?state.gate:YuGate.topAt(state.score,YuGate.clock-Math.max(0,state.until-t));
        roof.style.top=(field.top*100-4)+'%';
        waterfall.hidden=state.score<2; waterfall.style.top=(field.top*100)+'%';
        if(state.status==='flight'){
          let q=YuGate.at(state.path,(t-state.start)/930);
          if(!state.scored&&q.x<state.gate.right&&q.y>state.gate.top+.035)q={x:state.gate.right+.017,y:.64+Math.min(.13,(t-state.start)/5300)};
          locate(q);
          const next=YuGate.settle(state,t);
          if(next!==state){
            const ok=next.score>state.score;state=next;el.dataset.yuScore=String(state.score);
            counter.textContent='🐟 '+('0'+state.score).slice(-2);fish.disabled=state.status==='complete';
            if(ok){events.good();tip.textContent=state.status==='complete'?'四条小鱼都跳过龙门啦！':'跳过啦！再帮下一条小鱼。';}
            else{events.retry();tip.textContent='再抬高一点，小鱼就能跳过门。';}
            drawPath(null);
            if(state.status==='complete')flightEnd=t+1150;
            else{
              fish.innerHTML=YuArt.fish(state.attempts);
              locate(YuGate.fish);
              fish.classList.remove('flight');
            }
          }
        }
        if(state.status==='aim'&&t>=state.until&&pointer===null){
          // Replenish the clock without wiping children’s progress.
          state=Object.freeze({...state,until:t+YuGate.clock});
        }
        if(t>=flightEnd){
          stopped=true;events.done();return;
        }
      }
      frame=requestAnimationFrame(anim);
    }
    function down(e){
      if(state.status!=='aim'||!e.isPrimary||e.button!==0||pointer||events.hidden())return;
      pointer={id:e.pointerId,start:pos(e),end:pos(e)};
      didDrag=false;fish.setPointerCapture(e.pointerId);
    }
    function move(e){
      if(!pointer||e.pointerId!==pointer.id||events.hidden())return;
      pointer.end=pos(e);
      const tr=YuGate.trajectory(pointer.start,pointer.end);
      if(tr.valid)didDrag=true;
      drawPath(tr);
    }
    function launch(a,b){
      const next=YuGate.throwFish(state,a,b,clock(performance.now()));
      if(next===state)return;
      state=next;fish.classList.add('flight');drawPath(state.path);
    }
    function end(e){
      if(!pointer||e.pointerId!==pointer.id)return;
      const p=pointer;pointer=null;drawPath(null);
      if(e.type==='pointerup'&&didDrag&&!events.hidden())launch(p.start,pos(e));
    }
    function tap(e){
      if(didDrag){didDrag=false;return;}
      if(state.status!=='aim'||events.hidden())return;
      // The visible target also supports a keyboard/tap alternative to a drag.
      launch(YuGate.fish,{x:.43,y:.12});
    }
    locate(YuGate.fish);el.dataset.yuScore='0';
    fish.addEventListener('pointerdown',down);fish.addEventListener('pointermove',move);
    fish.addEventListener('pointerup',end);fish.addEventListener('pointercancel',end);fish.addEventListener('lostpointercapture',end);fish.addEventListener('click',tap);
    frame=requestAnimationFrame(anim);
    return ()=>{stopped=true;cancelAnimationFrame(frame);fish.removeEventListener('pointerdown',down);fish.removeEventListener('pointermove',move);fish.removeEventListener('pointerup',end);fish.removeEventListener('pointercancel',end);fish.removeEventListener('lostpointercapture',end);fish.removeEventListener('click',tap);};
  }
  return Object.freeze({learn,mount});
})();
