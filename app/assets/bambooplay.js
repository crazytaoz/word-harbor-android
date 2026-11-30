/* EP47 reference: two panda guards, four hearts, an elapsed circular timer.
 * The video does not support exact hidden scoring or hit boxes. Spawn/timing
 * below are explicit tuning choices, not claims about the source's algorithm. */
const BambooGuard=(()=>{
 'use strict';
 const length=48000, travel=3900, maxHearts=4;
 const rounds=Object.freeze([
  ['climb',0,800],['balloon',0,4300],['climb',1,7450],['wing',1,10700],
  ['balloon',1,13500],['climb',0,16600],['wing',0,19200],['cluster',1,21800],
  ['climb',1,24900],['balloon',0,27500],['wing',1,31500],['climb',0,35300],
  ['cluster',0,38600],['climb',1,41600],['balloon',1,44000]
 ].map(([kind,side,at],id)=>Object.freeze({id,kind,side,at})));
 const initial=()=>({time:0,hearts:maxHearts,hit:[],lost:[],last:null,phase:'defend'});
 function step(s,millis){
  if(s.phase!=='defend'||!Number.isFinite(millis)||millis<=0)return s;
  const time=Math.min(length,s.time+Math.min(millis,85));
  const missed=rounds.filter(o=>o.at+travel> s.time&&time>=o.at+travel&&!s.hit.includes(o.id));
  const hearts=Math.max(0,s.hearts-missed.length);
  return {...s,time,hearts,lost:s.lost.concat(missed.map(o=>o.id)),
   phase:hearts===0?'retry':time>=length?'win':'defend'};
 }
 function visible(s){return s.phase!=='defend'?[]:rounds.filter(o=>o.at<=s.time&&s.time<o.at+travel&&!s.hit.includes(o.id));}
 function touch(s,id){
  const found=visible(s).find(o=>o.id===id);
  if(!found)return s;
  const hit=s.hit.concat(id);
  return {...s,hit,last:{side:found.side,at:s.time,spark:hit.length%4===0}};
 }
 // Both the sprite and its touch hitbox use the same normalized position.
 function position(o,time){
  const k=Math.max(0,Math.min(1,(time-o.at)/travel));
  return [(o.side?623:381)+(o.kind==='wing'?105*(2*k-1):o.kind==='climb'?0:38*Math.sin(k*4)),467-k*208];
 }
 function mount(root,o){
  const kinds={climb:'爬上来的虫子',balloon:'坐气球的虫子',wing:'振翅的虫子',cluster:'坐彩色气球的虫子'};
  const percent=(n,max)=>(100*n/max)+'%';
  let s=initial(),raf=0,previous=null,alive=true,displayPhase='',lastHearts=-1,lastHitCount=-1,winTime=0;
  const buttons=new Map();
  root.classList.add('bamboo-guard');
  root.innerHTML=o.art.stage()+
    '<div class="bamboo-hud"><span data-bamboo-hearts></span><progress aria-label="守护倒计时" max="'+length+'" value="'+length+'"></progress><svg class="bamboo-time-ring" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="22" stroke="#e6d9ac"/><circle cx="28" cy="28" r="22" class="bamboo-arc" stroke="#76ade0" stroke-dasharray="138.23"/><path d="M28 15v13h9" fill="none" stroke="#fbf4d0" stroke-width="4" stroke-linecap="round"/></svg></div>'+
    '<div class="bamboo-targets"></div><div class="bamboo-result" hidden><p role="status"></p><button type="button" data-bamboo-retry hidden>再守一次</button></div>'+
    '<p class="bamboo-instructions">点虫子，帮两只熊猫守住竹子！</p>';
  const layer=root.querySelector('.bamboo-targets'), result=root.querySelector('.bamboo-result');
  const status=result.querySelector('p'), retry=result.querySelector('button');
  const actors=Array.from(root.querySelectorAll('[data-bamboo-panda]'));
  const shots=Array.from(root.querySelectorAll('[data-bamboo-shot]'));
  const heartLabel=root.querySelector('[data-bamboo-hearts]'), clock=root.querySelector('progress');
  const ring=root.querySelector('.bamboo-arc');
  function draw(){
   clock.value=length-s.time;
   if(s.hit.length!==lastHitCount){lastHitCount=s.hit.length;root.dataset.bambooHits=lastHitCount;}
   const elapsed=s.time/length;
   ring.style.strokeDashoffset=String(138.23*elapsed);
   ring.style.stroke=elapsed>0.72?'#d57f69':elapsed>.35?'#e7aa65':'#79afd8';
   if(s.hearts!==lastHearts){lastHearts=s.hearts;heartLabel.textContent='♥'.repeat(s.hearts)+'♡'.repeat(maxHearts-s.hearts);heartLabel.setAttribute('aria-label','还剩 '+s.hearts+' 颗爱心');}
   const on=visible(s);
   buttons.forEach((b,id)=>{if(!on.some(v=>v.id===id)){b.remove();buttons.delete(id);}});
   on.forEach(v=>{
    let b=buttons.get(v.id);
    if(!b){b=root.ownerDocument.createElement('button');b.type='button';b.className='bamboo-insect';b.dataset.bambooPick=v.id;
     b.setAttribute('aria-label',kinds[v.kind]);b.dataset.bambooKind=v.kind;b.innerHTML=o.art.target(v.kind);
     if(v.id===0)b.insertAdjacentHTML('beforeend','<span class="bamboo-tap" aria-hidden="true">☝</span>');
     buttons.set(v.id,b);layer.appendChild(b);}
    const xy=position(v,s.time);b.style.left=percent(xy[0],1000);b.style.top=percent(xy[1],500);
   });
   const age=s.last?s.time-s.last.at:0;
   [0,1].forEach(i=>{
    const actor=actors[i];
    actor.classList.toggle('bamboo-panda-hit',!!s.last&&age<360&&(s.last.spark||s.last.side===i));
    const shot=shots[i];
    shot.classList.toggle('bamboo-shot-live',!!s.last&&age<580&&(s.last.spark||s.last.side===i));
    shot.style.transform='translateY('+Math.round(age*.24)+'px)';
   });
   root.classList.toggle('bamboo-special',!!s.last&&s.last.spark&&age<600);
   if(s.phase!==displayPhase){
    displayPhase=s.phase;root.dataset.bambooPhase=s.phase;
    result.hidden=s.phase==='defend';retry.hidden=s.phase!=='retry';
    status.textContent=s.phase==='retry'?'虫子又爬上来了，再守一次吧！':s.phase==='win'?'守住竹子啦！':'';
   }
  }
  function frame(t){
   if(!alive)return;
   const dt=previous===null?0:Math.min(85,t-previous);previous=t;
   if(!o.hidden()){
    if(s.phase==='win'){winTime+=dt;if(winTime>=1500){dispose();o.next();return;}}
    else {const before=s.phase;s=step(s,dt);if(before==='defend'&&s.phase==='win')o.finish();}
    draw();
   }
   raf=requestAnimationFrame(frame);
  }
  function activate(id){
   if(o.hidden())return;
   const next=touch(s,id);
   if(next!==s){s=next;o.hit(s.last.spark);draw();}
  }
  function click(e){
   if(o.hidden())return;
   const b=e.target.closest('button');
   if(!b||!root.contains(b))return;
   if(b===retry&&s.phase==='retry'){s=initial();previous=null;winTime=0;draw();return;}
   if(b.hasAttribute('data-bamboo-pick'))activate(Number(b.dataset.bambooPick));
  }
  // With a moving target, a touch release can land outside the newly moved
  // button. Remember the initial target and take only a single short tap.
  let pressed=null;
  function down(e){
   if(o.hidden()||!e.isPrimary||e.pointerType!=='touch')return;
   const b=e.target.closest('[data-bamboo-pick]');
   if(!b)return;
   pressed={id:Number(b.dataset.bambooPick),pointer:e.pointerId,x:e.clientX,y:e.clientY};
   try{root.setPointerCapture(e.pointerId);}catch(err){}
  }
  function up(e){
   if(!pressed||e.pointerId!==pressed.pointer)return;
   const first=pressed;pressed=null;
   if(Math.hypot(e.clientX-first.x,e.clientY-first.y)<=24){
    e.preventDefault();activate(first.id);
   }
  }
  function cancel(e){if(pressed&&pressed.pointer===e.pointerId)pressed=null;}
  function dispose(){
   alive=false;cancelAnimationFrame(raf);pressed=null;
   root.removeEventListener('click',click);root.removeEventListener('pointerdown',down);
   root.removeEventListener('pointerup',up);root.removeEventListener('pointercancel',cancel);
   root.removeEventListener('lostpointercapture',cancel);
  }
  root.addEventListener('click',click);root.addEventListener('pointerdown',down);
  root.addEventListener('pointerup',up);root.addEventListener('pointercancel',cancel);
  root.addEventListener('lostpointercapture',cancel);draw();raf=requestAnimationFrame(frame);
  return dispose;
 }
 return Object.freeze({length,travel,maxHearts,rounds,initial,step,visible,touch,position,mount});
})();

