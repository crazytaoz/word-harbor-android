/* EP24: guided recreation of the observed ten picks, not original error logic. */
const SkyRepair=(()=>{
  'use strict';
  const colors=['黄','橙红','蓝','绿松','冰白'];
  // Color order here is wheel order; these slots are the visible left-to-right choices (1-based).
  const route=Object.freeze([[0,1],[1,2],[2,4],[4,3],[0,2],[1,4],[3,1],[2,5],[4,1],[0,4]].map(Object.freeze));
  const phases=Object.freeze({hand:680,throw:760,finish:1450,miss:540});
  const initial=()=>({piece:0,color:4,phase:'choose',slot:null,time:0});
  const expected=s=>route[s.piece]||null;
  const rotate=(s,by)=>{
    if(s.phase!=='choose'||!Number.isInteger(by))return s;
    return {...s,color:((s.color+by)%colors.length+colors.length)%colors.length};
  };
  function paintColor(s,index){
    if(!Number.isInteger(index)||index<0||index>=colors.length)return s;
    return rotate(s,index-s.color);
  }
  function place(s,slot){
    if(s.phase!=='choose'||!Number.isInteger(slot)||slot<1||slot>5)return s;
    const goal=expected(s);
    return {...s,slot,time:0,phase:goal&&goal[0]===s.color&&goal[1]===slot?'hand':'miss'};
  }
  function tick(s,delay){
    const budget=phases[s.phase];
    if(!budget||!Number.isFinite(delay)||delay<=0)return s;
    const time=s.time+Math.min(76,delay);
    if(time<budget)return {...s,time};
    if(s.phase==='miss')return {...s,phase:'choose',slot:null,time:0};
    if(s.phase==='hand')return {...s,phase:'throw',time:0};
    if(s.phase==='throw'){
      const piece=s.piece+1;
      return {...s,piece,phase:piece===route.length?'finish':'choose',slot:null,time:0};
    }
    return {...s,phase:'done',time:budget};
  }
  function mount(root,opts){
    let state=initial(),frame=0,last=0,alive=true,key='',pointer=null,x0=0,y0=0,delta=0,didDrag=false,noClick=false,gemPointer=null;
    const stones=['折角石','扁梯形石','椭圆石','半圆石','多面圆石'];
    root.innerHTML=SkyArt.learn()+'<div class="sky-repair-controls">'+
      '<button class="sky-wheel-control" aria-label="点击或滑动换下一种颜色"><span aria-hidden="true">↻</span></button>'+
      stones.map((s,i)=>'<button class="sky-gem" data-gem="'+(i+1)+'" style="left:'+(32.1+i*8.8)+'%" aria-label="'+s+'"></button>').join('')+
      '<p class="sky-repair-hint" role="status"></p><p class="sky-counter" aria-label="补天进度"></p></div>';
    const get=query=>root.querySelector(query),wheel=get('[data-sky-wheel]'),gems=get('[data-sky-gems]'),
      skyWord=get('[data-sky-word]'),cracks=get('[data-sky-cracks]'),girl=get('[data-sky-girl]'),flying=get('[data-sky-flying]'),
      blue=get('[data-sky-blue]'),tray=get('[data-sky-tray]'),controls=Array.from(root.querySelectorAll('[data-gem]')),
      spin=get('.sky-wheel-control'),hint=get('.sky-repair-hint'),counter=get('.sky-counter');
    function paint(){
      const {piece,color,phase,slot,time}=state,goal=expected(state);
      const nextKey=piece+':'+color+':'+phase+':'+slot;
      if(key!==nextKey){
        root.dataset.skyPhase=phase;
        root.dataset.skyPiece=piece;
        root.dataset.skyColor=color;
        wheel.setAttribute('transform','rotate('+(-72*color)+' 128 454)');
        skyWord.innerHTML=SkyArt.skyParts(piece);
        const move=phase==='hand'||phase==='throw';
        gems.innerHTML=SkyArt.repeat(5,j=>move&&j===slot-1?'':SkyArt.a(321+j*88,439,1,SkyArt.gem(j+1,color)));
        flying.innerHTML=move?SkyArt.gem(slot,color)+SkyArt.star('#fff0a0'):'';
        controls.forEach((b,j)=>{
          b.disabled=phase!=='choose';
          b.classList.toggle('glow',phase==='choose'&&goal&&goal[0]===color&&goal[1]===j+1);
          b.classList.toggle('miss',phase==='miss'&&j+1===slot);
          b.setAttribute('aria-label',colors[color]+stones[j]);
        });
        spin.disabled=phase!=='choose';
        spin.setAttribute('aria-label','当前'+colors[color]+'色，点击或滑动转轮换色');
        let hintText='天空补好啦！';
        if(phase==='choose'&&goal)hintText=goal[0]===color?'点亮边框里的宝石。':'转动左边轮子，把宝石换成'+colors[goal[0]]+'色。';
        if(phase==='miss')hintText='再看看颜色和亮起来的位置。';
        if(move)hintText='宝石飞去补天空啦！';
        hint.textContent=hintText;counter.textContent=piece+' / '+route.length;
        key=nextKey;
      }
      if(phase==='hand'||phase==='throw'){
        const s=time/phases[phase],smooth=s*s*(3-2*s);
        const start=[321+(slot-1)*88,439],hand=[646,235],target=SkyArt.chunks[piece];
        const src=phase==='hand'?start:hand,dst=phase==='hand'?hand:target;
        const x=src[0]+(dst[0]-src[0])*smooth,y=src[1]+(dst[1]-src[1])*smooth-Math.sin(Math.PI*s)*(phase==='hand'?33:81);
        flying.setAttribute('transform','translate('+x+' '+y+') scale('+(1+Math.sin(Math.PI*s)*.2)+')');
      }else if(phase==='finish'){
        const s=Math.min(1,time/phases.finish);
        blue.setAttribute('opacity',Math.min(1,s*2.5));
        cracks.setAttribute('opacity',1-s);
        tray.setAttribute('transform','translate(0 '+120*s+')');
        const t=Math.max(0,s-.23);
        girl.setAttribute('transform','translate('+(741-700*t)+' '+(306-510*t)+') scale(1.12)');
      }
    }
    function run(now){
      if(!alive)return;
      if(last&&!opts.hidden())state=tick(state,now-last);
      last=now;paint();
      if(state.phase==='done'){opts.next();return;}
      frame=requestAnimationFrame(run);
    }
    function applyStep(n){
      state=rotate(state,n);paint();
    }
    function start(event){
      if(spin.disabled||pointer!==null||opts.hidden()||(event.pointerType==='mouse'&&event.button!==0))return;
      pointer=event.pointerId;didDrag=false;noClick=false;delta=0;x0=event.clientX;y0=event.clientY;
      try{spin.setPointerCapture(pointer);}catch(_){}
    }
    function move(event){
      if(event.pointerId!==pointer||spin.disabled)return;
      const d=event.clientX-x0+(y0-event.clientY)*.7,threshold=Math.max(20,spin.clientWidth*.18);
      if(Math.hypot(event.clientX-x0,event.clientY-y0)>threshold*.75)didDrag=true;
      const n=d<0?Math.ceil(d/threshold):Math.floor(d/threshold);
      if(n!==delta){applyStep(n-delta);delta=n;}
    }
    function stop(event){
      if(event.pointerId!==pointer)return;
      if(event.type==='pointerup'){
        if(didDrag&&!delta&&Math.abs(event.clientY-y0)>12)applyStep(y0>event.clientY?1:-1);
        if(!didDrag)applyStep(1);
      }
      noClick=true;pointer=null;
    }
    function pick(gem){
      if(gem.disabled||opts.hidden())return;
      const next=place(state,Number(gem.dataset.gem));
      if(next!==state){state=next;paint();if(state.phase==='hand')opts.placed();}
    }
    function gemStart(event){
      const b=event.target.closest('[data-gem]');
      if(!b||b.disabled||opts.hidden()||event.pointerType==='mouse'||gemPointer||pointer!==null)return;
      gemPointer={id:event.pointerId,b,x:event.clientX,y:event.clientY};
    }
    function gemStop(event){
      if(!gemPointer||gemPointer.id!==event.pointerId)return;
      const {b,x,y}=gemPointer;gemPointer=null;
      if(event.type==='pointerup'&&event.target.closest('[data-gem]')===b&&Math.hypot(event.clientX-x,event.clientY-y)<20)pick(b);
    }
    function click(event){
      const gem=event.target.closest('[data-gem]');
      if(gem){pick(gem);return;}
      if(event.target.closest('.sky-wheel-control')&&!spin.disabled&&!opts.hidden()){
        if(!noClick||event.detail===0)applyStep(1);
        noClick=false;
      }
    }
    root.addEventListener('click',click);
    root.addEventListener('pointerdown',gemStart);
    root.addEventListener('pointerup',gemStop);root.addEventListener('pointercancel',gemStop);
    spin.addEventListener('pointerdown',start);spin.addEventListener('pointermove',move);
    spin.addEventListener('pointerup',stop);spin.addEventListener('pointercancel',stop);
    paint();frame=requestAnimationFrame(run);
    return ()=>{alive=false;cancelAnimationFrame(frame);root.removeEventListener('click',click);
      root.removeEventListener('pointerdown',gemStart);root.removeEventListener('pointerup',gemStop);root.removeEventListener('pointercancel',gemStop);
      spin.removeEventListener('pointerdown',start);spin.removeEventListener('pointermove',move);
      spin.removeEventListener('pointerup',stop);spin.removeEventListener('pointercancel',stop);};
  }
  return Object.freeze({colors:Object.freeze(colors),route,phases,initial,expected,rotate,paintColor,place,tick,mount});
})();
