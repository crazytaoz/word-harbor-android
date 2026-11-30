/* EP27 observable order: bottom/middle/top, two gift outcomes and one three-part repair. */
const ThreeJump=(()=>{
  'use strict';
  const stages=['red','blue','repair'],ms=Object.freeze({jump:710,red:1280,blue:1280,repair:2320,finish:1260});
  const initial=()=>({group:0,steps:0,phase:'ready',time:0});
  function leap(s){return s.phase==='ready'?{...s,phase:'jump',time:0}:s;}
  function tick(s,dt){
    if(!ms[s.phase]||!Number.isFinite(dt)||dt<=0)return s;
    const time=s.time+Math.min(72,dt);
    if(time<ms[s.phase])return {...s,time};
    if(s.phase==='jump'){
      const steps=s.steps+1;
      return {...s,steps,phase:steps===3?stages[s.group]:'ready',time:0};
    }
    if(s.phase==='red'||s.phase==='blue')return {...s,group:s.group+1,steps:0,phase:'ready',time:0};
    if(s.phase==='repair')return {...s,phase:'finish',time:0};
    return {...s,phase:'done',time:ms.finish};
  }
  function view(s){
    const done=s.group*3+s.steps;
    return {done,trio:s.group===2,from:s.steps<3?2-s.steps:-1,
      ratio:ms[s.phase]?s.time/ms[s.phase]:0,parts:s.phase==='finish'||s.phase==='done'?3:s.phase==='repair'?Math.min(3,Math.floor(s.time/580)):0};
  }
  function mount(root,options){
    let state=initial(),key='',frame=0,last=0,live=true,pointer=null;
    root.innerHTML=ThreeArt.learn()+`<div class="three-controls"><button class="three-leap" aria-label="跳上一道横" data-three-leap><span aria-hidden="true">↑ 跳</span></button>
      <p class="three-hint" role="status"></p><p class="three-count" aria-label="踏过几阶"></p></div>`;
    const el=n=>root.querySelector('[data-three-'+n+']'),trail=el('trail'),decoration=el('decoration'),gift=el('gift'),bubble=el('bubble'),
      runner=el('runner'),bot=el('bot'),papers=el('papers'),button=el('leap'),hint=root.querySelector('.three-hint'),count=root.querySelector('.three-count');
    const rows=Array.from(trail.querySelectorAll('[data-three-row]'));
    function paint(){
      const {phase,group,steps,time}=state,v=view(state),p=v.ratio;
      const keyNext=group+':'+steps+':'+phase+':'+v.parts;
      if(keyNext!==key){
        key=keyNext;root.dataset.threePhase=phase;root.dataset.threeGroup=group;root.dataset.threeSteps=steps;root.dataset.threeParts=v.parts;
        button.disabled=phase!=='ready';
        count.textContent=v.done+' / 9';
        hint.textContent=phase==='ready'?(group===2?'带着三位小伙伴继续向上跳。':'点右边的跳跃按钮，一次跳上一道横。'):
          phase==='red'?'红礼盒送来一个「三」字泡泡。':phase==='blue'?'蓝礼盒带来了两个弹簧伙伴！':
          phase==='repair'?'三个伙伴正在帮紫机器人装好弹簧。':phase==='finish'?'紫机器人能跳啦！':'看弹簧伙伴跳过去。';
        rows.forEach((row,i)=>{row.classList.toggle('lit',i>=3-steps);row.classList.toggle('goal',i===v.from&&phase==='ready');});
        decoration.innerHTML=ThreeArt.groundDetails(group);
        gift.innerHTML=group<2&&phase!=='repair'?ThreeArt.gift(group===1):'';
        bubble.innerHTML=phase==='red'?ThreeArt.numberBubble():phase==='blue'?TwoArt.confetti():'';
        bot.innerHTML=group===2?ThreeArt.repairBot(v.parts,phase==='finish'):'';
        papers.innerHTML=phase==='finish'?TwoArt.confetti():'';
        const color=['#84bed6','#eabd6d','#e89caf'];
        runner.innerHTML=phase==='finish'?'':(v.trio?[0,1,2]:[1]).map(i=>
           ThreeArt.a((i-1)*109,0,1,ThreeArt.actor(color[i],phase==='jump',false),'data-three-spring="'+i+'"')).join('');
      }
      const distance=steps*42+(phase==='jump'?42*p:0);
      trail.setAttribute('transform','translate(0 '+distance+')');
      gift.setAttribute('transform','translate(194 '+((phase==='red'||phase==='blue'?330-113*p:330)) + ') rotate('+((phase==='red'||phase==='blue')?13*Math.sin(Math.PI*p):0)+')');
      gift.setAttribute('opacity',phase==='red'||phase==='blue'?Math.max(0,1-1.5*p):1);
      bubble.setAttribute('transform',phase==='red'?'translate('+(199+301*p)+' '+(233-30*p)+')':'');
      bubble.setAttribute('opacity',phase==='red'&&p<.18?0:1);
      bot.setAttribute('transform',group===2?'translate(792 375) scale(1.02)':'');
      const y=phase==='jump'?381-((Math.sin(Math.PI*p)*78)+21*p):381;
      runner.setAttribute('transform','translate(500 '+y+')');
      runner.querySelectorAll('[data-three-spring]').forEach((spring,i)=>{
        const x=(Number(spring.dataset.threeSpring)-1)*109;
        const moved=phase==='repair'?Math.max(0,Math.min(1,(time-i*525)/600)):0;
        const scale=1-moved*.75;
        const extension=phase==='jump'?(p<.21?.79+p*.98:1+.18*Math.sin(Math.PI*(p-.21)/.79)):1;
        spring.setAttribute('transform','translate('+(x+(255-x)*moved)+' '+(-92*Math.sin(Math.PI*moved)-29*moved)+') scale('+scale+' '+scale*extension+')');
        spring.setAttribute('opacity',1-moved);
      });
    }
    function jump(){if(options.hidden())return;const next=leap(state);if(next!==state){state=next;paint();options.jump();}}
    function down(e){
      if(pointer||button.disabled||options.hidden()||(e.pointerType==='mouse'&&e.button!==0))return;
      pointer={id:e.pointerId,y:e.clientY,x:e.clientX,done:false};
      try{button.setPointerCapture(e.pointerId);}catch(_){}
    }
    function move(e){if(pointer&&pointer.id===e.pointerId&&!pointer.done&&pointer.y-e.clientY>23){pointer.done=true;jump();}}
    function up(e){
      if(!pointer||pointer.id!==e.pointerId)return;
      const p=pointer;pointer=null;
      if(!p.done&&e.type==='pointerup'&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<25)jump();
    }
    function click(e){if(e.detail===0&&!button.disabled)jump();}
    const handlers=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['lostpointercapture',up],['click',click]];
    handlers.forEach(([ev,fn])=>button.addEventListener(ev,fn));
    function animate(now){
      if(!live)return;
      if(last&&!options.hidden()){state=tick(state,now-last);paint();}
      if(state.phase==='done'){options.next();return;}
      last=now;frame=requestAnimationFrame(animate);
    }
    paint();frame=requestAnimationFrame(animate);
    return ()=>{live=false;cancelAnimationFrame(frame);handlers.forEach(([ev,fn])=>button.removeEventListener(ev,fn));};
  }
  return Object.freeze({initial,leap,tick,view,ms,mount});
})();