const BambooLesson=(()=>{
 'use strict';
 const word=(word,pinyin,sound)=>Object.freeze({word,pinyin,sound});
 const base=word('竹','zhú','bamboo-zhu'), basket=word('竹筐','zhú kuāng','bamboo-zhukuang'),
   shoot=word('竹笋','zhú sǔn','bamboo-zhusun'), leaf=word('竹叶','zhú yè','bamboo-zhuye');
 const words=Object.freeze([base,basket,shoot]);
 const quiz=Object.freeze([
  ['♫',base.sound,'竹','八','十','木'],
  ['♫',base.sound,'小','九','贝','竹'],
  ['？笋',shoot.sound,'木','小','贝','竹'],
  ['？筐',basket.sound,'七','竹','六','车']
 ].map(([prompt,sound,...choices])=>Object.freeze({prompt,sound,choices:Object.freeze(choices)})));
 const strokes=Object.freeze([
  [[125,60],[111,93],[87,125],[60,160],[44,181]],
  [[80,138],[108,132],[139,125],[169,120]],
  [[113,140],[112,182],[111,225],[110,268]],
  [[238,60],[227,99],[207,132],[182,166]],
  [[209,130],[248,124],[277,119],[309,115]],
  [[242,128],[242,163],[243,206],[243,248],[241,273],[227,261],[214,249]]
 ].map(points=>Object.freeze(points.map(Object.freeze))));
 const strokeNames=Object.freeze(['撇','横','竖','撇','横','竖钩']);
 const data=Object.freeze({han:'竹',id:47,sound:base.sound,guide:'bamboo-guide',win:'bamboo-win',
  activity:'点虫子，帮两只熊猫守住竹子',words,readWords:Object.freeze([base,leaf,shoot]),
  sentence:'大熊猫采了一筐竹笋。',knowSounds:Object.freeze(words.map(w=>w.sound).concat('bamboo-sentence')),quiz,strokes,strokeNames});
 // Two tied items are visible even though there are three speaking turns.
 const gifts=Object.freeze([Object.freeze(['rice','leaf']),Object.freeze(['leaf']),Object.freeze(['leaf']),Object.freeze([])]);
 return Object.freeze({data,gifts});
})();
