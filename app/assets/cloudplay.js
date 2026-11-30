/* Episode 2 verified content. Tap/drag count/timing approximate only unseen internals. */
const CloudLesson=(()=>{
 'use strict';
 const term=(word,pinyin,sound)=>Object.freeze({word,pinyin,sound});
 const base=term('云','yún','cloud-yun'),dark=term('乌云','wū yún','cloud-wuyun'),
  ladder=term('云梯','yún tī','cloud-yunti'),white=term('白云','bái yún','cloud-baiyun'),
  puff=term('云朵','yún duǒ','cloud-yunduo');
 const words=Object.freeze([base,dark,ladder]), readWords=Object.freeze([base,white,puff]);
 const quiz=Object.freeze([
  ['♫',base.sound,'云','风','水','月'], ['♫',base.sound,'水','云','田','雨'],
  ['？梯',ladder.sound,'田','雨','口','云'], ['乌？',dark.sound,'云','口','风','水']
 ].map(([prompt,sound,...choices])=>Object.freeze({prompt,sound,choices:Object.freeze(choices)})));
 const strokes=Object.freeze([
  [[107,92],[140,89],[175,83],[210,81],[233,79]],
  [[68,149],[112,145],[157,140],[203,135],[248,132],[286,133]],
  [[165,148],[153,174],[137,197],[118,220],[121,229],[158,223],[196,216],[233,209]],
  [[227,190],[245,208],[262,226],[271,249]]
 ].map(points=>Object.freeze(points.map(Object.freeze))));
 const strokeNames=Object.freeze(['横','横','撇折','点']);
 const data=Object.freeze({id:2,han:'云',sound:base.sound,guide:'cloud-guide',activity:'把「云」字形的云朵送进魔术帽',
  win:'cloud-win',words,readWords,sentence:'云朵飘在空中。',knowSounds:Object.freeze(words.map(w=>w.sound).concat('cloud-sentence')),quiz,strokes,strokeNames});
 return Object.freeze({data});
})();

const CloudMagic=(()=>{
 'use strict';
 // The source shows one, two, then several correct shapes; the last initial
 // count is obscured. Use three locally and keep the ordinary clouds harmless.
 const item=(id,x,y,shape)=>Object.freeze({id,x,y,shape});
 const rounds=Object.freeze([
  [item('first',32,44,true),item('drift',73,49,false)],
  [item('left',38,35,true),item('mist',59,46,false),item('right',79,30,true)],
  [item('tiny',39,57,true),item('upper',63,32,true),item('wide',82,51,true),item('cotton',49,24,false)]
 ].map(Object.freeze));
 const rewards=Object.freeze(['seahorse','dinosaur','unicorn','cloud-car']);
 const initial=()=>({round:0,phase:'pick',collected:[],elapsed:0,misses:0});
 function choose(s,id){
  if(s.phase!=='pick'||s.collected.includes(id))return s;
  const obj=rounds[s.round].find(v=>v.id===id);
  if(!obj)return s;
  if(!obj.shape)return {...s,misses:s.misses+1};
  const collected=s.collected.concat(id);
  const gathered=rounds[s.round].every(v=>!v.shape||collected.includes(v.id));
  return {...s,collected,phase:gathered?'magic':'pick',elapsed:0};
 }
 function tick(s,dt){
  if((s.phase!=='magic'&&s.phase!=='reward')||!Number.isFinite(dt)||dt<=0)return s;
  const elapsed=s.elapsed+Math.min(dt,60);
  if(s.phase==='magic'&&elapsed>=2400)
   return s.round+1===rounds.length?{...s,phase:'reward',elapsed:0}:
    {...s,round:s.round+1,phase:'pick',elapsed:0,collected:[]};
  if(s.phase==='reward'&&elapsed>=1050)return {...s,phase:'done',elapsed:0};
  return {...s,elapsed};
 }
 const insideHat=(x,y)=>x>=8&&x<=31&&y>=44&&y<=88;
 return Object.freeze({rounds,rewards,initial,choose,tick,insideHat});
})();

const CloudMagicView=(()=>{
 'use strict';
 function mount(root,o){
  root.classList.add('cloud-magic');
  let state=CloudMagic.initial(),drag=null,lastUp=0,raf=0,previous=null,alive=true,tip;
  function show(){
   root.dataset.cloudRound=state.round;
   root.dataset.cloudPhase=state.phase;
   root.dataset.cloudCount=state.collected.length;
   const targets=state.phase==='pick'?CloudMagic.rounds[state.round].filter(v=>!state.collected.includes(v.id)):[];
   root.innerHTML=o.art(state)+targets.map(v=>'<button type="button" class="cloud-pick" data-cloud-pick="'+v.id+'" style="left:'+v.x+'%;top:'+v.y+'%" aria-label="'+(v.shape?'云字形云朵':'普通团云')+'">'+
     '<span class="'+(v.shape?'cloud-shaped':'cloud-fluffy')+'" aria-hidden="true">'+(v.shape?'云':'')+'</span></button>').join('')+
    '<p class="cloud-tip" role="status">'+(state.phase==='pick'?'把「云」字形的云朵送进魔术帽。':state.phase==='magic'?'看，云朵变身了！':'★ +1')+'</p>';
   tip=root.querySelector('.cloud-tip');
  }
  function choose(node){
   if(!node||o.hidden()||!root.contains(node))return;
   const id=node.getAttribute('data-cloud-pick'),next=CloudMagic.choose(state,id);
   if(next===state)return;
   if(next.misses!==state.misses){state=next;o.retry();tip.textContent='这朵不是「云」字形，找找看哪朵像「云」。';return;}
   state=next;o.pickup();show();
  }
  const lookup=e=>e.target.closest('[data-cloud-pick]');
  const down=e=>{
   const node=lookup(e);
   if(!node||drag||o.hidden()||(e.pointerType==='mouse'&&e.button!==0))return;
   drag={node,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
   node.setPointerCapture(e.pointerId);
  };
  const move=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   drag.moved=drag.moved||Math.hypot(dx,dy)>9;
   if(drag.moved)drag.node.style.transform='translate(-50%,-50%) translate('+dx+'px,'+dy+'px)';
  };
  const cancel=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   drag.node.style.transform='';drag=null;
  };
  const up=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const d=drag;cancel(e);
   const rect=root.getBoundingClientRect();
   const x=(e.clientX-rect.x)*100/rect.width,y=(e.clientY-rect.y)*100/rect.height;
   lastUp=performance.now();
   if(!d.moved||CloudMagic.insideHat(x,y))choose(d.node);
   else tip.textContent='把云朵拖到左边紫色帽子的帽口。';
  };
  const click=e=>{if(e.detail===0||performance.now()-lastUp>350)choose(lookup(e));};
  function frame(t){
   if(!alive)return;
   const dt=previous===null?0:t-previous;previous=t;
   if(!o.hidden()){
    const n=CloudMagic.tick(state,dt);
    if(n.phase==='done'){dispose();o.next();return;}
    const changed=n.phase!==state.phase;state=n;
    if(changed){show();if(state.phase==='reward')o.finish();}
   }
   raf=requestAnimationFrame(frame);
  }
  function dispose(){
   alive=false;cancelAnimationFrame(raf);
   for(const [type,fn] of [['click',click],['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',cancel]])root.removeEventListener(type,fn);
  }
  for(const [type,fn] of [['click',click],['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',cancel]])root.addEventListener(type,fn);
  show();raf=requestAnimationFrame(frame);return dispose;
 }
 return Object.freeze({mount});
})();
