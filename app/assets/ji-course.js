/* Egg-support island, passive recognition, harbor practice and handwriting. No storage, platform speech or global screen ownership. */
const JiCourseUi=(()=>{
 'use strict';
 let seq=0;
 function mount(root, options={}){
  const doc=root.ownerDocument,prefix='wh-ji-'+(++seq)+'-';
  const markup=html=>html
   .replace(/(\s)id="([\w-]+)"/g,(_m,ws,id)=>ws+'id="'+prefix+id+'" data-ji-id="'+id+'"')
   .replace(/(url\(\s*#|(?:xlink:)?href="#)([\w-]+)/g,(_m,ref,id)=>ref+prefix+id);
  root.classList.add('wh-ji');root.innerHTML=markup(JiFrame);
  const el=id=>root.querySelector('[data-ji-id="'+id+'"]');
  const paint=(node,html)=>{node.innerHTML=markup(html);};
  const append=(node,html)=>node.insertAdjacentHTML('beforeend',markup(html));
  const hidden=()=>dead||doc.hidden||!!(options.hidden&&options.hidden());
  const tapEnds=new Set(),resets=new Set(),timeouts=new Set(),deferred=[],off=[];
  const on=(node,kind,fn,opts)=>{
   node.addEventListener(kind,fn,opts);
   return ()=>node.removeEventListener(kind,fn,opts);
  };
  const tracked=(node,kind,fn,opts)=>off.push(on(node,kind,fn,opts));
  let dead=false,stopWriter=null,claimed=false,cueTick=null,JiPrompt;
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
   JiPrompt.visibility();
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
   JiPrompt.leave();
   if(options.disposeCue)options.disposeCue();
   if(stopWriter)stopWriter();
   for(const remove of off.splice(0))remove();
   root.textContent='';root.classList.remove('wh-ji');
  }
  const media=options.prepareCue;
  const native=typeof TouchEvent==='function'&&navigator.maxTouchPoints>0;
  tracked(doc,'visibilitychange',visibility);
  if(native)tracked(doc,'touchstart',event=>{
   if(event.touches.length!==1){
    for(const reset of resets)reset();
    }
  },{capture:true,passive:true});
  if(doc.defaultView)tracked(doc.defaultView,'pagehide',close);
 const stage=el('stage');
 const panel=el('ji-prompts'), replay=el('ji-replay'),
   help=el('ji-text-help'), answer=el('ji-text-answer');

 const guide=JiFlow.createGuide({prepare:media,eligible:()=>!hidden()&&!(options.muted&&options.muted()),publish:view=>{
   stage.dataset.guideOwner=view.owner||'';
   stage.dataset.guideStatus=view.status;
   replay.hidden=!view.canReplay;
   help.hidden=view.owner!=='quiz';
   answer.hidden=!view.text;
   answer.textContent=view.text?'文字提示：鸡。':'';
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
 JiPrompt=Object.freeze({
  enter(owner,callback,autoplay=true){onQuiz=owner==='quiz'?callback:null;guide.enter(owner,autoplay);},
  leave(){onQuiz=null;guide.clear();},
  quiet:guide.quiet,
  action,
  visibility(){sample=performance.now();if(hidden())guide.pause();}
 });
 const claim=el('ji-finish');
 action(claim,()=>{
  if(claimed||stage.dataset.phase!=='local-complete'||stage.dataset.written!=='7'||typeof options.onComplete!=='function')return;
  claimed=true;
  if(options.onComplete()===false)claimed=false;
 });
/* Trusted taps for this standalone preview's SVG controls, separate from tracing. */
const JiTap=(()=>{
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

/* Local regular-script writing. C's verified final outside hook and inner horizontal remain in order. */
const JiWriting=(()=>{
 'use strict';
 // Reconstructed in shared 350 x 310 coordinates, not captured footage trajectories.
 const strokes=[
  [[68,103],[111,102],[153,99],[140,150],[109,199],[73,238]],             // 又 横撇
  [[81,138],[106,178],[132,212],[157,236]],                             // 又 捺
  [[214,42],[201,64],[183,82]],                                        // 鸟 顶撇
  [[178,86],[235,85],[283,83],[283,115],[276,139],[264,151],[245,138]], // 横折钩
  [[218,103],[237,126],[245,139]],                                     // 点
  [[184,92],[181,140],[181,171],[238,170],[305,168],[302,215],[297,261],[286,283],[263,263]], // 竖折折钩
  [[197,226],[238,224],[278,221]]                                      // 独立的右内横
 ];
 const names=['横撇','捺','撇','横折钩','点','竖折折钩','横'];
 const pots=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
   <path d="M0 5q-5-62-4-89m1 58q-20-10-25-38m25 39q19-19 25-41" fill="none" stroke="#90b998" stroke-width="6" stroke-linecap="round"/>
   <path d="M-15-57q-33-10-28-28q32 1 36 23m18 7q9-36 37-30q3 19-30 29" fill="#a2c6a9"/>
   <path d="M-35-9h72l-10 56h-52z" fill="#84a6db" stroke="#6b8ebd" stroke-width="4"/><rect x="-39" y="-13" width="79" height="13" rx="6" fill="#a2b9e8"/>
  </g>`;
 const mat=`<rect width="960" height="420" fill="#c6b6e5"/>
  <path d="M0 293q277-67 466-9q182 51 494-4v140H0z" fill="#d3c4eb"/>
  <ellipse cx="474" cy="374" rx="449" ry="31" fill="#e1d3ee" opacity=".8"/>
  ${pots(155,319,1.14)}${pots(813,319,1.04)}${pots(729,273,.58)}`;
 const star=(x,y,s,c)=>`<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M0-29l9 19l21 3l-15 14l4 21L0 18l-19 10l4-21l-15-14l21-3z"/>`;
 const friend=(x,y,color,i)=>`<g data-ji-friend="${i}" transform="translate(${x} ${y})">
  <ellipse cy="28" rx="34" ry="8" fill="#8876a2" opacity=".32"/>
  <path d="M-24 18q-13-26-5-45q8-22 29-20q20-1 29 18q13 24 1 42q-20 17-54 9z" fill="${color}" stroke="#9986ad" stroke-width="3"/>
  <circle cx="-10" cy="-19" r="4" fill="#594f70"/><circle cx="10" cy="-19" r="4" fill="#594f70"/>
  <path d="M-9-8q9 10 18 0m-48 18l-12-11m74 11l15-11" stroke="#756286" fill="none" stroke-width="4" stroke-linecap="round"/>
 </g>`;
 const cheer=`<g id="ji-writing-stars" aria-label="写完七笔后的四位伙伴和彩纸">
  ${friend(145,220,'#f1aba4',0)}${friend(244,289,'#b7d08c',1)}${friend(713,288,'#90bcdf',2)}${friend(817,222,'#edc688',3)}
  ${[[105,111,.8],[220,130,.57],[156,176,.51],[728,126,.66],[825,105,.83],[785,177,.62]].map(([x,y,s],i)=>star(x,y,s,['#ffe28e','#f7a8a6','#a8d7e8'][i%3])).join('')}
  ${Array.from({length:18},(_,i)=>`<rect x="${64+i*113%833}" y="${71+i*79%263}" width="7" height="11" rx="2" fill="${['#f5c990','#aacfd9','#eaaab9','#d3c497'][i%4]}"/>`).join('')}</g>`;
 const train=`<g id="ji-local-train" role="img" aria-label="七笔写完后的小火车">
  <rect x="290" y="58" width="380" height="294" rx="30" fill="#f3e8ed" stroke="#f9edda" stroke-width="5"/>
  ${star(480,109,1.05,'#f2cd7a')}
  <text x="480" y="161" text-anchor="middle" fill="#77567d" font-size="33" font-weight="bold">胜利过关</text>
  <g transform="translate(472 229)">
   <ellipse cy="59" rx="144" ry="19" fill="#b09cb8" opacity=".27"/>
   <path d="M-112 31v-57h22v-33h30v33h45l17-26h42v83z" fill="#ed9674" stroke="#cb786d" stroke-width="5"/>
   <rect x="-12" y="-39" width="39" height="42" rx="7" fill="#96c7dd" stroke="#ffdb9c" stroke-width="5"/>
   <path d="M57-8h75l-9 44H65z" fill="#be9bce" stroke="#9e7caf" stroke-width="4"/>
   ${star(97,4,.68,'#ffe79d')}<g fill="#7586b8" stroke="#5b6d97" stroke-width="4"><circle cx="-86" cy="40" r="18"/><circle cx="-10" cy="41" r="23"/><circle cx="82" cy="39" r="13"/><circle cx="118" cy="38" r="13"/></g>
  </g>
  <text x="480" y="330" text-anchor="middle" fill="#715d78" font-size="20">七笔写完啦</text></g>`;
 const complete=`<g id="ji-local-complete" role="img" aria-label="鸡字七笔写完">
  <rect x="326" y="64" width="308" height="262" rx="32" fill="#f7eedf" stroke="#ead7ed" stroke-width="5"/>
  ${star(480,110,.97,'#efcf76')}
  <text x="480" y="227" text-anchor="middle" fill="#79596b" font-size="93" font-weight="bold">鸡</text>
  <text x="480" y="282" text-anchor="middle" fill="#695575" font-size="23">七笔写完啦</text>
  <text x="480" y="366" text-anchor="middle" fill="#685a79" font-size="24">七笔已完成</text></g>`;
 function mount(later){
  const scene=el('writing-scene'),stage=el('stage'),overlay=el('writing-overlay');
  let completed=false;
  function set(phase,label){stage.dataset.phase=phase;el('status').textContent=label;}
  function finish(){
   if(completed)return;
   completed=true;stage.dataset.written='7';JiPrompt.leave();
   overlay.querySelector('#demo').hidden=true;
   append(scene,cheer);
   set('writing-stars','「鸡」的七笔都写好了。');
   later(()=>{
    stopWriter();stopWriter=null;overlay.hidden=true;
    paint(scene,mat+train);set('writing-train','小火车经过，七笔都写好了。');
    later(()=>{
     paint(scene,mat+complete);
     set('local-complete','「鸡」的七笔都写好了。');
     if(typeof options.onComplete==='function')el('ji-finish').hidden=false;
    },2450);
   },1130);
  }
  el('practice').setAttribute('display','none');
  stage.dataset.section='writing';stage.dataset.written='0';
  el('scene').setAttribute('aria-label','鸡 · 浅紫、蓝花盆和白色田字板');el('stage-heading').textContent='写 · 七笔描红';
  el('preview-label').textContent='开发演示 · 字形重新绘制';
  scene.removeAttribute('display');paint(scene,mat);overlay.hidden=false;
  set('writing','在田字格按顺序描写「鸡」的七笔。');
  stopWriter=WordHarborWriting.mount(overlay,'鸡',strokes,names,finish,{hidden,feedback:valid=>{
   if(valid&&overlay.dataset.stroke==='0')JiPrompt.leave();
  }});
  for(const name of ['pointerdown','pointermove','pointerup','touchstart','touchmove','touchend']){
   tracked(overlay,name,e=>{if(!e.isTrusted||hidden())e.stopImmediatePropagation();},true);
  }
  JiPrompt.enter('writing');
 }
 return {mount};
})();

/* Ji's visible selection order and boarding outcome; no verified first audio cue. */
const JiPractice=(()=>{
 'use strict';
 const txt=(x,y,s,size=28,c='#685e79')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}">${s}</text>`;
 const rr=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const questions=[
  {options:['片','只','坐','鸡'],hit:3,prompt:'听音选字',word:'鸡'},
  {options:['鸡','打','片','站'],hit:0,prompt:'？窝',word:'鸡窝'},
  {options:['多','关','鸡','皮'],hit:2,prompt:'公？',word:'公鸡'}
 ];
 const people=[
  {id:'pink',label:'粉色伙伴',paint:'#eca8be',line:'#ac7e9c',x:758,y:322},
  {id:'blue',label:'蓝色伙伴',paint:'#88b8da',line:'#668eab',x:816,y:322},
  {id:'orange',label:'橙色伙伴',paint:'#efb679',line:'#bd9067',x:870,y:322}
 ];
 const mast=(x,h,tone)=>`<g transform="translate(${x} 255)">
  <path d="M0 0v-${h}" stroke="#8f727d" stroke-width="8" stroke-linecap="round"/>
  <path d="M4 -${h-13}q38 15 73 66l-73 7z" fill="${tone}" stroke="#c89d93" stroke-width="3"/><path d="M5 -${h-5}l31 7l-30 10z" fill="#e7968e"/>
 </g>`;
 const harbor=`<defs><linearGradient id="ji-sunset" x2="0" y2="1"><stop stop-color="#f8c5a6"/><stop offset="1" stop-color="#f9e1b5"/></linearGradient></defs>
  <rect width="960" height="420" fill="url(#ji-sunset)"/><circle cx="819" cy="141" r="63" fill="#fff1ba" opacity=".77"/>
  <path d="M0 194q114-58 225-27q123-58 246 0q153-45 291-18q109-6 198 30v153H0z" fill="#cb9d9e"/>
  <path d="M0 207q107-23 255 0q122-30 297-3q205-35 408-6v222H0z" fill="#a5becf"/>
  <path d="M22 229q76 8 144-2m598 8q93-11 184-4m-898 92q99-7 164 5m553 14q89-3 171 6" fill="none" stroke="#f1dbc0" stroke-width="7" stroke-linecap="round"/>
  <g id="practice-pier"><path d="M671 300h289v44H671z" fill="#b68e87"/><path d="M678 307h282m-243 7h243" stroke="#dfb296" stroke-width="4"/><path d="M703 343v39m95-39v39m92-39v39" stroke="#9e7e80" stroke-width="13"/></g>`;
 function ship(open){
  return `<g id="practice-ship">${mast(292,128,'#f9dfb6')}${mast(397,160,'#f5d6a9')}${mast(506,134,'#f6dfbd')}
   <path d="M184 251h447l-52 57q-38 27-222 21q-133-7-155-53z" fill="#b88372" stroke="#907078" stroke-width="5"/>
   <path d="M198 262h417m-406 17h390m-369 16h353" stroke="#d7a185" stroke-width="4"/>
   <path d="M205 249h416" stroke="#f5c69c" stroke-width="8" stroke-linecap="round"/>
   <path d="M254 249v-29m62 29v-29m60 29v-29m65 29v-29m63 29v-29m59 29v-29M248 222h328" stroke="#9d777e" stroke-width="5" stroke-linecap="round"/>
   <path id="practice-side-hatch" data-state="${open?'open':'shut'}" d="M553 300v-24q0-12 17-12h25v36z" fill="${open?'#5c526a':'#d7a087'}" stroke="#94717b" stroke-width="4"/>
   <g fill="#e8c1a8"><circle cx="290" cy="272" r="7"/><circle cx="343" cy="272" r="7"/><circle cx="397" cy="272" r="7"/><circle cx="451" cy="272" r="7"/></g>
  </g>`;
 }
 function figure(p,x,y,type,i){
  return `<g transform="translate(${x} ${y})"><g data-${type}="${p.id}" class="${type==='boarding'?'boarding guest-'+i:''}" aria-label="${p.label}">
   <ellipse cy="8" rx="23" ry="7" fill="#786f89" opacity=".22"/>
   <path d="M-19 9q-13-24-4-38q6-19 23-19q21-1 27 19q8 20-8 39z" fill="${p.paint}" stroke="${p.line}" stroke-width="3"/>
   <path d="M-10-44l2-11m17 10l5-10" fill="none" stroke="${p.line}" stroke-width="3" stroke-linecap="round"/>
   <circle cx="-8" cy="-24" r="4" fill="#5b566c"/><circle cx="9" cy="-24" r="4" fill="#5b566c"/>
   <path d="M-8-13q8 7 15 0" fill="none" stroke="#77596a" stroke-width="3" stroke-linecap="round"/>
  </g></g>`;
 }
 const aboard=n=>`<g id="practice-aboard">${people.slice(0,n).map((p,i)=>figure(p,306+i*81,237,'aboard',i)).join('')}</g>`;
 const waiting=from=>`<g id="practice-waiting">${people.slice(from).map((p,i)=>figure(p,p.x,p.y,'waiting',i+from)).join('')}</g>`;
 const speaker='<g pointer-events="none" transform="translate(137 112)" aria-hidden="true"><path d="M-25-10h12l13-10v40l-13-10h-12z" fill="#856c87"/><path d="M7-10q10 10 0 20m7-27q18 17 0 34" fill="none" stroke="#856c87" stroke-width="3" stroke-linecap="round"/></g>';
 const cue=(q,i)=>`<g id="practice-cue">${rr(56,73,164,i===0?119:85,15,'#fff6eb')}
   ${i===0?speaker+txt(138,151,q.prompt,27):txt(138,127,q.prompt,35)}</g>`;
 function mount(later){
  const scene=el('practice'),stage=el('stage'),svg=el('scene');
  el('reading').setAttribute('display','none');scene.removeAttribute('display');
  stage.dataset.section='practice';el('stage-heading').textContent='练 · 夕阳港口';
  el('preview-label').textContent='开发演示 · 不录音、不计分';
  svg.setAttribute('aria-label','鸡 · 夕阳港口三桅船字词练习');
  let done=0,cleanups=[];
  function render(phase,i,art,label){
   cleanups.forEach(fn=>fn());cleanups=[];
   Object.assign(stage.dataset,{phase,question:String(i),aboard:String(done)});
   el('status').textContent=label;paint(scene,harbor+art);
  }
  function question(i){
   const q=questions[i],tiles=q.options.map((c,j)=>{
    const x=269+j*117;
    return `<g data-ship-choice="${j}" role="button" aria-label="${c}" tabindex="0">${rr(x,325,83,56,13,'#fff5ed')}${txt(x+41,365,c,37)}</g>`;
   }).join('');
   render('practice-question',i,ship(false)+aboard(i)+waiting(i)+cue(q,i)+tiles,
    '第'+(i+1)+'题：'+q.prompt+(i===0?'。可主动打开文字提示。':''));
   const current=()=>stage.dataset.phase==='practice-question'&&stage.dataset.question===String(i);
   const options=Array.from(scene.querySelectorAll('[data-ship-choice]'));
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
    cleanups.push(JiTap.bind(svg,el,[269+j*117,325,83,56],active,()=>{
     if(active()&&j===q.hit)board(i);
    },()=>cueEpoch));
   });
   if(i===0)JiPrompt.enter('quiz',ready);
  }
  function board(i){
   JiPrompt.leave();
   const q=questions[i],p=people[i];
   stage.dataset.answerReady='false';
   render('practice-boarding',i,ship(true)+aboard(i)+waiting(i+1)+figure(p,p.x,p.y,'boarding',i)+
    rr(56,73,164,85,15,'#fff6eb')+txt(138,127,q.word,35),'选成「'+q.word+'」。一位伙伴从侧门上船。');
   later(()=>{
    done++;
    render('practice-onboard',i,ship(false)+aboard(done)+waiting(done)+rr(56,73,164,85,15,'#fff6eb')+
     txt(138,127,q.word,35),'伙伴到了甲板。');
    later(()=>{
     if(i<questions.length-1){question(i+1);return;}
     render('practice-complete',i,ship(false)+aboard(done)+rr(45,76,193,65,15,'#fff6eb')+
      txt(143,119,'三位伙伴上船了',25),'港口练习完成，接着写「鸡」。');
     later(()=>JiWriting.mount(later),1960);
    },780);
   },1190);
  }
  question(0);
 }
 return {mount};
})();

/* Ji passive coop picture: no microphone art, audio, progress ring, or scoring. */
const JiRead=(()=>{
 'use strict';
 const txt=(x,y,s,size=28,c='#456d66')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}">${s}</text>`;
 const use=(id,x,y,s=1)=>`<use xlink:href="#ji-${id}" transform="translate(${x} ${y}) scale(${s})"/>`;
 const room=`<rect width="960" height="420" fill="#e8caa4"/>
   <path d="M0 0h960v289H0z" fill="#d9b286"/><path d="M0 288q262-21 484 6q238 30 476-9v135H0z" fill="#f3d9a8"/>
   <path d="M27 265h900m-900-65h900m-900-68h900m-900-66h900" stroke="#b48b6e" stroke-width="4" opacity=".69"/>
   <path d="M40 1v299m881-300v299M0 17h960" stroke="#b08368" stroke-width="17"/>
   <g id="read-coop"><path d="M124 170l126-103l143 102v115H124z" fill="#e7bb89" stroke="#bc906b" stroke-width="7"/>
   <path d="M105 170l145-103l159 103" fill="none" stroke="#d1846b" stroke-width="20" stroke-linecap="round"/>
   <path d="M198 279v-77q51-52 90 0v77z" fill="#94786a"/><path d="M226 196v83m34-83v83" stroke="#b68e71" stroke-width="6"/>
   <path d="M289 152h54v51h-54z" fill="#bbcdb2" stroke="#f2d1a2" stroke-width="7"/><path d="M313 154v46m-22-23h50" stroke="#f2d1a2" stroke-width="5"/></g>
   <g id="read-hay" transform="translate(735 241)"><path d="M-91 45q-15-39 16-65q1-49 57-48q29 1 43 25q51-1 75 47q17 31-4 44z" fill="#dfb65e" stroke="#cda455" stroke-width="5"/>
   <path d="M-80 17l45-17m-22-32l43-8m-7 58l37-31m23 15l37-1m-56 34l53 2m-116-68l7-21m84 61l18 13" fill="none" stroke="#f0cc75" stroke-width="6" stroke-linecap="round"/></g>
   <path d="M31 344q92-40 201-9m421 49q111-31 272-36" fill="none" stroke="#dbba88" stroke-width="5" stroke-linecap="round"/>`;
 const bigNest=`<g id="read-large-egg-nest" aria-label="窝里的大白蛋">
    <ellipse cx="474" cy="336" rx="131" ry="24" fill="#b89971" opacity=".42"/>
    <ellipse cx="474" cy="308" rx="118" ry="39" fill="#ba9164"/>
    ${use('egg',474,264,3.8)}
    <path d="M355 305q119 39 238 0q-17 58-113 62q-97 0-125-62" fill="#dfb477" stroke="#c59b63" stroke-width="6"/>
    <path d="M372 329q98 23 203-4m-177 27q73 13 153-5m-139-20l36 30m27-26l33 27m30-30l22 10" fill="none" stroke="#be9362" stroke-width="5" stroke-linecap="round"/>
   </g>`;
 const colors=`<g id="read-colored-eggs" aria-label="旁边的彩蛋">
   ${[[306,320,'#e69a9b'],[639,330,'#90b9cf'],[691,331,'#aeabd3'],[747,330,'#98c2a8']].map(([x,y,c],i)=>`<g data-colored-egg="${i}" transform="translate(${x} ${y})">
    <path d="M0-26q14 0 23 23q7 25-23 27q-30-2-23-27Q-14-26 0-26z" fill="${c}" stroke="#c09a88" stroke-width="3"/><path d="M-19 4q16-10 38 1" fill="none" stroke="#ffedc9" stroke-width="4"/></g>`).join('')}
   </g>`;
 const word=`<g id="read-ji-card">
    <rect width="960" height="420" fill="#524451" opacity=".34"/>
    <rect x="407" y="106" width="146" height="143" rx="24" fill="#fff1d2" stroke="#fae2ad" stroke-width="5"/>${txt(480,207,'鸡',82,'#64505a')}
   </g>`;
 function mount(later,afterRead){
  const scene=el('reading'),stage=el('stage'),svg=el('scene');
  el('recognition').setAttribute('display','none');
  scene.removeAttribute('display');
  svg.setAttribute('aria-label','鸡 · 鸡舍、草垛、窝里的大白蛋和彩蛋');
  stage.dataset.section='reading';stage.dataset.phase='read-opening';
  el('stage-heading').textContent='读 · 鸡舍画面';
  el('preview-label').textContent='开发演示 · 不录音、不判音';
  el('status').textContent='只展示鸡舍和字卡，不录音、不判音。';
  paint(scene,room+bigNest+colors);
  later(()=>{
   stage.dataset.phase='read-card';
   append(scene,word);
   const next=el('ji-read-next');next.hidden=false;
   JiPrompt.action(next,()=>{
    if(stage.dataset.phase!=='read-card')return;
    next.hidden=true;afterRead();
   });
  },1450);
 }
 return {mount};
})();

/* Passive Ji recognition from C's decoded visuals, not inferred hatch or touch mechanics. */
const JiRecognition=(()=>{
 'use strict';
 const txt=(x,y,s,size=28,c='#456d66')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}">${s}</text>`;
 const rr=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const use=(id,x,y,s=1)=>`<use xlink:href="#ji-${id}" transform="translate(${x} ${y}) scale(${s})"/>`;
 const card=(x,y,w,h,word,size)=>rr(x,y,w,h,16,'#fff9e9')+txt(x+w/2,y+h*.68,word,size);
 const cards=n=>`<g id="rec-cards">${[
  card(104,72,97,103,'鸡',62),card(69,197,118,55,'公鸡',30),
  card(203,197,118,55,'鸡窝',30),card(35,283,333,59,'鸡窝旁有很多小鸡。',23)
 ].slice(0,n).join('')}</g>`;
 const yard=`<rect width="960" height="420" fill="#abe0d7"/>
  <path d="M0 263q176-60 355-19q155-72 305-36q167-27 300 25v187H0z" fill="#9ad0b6"/>
  <path d="M0 306q354-56 578-25q229 12 382-19v158H0z" fill="#b6d896"/>
  <path d="M0 389q234-51 450-18q276 27 510-29v78H0z" fill="#acd18d"/>
  <g id="rec-orange-fence">
   <path d="M476 264h438m-438 29h438" stroke="#df9560" stroke-width="11" stroke-linecap="round"/>
   ${[485,543,601,660,718,776,834,892].map((x,i)=>`<path d="M${x-8} ${257+(i%2)*2}l8-12l8 12v55h-16z" fill="#edb274" stroke="#d98f59" stroke-width="3"/>`).join('')}
  </g><g fill="#e2ecb2"><circle cx="385" cy="295" r="6"/><circle cx="435" cy="266" r="7"/><circle cx="833" cy="370" r="8"/><circle cx="895" cy="346" r="7"/></g>`;
 const rooster=`<g id="rec-rooster" transform="translate(646 286)">
  <ellipse cx="9" cy="26" rx="60" ry="11" fill="#79a889" opacity=".46"/>
  <path d="M39-26q23-65 62-55q15 9-5 30q-23 23-50 38" fill="#527e9f"/>
  <path d="M43-29q38-55 63-31q6 17-11 24q-22 8-46 17" fill="#559e9c"/>
  <path d="M42-22q34-37 63-18q10 10-2 18q-24 13-57 8" fill="#76b58b"/>
  <ellipse cx="22" cy="-23" rx="57" ry="38" fill="#d99d66"/>
  <path d="M-21-60q28-24 50 0l17 30l-12 28q-39-5-51-25z" fill="#f3bd76"/>
  <ellipse cx="-21" cy="-69" rx="30" ry="31" fill="#f2bc71"/>
  <path d="M-43-91q-11-18 1-27q13-3 15 13q1-20 13-19q13 4 9 23q18-12 24 1q2 15-19 20z" fill="#df7d74"/>
  <path d="M-48-71l-22 11l22 10z" fill="#f9da8e" stroke="#d99c67" stroke-width="2"/>
  <path d="M-47-51q-5 25 8 21q10-2 6-20" fill="#dc7d71"/>
  <circle cx="-28" cy="-71" r="8" fill="#fff5da"/><circle cx="-30" cy="-71" r="4" fill="#5b515e"/>
  <path d="M16-36q31-10 43 2q-4 23-37 22q-9-3-15-9" fill="#eeb886" stroke="#c88664" stroke-width="4"/>
  <path d="M1 4v17m33-18v17m-45 0H7m17-1h20" stroke="#b37a5a" stroke-width="4" stroke-linecap="round" fill="none"/>
 </g>`;
 const nest=`<g id="rec-nest" aria-label="鸡窝和白蛋">
  <ellipse cx="472" cy="331" rx="65" ry="16" fill="#7ca781" opacity=".45"/>
  <ellipse cx="472" cy="310" rx="63" ry="25" fill="#b68e64"/>
  ${use('egg',452,297,.78)}${use('egg',474,291,.92)}${use('egg',495,297,.78)}
  <path d="M411 308q63 24 122 0q-10 43-59 46q-56-4-63-46" fill="#dcad73" stroke="#bd915f" stroke-width="4"/>
  <path d="M427 326q50 14 95-1m-83 12q38 8 75-2m-51-18l32 24m-71-21l29 29" fill="none" stroke="#c29164" stroke-width="4" stroke-linecap="round"/>
 </g>`;
 const hen=`<g id="rec-hen" transform="translate(790 315)">
  <ellipse cy="23" rx="41" ry="9" fill="#89ad7b" opacity=".5"/><path d="M24-22q15-24 26-21q10 6-6 28" fill="#cc8d62"/>
  <ellipse cy="-15" rx="38" ry="29" fill="#dba16b"/><circle cx="-18" cy="-45" r="24" fill="#e9b179"/>
  <path d="M-39-46l-17 8l17 6z" fill="#ffe2a1"/><circle cx="-24" cy="-48" r="6" fill="#fff6da"/><circle cx="-25" cy="-48" r="3" fill="#694d54"/>
  <path d="M-24-65q-9-14 3-13q5 1 7 11" fill="#e48376"/>
  <path d="M-6-20q28-14 33 2q-7 12-29 12" fill="#efb87e" stroke="#c88e64" stroke-width="3"/>
  <path d="M-10 9v11m20-11v11m-26 0h12m8 0h12" fill="none" stroke="#af7b57" stroke-width="3" stroke-linecap="round"/>
 </g>`;
 const chicks=`<g id="rec-chicks">${[[564,358,.43],[622,343,.38],[689,364,.42]].map(([x,y,s],i)=>
  `<g data-rec-chick="${i}">${use('chick',x,y,s)}</g>`).join('')}</g>`;
 const control=(target,label)=>{
  const [x,y,w,h]=JiFlow.bounds[target];
  return `<g id="rec-${target}-button" role="button" aria-label="${label}" tabindex="0">
   <rect class="rec-control-ring" x="${x+4}" y="${y+4}" width="${w-8}" height="${h-8}" rx="19"/>
   <rect class="rec-control-hit" x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="transparent"/>
  </g>`;
 };
 function mount(later){
  const scene=el('recognition'),stage=el('stage'),svg=el('scene');
  const sequence=JiFlow.recognition();
  el('learn-scene').setAttribute('display','none');
  scene.removeAttribute('display');
  svg.setAttribute('aria-label','鸡 · 公鸡、鸡窝和小鸡');
  stage.dataset.section='recognition';
  el('stage-heading').textContent='认 · 公鸡和鸡窝';
  let cleanup=()=>{};
  function set(phase,label,art){
   cleanup();cleanup=()=>{};
   stage.dataset.phase=phase;el('status').textContent=label;
   paint(scene,yard+art);
  }
  function render(){
   const {target}=sequence.view();
   if(!target){
    set('rec-nest-open','鸡窝里有白蛋。',rooster+nest+cards(3));
    later(()=>{
     set('rec-chicks','鸡窝旁有很多小鸡。',rooster+nest+hen+chicks+cards(4));
     later(()=>JiRead.mount(later,()=>JiPractice.mount(later)),2290);
    },800);
    return;
   }
   const first=target==='rooster', label=first?'点一下公鸡':'点一下鸡窝';
   set(first?'rec-rooster':'rec-nest',label+'。',rooster+(first?'':nest)+cards(first?1:2)+control(target,label));
   const button=el('rec-'+target+'-button');
   const active=()=>stage.dataset.section==='recognition'&&sequence.view().target===target;
   cleanup=JiTap.bind(svg,button,JiFlow.bounds[target],active,()=>{
    if(!active()||!sequence.choose(target))return;
    JiPrompt.leave();render();
   });
   JiPrompt.enter(target);
  }
  render();
 }
 return {mount};
})();

/* Island learning opener only. Local taps/timing, not a reconstruction of unknown collection rules. */
(()=>{
 'use strict';
 const svg=el('scene'),journey=el('journey');
 const txt=(x,y,s,size=28,c='#426d62')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}">${s}</text>`;
 const use=(id,x,y,s=1)=>`<use xlink:href="#ji-${id}" transform="translate(${x} ${y}) scale(${s})"/>`;
 const landscape=`<rect width="960" height="420" fill="url(#ji-sky)"/>
  <path d="M57 69q4-14 27-10q4-19 35-19q23-1 35 19q34 0 47 16H57zm589 18q3-14 28-11q5-18 25-18q22 0 35 23q29-6 45 12H646z" fill="#fffcef" opacity=".8"/>
  <rect y="141" width="960" height="203" fill="url(#ji-ocean)"/>
  <path d="M24 173q80-37 150-3l29 14H12zM736 157q42-51 88-38q52 8 87 49H709z" fill="#8bbec2"/>
  <path d="M735 157q53-28 92-17q53 9 78 24H711z" fill="#bdd5ad"/>
  ${use('sail',670,194,.72)}
  <path d="M0 206q100-9 196 0m18 18q55-8 120-2m111-26q48-7 94-1m199 32q106-10 222-1M17 244q86-8 165-2" stroke="#c3ecec" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M0 296q167-57 328-14q144 37 318-11q153-31 314-2v151H0z" fill="#dcedb0"/>
  <path d="M0 323q157-27 352-3q203 25 392-19q105-13 216-9v128H0z" fill="#9ad082"/>
  <path d="M0 366q225-33 438-5q252 31 522-19v78H0z" fill="#89c279"/>
  <path d="M125 349q-9-23 4-12q11 9 13 23m2-18q20-16 21-4q1 12-17 19m607-6q-8-25 5-15q9 7 11 22m4-18q16-14 18-3q1 9-15 16" stroke="#72b170" stroke-width="5" stroke-linecap="round" fill="none"/>
  <g fill="#e9e9a1"><circle cx="187" cy="337" r="5"/><circle cx="218" cy="346" r="4"/><circle cx="795" cy="328" r="5"/><circle cx="826" cy="312" r="4"/></g>`;
 paint(el('landscape'),landscape);

 const {eggRise,ledges:{low,high:tall},support}=JiFlow;
 const eggButton=[784,227,109,91];
 const platform=r=>`<g id="soil-platform" transform="translate(${r.x} ${r.y})">
   <path d="M8 13h${r.w-16}l-9 ${327-r.y-13}H15z" fill="url(#ji-soil)" stroke="#ac805f" stroke-width="3"/>
   <path d="M8 15q21 13 39 5q20 13 41 2q24 12 ${r.w-99}-7" stroke="#d19a70" stroke-width="5" stroke-linecap="round" fill="none"/>
   <path d="M2 3q${r.w/2} -17 ${r.w-4} 0v15H2z" fill="url(#ji-grass)" stroke="#7ab46b" stroke-width="4"/>
   <g fill="#e1ae80" opacity=".7"><ellipse cx="35" cy="40" rx="8" ry="4"/><ellipse cx="${r.w-38}" cy="48" rx="9" ry="4"/><ellipse cx="${r.w/2}" cy="67" rx="10" ry="4"/></g>
 </g>`;
 const hint=(x,y)=>`<g id="egg-hint" transform="translate(${x} ${y})" pointer-events="none" aria-hidden="true">
   <circle r="29" class="ji-cue" fill="none" stroke="#fff4cc" stroke-width="5"/>
   <path transform="translate(7 5) scale(.8)" d="M37 24l-20-18q-13-2-10 8l17 16q-12 5-7 12l16 11q21 7 29-8l5-13q4-6-6-13q-4-6-11-3q-4-6-10-3z" fill="#fffaf0" stroke="#cfddcd" stroke-width="3"/>
 </g>`;
 const control=()=>`<g id="egg-button" role="button" aria-label="点蛋图标，给小鸡垫高" tabindex="0">
  <rect class="egg-hit" x="${eggButton[0]}" y="${eggButton[1]}" width="${eggButton[2]}" height="${eggButton[3]}" rx="21"
    fill="#ffe5a0" stroke="#ad805b" stroke-width="4"/>
  ${use('egg',838.5,271,1.65)}</g>`;
 const chick=(x,y,cls='')=>`<g id="runner-chick" class="${cls}" transform="translate(${x} ${y})">${use('chick',0,0,.84)}</g>`;
 const eggs=(r,count)=>count===0?'':`<g id="egg-stack" aria-label="小鸡脚下垫高的白蛋">
  ${Array.from({length:count},(_,i)=>`<use xlink:href="#ji-egg"
    transform="translate(${r.birdX} ${r.ground+12-(i+.5)*eggRise}) scale(1.13 1.71)"/>`).join('')}</g>`;
 const pink=`<g id="pink-bubble" aria-label="粉色物的泡泡（只展示）">${use('bubble',536,106,.86)}
  <path d="M523 107q-4-18 11-16q17 0 18 14q1 10-13 15q-14 2-16-13z" fill="#eda7b9"/></g>`;
 const little=`<g id="chick-bubble" aria-label="跟随的小鸡泡泡（只展示）">${use('bubble',397,230,.93)}${use('chick',403,256,.36)}</g>`;
 let cleanup=()=>{};
 function render(phase,art,status){
  cleanup();cleanup=()=>{};
  stage.dataset.phase=phase;el('status').textContent=status;
  paint(journey,art);
 }
 function ready(r,phase,decor,step){
  const stack=support(r);
  function drawStack(view){
   stage.dataset.eggs=String(view.count);
   render(phase,platform(r)+decor+eggs(r,view.count)+chick(view.x,view.y)+control()+hint(838.5,271),
    '点蛋图标，给小鸡垫高。够高了，小鸡会自己往左踏到草台。');
   const button=el('egg-button');
   cleanup=JiTap.bind(svg,button,eggButton,()=>stage.dataset.phase===phase&&el('egg-button')===button,()=>{
    JiPrompt.quiet();
    const next=stack.tap();
    if(!next)return;
    if(next.onTop){JiPrompt.leave();stage.dataset.eggs=String(next.count);step(next);return;}
    const focused=doc.activeElement===button;
    drawStack(next);
    if(focused&&typeof el('egg-button').focus==='function')el('egg-button').focus();
   });
  }
  drawStack(stack.view());
  JiPrompt.enter(phase==='low-ready'?'low':'high',null,phase==='low-ready');
 }
 function finish(){
  render('learn-finish',platform(tall)+eggs(tall,tall.need)+little+chick(280,320)+
   txt(480,382,'走过两座草台',23),
   '白蛋把小鸡垫上了草台。接着认识「鸡」。');
  later(()=>JiRecognition.mount(later),1790);
 }
 function highStep(view){
  render('high-step',platform(tall)+eggs(tall,view.count)+pink+chick(view.x,view.y,'high-step'),
   '垫到草台的高度，小鸡自己往左踏。');
  later(()=>{
   render('high-crest',platform(tall)+eggs(tall,view.count)+pink+chick(546,view.y)+
     txt(546,137,'鸡',87,'#fff9b2').replace('<text ', '<text id="ji-glow" '),
    '小鸡到了高土台，亮出「鸡」。');
   later(()=>{
    render('land',platform(tall)+eggs(tall,view.count)+little+chick(546,view.y,'return-left'),
     '小鸡走回草地。旁边能看到一只泡泡小鸡。');
    later(finish,1210);
   },1180);
  },680);
 }
 function highReady(){ready(tall,'high-ready',pink,highStep);}
 function lowStep(view){
  render('low-step',platform(low)+eggs(low,view.count)+chick(view.x,view.y,'low-step'),
   '白蛋把小鸡垫高。小鸡自己往左踏到草台。');
  later(()=>{
   render('low-pan',platform(low)+eggs(low,view.count)+chick(549,view.y,'short-run'),
    '沿海岛草地，来到下一个土台。');
   svg.classList.add('pan-island');
   later(()=>{svg.classList.remove('pan-island');highReady();},1100);
  },640);
 }
 ready(low,'low-ready','',lowStep);
})();

  return Object.freeze({close,visibility});
 }
 return Object.freeze({mount});
})();
