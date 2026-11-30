/* EP29: cartoon contest, three consecutive challengers. Fill with a few taps or an easy hold. */
const OxPush=(()=>{
  'use strict';
  const timing=Object.freeze({arrive:570,pushback:1040,finish:1200});
  const initial=()=>({round:0,power:0,phase:'arrive',time:0});
  function add(s,amount=.24){
    if(s.phase!=='ready'||!Number.isFinite(amount)||amount<=0)return s;
    const charge=Math.min(1,s.power+amount);
    return {...s,power:charge,phase:charge>=1?'pushback':'ready',time:0};
  }
  function tick(s,dt,held=false){
    if(!Number.isFinite(dt)||dt<=0)return s;
    dt=Math.min(72,dt);
    if(s.phase==='ready')return held?add(s,dt*.00059):s;
    const time=s.time+dt;
    if(!timing[s.phase]||time<timing[s.phase])return {...s,time};
    if(s.phase==='arrive')return {...s,phase:'ready',time:0};
    if(s.phase==='pushback')return s.round>=2?{...s,phase:'finish',time:0}:{round:s.round+1,power:0,phase:'arrive',time:0};
    return {...s,phase:'done',time:timing.finish};
  }
  const step=s=>timing[s.phase]?s.time/timing[s.phase]:0;
  const beaten=s=>s.round+(s.phase==='finish'||s.phase==='done'?1:0);
  function mount(root,options){
    let state=initial(),key='',last=0,frame=0,live=true,pointer=null;
    root.innerHTML=OxArt.learn()+`<div class="ox-controls">
      <div class="ox-meter"><span aria-hidden="true">牛</span><progress data-ox-bar max="1" value="0" aria-label="小牛力量"></progress></div>
      <button class="ox-push" data-ox-push aria-label="按牛字加力">牛</button>
      <p class="ox-count" aria-label="已完成回合"></p><p class="ox-hint" role="status"></p></div>`;
    const part=n=>root.querySelector('[data-ox-'+n+']'),left=part('left'),right=part('right'),dust=part('dust'),
      cheer=part('celebration'),paper=part('papers'),button=part('push'),bar=part('bar'),hint=root.querySelector('.ox-hint'),count=root.querySelector('.ox-count');
    function paint(){
      const {round,power,phase,time}=state,p=step(state),k=phase+':'+round;
      if(k!==key){
        if(phase!=='ready')pointer=null;
        key=k;root.dataset.oxPhase=phase;root.dataset.oxRound=round;
        button.disabled=phase!=='ready';
        hint.textContent=phase==='arrive'?'下一位对手来了。':phase==='ready'?'点几下紫色「牛」，或按住给小牛加力。':
          phase==='pushback'?'金色小牛把对手推过线啦。':'三回合都完成啦！';
        count.textContent=beaten(state)+' / 3';
        left.innerHTML=phase==='finish'?'':OxArt.bull(round,false,phase==='ready'?'push':'rest');
        right.innerHTML=OxArt.bull(3,true,phase==='ready'?'push':'happy');
        dust.innerHTML=phase==='ready'||phase==='pushback'?OxArt.dust():'';
        cheer.innerHTML=phase==='pushback'||phase==='finish'?OxArt.glyph():'';
        paper.innerHTML=phase==='finish'?TwoArt.confetti():'';
      }
      const shift=power*77,slide=phase==='pushback'?p*460:0,gap=phase==='arrive'?(1-p)*420:0;
      bar.value=power;root.dataset.oxPower=power.toFixed(3);
      left.setAttribute('transform','translate('+(379-shift-slide-gap)+' 350) scale('+[.99,1.085,1.11][round]+')');
      left.setAttribute('opacity',phase==='pushback'?Math.max(0,1-p):1);
      right.setAttribute('transform','translate('+(phase==='finish'?530:581-shift)+' '+(350-(phase==='pushback'?15*Math.sin(Math.PI*p):0))+') scale(1.08)');
      dust.setAttribute('transform','translate('+(485-shift)+' 399) scale('+(phase==='ready'?power*.85+.22:1+p)+')');
      dust.setAttribute('opacity',phase==='pushback'?1-p:.55);
      cheer.setAttribute('transform','translate('+(phase==='finish'?529:515-shift)+' 242) scale('+(phase==='finish'?1.16:.58+.73*p)+')');
      cheer.setAttribute('opacity',phase==='pushback'?Math.min(1,p*4):1);
      root.querySelector('.ox-picture').classList.toggle('ox-cheering',phase==='pushback'||phase==='finish');
    }
    function change(next){
      const pushed=state.phase==='ready'&&next.phase==='pushback';
      state=next;paint();
      if(pushed)options.win();
    }
    function down(e){
      if(button.disabled||pointer!==null||options.hidden()||(e.pointerType==='mouse'&&e.button!==0))return;
      pointer=e.pointerId;
      try{button.setPointerCapture(pointer);}catch(_){}
      change(add(state));
    }
    function up(e){if(e.pointerId===pointer)pointer=null;}
    function click(e){if(e.detail===0&&!button.disabled&&!options.hidden())change(add(state));}
    const handlers=[['pointerdown',down],['pointerup',up],['pointercancel',up],['lostpointercapture',up],['click',click]];
    handlers.forEach(([ev,fn])=>button.addEventListener(ev,fn));
    function animate(now){
      if(!live)return;
      if(last&&!options.hidden()&&(state.phase!=='ready'||pointer!==null))change(tick(state,now-last,pointer!==null));
      last=now;
      if(state.phase==='done'){options.next();return;}
      frame=requestAnimationFrame(animate);
    }
    paint();frame=requestAnimationFrame(animate);
    return ()=>{live=false;cancelAnimationFrame(frame);handlers.forEach(([ev,fn])=>button.removeEventListener(ev,fn));};
  }
  return Object.freeze({initial,add,tick,step,beaten,timing,mount});
})();
