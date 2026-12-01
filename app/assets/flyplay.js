/* Ep50 flight: visible role/obstacles kept; numeric timing and hitboxes are local tuning. */
const FlyLesson=(()=>{
 'use strict';
 const term=(word,pinyin,sound)=>Object.freeze({word,pinyin,sound});
 const feather=term('飞','fēi','fly-fei'), soaring=term('飞翔','fēi xiáng','fly-feixiang'),
  aircraft=term('飞机','fēi jī','fly-feiji'), flight=term('飞行','fēi xíng','fly-feixing');
 const words=Object.freeze([feather,soaring,aircraft]), readWords=Object.freeze([feather,flight,soaring]);
 const quiz=Object.freeze([
  ['♫',feather.sound,'purple','九','飞','竹','爸'],
  ['♫',feather.sound,'coral','小','飞','贝','九'],
  ['？机',aircraft.sound,'blue','九','贝','禾','飞'],
  ['？翔',soaring.sound,'green','妈','飞','竹','伞']
 ].map(([prompt,sound,color,...choices])=>Object.freeze({prompt,sound,color,choices:Object.freeze(choices)})));
 const strokes=Object.freeze([
  [[68,108],[109,96],[156,82],[179,78],[181,111],[181,145],[187,175],[199,206],[217,233],[239,248],[252,250],[266,236],[271,217]],
  [[223,108],[211,124],[199,139],[188,151]],
  [[196,160],[210,168],[228,183],[242,196]]
 ].map(points=>Object.freeze(points.map(Object.freeze))));
 const strokeNames=Object.freeze(['横斜钩','撇','点']);
 const data=Object.freeze({id:50,han:'飞',sound:feather.sound,guide:'fly-guide',win:'fly-win',
  activity:'点一下扇翅膀，接住「飞」气泡，避开炸弹',words,readWords,sentence:'飞机飞得好快啊。',
  knowSounds:Object.freeze(words.map(w=>w.sound).concat('fly-sentence')),quiz,strokes,strokeNames});
 return Object.freeze({data});
})();

const FlyFlight=(()=>{
 'use strict';
 const course=Object.freeze([
  [850,'glyph',63,122],[2600,'glyph',51,10],[4650,'glyph',68,120],
  [6500,'glyph',52,8],[8300,'glyph',67,120],[10320,'bomb',62,120],
  [11600,'glyph',51,8],[13600,'glyph',69,120],[15620,'bomb',49,8],
  [17400,'glyph',54,8],[19450,'glyph',66,120],[21350,'glyph',51,8],[23150,'glyph',62,120]
 ].map((row,id)=>Object.freeze({id,at:row[0],kind:row[1],y:row[2],edge:row[3]})));
 const initial=()=>({phase:'ready',at:0,y:76,vy:0,opened:0,off:[],caught:0,hits:0,safe:0,reward:0});
 // Android WebView can deliver a delayed compatibility click after touchend.
 // A keyboard/assistive click (detail 0) and a known physical mouse stay active.
 function isTouchEcho(event,last,now){
  if(!last||event.detail===0)return false;
  const source=event.sourceCapabilities;
  if(source)return source.firesTouchEvents===true;
  if(event.pointerType==='mouse')return false;
  return now-last.at<=4000&&Math.abs(event.clientX-last.x)<=4&&Math.abs(event.clientY-last.y)<=4;
 }

 function flap(s){
  if(s.phase==='ready')return {...s,phase:'flight',vy:-33};
  if(s.phase==='flight')return {...s,vy:-33};
  return s;
 }
 function position(entity,at){
  const age=(at-entity.at)/1000;
  const dir=entity.edge>64?-1:1;
  return {x:entity.edge+dir*age*34,y:entity.y+Math.sin(age*3+entity.id)*3};
 }
 function tick(s,elapsed){
  if(!Number.isFinite(elapsed)||elapsed<=0||s.phase==='ready'||s.phase==='done')return s;
  const ms=Math.min(elapsed,60);
  if(s.phase==='reunion'){
   const reward=s.reward+ms;
   return {...s,reward,phase:reward>=3200?'done':'reunion'};
  }
  const dt=ms/1000,at=s.at+ms,vy=Math.min(34,s.vy+54*dt),y=Math.max(19,Math.min(83,s.y+vy*dt));
  let {caught,hits,safe}=s;
  safe=Math.max(0,safe-ms);
  let off=s.off;
  for(const item of course){
   if(item.at>at||off.includes(item.id))continue;
   const p=position(item,at);
   if(Math.abs(p.x-47)>6.9||Math.abs(p.y-y)>11.5)continue;
   off=off.concat(item.id);
   if(item.kind==='glyph')caught+=1;
   else if(!safe){hits+=1;safe=1000;}
  }
  return {...s,at,vy,y,off,caught,hits,safe,phase:at>=26900?'reunion':'flight'};
 }
 return Object.freeze({course,initial,flap,position,tick,isTouchEcho});
})();

