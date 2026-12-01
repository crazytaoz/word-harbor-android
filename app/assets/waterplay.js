/* Episode 4: verified words and browser-independent cooperative garden. */
const WaterLesson=(()=>{
 'use strict';
 const word=(word,pinyin,sound)=>Object.freeze({word,pinyin,sound:'water-'+sound});
 const water=word('水','shuǐ','shui'),stomp=word('踩水','cǎi shuǐ','caishui'),river=word('河水','hé shuǐ','heshui'),
       drink=word('喝水','hē shuǐ','heshui-drink'),flow=word('水流','shuǐ liú','shuiliu');
 const words=Object.freeze([water,stomp,river]),readWords=Object.freeze([water,drink,flow]);
 const quiz=Object.freeze([
  ['♫',water.sound,'月','水','田','火'],['♫',water.sound,'火','田','水','月'],
  ['河？',river.sound,'水','风','雨','田'],['踩？',stomp.sound,'月','火','水','口']
 ].map(([prompt,sound,...choices])=>Object.freeze({prompt,sound,choices:Object.freeze(choices)})));
 const strokes=Object.freeze([
  [[173,44],[179,79],[178,155],[176,224],[169,263],[144,249]],
  [[68,125],[96,120],[132,115],[147,120],[133,153],[110,188],[68,224]],
  [[243,83],[226,104],[206,123],[183,142]],
  [[183,142],[202,163],[231,188],[266,210],[299,223]]
 ].map(points=>Object.freeze(points.map(Object.freeze))));
 const strokeNames=Object.freeze(['竖钩','横撇','撇','捺']);
 return Object.freeze({data:Object.freeze({id:4,han:'水',sound:water.sound,guide:'water-guide',win:'water-win',
  activity:'转动水炮，浇开花园里的花',words,readWords,quiz,strokes,strokeNames,
  sentence:'水里有条小鱼。',knowSounds:Object.freeze(words.map(w=>w.sound).concat('water-sentence'))})});
})();
const WaterGarden=(()=>{
 'use strict';
 const flowers=Object.freeze([
  [266,163,'blue'],[407,164,'blue'],[523,162,'lilac'],[653,165,'rose'],[794,162,'blue'],
  [217,261,'lilac'],[342,258,'rose'],[457,258,'white'],[569,255,'blue'],[708,257,'lilac'],[847,268,'rose'],
  [265,371,'white'],[411,372,'blue'],[533,377,'lilac'],[662,371,'white'],[766,368,'blue']
 ].map(([x,y,color],id)=>Object.freeze({x,y,color,id})));
 const initial=()=>({levels:flowers.map(()=>0),blooms:0,phase:'ready',pause:0});
 function nearest(x,y){let id=-1,best=1;
  for(const f of flowers){const d=((x-f.x)/53)**2+((y-f.y)/46)**2;if(d<best){best=d;id=f.id;}}
  return id;
 }
 function water(state,id){
  if(state.phase==='reward'||state.phase==='done'||!Number.isInteger(id)||id<0||id>=flowers.length||state.levels[id]>=3)return state;
  const levels=state.levels.slice();levels[id]++;
  const blooms=state.blooms+(levels[id]===3?1:0);
  return {...state,levels,blooms,phase:blooms===flowers.length?'reward':'watering'};
 }
 function tick(s,elapsed){
  if(s.phase!=='reward'||elapsed<=0||!Number.isFinite(elapsed))return s;
  const pause=s.pause+Math.min(elapsed,80);
  return {...s,pause,phase:pause>=1900?'done':'reward'};
 }
 return Object.freeze({flowers,initial,nearest,water,tick});
})();
const WaterGardenView=(()=>{
 'use strict';
 function mount(root,o){
  root.classList.add('water-garden');
  root.innerHTML=o.art.garden()+WaterGarden.flowers.map(f=>
   '<button type="button" class="water-hit" data-water-hit="'+f.id+'" aria-label="给第 '+(f.id+1)+' 棵幼苗浇水" style="left:'+(f.x/10)+'%;top:'+(f.y/5)+'%"></button>').join('')+
   '<p class="water-guide" role="status">拖动水流，或点按幼苗，让花开起来。</p>';
  const each=(s)=>Array.from(root.querySelectorAll(s)),find=(s)=>root.querySelector(s);
  const plants=each('[data-water-flower]'),hits=each('[data-water-hit]'),cannon=find('[data-water-cannon]'),
    stream=find('[data-water-stream]'),foam=find('[data-water-foam]'),fx=find('[data-water-fx]'),hint=find('.water-guide');
  let s=WaterGarden.initial(),active=null,xy=null,dwell=0,last=null,raf=0,live=true,showUntil=0;
  const bindings=[];
  function listen(type,cb,options){root.addEventListener(type,cb,options);bindings.push(()=>root.removeEventListener(type,cb,options));}
  function state(){
   root.dataset.waterPhase=s.phase;
   root.dataset.waterBlooms=String(s.blooms);
  }
  function plant(id){
   const f=WaterGarden.flowers[id],node=plants[id],level=s.levels[id];
   node.innerHTML=o.art.plant(f.color,level);node.dataset.growth=String(level);hits[id].disabled=level===3;
   hits[id].setAttribute('aria-label',(level===3?'已开花，第 ':'给第 ')+(id+1)+(level===3?' 棵':' 棵幼苗浇水'));
   node.classList.remove('water-ripple');void node.getBoundingClientRect();node.classList.add('water-ripple');
  }
  function irrigate(id){
   const next=WaterGarden.water(s,id);
   if(next===s)return false;
   s=next;plant(id);state();
   if(s.levels[id]===3)o.bloom();
   if(s.phase==='reward'){fx.setAttribute('visibility','visible');hint.textContent='十六朵花都开啦！';o.finish();}
   else hint.textContent='已开花 '+s.blooms+' / '+WaterGarden.flowers.length;
   return true;
  }
  function aim(x,y){
   const d=root.getBoundingClientRect();
   if(!d.width||!d.height)return;
   const point={x:(x-d.left)*1000/d.width,y:(y-d.top)*500/d.height};
   const id=WaterGarden.nearest(point.x,point.y),key=xy&&xy.id;
   xy={...point,id};
   if(id!==key){dwell=0;if(id>=0)irrigate(id);}
   showUntil=performance.now()+240;
  }
  function draw(){
   const x=xy.x,y=Math.min(423,xy.y),dx=x-508,dy=y-461,angle=Math.atan2(dx,-dy);
   const fromX=508+Math.sin(angle)*46,fromY=461-Math.cos(angle)*46;
   cannon.setAttribute('transform','translate(508 461) rotate('+(angle*180/Math.PI)+')');
   const d='M'+fromX+' '+fromY+'Q'+((x+fromX)/2)+' '+(Math.min(y,fromY)-38)+' '+x+' '+y;
   stream.setAttribute('d',d);foam.setAttribute('d',d);stream.setAttribute('opacity','.74');foam.setAttribute('opacity','.88');
  }
  function engage(id,x,y){
   if(active!==null||o.hidden()||s.phase==='reward')return false;
   active=id;xy=null;dwell=0;aim(x,y);
   return true;
  }
  function move(id,x,y){if(active!==id||o.hidden()||s.phase==='reward')return;aim(x,y);}
  function release(id){if(id===active){active=null;showUntil=performance.now()+190;}}
  if(window.PointerEvent){
   listen('pointerdown',e=>{if(e.button!==0||!engage(e.pointerId,e.clientX,e.clientY))return;
    if(e.cancelable)e.preventDefault();
    try{root.setPointerCapture(e.pointerId);}catch(err){}
   });
   listen('pointermove',e=>move(e.pointerId,e.clientX,e.clientY));
   for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(event,e=>release(e.pointerId));
  }else{
   listen('touchstart',e=>{if(e.touches.length!==1)return;const t=e.changedTouches[0];if(engage(t.identifier,t.clientX,t.clientY)&&e.cancelable)e.preventDefault();},{passive:false});
   listen('touchmove',e=>{for(const t of Array.from(e.changedTouches))move(t.identifier,t.clientX,t.clientY);if(active!==null&&e.cancelable)e.preventDefault();},{passive:false});
   for(const event of ['touchend','touchcancel'])listen(event,e=>{for(const t of Array.from(e.changedTouches))release(t.identifier);});
  }
  listen('click',e=>{
   const b=e.target.closest('[data-water-hit]');
   if(!b||o.hidden()||(window.PointerEvent&&e.detail!==0))return;
   const f=WaterGarden.flowers[Number(b.dataset.waterHit)];
   xy={x:f.x,y:f.y,id:f.id};showUntil=performance.now()+240;irrigate(f.id);
  });
  function tick(t){
   if(!live)return;
   const dt=last===null?0:Math.min(Math.max(0,t-last),55);last=t;
   if(!o.hidden()){
    if(s.phase==='reward'){
     const n=WaterGarden.tick(s,dt);
     if(n.phase==='done'){dispose();o.next();return;}s=n;
    }else if(active!==null&&xy&&xy.id>=0){dwell+=dt;if(dwell>=230){dwell=0;irrigate(xy.id);}}
    if(xy&&s.phase!=='reward'&&(active!==null||t<showUntil))draw();
    else{stream.setAttribute('opacity','0');foam.setAttribute('opacity','0');}
   }else if(active!==null)release(active);
   raf=requestAnimationFrame(tick);
  }
  function dispose(){live=false;cancelAnimationFrame(raf);bindings.forEach(off=>off());}
  plants.forEach(node=>{node.dataset.growth='0';});state();
  raf=requestAnimationFrame(tick);return dispose;
 }
 return Object.freeze({mount});
})();
