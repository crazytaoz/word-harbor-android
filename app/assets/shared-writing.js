/* Shared Android WebView handwriting geometry and native touch adapter. */
(function(root,factory){
 'use strict';
 if(typeof module==='object')module.exports=factory();else root.WordHarborWriting=factory();
})(this,function(){
 'use strict';
  function path(points){return points.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' ');}
  function writingCard(han,strokes,strokeNames,index){
    return `<section class="writecard"><div class="writebar"><span class="kicker">第 ${Math.min(index+1,strokes.length)} / ${strokes.length} 笔</span><strong>沿着亮点描「${han}」</strong></div>
      <svg id="trace" class="trace" viewBox="0 0 350 310" role="img" aria-label="${han}字描红田字格">
       <path d="M175 0V310M0 155H350" stroke="#f0b6aa" stroke-width="2" stroke-dasharray="6 7" fill="none"/>
       ${strokes.map((p,i)=>`<path class="outline ${i<index?'ink':''}" d="${path(p)}"/>`).join('')}
       <path id="drawn" class="ink" fill="none"/>
       <circle id="hintDot" cx="${strokes[Math.min(index,strokes.length-1)][0][0]}" cy="${strokes[Math.min(index,strokes.length-1)][0][1]}" r="10" class="hintDot"/>
       <g id="hintHand" class="hintHand" transform="translate(${strokes[Math.min(index,strokes.length-1)][0].join(' ')})">
        <path d="M0 1c2-3 5-3 7 0l14 14 1-4c2-2 5-1 6 0l6 8 2-1c3-1 6 2 9 7l3 7c4 10-3 19-13 19l-8-1c-4-1-6-5-11-10L7 30c-2-3 2-6 5-4l9 7L0 6c-1-2-1-4 0-5Z" fill="#fffaf5" stroke="#cee7f0" stroke-width="3"/>
       </g>
      </svg>
      <p id="trace-status" role="status">${index<strokes.length?'这一笔：'+strokeNames[index]:'写好啦！'}</p></section>`;
  }
  const writingDemo='<button class="bubble help" type="button" id="demo">看这一笔</button>';
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  function closest(a,b,p){
    const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;
    const u=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l));return [distance([a[0]+u*dx,a[1]+u*dy],p),u];
  }
  function traceState(points){return {points,step:0,last:null,bad:0,started:false};}
  function tracePoint(s,p){
    const a=s.points;
    if(!s.started){if(distance(a[0],p)>34)return false;s.started=true;s.last=p;return true;}
    const from=s.last||p, n=Math.max(1,Math.ceil(distance(from,p)/5));
    for(let i=1;i<=n;i++){
      const q=[from[0]+(p[0]-from[0])*i/n,from[1]+(p[1]-from[1])*i/n];
      if(s.step>=a.length-1){if(distance(q,a[a.length-1])>31)s.bad++;continue;}
      const seg=closest(a[s.step],a[s.step+1],q);
      if(seg[0]>30){s.bad++;if(s.bad>7)break;}
      else s.bad=Math.max(0,s.bad-1);
      if(seg[0]<25&&seg[1]>=.79&&distance(a[s.step+1],q)<25)s.step++;
    }
    s.last=p;return true;
  }
  function tracePass(s){return s.started&&s.bad<=7&&s.step===s.points.length-1&&distance(s.last,s.points[s.step])<=26;}
  // Course-specific scenes use the original trace card and engine, supplying just their stroke data.
  function mount(root,han,strokes,names,complete,options={}){
    let index=0,stopped=false;
    const feedback=options.feedback||(()=>{});
    const paint=()=>{
      root.innerHTML=writingCard(han,strokes,names,index)+writingDemo;
      root.dataset.stroke=String(index);
      if(index===strokes.length){complete();return;}
      attachTrace(root,strokes,index,()=>{
        if(stopped||!root.isConnected)return;
        index++;feedback(true);paint();
      },options);
    };
    paint();
    return ()=>{stopped=true;root.textContent='';};
  }
  function attachTrace(root,strokes,index,onStroke,options={}){
    const hidden=options.hidden||(()=>document.hidden), feedback=options.feedback||(()=>{});
    const find=id=>root.querySelector('#'+id);
    const canvas=find('trace'), dst=find('drawn'), status=find('trace-status'), hint=find('hintDot'), hand=find('hintHand');
    let active=null, pointer=null, trail=[], anim=null, playingDemo=false;
    const point=e=>{const pt=canvas.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(canvas.getScreenCTM().inverse());return [q.x,q.y];};
    const reset=()=>{active=null;pointer=null;trail=[];dst.setAttribute('d','');hint.classList.remove('invisible');hand.classList.remove('invisible');};
    const down=e=>{
      if(index>=strokes.length||active||playingDemo||hidden())return;
      const s=traceState(strokes[index]), p=point(e);
      if(!tracePoint(s,p)){status.textContent='先从亮点开始哦。';return;}
      active=s; pointer=e.pointerId; trail=[p]; hint.classList.add('invisible');hand.classList.add('invisible');
      try{if(canvas.setPointerCapture)canvas.setPointerCapture(pointer);}catch(err){}
      e.preventDefault();
    };
    const move=e=>{
      if(!active||e.pointerId!==pointer)return;
      if(hidden()){reset();return;}
      const p=point(e);tracePoint(active,p);trail.push(p);dst.setAttribute('d',path(trail));
      if(active.bad>7){reset();status.textContent='慢一点，沿着灰色笔画再试。';}
    };
    const up=e=>{
      if(!active||e.pointerId!==pointer)return;
      if(hidden()){reset();return;}
      tracePoint(active,point(e));
      const ok=tracePass(active);reset();
      if(!ok){status.textContent='再试一次，沿着灰色笔画写到末尾。';feedback(false);return;}
      onStroke();
    };
    // On API29 WebView real touches can lose the PointerEvent mid-stroke.
    // Prefer native touch when supported, retaining mouse and pen events.
    const nativeTouch=!window.PointerEvent||typeof TouchEvent==='function'&&navigator.maxTouchPoints>0;
    if(window.PointerEvent){
      canvas.addEventListener('pointerdown',e=>{if((!nativeTouch||e.pointerType!=='touch')&&e.button===0)down(e);});
      canvas.addEventListener('pointermove',move);
      canvas.addEventListener('pointerup',up);
      const cancel=e=>{if(e.pointerId===pointer)reset();};
      canvas.addEventListener('pointercancel',cancel);
      canvas.addEventListener('lostpointercapture',cancel);
    }
    if(nativeTouch){
      const handleTouch=(fn,begin)=>e=>{
        if(begin&&(active||e.touches.length!==1))return;
        const touches=e.changedTouches;
        for(let i=0;i<touches.length;i++){
          const touch=touches[i], id='touch:'+touch.identifier;
          if(begin||id===pointer){
            if(e.cancelable)e.preventDefault();
            fn({pointerId:id,clientX:touch.clientX,clientY:touch.clientY,preventDefault:()=>{}});
            break;
          }
        }
      };
      canvas.addEventListener('touchstart',handleTouch(down,true),{passive:false});
      canvas.addEventListener('touchmove',handleTouch(move),{passive:false});
      canvas.addEventListener('touchend',handleTouch(up),{passive:false});
      const cancelTouch=handleTouch(reset);
      canvas.addEventListener('touchcancel',e=>{
        if(!e.changedTouches.length&&typeof pointer==='string')reset();
        else cancelTouch(e);
      },{passive:false});
    }
    find('demo').onclick=()=>{
      if(active||index>=strokes.length||playingDemo)return;
      const pts=strokes[index], p=canvas.querySelectorAll('.outline')[index],len=p.getTotalLength();
      playingDemo=true; const start=performance.now();
      const tick=(now)=>{
        if(!document.documentElement.contains(canvas))return;
        const f=Math.min((now-start)/1400,1), q=p.getPointAtLength(f*len);
        hint.setAttribute('cx',q.x);hint.setAttribute('cy',q.y);hand.setAttribute('transform','translate('+q.x+' '+q.y+')');
        if(f<1)anim=requestAnimationFrame(tick);
        else{playingDemo=false;hint.setAttribute('cx',pts[0][0]);hint.setAttribute('cy',pts[0][1]);hand.setAttribute('transform','translate('+pts[0].join(' ')+')');}
      };
      if(anim)cancelAnimationFrame(anim);feedback(true);anim=requestAnimationFrame(tick);
    };
  }
 return Object.freeze({card:writingCard,demo:writingDemo,mount,attachTrace,traceState,tracePoint,tracePass});
});
