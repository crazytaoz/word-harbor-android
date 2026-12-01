/* Episode 3: observed words, quiz and stroke order; internal skiing timings are local. */
const MountainLesson=(()=>{
 'use strict';
 const term=(word,pinyin,sound)=>Object.freeze({word,pinyin,sound});
 const mountain=term('山','shān','mountain-shan'),up=term('上山','shàng shān','mountain-shangshan'),
       down=term('下山','xià shān','mountain-xiashan'),cave=term('山洞','shān dòng','mountain-shandong'),
       peak=term('山峰','shān fēng','mountain-shanfeng');
 const words=Object.freeze([mountain,up,down]),readWords=Object.freeze([mountain,cave,peak]);
 const quiz=Object.freeze([
  ['♫',mountain.sound,'火','山','月','田'], ['♫',mountain.sound,'田','口','水','山'],
  ['下？',down.sound,'山','火','雨','水'], ['上？',up.sound,'月','田','山','火'],
 ].map(([prompt,sound,...v])=>Object.freeze({prompt,sound,choices:Object.freeze(v)})));
 const strokes=Object.freeze([
  [[160,72],[164,103],[163,137],[160,171],[156,208]],
  [[90,164],[94,183],[94,212],[88,239],[96,239],[130,230],[169,222],[210,217],[248,214]],
  [[249,147],[251,170],[247,199],[242,226],[236,246]]
 ].map(points=>Object.freeze(points.map(Object.freeze))));
 const strokeNames=Object.freeze(['竖','竖折','竖']);
 return Object.freeze({data:Object.freeze({id:3,han:'山',sound:mountain.sound,guide:'mountain-guide',
   activity:'点「山」按钮，帮小兔滑雪翻过三座山峰',
   win:'mountain-win',words,readWords,sentence:'山上有个大山洞。',
   knowSounds:Object.freeze(words.map(w=>w.sound).concat('mountain-sentence')),quiz,strokes,strokeNames})});
})();
const MountainSki=(()=>{
 'use strict';
 const distance=2060,limit=113;
 const peaks=Object.freeze([[160,430],[240,405],[340,335],[405,427],[535,236],[670,438],[788,333],[910,430],
  [1050,424],[1175,400],[1260,329],[1350,424],[1491,244],[1620,433],[1738,347],[1856,429],[2040,429]].map(Object.freeze));
 const carrots=Object.freeze([383,428,471,513,551,1297,1356,1421,1480,1527].map((x,i)=>Object.freeze({id:i,x})));
 const initial=()=>({phase:'ready',x:98,boost:0,caught:[],pause:0});
 function height(x){
  let a=peaks[0],i=1;
  while(i<peaks.length&&x>peaks[i][0])a=peaks[i++];
  if(x<=a[0]||i>=peaks.length)return a[1];
  const b=peaks[i],scale=(x-a[0])/(b[0]-a[0]),mix=scale*scale*(3-2*scale);
  return a[1]+(b[1]-a[1])*mix;
 }
 function tap(s){
  if(s.phase==='ready')return {...s,phase:'ski',boost:.85};
  if(s.phase==='ski')return {...s,boost:.85};
  return s;
 }
 function tick(s,dt){
  if(!Number.isFinite(dt)||dt<=0||s.phase==='ready'||s.phase==='done')return s;
  const ms=Math.min(60,dt);
  if(s.phase==='reward'){
   const pause=s.pause+ms;
   return {...s,pause,phase:pause>=1900?'done':'reward'};
  }
  const elapsed=ms/1000,boost=Math.max(0,s.boost-elapsed);
  const x=Math.min(distance,s.x+(limit+boost*123)*elapsed);
  const gained=carrots.filter(v=>v.x>s.x&&v.x<=x).map(v=>v.id);
  return {...s,x,boost,phase:x>=distance?'reward':'ski',caught:gained.length?s.caught.concat(gained):s.caught};
 }
 const camera=x=>Math.max(0,Math.min(distance-940,x-405));
 return Object.freeze({initial,tap,tick,height,carrots,camera,distance});
})();
const MountainSkiView=(()=>{
 'use strict';
 function mount(root,o){
  root.classList.add('mountain-ski');
  root.innerHTML=o.art.ski()+'<button type="button" class="mountain-launch" data-mt-launch aria-label="点山让小兔滑雪">山</button>'+
   '<p class="mountain-tip" role="status">轻点「山」，帮小兔翻过雪山。</p>';
  const world=root.querySelector('[data-mt-world]'),hero=root.querySelector('[data-mt-jumper]'),fx=root.querySelector('[data-mt-finish]'),
   button=root.querySelector('[data-mt-launch]'),tip=root.querySelector('.mountain-tip'),
   carrots=Array.from(root.querySelectorAll('[data-mt-carrot]'));
  let state=MountainSki.initial(),live=true,id=0,previous=null,lastTouch=null;
  function paint(){
   const camera=MountainSki.camera(state.x),zz=MountainSki.height(state.x),
    slope=(MountainSki.height(state.x+3)-MountainSki.height(state.x-3))/6,
    slopeAngle=Math.atan(slope)*180/Math.PI;
   world.setAttribute('transform','translate('+(-camera)+' 0)');
   hero.setAttribute('transform','translate('+(state.x-camera)+' '+(zz-21-state.boost*12)+') rotate('+slopeAngle+')');
   for(const node of carrots)node.setAttribute('visibility',state.caught.includes(Number(node.dataset.mtCarrot))?'hidden':'visible');
   root.dataset.mountainPhase=state.phase;
   root.dataset.mountainPosition=String(Math.round(state.x));
   root.dataset.mountainCarrots=String(state.caught.length);
   const won=state.phase==='reward';
   button.disabled=won;
   tip.hidden=state.phase==='ski';
   if(won){fx.setAttribute('visibility','visible');tip.textContent='小兔滑到终点啦！';}
  }
  function tap(){
   if(o.hidden())return;
   state=MountainSki.tap(state);
   paint();
  }
  function clicked(e){if(!FlyFlight.isTouchEcho(e,lastTouch,performance.now()))tap();}
  function touched(e){
   if(e.changedTouches.length!==1||e.touches.length!==0)return;
   if(e.cancelable)e.preventDefault();
   const t=e.changedTouches[0];lastTouch={x:t.clientX,y:t.clientY,at:performance.now()};
   tap();
  }
  function frame(t){
   if(!live)return;
   const dt=previous===null?0:t-previous;previous=t;
   if(!o.hidden()){
    const n=MountainSki.tick(state,dt);
    if(n.phase==='done'){dispose();o.next();return;}
    if(n.caught.length>state.caught.length)o.pickup();
    if(n.phase==='reward'&&state.phase!=='reward')o.finish();
    if(n!==state){state=n;paint();}
   }
   id=requestAnimationFrame(frame);
  }
  function dispose(){
   live=false;cancelAnimationFrame(id);button.removeEventListener('touchend',touched);button.removeEventListener('click',clicked);
  }
  button.addEventListener('touchend',touched,{passive:false});button.addEventListener('click',clicked);
  paint();id=requestAnimationFrame(frame);return dispose;
 }
 return Object.freeze({mount});
})();
