/* EP26: the saucer steals one correctly made cone; the third customer still needs the retry. */
const TwoCream=(()=>{
  'use strict';
  const orders=Object.freeze([
    Object.freeze({guest:'blue',flavor:'green'}),
    Object.freeze({guest:'purple',flavor:'grape'}),
    Object.freeze({guest:'orange',flavor:'strawberry'})
  ]);
  const ms=Object.freeze({upper:430,lower:470,pour:870,steal:1510,handoff:370,depart:930,arrive:620,finish:1510});
  const initial=()=>({guest:0,phase:'short',stolen:false,time:0});
  function push(s,bar){
    if(s.phase==='short'&&bar==='short')return {...s,phase:'upper',time:0};
    if(s.phase==='long'&&bar==='long')return {...s,phase:'lower',time:0};
    return s;
  }
  function take(s){return s.phase==='serve'?{...s,phase:'handoff',time:0}:s;}
  function tick(s,elapsed){
    if(!ms[s.phase]||!Number.isFinite(elapsed)||elapsed<=0)return s;
    const time=s.time+Math.min(75,elapsed);
    if(time<ms[s.phase])return {...s,time};
    if(s.phase==='upper')return {...s,phase:'long',time:0};
    if(s.phase==='lower')return {...s,phase:'pour',time:0};
    if(s.phase==='pour')return {...s,phase:s.guest===2&&!s.stolen?'steal':'serve',time:0};
    if(s.phase==='steal')return {...s,phase:'short',stolen:true,time:0};
    if(s.phase==='handoff')return {...s,phase:'depart',time:0};
    if(s.phase==='depart')return s.guest<2?{...s,guest:s.guest+1,phase:'arrive',time:0}:{...s,phase:'finish',time:0};
    if(s.phase==='arrive')return {...s,phase:'short',time:0};
    return {...s,phase:'done',time:ms.finish};
  }
  const view=s=>({order:orders[s.guest],amount:ms[s.phase]?s.time/ms[s.phase]:0,
    hasCone:s.phase==='serve'||s.phase==='steal'||s.phase==='handoff',
    hasShort:!['short','arrive'].includes(s.phase),hasLong:!['short','upper','long','arrive'].includes(s.phase)});
  function mount(root,options){
    let state=initial(),key='',last=0,frame=0,live=true,pointer=null,wrongUntil=0;
    root.innerHTML=TwoArt.learn()+`<div class="two-controls">
      <button class="two-short" data-two-action="short" aria-label="推上面短横"></button>
      <button class="two-long" data-two-action="long" aria-label="推下面长横"></button>
      <button class="two-take" data-two-action="take" aria-label="把甜筒给客人"></button>
      <p class="two-hint" role="status"></p><p class="two-count" aria-label="已招待客人数"></p></div>`;
    const part=n=>root.querySelector('[data-two-'+n+']');
    const upper=part('upper'),lower=part('lower'),cone=part('cone'),customer=part('customer'),ufo=part('ufo'),finish=part('finish');
    const find=a=>root.querySelector('[data-two-action="'+a+'"]');
    const buttons=['short','long','take'].map(find),hint=root.querySelector('.two-hint'),count=root.querySelector('.two-count');
    function paint(now=0){
      const {phase,guest,stolen}=state,v=view(state),p=v.amount,cur=v.order.flavor;
      const nextKey=phase+':'+guest+':'+stolen;
      if(nextKey!==key){
        key=nextKey;
        root.dataset.twoPhase=phase;root.dataset.twoGuest=guest;root.dataset.twoStolen=stolen?'yes':'no';
        buttons[0].disabled=phase!=='short';buttons[1].disabled=phase!=='long';buttons[2].disabled=phase!=='serve';
        count.textContent=(phase==='finish'?3:guest+(phase==='depart'?1:0))+' / 3';
        customer.innerHTML=phase==='finish'?'':TwoArt.guest(guest,phase,cur,['short','upper','long','lower','pour'].includes(phase));
        cone.innerHTML=phase==='finish'?'':TwoArt.iceCream(cur,v.hasCone&&phase!=='depart'||phase==='pour');
        ufo.innerHTML=phase==='steal'?TwoArt.saucer(true):'';
        finish.innerHTML=phase==='finish'?TwoArt.confetti():'';
      }
      const txt=phase==='short'?(stolen?'飞碟飞走了，再做一份吧！':'点或向右推上面的短横。'):
        phase==='long'?'接着点或向右推下面的长横。':phase==='serve'?'点甜筒，送给客人。':
        phase==='handoff'?'客人拿到甜筒啦！':phase==='steal'?'飞碟把甜筒吸走了！':phase==='finish'?'三位客人都拿到甜筒啦！':'看，机器正在做甜筒。';
      const status=wrongUntil>now&&phase==='short'?'先推上面的短横。':txt;
      if(hint.textContent!==status)hint.textContent=status;
      upper.setAttribute('transform','translate('+(phase==='upper'?p*117:v.hasShort?117:0)+' 0)');
      lower.setAttribute('transform','translate('+(phase==='lower'?p*155:v.hasLong?155:0)+' 0)');
      upper.setAttribute('opacity',v.hasShort&&phase!=='upper'?'0':'1');
      lower.setAttribute('opacity',v.hasLong&&phase!=='lower'?'0':'1');
      const x=phase==='arrive'?690+350*(1-p):phase==='depart'?690+(guest===2?-800:360)*p:690;
      customer.setAttribute('transform','translate('+x+' 388)');
      let cx=250,cy=69,scale=.69;
      if(phase==='handoff'){cx+=200*p;cy-=52*Math.sin(Math.PI*p)+59*p;scale-=.14*p;}
      if(phase==='pour'){scale=.46+.23*p;cy=86-p*17;}
      if(phase==='steal'&&p>.28){cy-=Math.min(1,(p-.28)/.49)*131;scale*=1-Math.max(0,(p-.61)/.39)*.97;}
      cone.setAttribute('transform','translate('+cx+' '+cy+') scale('+scale+')');
      ufo.setAttribute('transform','translate('+(phase==='steal'?567+395*(p<.23?1-p/.23:p>.77?(p-.77)/.23:0):568)+' 183)');
    }
    function act(a){
      const next=a==='take'?take(state):push(state,a);
      if(next===state){if(a==='long'&&state.phase==='short'){wrongUntil=performance.now()+1200;paint(performance.now());}return;}
      state=next;paint(performance.now());
      if(a==='take')options.served();
    }
    function down(e){
      const b=e.target.closest('[data-two-action]');
      if(!b||pointer||options.hidden()||(e.pointerType==='mouse'&&e.button!==0))return;
      pointer={id:e.pointerId,a:b.dataset.twoAction,x:e.clientX,y:e.clientY,done:false};
      try{b.setPointerCapture(e.pointerId);}catch(_){}
    }
    function move(e){
      if(!pointer||pointer.id!==e.pointerId||pointer.done)return;
      if(pointer.a!=='take'&&e.clientX-pointer.x>22){pointer.done=true;act(pointer.a);}
    }
    function up(e){
      if(!pointer||pointer.id!==e.pointerId)return;
      const p=pointer;pointer=null;
      if(!p.done&&e.type==='pointerup'&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<24)act(p.a);
    }
    function click(e){
      const b=e.target.closest('[data-two-action]');
      if(b&&e.detail===0&&!options.hidden())act(b.dataset.twoAction);
    }
    const events=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['lostpointercapture',up],['click',click]];
    events.forEach(([evt,fn])=>root.addEventListener(evt,fn));
    function play(now){
      if(!live)return;
      if(last&&!options.hidden()){state=tick(state,now-last);paint(now);}
      if(state.phase==='done'){options.next();return;}
      last=now;frame=requestAnimationFrame(play);
    }
    paint();frame=requestAnimationFrame(play);
    return ()=>{live=false;cancelAnimationFrame(frame);events.forEach(([evt,fn])=>root.removeEventListener(evt,fn));};
  }
  return Object.freeze({orders,ms,initial,push,take,tick,view,mount});
})();
