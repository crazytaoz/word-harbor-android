/* EP25: preserve each caterpillar's progress. Tap/drag is our touch adaptation, not a known original threshold. */
const HoopPlay=(()=>{
  'use strict';
  const hues=Object.freeze(['桃粉','粉紫','天蓝','橙黄']);
  const cap=5,cheerMs=1260;
  const initial=()=>({steps:[0,0,0,0],focus:0,phase:'play',time:0});
  function boost(s,id,strength=1){
    if(s.phase!=='play'||!Number.isInteger(id)||id<0||id>=hues.length||s.steps[id]>=cap||
      !Number.isFinite(strength)||strength<=0)return s;
    const steps=s.steps.slice();
    steps[id]=Math.min(cap,s.steps[id]+Math.min(1,strength));
    const finished=steps.every(n=>n>=cap);
    return {steps,focus:id,phase:finished?'cheer':'play',time:0};
  }
  function tick(s,ms){
    if(s.phase!=='cheer'||!Number.isFinite(ms)||ms<=0)return s;
    const time=s.time+Math.min(75,ms);
    if(time>=cheerMs)return {...s,phase:'done',time:cheerMs};
    return {...s,time};
  }
  const complete=s=>s.steps.filter(n=>n>=cap).length;
  const suggestion=s=>s.steps.findIndex(n=>n<cap);
  function mount(root,opts){
    let s=initial(),last=0,frame=0,live=true,active=null,key='';
    const energy=[0,0,0,0],angle=[0,0,0,0];
    root.innerHTML=BugArt.learn()+'<div class="bug-hoop-controls">'+
      BugArt.spots.map(([x,y],i)=>`<button data-hoop="${i}" class="bug-hoop" style="left:${x/10}%;top:${y/5}%" aria-label="${hues[i]}毛毛虫的呼啦圈"><span class="bug-guide-finger" aria-hidden="true">☞</span></button>`).join('')+
      '<p class="bug-hint" role="status"></p><p class="bug-counter" aria-label="毛毛虫的皇冠数"></p></div>';
    const conf=root.querySelector('[data-bug-confetti]'),hint=root.querySelector('.bug-hint'),count=root.querySelector('.bug-counter');
    const buttons=Array.from(root.querySelectorAll('[data-hoop]'));
    const bugs=hues.map((_,i)=>{
      const g=root.querySelector('[data-bug="'+i+'"]'),one=q=>g.querySelector(q);
      return {g,front:one('[data-bug-ring-front]'),back:one('[data-bug-ring-back]'),
        fill:one('[data-bug-fill]'),bar:one('[data-bug-progress]'),light:one('[data-bug-light]'),crown:one('[data-bug-crown]')};
    });
    function paint(dt=0){
      const lastBug=suggestion(s);
      const newKey=s.phase+':'+s.steps.join(':')+':'+s.focus;
      if(key!==newKey){
        key=newKey;
        root.dataset.bugPhase=s.phase;root.dataset.bugComplete=complete(s);
        const prompt=s.phase!=='play'?'四只毛毛虫都戴上皇冠啦！':
          complete(s)===0?'点一点或滑一滑呼啦圈，让它转起来！':'继续帮还没戴皇冠的毛毛虫。';
        if(hint.textContent!==prompt)hint.textContent=prompt;
        count.textContent=complete(s)+' / 4';
        conf.setAttribute('visibility',s.phase==='cheer'?'visible':'hidden');
        bugs.forEach((v,i)=>{
          const amount=s.steps[i],done=amount>=cap;
          root.setAttribute('data-hoop-progress-'+i,amount.toFixed(2));
          v.g.classList.toggle('bug-crowned',done);
          v.g.classList.toggle('bug-active',amount>0&&!done&&s.focus===i);
          v.fill.setAttribute('width',Math.max(0,98*amount/cap));
          v.fill.setAttribute('fill',amount>=cap*.7?'#add578':'#f2c668');
          v.bar.setAttribute('visibility',amount>0&&!done?'visible':'hidden');
          v.crown.setAttribute('visibility',done?'visible':'hidden');
          v.light.setAttribute('visibility',done?'visible':'hidden');
          buttons[i].classList.toggle('hoop-target',lastBug===i&&(amount===0||complete(s)>0));
          buttons[i].disabled=done||s.phase!=='play';
        });
      }
      bugs.forEach((b,i)=>{
        const n=s.steps[i],crowned=n>=cap;
        if(n===0&&energy[i]<=.01)return;
        energy[i]*=Math.pow(.994,dt);
        const strength=Math.max(crowned?.8:.25,energy[i]);
        angle[i]+=dt*.011*strength;
        const lean=Math.sin(angle[i])*13*strength,xx=Math.sin(angle[i]*.77)*10*strength,
          yy=-8-11*strength-Math.abs(Math.cos(angle[i]))*5*strength;
        const transform='translate('+xx+' '+yy+') rotate('+lean+') scale(1 '+(.75+.26*Math.abs(Math.sin(angle[i])))+')';
        b.front.setAttribute('transform',transform);b.back.setAttribute('transform',transform);
      });
    }
    function touch(i,amount){
      if(opts.hidden())return;
      const old=s;s=boost(s,i,amount);
      if(s===old)return;
      energy[i]=1;paint();
      if(s.steps[i]>=cap){opts.crowned(i);if(s.phase==='cheer')opts.cheer();}
    }
    function run(now){
      if(!live)return;
      if(last&&!opts.hidden()){
        const dt=Math.min(75,now-last);
        s=tick(s,dt);paint(dt);
        if(s.phase==='done'){opts.next();return;}
      }
      last=now;frame=requestAnimationFrame(run);
    }
    function down(e){
      const b=e.target.closest('[data-hoop]');
      if(active||!b||b.disabled||opts.hidden()||(e.pointerType==='mouse'&&e.button!==0))return;
      active={b,id:e.pointerId,i:Number(b.dataset.hoop),x:e.clientX,y:e.clientY,progress:0,unit:Math.max(19,b.clientWidth*.19)};
      try{b.setPointerCapture(e.pointerId);}catch(_){}
    }
    function move(e){
      if(!active||active.id!==e.pointerId||active.b.disabled)return;
      const dx=e.clientX-active.x,dy=e.clientY-active.y;
      active.x=e.clientX;active.y=e.clientY;
      active.progress+=Math.hypot(dx,dy);
      if(active.progress>=active.unit){
        touch(active.i,Math.min(1,active.progress/active.unit*.57));active.progress=0;
        active.moved=true;
      }
    }
    function up(e){
      if(!active||active.id!==e.pointerId)return;
      const prev=active;active=null;
      if(e.type==='pointerup'&&!prev.moved)touch(prev.i,1);
    }
    function keyboard(e){
      const b=e.target.closest('[data-hoop]');
      if(b&&!b.disabled&&e.detail===0)touch(Number(b.dataset.hoop),1);
    }
    const listeners=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['lostpointercapture',up],['click',keyboard]];
    listeners.forEach(([type,fn])=>root.addEventListener(type,fn));
    paint();frame=requestAnimationFrame(run);
    return ()=>{live=false;listeners.forEach(([type,fn])=>root.removeEventListener(type,fn));cancelAnimationFrame(frame);};
  }
  return Object.freeze({hues,cap,cheerMs,initial,boost,tick,complete,suggestion,mount});
})();
