/* Candy-castle doors, the highlighted car, train practice and handwriting. No storage, platform speech or global screen ownership. */
const GuanCourseUi=(()=>{
 'use strict';
 let seq=0;
 function mount(root, options={}){
  const doc=root.ownerDocument,prefix='wh-guan-'+(++seq)+'-';
  const markup=html=>html
   .replace(/(\s)id="([\w-]+)"/g,(_m,ws,id)=>ws+'id="'+prefix+id+'" data-guan-id="'+id+'"')
   .replace(/(url\(\s*#|(?:xlink:)?href="#)([\w-]+)/g,(_m,ref,id)=>ref+prefix+id);
  root.classList.add('wh-guan');root.innerHTML=markup(GuanFrame);
  const el=id=>root.querySelector('[data-guan-id="'+id+'"]');
  const paint=(node,html)=>{node.innerHTML=markup(html);};
  const append=(node,html)=>node.insertAdjacentHTML('beforeend',markup(html));
  const hidden=()=>dead||doc.hidden||!!(options.hidden&&options.hidden());
  const tapEnds=new Set(),resets=new Set(),timeouts=new Set(),deferred=[],off=[];
  const on=(node,kind,fn,opts)=>{
   node.addEventListener(kind,fn,opts);
   return ()=>node.removeEventListener(kind,fn,opts);
  };
  const tracked=(node,kind,fn,opts)=>off.push(on(node,kind,fn,opts));
  let dead=false,stopWriter=null,claimed=false,cancelGate=null,cueTick=null,GuanPrompt;
  function later(fn,ms){
   const id=setTimeout(()=>{
    timeouts.delete(id);
    if(dead)return;
    if(hidden()){deferred.push(fn);return;}
    fn();
   },ms);
   timeouts.add(id);
  }
  function visibility(){
   if(dead)return;
   for(const reset of resets)reset();
   if(cancelGate)cancelGate();
   GuanPrompt.visibility();
   if(!hidden())for(const fn of deferred.splice(0))if(!dead)fn();
  }
  function close(){
   if(dead)return;
   dead=true;
   for(const id of timeouts)clearTimeout(id);
   timeouts.clear();deferred.length=0;
   if(cueTick!==null)clearInterval(cueTick);
   for(const reset of resets)reset();
   resets.clear();
   for(const fn of tapEnds)fn();
   GuanPrompt.leave();
   if(options.disposeCue)options.disposeCue();
   if(stopWriter)stopWriter();
   for(const remove of off.splice(0))remove();
   root.textContent='';root.classList.remove('wh-guan');
  }
  const media=options.prepareCue;
  const native=typeof TouchEvent==='function'&&navigator.maxTouchPoints>0;
  tracked(doc,'visibilitychange',visibility);
  if(native)tracked(doc,'touchstart',event=>{
   if(event.touches.length!==1){
    for(const reset of resets)reset();
    if(cancelGate)cancelGate();
   }
  },{capture:true,passive:true});
  if(doc.defaultView)tracked(doc.defaultView,'pagehide',close);
 const stage=el('stage');
 const panel=el('guan-prompts'), replay=el('guan-replay'),
   help=el('guan-text-help'), answer=el('guan-text-answer');

 const guide=GuanFlow.createGuide({prepare:media,eligible:()=>!hidden()&&!(options.muted&&options.muted()),publish:view=>{
   stage.dataset.guideOwner=view.owner||'';
   stage.dataset.guideStatus=view.status;
   replay.hidden=!view.canReplay;
   help.hidden=view.owner!=='quiz';
   answer.hidden=!view.text;
   answer.textContent=view.text?'文字提示：关。':'';
   panel.hidden=replay.hidden&&help.hidden;
   if(view.owner==='quiz'&&onQuiz)onQuiz(view.canChoose);
 }});
 let onQuiz=null;
 function action(button,fn){
  const canAct=()=>!hidden()&&!button.disabled&&!button.hidden;
  let finger=null;resets.add(()=>{finger=null;});
  tracked(button,'click',e=>{if(e.isTrusted&&canAct())fn();});
  tracked(button,'touchstart',e=>{
   const t=e.changedTouches[0];
   finger=e.isTrusted&&canAct()&&t&&e.touches.length===1?{id:t.identifier,x:t.clientX,y:t.clientY}:null;
  },{passive:true});
  const moved=t=>Math.hypot(t.clientX-finger.x,t.clientY-finger.y)>13;
  tracked(button,'touchmove',e=>{
   if(!finger)return;
   const t=Array.from(e.changedTouches).find(touch=>touch.identifier===finger.id);
   if(e.touches.length!==1||t&&moved(t))finger=null;
  },{passive:true});
  tracked(button,'touchcancel',()=>{finger=null;});
  tracked(button,'touchend',e=>{
   if(!finger)return;
   const t=Array.from(e.changedTouches).find(touch=>touch.identifier===finger.id);
   if(!t)return;
   const inPlace=!moved(t)&&button.contains(doc.elementFromPoint(t.clientX,t.clientY));
   finger=null;
   if(!e.isTrusted||!canAct()||!inPlace||!e.cancelable)return;
   e.preventDefault();fn();
  },{passive:false});
 }
 action(replay,guide.replay);
 action(help,guide.help);
 let sample=performance.now();
 if(typeof media==='function')cueTick=setInterval(()=>{
  const now=performance.now(),delta=now-sample;sample=now;
  if(!hidden())guide.tick(delta);
 },100);
 GuanPrompt=Object.freeze({
  enter(owner,callback){onQuiz=owner==='quiz'?callback:null;guide.enter(owner);},
  leave(){onQuiz=null;guide.clear();},
  quiet:guide.quiet,
  action,
  visibility(){sample=performance.now();if(hidden())guide.pause();}
 });
 const claim=el('guan-finish');
 action(claim,()=>{
  if(claimed||stage.dataset.phase!=='local-complete'||stage.dataset.written!=='6'||typeof options.onComplete!=='function')return;
  claimed=true;
  if(options.onComplete()===false)claimed=false;
 });
/* Trusted taps for this standalone preview's SVG controls, separate from tracing. */
const GuanTap=(()=>{
 'use strict';
 function bindTap(svg,node,r,active,activate,epoch=()=>0){
  let press=null;
  const removals=[],watch=(node,event,callback,opts)=>removals.push(on(node,event,callback,opts));
  const key=t=>typeof t.identifier==='number'?'touch:'+t.identifier:'pointer:'+t.pointerId;
  const begin=(e,t)=>{
   if(!e.isTrusted||press||!active()||hidden())return;
   press={id:key(t),x:t.clientX,y:t.clientY,moved:false,epoch:epoch()};
   if(e.cancelable)e.preventDefault();
  };
  const drag=t=>{
   if(press&&t&&press.id===key(t)&&Math.hypot(t.clientX-press.x,t.clientY-press.y)>14)press.moved=true;
  };
  const end=(e,t)=>{
   if(!press||!t||press.id!==key(t))return;
   drag(t);const saved=press;press=null;
   if(e.cancelable)e.preventDefault();
   if(saved.moved||!e.isTrusted||saved.epoch!==epoch()||!active()||hidden())return;
   const point=svg.createSVGPoint();point.x=t.clientX;point.y=t.clientY;
   const p=point.matrixTransform(svg.getScreenCTM().inverse());
   if(p.x>=r[0]&&p.x<=r[0]+r[2]&&p.y>=r[1]&&p.y<=r[1]+r[3])activate();
  };
  const cancel=t=>{if(press&&t&&key(t)===press.id)press=null;};
  watch(node,'pointerdown',e=>{
   if((native&&e.pointerType==='touch')||!e.isPrimary||e.button!==0)return;
   begin(e,e);if(press)try{node.setPointerCapture(e.pointerId);}catch(_){}
  });
  watch(node,'pointermove',drag);
  watch(node,'pointerup',e=>end(e,e));
  for(const name of ['pointercancel','lostpointercapture'])watch(node,name,cancel);
  const rejectMultiple=e=>{
   if(e.touches.length!==1&&press&&press.id.indexOf('touch:')===0)press=null;
  };
  if(native){
   watch(svg,'touchstart',rejectMultiple,{capture:true,passive:true});
   const locate=e=>Array.from(e.changedTouches).find(t=>press&&key(t)===press.id);
   watch(node,'touchstart',e=>{
    if(e.touches.length===1)begin(e,e.changedTouches[0]);
    else press=null;
   },{passive:false});
   watch(node,'touchmove',e=>drag(locate(e)),{passive:true});
   watch(node,'touchend',e=>end(e,locate(e)),{passive:false});
   watch(node,'touchcancel',e=>cancel(locate(e)));
  }
  watch(node,'keydown',e=>{
   if(e.isTrusted&&!e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(active()&&!hidden())activate();}
  });
  const visibility=()=>{press=null;};
  resets.add(visibility);
  const dispose=()=>{
   press=null;
   resets.delete(visibility);tapEnds.delete(dispose);for(const remove of removals.splice(0))remove();
  };
  tapEnds.add(dispose);return dispose;
 }
 return {bind:bindTap};
})();

/* A local regular-script reconstruction: the existing writer owns all gesture validation. */
const GuanWriting=(()=>{
 'use strict';
 // Drawn directly in the shared 350 x 310 paper geometry. Not footage coordinates.
 const strokes=[
  [[124,43],[139,70],[159,87]],                 // 点
  [[224,44],[205,68],[187,88]],                 // 撇
  [[95,113],[162,109],[246,110]],               // 横
  [[78,172],[166,169],[278,166]],               // 横
  [[174,120],[170,173],[151,220],[121,253],[85,278]], // 撇
  [[178,188],[206,231],[242,258],[275,277]]      // 捺
 ];
 const names=['点','撇','横','横','撇','捺'];
 const mat=`<rect width="960" height="420" fill="#85c9b3"/>
  <path d="M0 316q231-67 448-17q258 49 512-29v150H0z" fill="#95d2b9"/>
  <ellipse cx="474" cy="374" rx="467" ry="33" fill="#a5d7c2" opacity=".8"/>
  <path d="M80 326q28-39 49-6q38-25 57 13l-9 12H84z" fill="#78bca9"/>
  <path d="M782 337q23-56 49-29q28-28 54 11l-8 22z" fill="#a9d8a8"/>
  <g fill="#e0e6a3"><circle cx="95" cy="308" r="6"/><circle cx="127" cy="295" r="7"/><circle cx="825" cy="292" r="8"/><circle cx="855" cy="306" r="5"/></g>`;
 const star=(x,y,s,color)=>`<use xlink:href="#star" transform="translate(${x} ${y}) scale(${s})" fill="${color}"/>`;
 const friend=(x,y,s,color,i)=>`<g data-guan-friend="${i}" transform="translate(${x} ${y}) scale(${s})">
   <ellipse cy="28" rx="38" ry="9" fill="#488a7f" opacity=".27"/>
   <path d="M-25 20q-14-26-5-45q8-22 30-22q18-1 29 18q13 24 1 43q-18 17-52 10z" fill="${color}" stroke="#6b9292" stroke-width="3"/>
   <circle cx="-10" cy="-19" r="4" fill="#4a6473"/><circle cx="10" cy="-19" r="4" fill="#4a6473"/><path d="M-9-8q9 10 18 0m-48 18l-12-11m74 11l15-11" stroke="#69808d" fill="none" stroke-width="4" stroke-linecap="round"/></g>`;
 const cheer=`<g id="guan-writing-stars" aria-label="写完六笔后的伙伴和彩星">
   ${friend(161,265,1.02,'#efa09a',0)}${friend(254,324,.72,'#e1cf72',1)}
   ${friend(706,324,.76,'#85b9da',2)}${friend(803,265,1,'#be9fd0',3)}
   ${[[132,123,.86],[247,144,.65],[177,206,.57],[719,144,.72],[815,116,.97],[791,217,.67]].map(([x,y,s],i)=>star(x,y,s,['#ffe28e','#f7a8a6','#a8d7e8'][i%3])).join('')}</g>`;
 const complete=`<g id="guan-local-complete" role="img" aria-label="关字六笔写完">
  <rect x="326" y="58" width="308" height="256" rx="32" fill="#f3f5e5" stroke="#bcead3" stroke-width="5"/>
  ${star(480,104,.97,'#efcf76')}
  <text x="480" y="215" text-anchor="middle" fill="#70558c" font-size="90" font-weight="bold">关</text>
  <text x="480" y="268" text-anchor="middle" fill="#467269" font-size="23">六笔写完啦</text>
  <text x="480" y="359" text-anchor="middle" fill="#3c685f" font-size="24">六笔已完成</text></g>`;
 function mount(later){
  const scene=el('writing-scene'),stage=el('stage'),overlay=el('writing-overlay');
  let completed=false;
  function set(phase,label){stage.dataset.phase=phase;el('status').textContent=label;}
  function finish(){
   if(completed)return;
   completed=true;stage.dataset.written='6';GuanPrompt.leave();
   overlay.querySelector('#demo').hidden=true;
   append(scene,cheer);
   set('writing-stars','「关」的六笔都写好了。');
   later(()=>{
    stopWriter();stopWriter=null;overlay.hidden=true;
    paint(scene,mat+complete);
    set('local-complete','「关」的六笔都写好了。点完成回到地图。');
    el('guan-finish').hidden=false;
   },1710);
  }
  el('practice').setAttribute('display','none');
  stage.dataset.section='writing';stage.dataset.written='0';
  el('scene').setAttribute('aria-label','关 · 青绿色田字板描红场景');el('stage-heading').textContent='写 · 六笔描红';
  scene.removeAttribute('display');paint(scene,mat);overlay.hidden=false;
  set('writing','在田字格按顺序描写「关」的六笔。');
  stopWriter=WordHarborWriting.mount(overlay,'关',strokes,names,finish,{hidden,feedback:valid=>{
   if(valid&&overlay.dataset.stroke==='0')GuanPrompt.leave();
  }});
  for(const name of ['pointerdown','pointermove','pointerup','touchstart','touchmove','touchend']){
   tracked(overlay,name,e=>{if(!e.isTrusted||hidden())e.stopImmediatePropagation();},true);
  }
  GuanPrompt.enter('writing');
 }
 return {mount};
})();

/* A local purple-rail quiz. Correct selections join cars; no score or persisted award. */
const GuanPractice=(()=>{
 'use strict';
 const txt=(x,y,s,size=28,color='#544678')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${size}">${s}</text>`;
 const rr=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const questions=[
  {options:['多','打','关','白'],hit:2,prompt:'听音选字',word:'关',kind:'wood',label:'木料车厢'},
  {options:['关','多','开','打'],hit:0,prompt:'？窗',word:'关窗',kind:'chick',label:'小黄动物车厢'},
  {options:['坐','关','皮','鱼'],hit:1,prompt:'？门',word:'关门',kind:'color',label:'彩色物品车厢'}
 ];
 const rails=(d)=>`<path d="${d}" stroke="#c3aada" stroke-width="23" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#866ab5" stroke-width="16" stroke-dasharray="4 14" fill="none"/><path d="${d}" stroke="#f6dbef" stroke-width="9" fill="none"/><path d="${d}" stroke="#a285c8" stroke-width="4" fill="none"/>`;
 const trackScene=`<rect width="960" height="420" fill="#d2e6e5"/><path d="M0 148q147-75 282-11q131-61 268-3q232-72 410-15v301H0z" fill="#b9dac5"/>
  <path d="M0 260q240-30 460-47q284 32 500-13v220H0z" fill="#d8d1bc"/>
  ${rails('M-25 279H552q45 0 84-26l33-22q45-30 111-30h209')}
  ${rails('M983 99H861q-110 0-177 43l-57 37q-72 51-129 87')}
  ${rails('M993 143H895q-85 0-135 35l-45 32q-66 46-116 52')}`;
 const wheel=(x)=>`<circle cx="${x}" cy="18" r="13" fill="#665688"/><circle cx="${x}" cy="18" r="5" fill="#d8c6df"/>`;
 const engine=`<g id="practice-engine" transform="translate(113 244) scale(-1 1)">
   <rect x="-45" y="-29" width="93" height="44" rx="14" fill="#e99c69" stroke="#ad729a" stroke-width="4"/>
   <rect x="-27" y="-57" width="42" height="38" rx="8" fill="#7fb4d4" stroke="#bb8cae" stroke-width="4"/>
   <rect x="-19" y="-49" width="27" height="16" rx="4" fill="#e6f4dc"/>
   <path d="M26-24v-15h14v21m6 11l14 7l-14 8" stroke="#ba7469" fill="#f3b276" stroke-width="5"/>
   ${wheel(-27)}${wheel(23)}</g>`;
 function cargo(kind){
  if(kind==='banana')return '<g fill="none" stroke="#f4cd61" stroke-width="10" stroke-linecap="round"><path d="M-26-26q14 18 42 3m-32-14q9 21 41 13m-13-15q2 13 16 15"/></g>';
  if(kind==='wood')return '<g fill="#c28e66" stroke="#a57457" stroke-width="3"><rect x="-27" y="-32" width="48" height="11" rx="5"/><rect x="-22" y="-42" width="48" height="11" rx="5"/><circle cx="24" cy="-36" r="5" fill="#e4b489"/></g>';
  if(kind==='chick')return '<g fill="#f5d274"><ellipse cx="-3" cy="-28" rx="23" ry="15"/><circle cx="9" cy="-44" r="15"/><path d="M22-43l14 4l-13 6z" fill="#e88e65"/><circle cx="13" cy="-47" r="3" fill="#605371"/></g>';
  return '<g><rect x="-31" y="-41" width="25" height="19" rx="5" fill="#79bdc7"/><circle cx="4" cy="-36" r="15" fill="#eba38a"/><rect x="14" y="-47" width="20" height="26" rx="4" fill="#ac91d1"/></g>';
 }
 function wagon(kind,x,y,attr='',cls=''){
  return `<g transform="translate(${x} ${y})"><g ${attr} class="${cls}">
   <path d="M-54-1h12m84 0h12" stroke="#745c91" stroke-width="5" stroke-linecap="round"/>
   ${cargo(kind)}<path d="M-46-27h92l-8 39h-77z" fill="${kind==='banana'?'#f0ab77':'#a48ac9'}" stroke="#845fa0" stroke-width="4"/>
   <path d="M-32-14h63" stroke="#e0c3e4" stroke-width="5" stroke-linecap="round"/>
   ${wheel(-26)}${wheel(24)}</g></g>`;
 }
 const parked=[[825,85],[867,128],[824,186]];
 const spare=(from)=>questions.slice(from).map((q,i)=>wagon(q.kind,...parked[i+from],`data-parked="${q.kind}"`)).join('');
 function convoy(done,animate){
  return `<g id="practice-convoy">${engine}${wagon('banana',212,244,'data-joined="banana"')}${questions.slice(0,done).map((q,i)=>
    wagon(q.kind,308+96*i,244,`data-joined="${q.kind}" aria-label="${q.label}"`,animate&&i===done-1?'joining car-'+i:'')).join('')}</g>`;
 }
 const speaker='<g pointer-events="none" transform="translate(202 118)" aria-hidden="true"><path d="M-25-10h12l13-10v40l-13-10h-12z" fill="#6c6290"/><path d="M7-10q10 10 0 20m7-27q18 17 0 34" fill="none" stroke="#6c6290" stroke-width="3" stroke-linecap="round"/></g>';
 const cue=(q,i)=>`<g id="practice-cue">${rr(121,74,164,i===0?122:91,15,'#fff6eb')}
   ${i===0?speaker+txt(204,157,q.prompt,27):txt(204,131,q.prompt,35)}</g>`;
 const confetti=()=>`<g id="practice-confetti" aria-hidden="true">${Array.from({length:18},(_,i)=>{
  const x=86+(i*137)%793,y=55+(i*49)%229,c=['#efaa64','#e58aaa','#88bfd3','#91bc73'][i%4];
  return `<rect x="${x}" y="${y}" width="7" height="12" rx="2" fill="${c}" transform="rotate(${i*31},${x},${y})"/>`;
 }).join('')}</g>`;
 function mount(later){
  const scene=el('practice'),stage=el('stage'),svg=el('scene');
  el('reading').setAttribute('display','none');scene.removeAttribute('display');
  stage.dataset.section='practice';el('stage-heading').textContent='练 · 紫轨小火车';
  svg.setAttribute('aria-label','关 · 紫轨列车字词练习');
  let done=0,cleanups=[];
  function render(phase,i,art,label){
   cleanups.forEach(fn=>fn());cleanups=[];
   Object.assign(stage.dataset,{phase,question:String(i),cars:String(done)});
   el('status').textContent=label;paint(scene,trackScene+art);
  }
  function question(i){
   const q=questions[i],tiles=q.options.map((c,j)=>{
    const x=269+j*117;
    return `<g data-train-choice="${j}" role="button" aria-label="${c}" tabindex="0">${rr(x,325,83,56,13,'#fff6ef')}${txt(x+41,365,c,37)}</g>`;
   }).join('');
   render('practice-question',i,convoy(i,false)+spare(i)+cue(q,i)+tiles,
    '第'+(i+1)+'题：'+q.prompt+(i===0?'。可主动打开文字提示。':''));
   const current=()=>stage.dataset.phase==='practice-question'&&stage.dataset.question===String(i);
   const options=Array.from(scene.querySelectorAll('[data-train-choice]'));
   let cueEpoch=0;
   const ready=enabled=>{
    if(!enabled)cueEpoch++;
    stage.dataset.answerReady=String(enabled);
    for(const node of options){
     node.setAttribute('aria-disabled',String(!enabled));
     node.setAttribute('tabindex',enabled?'0':'-1');
    }
   };
   ready(i!==0);
   options.forEach((el,j)=>{
    const active=()=>current()&&stage.dataset.answerReady==='true';
    cleanups.push(GuanTap.bind(svg,el,[269+j*117,325,83,56],active,()=>{
     if(active()&&j===q.hit)reward(i);
    },()=>cueEpoch));
   });
   if(i===0)GuanPrompt.enter('quiz',ready);
  }
  function reward(i){
   GuanPrompt.leave();
   const q=questions[i];done++;
   stage.dataset.answerReady='false';
   render('practice-joining',i,convoy(done,true)+spare(done)+rr(121,74,164,91,15,'#fff6eb')+txt(204,132,q.word,35),
    '选成「'+q.word+'」。挂上'+q.label+'。');
   later(()=>{
    if(i<questions.length-1){question(i+1);return;}
    render('practice-complete',i,convoy(done,false)+confetti()+rr(87,86,242,62,15,'#fff6eb')+
     txt(208,128,'列车接好了',32),'列车练习完成，接着写「关」。');
    later(()=>GuanWriting.mount(later),1960);
   },1950);
  }
  question(0);
 }
 return {mount};
})();

/* Red-roof farm visual only: no audio, recognition, score or heart penalty. */
const GuanRead=(()=>{
 'use strict';
 const gear=(x,y,n)=>`<g data-farm-gear="${n}" transform="translate(${x} ${y})">
  ${Array.from({length:8},(_,i)=>`<rect x="-7" y="-35" width="14" height="16" rx="3" fill="#87999e" transform="rotate(${i*45})"/>`).join('')}
  <circle r="26" fill="#a5b1b5" stroke="#778989" stroke-width="4"/><circle r="12" fill="#e1dfc9" stroke="#8fa0a6" stroke-width="3"/></g>`;
 const fence=`<g id="read-farm-gate">
  <path d="M37 307h379m122 0h386M52 334h364m122 0h386" stroke="#a27e5e" stroke-width="13" stroke-linecap="round"/>
  ${[54,128,203,278,352,590,665,739,814,889].map(x=>`<path d="M${x-9} 292l9-13l9 13v59h-18z" fill="#d5aa7d" stroke="#b48b6a" stroke-width="3"/>`).join('')}
  <path d="M416 287l13-14l13 14v65h-26zM516 287l13-14l13 14v65h-26z" fill="#d5aa7d" stroke="#b48b6a" stroke-width="4"/>
  ${gear(458,308,0)}${gear(506,323,1)}</g>`;
 const farmhouse='<g><path d="M138 121h212v162H138z" fill="#fae6b6"/><path id="read-farm-roof" d="M111 136l108-83h69l92 83z" fill="#de796a" stroke="#ba675c" stroke-width="6"/><path d="M139 128l88-70m71 11l62 54" stroke="#ee9c81" stroke-width="7" stroke-linecap="round"/><rect x="241" y="185" width="54" height="98" rx="7" fill="#cfa87a"/><rect x="156" y="162" width="61" height="46" rx="5" fill="#a1c9d4" stroke="#fff1cd" stroke-width="6"/><path d="M185 163v44m-27-23h57" stroke="#fff1cd" stroke-width="5"/></g>';
 const chick='<g id="read-chick" transform="translate(621 281)"><ellipse cy="28" rx="29" ry="7" fill="#88a36c" opacity=".45"/><ellipse cy="5" rx="26" ry="22" fill="#ffcf63"/><circle cx="-6" cy="-14" r="20" fill="#ffd974"/><path d="M-25-14l-17 8l17 7z" fill="#f3a268"/><circle cx="-14" cy="-17" r="3" fill="#725548"/><path d="M-11-34q-3-7 0-13m8 13q3-6 7-8" stroke="#ef9a6d" stroke-width="3" fill="none" stroke-linecap="round"/></g>';
 const blue='<g id="read-blue-figure" transform="translate(686 326) scale(.66)"><use xlink:href="#blueGuard"/></g>';
 const hearts=`<g id="read-hearts" role="img" aria-label="三颗静态爱心" fill="#e57786">${[811,847,883].map(x=>`<path transform="translate(${x} 39)" d="M0 16C-31-3-15-22 0-9 15-22 31-3 0 16z"/>`).join('')}</g>`;
 const land='<rect width="960" height="420" fill="#b5e5e1"/><path d="M0 254q111-97 226-28q208-91 370-9q196-51 364 9v194H0z" fill="#95cda2"/><path d="M0 293q174 22 357-1q297-60 603 6v122H0z" fill="#aacf85"/><path d="M499 239q116 74 197 181H287q92-100 212-181z" fill="#edd4a1"/>';
 const word='<g id="read-word-card"><rect width="960" height="420" fill="#344e42" opacity=".26"/><rect x="411" y="124" width="138" height="135" rx="24" fill="#e4f3e8" stroke="#f9f8dd" stroke-width="5"/><text x="480" y="225" text-anchor="middle" fill="#43706c" font-size="81" font-weight="bold">关</text></g>';
 function mount(later,afterRead){
  const scene=el('reading'),stage=el('stage'),svg=el('scene');
  el('recognition').setAttribute('display','none');
  scene.removeAttribute('display');
  svg.setAttribute('aria-label','关 · 红屋顶农舍、齿轮木门、黄鸡和青色伙伴');
  stage.dataset.section='reading';stage.dataset.phase='read-opening';
  el('stage-heading').textContent='读 · 农场画面';
  el('status').textContent='只展示画面，不录音、不判音。';
  paint(scene,land+farmhouse+fence+chick+blue+hearts);
  later(()=>{
   stage.dataset.phase='read-card';
   append(scene,word);
   const next=el('guan-read-next');next.hidden=false;
   GuanPrompt.action(next,()=>{
    if(stage.dataset.phase!=='read-card')return;
    next.hidden=true;afterRead();
   });
  },1450);
 }
 return {mount};
})();

/* Video words and results; actual tap targets are an explicitly local teaching design. */
const GuanRecognition=(()=>{
 'use strict';
 const txt=(x,y,s,size=28,color='#385e63')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${size}">${s}</text>`;
 const rr=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const card=(x,y,w,h,word,size)=>rr(x,y,w,h,16,'#fff9eb')+txt(x+w/2,y+h*.68,word,size);
 const cards=n=>`<g id="rec-cards">${[
  card(101,83,98,105,'关',62),
  card(67,211,113,54,'关门',30),
  card(194,211,113,54,'关窗',30),
  card(45,291,304,58,'小汽车关上了车灯。',24)
 ].slice(0,n).join('')}</g>`;
 const backdrop=`<rect width="960" height="420" fill="#bde6da"/>
  <path d="M0 211q200-123 388-26q158-46 357-43q127 6 215 36v242H0z" fill="#a8dcca"/>
  <path d="M0 283q307-68 529-41q275 23 431-7v185H0z" fill="#9ecba9"/>
  <path d="M0 355q220-58 447-31q228 30 513-37v133H0z" fill="#a5bbbd"/>
  <path d="M0 388q214-29 447-19q247 22 513-14" stroke="#f6e8cb" stroke-width="8" stroke-dasharray="65 21" fill="none"/>`;
 const wheel=(x,y)=>`<g transform="translate(${x} ${y})"><circle r="31" fill="#4a576b"/><circle r="19" fill="#8caeae"/><circle r="8" fill="#e1e9d8"/></g>`;
 const panda=`<g id="rec-panda" transform="translate(799 280)">
  <ellipse cy="64" rx="50" ry="12" fill="#749b9b" opacity=".38"/>
  <ellipse cy="23" rx="38" ry="38" fill="#fffdf3"/><path d="M-25 43q-20 1-24 18q18 11 28 1m46-19q20 1 24 18q-18 11-28 1" fill="#4e5e68"/>
  <path d="M-33 10l-18 21m83-21 17 20" fill="none" stroke="#53616c" stroke-width="14" stroke-linecap="round"/>
  <circle cx="-31" cy="-35" r="16" fill="#4c5f6b"/><circle cx="31" cy="-35" r="16" fill="#4c5f6b"/>
  <ellipse cy="-11" rx="45" ry="38" fill="#fffdf4"/><ellipse cx="-18" cy="-16" rx="13" ry="16" fill="#556570"/><ellipse cx="18" cy="-16" rx="13" ry="16" fill="#556570"/>
  <circle cx="-15" cy="-17" r="5" fill="#fffdf1"/><circle cx="15" cy="-17" r="5" fill="#fffdf1"/>
  <circle cx="-14" cy="-17" r="3" fill="#354a58"/><circle cx="14" cy="-17" r="3" fill="#354a58"/>
  <path d="M-5-5q5-4 10 0q1 7-5 7q-6 0-5-7m-6 16q11 10 22 0" fill="#566671"/></g>`;
 function car(step){
  const closed=step>=1,glass=step>=2,lit=step<3;
  const door=`<g id="rec-door" data-state="${closed?'closed':'ajar'}" class="${step===1?'closing':''}">
   <path d="M469 235l26-44h102l9 54v62H473q-14 0-13-19z" fill="#6ba6de" stroke="#4d7fb8" stroke-width="5"/>
   <path d="M479 254h119v38H479z" fill="#80b3e4"/><path d="M572 250h21" stroke="#3772aa" stroke-width="5" stroke-linecap="round"/>
   <path d="M486 233l20-42h83l8 43z" fill="#507895"/>
   <g clip-path="url(#rec-window-bounds)"><path id="rec-window" data-state="${glass?'up':'low'}" class="${step===2?'raising':''}" d="M487 235l20-41h82l8 41v30H487z" fill="#c6efef" transform="translate(0 ${glass?'0':'27'})"/><path d="M527 197l-20 31" fill="none" stroke="#e9fff7" stroke-width="4" opacity="${glass?.84:.19}"/></g>
  </g>`;
  return `<g id="rec-car">
   ${lit?'<path id="rec-headlight-rays" d="M706 229l214-48l12 117l-225-39z" fill="#fff0ad" opacity=".57"/>':''}
   <ellipse cx="550" cy="331" rx="197" ry="27" fill="#7b9b9e" opacity=".45"/>
   <path d="M386 242l37-21l51-64q18-20 56-20h76q39 0 59 20l39 62q35 6 38 41l-15 54H389q-19-13-16-41z" fill="#568bc6" stroke="#4578ad" stroke-width="6"/>
   <path d="M385 256q100-26 201-20l146 9l-3 40H382z" fill="#659fdb"/>
   <path d="M428 219l57-61h70l-15 63z" fill="#9bc5de"/><path d="M610 158h26l46 57h-58z" fill="#bae6e8"/>
   <path d="M403 300h315" stroke="#6781a1" stroke-width="10" stroke-linecap="round"/>
   ${wheel(433,310)}${wheel(666,310)}
   ${!closed?'<path d="M463 232l29-48h106l13 57v62H475z" fill="#3c6291"/>':''}
   ${door}
   <rect x="689" y="229" width="38" height="27" rx="10" id="rec-headlight" data-state="${lit?'on':'off'}" fill="${lit?'#fff5b0':'#88a4b9'}" stroke="#497fae" stroke-width="3"/>
  </g>`;
 }
 const controls=target=>{
  if(!target)return '';
  const [x,y,w,h]=target.bounds;
  return `<g id="rec-control-${target.key}" class="car-control" role="button" aria-label="${target.label}" tabindex="0">
   <rect class="car-control-ring" x="${x+4}" y="${y+4}" width="${w-8}" height="${h-8}" rx="15"/>
   <path class="car-control-hand" transform="translate(${x+w-30} ${y+h-25})" d="M25 14L5 2q-7-4-7 3q0 3 12 12L4 18q-6 2 3 9q20 16 24-2Z"/>
   <rect class="car-control-hit" x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="transparent"/>
  </g>`;
 };
 function mount(later){
  const scene=el('recognition'),stage=el('stage'),svg=el('scene'),sequence=GuanFlow.car();
  el('learn-scene').setAttribute('display','none');
  scene.removeAttribute('display');
  svg.removeAttribute('aria-hidden');svg.setAttribute('aria-label','关 · 熊猫与蓝色小汽车');
  stage.dataset.section='recognition';
  el('stage-heading').textContent='认 · 关车门、窗和灯';
  let cleanup=()=>{};
  function render(){
   const {step,target}=sequence.view();
   const phases=['rec-car','rec-door','rec-window','rec-lights'];
   const labels=['点亮框里的车门。','关门。现在点亮框里的侧窗。','关窗。现在点亮框里的车灯。','小汽车关上了车灯。'];
   stage.dataset.phase=phases[step];el('status').textContent=labels[step];
   paint(scene,'<defs><clipPath id="rec-window-bounds"><path d="M486 234l22-42h80l9 43z"/></clipPath></defs>'+
    backdrop+car(step)+panda+cards(step+1)+controls(target));
   if(target){
    const active=()=>stage.dataset.section==='recognition'&&sequence.view().target===target;
    cleanup=GuanTap.bind(svg,el('rec-control-'+target.key),target.bounds,active,()=>{
     if(!active()||!sequence.choose(target.key))return;
     GuanPrompt.leave();cleanup();cleanup=()=>{};render();
    });
    if(target.key!=='light'||el('rec-headlight').getAttribute('data-state')==='on')GuanPrompt.enter(target.key);
   }else later(()=>GuanRead.mount(later,()=>GuanPractice.mount(later)),2390);
  }
  render();
 }
 return {mount};
})();

/* A standalone children's candy-castle puzzle. Archived presentation and development drag distances. */
(()=>{
 'use strict';
 const svg=el('scene'),status=el('status');
 const parts={
  left:{id:'leftLeaf',direction:1,length:104},right:{id:'rightLeaf',direction:-1,length:104}
 };
 const values={left:0,right:0};
 const log={
  intro:'关：糖果城门',doors:'拖住门把，把两扇城门分别向中间推合。',
  lock:'两扇门都合上了，门上的「关」字亮了。',
  sign:'看看，合上的门组成了「关」。',party:'城门关好了！',
  boundary:'糖果城门关好了。接着认识「关」。'
 };
 const show=(obj,on)=>{if(on)obj.removeAttribute('display');else obj.setAttribute('display','none');};
 const clamp=n=>Math.min(1,Math.max(0,n));
 let phase='intro',gesture=null;
 function mark(next){
  phase=next;stage.dataset.phase=next;status.textContent=log[next];render();
 }
 function canDrag(part){
  return !hidden()&&phase==='doors'&&values[part]===0&&
   (part==='left'||part==='right');
 }
 const inputId=t=>typeof t.identifier==='number'?'touch:'+t.identifier:'pointer:'+t.pointerId;
 function point(t){
  const pt=svg.createSVGPoint();pt.x=t.clientX;pt.y=t.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
 }
 function start(e,t){
  if(e.isTrusted&&!gesture){
   // The entire illustrated leaf is not a switch. Start on its indicated handle.
   const hit=e.target.closest('.hit'),group=hit&&hit.closest('[data-interaction]');
   if(!group||!canDrag(group.dataset.interaction))return;
   const part=group.dataset.interaction;
   gesture={part,id:inputId(t),p:point(t),progress:0,bad:false,guideStopped:false};
   if(e.cancelable)e.preventDefault();
   render();
  }
 }
 function update(t){
  if(!t||!gesture||gesture.id!==inputId(t))return;
  const h=gesture,p=point(t),spec=parts[h.part];
  if(Math.abs(p.y-h.p.y)>85){
   h.bad=true;h.progress=0;
  }
  if(!h.bad)h.progress=clamp((p.x-h.p.x)*spec.direction/spec.length);
  // Do not make a child wait for this long cue. The first real inward push
  // clears it, with no repeat on the opposite leaf.
  if(!h.guideStopped&&h.progress>.12){
   h.guideStopped=true;GuanPrompt.quiet();
  }
  render();
 }
 function cancel(){
  if(!gesture)return;
  gesture=null;render();
 }
 function end(e,t){
  if(!gesture||!t||gesture.id!==inputId(t))return;
  if(e.cancelable)e.preventDefault();
  if(!e.isTrusted||hidden()){cancel();return;}
  update(t);
  const h=gesture;
  gesture=null;
  // Project tolerance only. There is no authored left-first or simultaneous gesture rule.
  if(!h.bad&&h.progress>=.81){
   values[h.part]=1;
   if(values.left&&values.right){celebrate();return;}
  }
  render();
 }
 tracked(svg,'pointerdown',e=>{
  if((native&&e.pointerType==='touch')||!e.isPrimary||e.button!==0)return;
  start(e,e);
  if(gesture)try{svg.setPointerCapture(e.pointerId);}catch(_){}
 });
 tracked(svg,'pointermove',update);
 tracked(svg,'pointerup',e=>end(e,e));
 for(const name of ['pointercancel','lostpointercapture']){
  tracked(svg,name,e=>{if(gesture&&gesture.id===inputId(e))cancel();});
 }
 if(native){
  const find=e=>Array.from(e.changedTouches).find(t=>gesture&&inputId(t)===gesture.id);
  tracked(svg,'touchstart',e=>{
   if(e.touches.length!==1){if(gesture&&gesture.id.indexOf('touch:')===0)cancel();return;}
   start(e,e.changedTouches[0]);
  },{passive:false});
  tracked(svg,'touchmove',e=>update(find(e)),{passive:true});
  tracked(svg,'touchend',e=>end(e,find(e)),{passive:false});
  tracked(svg,'touchcancel',e=>{if(find(e))cancel();});
 }
 cancelGate=cancel;
 const pos=part=>values[part]||(gesture&&gesture.part===part?gesture.progress:0);
 function render(){
  const locked=['lock','sign','party','boundary'].includes(phase);
  show(el('intro'),phase==='intro');show(el('chest-lid'),phase==='intro');
  show(el('latching'),locked);show(el('approach'),phase==='doors');
  show(el('lockWord'),phase==='lock');show(el('wordPanel'),phase==='sign');
  show(el('confetti'),phase==='party');show(el('stars'),phase==='boundary');
  el('leftLeaf').setAttribute('transform','translate(270 15) scale('+(.46+.54*pos('left'))+' 1)');
  el('rightLeaf').setAttribute('transform','translate(710 15) scale('+(-.46-.54*pos('right'))+' 1)');

  el('lockWord').setAttribute('transform','translate(490 166) scale(.67)');
  el('shield').setAttribute('transform','translate(-41 '+(locked?-19:29)+') rotate(-12)');
  for(const [part,item] of Object.entries(parts)){
   const node=el(item.id);
   show(node.querySelector('.guide,.cue'),canDrag(part)&&!gesture);
   node.querySelector('.hit').setAttribute('pointer-events',canDrag(part)?'all':'none');
  }
  Object.assign(stage.dataset,values,{dragging:gesture?gesture.part:''});
 }
 function art(tag,o,parent){
  const e=doc.createElementNS('http://www.w3.org/2000/svg',tag);
  Object.keys(o).forEach(k=>e.setAttribute(k,o[k]));
  parent.appendChild(e);return e;
 }
 function fillReward(){
  const colors=['#ffc47d','#f69bad','#ad94d7','#9ed8ca','#feae8b','#ffe9ac'];
  for(let i=0;i<36;i++)art('ellipse',{rx:7+i%4,ry:4+i%3,fill:colors[i%colors.length],
   transform:'translate('+(18+(i*137)%927)+' '+(11+(i*73)%382)+') rotate('+(i*43)+')'},el('confetti'));
  for(let i=0;i<14;i++){
   const star=art('use',{fill:colors[i%colors.length],transform:'translate('+(92+i*127%771)+' '+(40+i*61%355)+') scale(.79)'},el('stars'));
   star.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href','#'+prefix+'star');
  }
 }
 function celebrate(){
  GuanPrompt.leave();mark('lock');
  later(()=>{
   mark('sign');
   later(()=>{
    fillReward();mark('party');
    later(()=>{
     mark('boundary');
     later(()=>GuanRecognition.mount(later),1530);
    },1320);
   },900);
  },770);
 }
 mark('intro');later(()=>{mark('doors');svg.removeAttribute('aria-hidden');svg.setAttribute('aria-label','关 · 两扇糖果城门');GuanPrompt.enter('doors');},980);
})();

  return Object.freeze({close,visibility});
 }
 return Object.freeze({mount});
})();