const FlyLearnView=(()=>{
 'use strict';
 function mount(root,o){
  root.classList.add('fly-learn');
  root.innerHTML=o.art.learn()+
   '<button type="button" class="fly-flap" data-fly-flap aria-label="扇动翅膀"></button>'+
   '<p class="fly-tip" data-fly-tip role="status">轻点屏幕扇翅膀，接住「飞」气泡，避开炸弹。</p>';
  const flight=root.querySelector('[data-fly-eagle]'), cliff=root.querySelector('[data-fly-cliff]'),
   clouds=root.querySelector('[data-fly-clouds]'), low=root.querySelector('[data-fly-low]'),
   holder=root.querySelector('[data-fly-entities]'), reunion=root.querySelector('[data-fly-reunion]'),
   ledge=root.querySelector('[data-fly-ledge]'), flapButton=root.querySelector('[data-fly-flap]'),
   tip=root.querySelector('[data-fly-tip]');
  let state=FlyFlight.initial(),raf=0,previous=null,alive=true,lastTouch=null;
  const nodes=FlyFlight.course.map(v=>{
   const g=document.createElementNS(holder.namespaceURI,'g');
   g.innerHTML=o.art.token(v.kind==='bomb');
   holder.appendChild(g);
   return g;
  });
  const visibility=(n,yes)=>n.setAttribute('visibility',yes?'visible':'hidden');
  const move=(n,x,y)=>n.setAttribute('transform','translate('+[x,y].join(' ')+')');
  function draw(){
   const flying=state.phase==='flight',meet=state.phase==='reunion';
   root.dataset.flyPhase=state.phase;
   root.dataset.flyCaught=state.caught;
   root.dataset.flyHits=state.hits;
   root.dataset.flyHeight=Math.round(state.y);
   const shift=Math.min(355,state.at/42);
   move(low,0,shift);
   move(clouds,0,(shift*.24));
   move(cliff,0,meet?510:0);
   visibility(ledge,meet);
   visibility(reunion,meet&&state.reward>500);
   if(meet){
    const t=Math.max(0,state.reward-950)/2250;
    move(reunion,-t*790,-t*65);
   }
   move(flight,meet?470-state.reward*.17:470,meet?state.y*5+(199-state.y*5)*Math.min(1,state.reward/600):state.y*5);
   flight.setAttribute('opacity',state.safe>0&&Math.floor(state.safe/95)%2===0?'.48':'1');
   nodes.forEach((g,i)=>{
    const v=FlyFlight.course[i],xy=FlyFlight.position(v,state.at);
    const show=flying&&v.at<=state.at&&xy.x>=-9&&xy.x<=109&&!state.off.includes(v.id);
    visibility(g,show);
    if(show)move(g,xy.x*10,xy.y*5);
   });
   flapButton.disabled=meet;
   tip.hidden=state.phase!=='ready'&&(!meet||state.reward>850);
   if(meet)tip.textContent='小鹰找到大鹰啦！';
  }
  function onTap(){
   if(o.hidden())return;
   state=FlyFlight.flap(state);draw();
  }
  // Older Android WebViews do not always synthesize a click on a transparent
  // animated playfield. Handle the original touch, keeping click for mouse/keys.
  function onClick(event){
   if(!FlyFlight.isTouchEcho(event,lastTouch,performance.now()))onTap();
  }
  function onTouch(event){
   if(event.changedTouches.length!==1||event.touches.length!==0)return;
   if(event.cancelable)event.preventDefault();
   const t=event.changedTouches[0];
   lastTouch={at:performance.now(),x:t.clientX,y:t.clientY};
   onTap();
  }
  function animate(t){
   if(!alive)return;
   const dt=previous===null?0:t-previous;previous=t;
   if(!o.hidden()){
    const n=FlyFlight.tick(state,dt);
    if(n.phase==='done'){dispose();o.next();return;}
    if(n.caught>state.caught)o.pickup();
    if(n.hits>state.hits)o.bump();
    if(n.phase==='reunion'&&state.phase!=='reunion')o.finish();
    if(n!==state){state=n;draw();}
   }
   raf=requestAnimationFrame(animate);
  }
  function dispose(){
   alive=false;cancelAnimationFrame(raf);
   flapButton.removeEventListener('click',onClick);
   flapButton.removeEventListener('touchend',onTouch);
  }
  flapButton.addEventListener('click',onClick);flapButton.addEventListener('touchend',onTouch,{passive:false});
  draw();raf=requestAnimationFrame(animate);return dispose;
 }
 return Object.freeze({mount});
})();
