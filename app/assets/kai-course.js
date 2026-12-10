/* Open cave, wooden latch, toys and writing. No storage, platform speech or global screen ownership. */
const KaiCourseUi=(()=>{
 'use strict';
 let seq=0;
 function mount(root, options={}){
  const doc=root.ownerDocument,prefix='wh-kai-'+(++seq)+'-';
  const markup=html=>html
   .replace(/(\s)id="([\w-]+)"/g,(_m,ws,id)=>ws+'id="'+prefix+id+'" data-kai-id="'+id+'"')
   .replace(/(url\(\s*#|(?:xlink:)?href="#)([\w-]+)/g,(_m,ref,id)=>ref+prefix+id);
  root.classList.add('wh-kai');root.innerHTML=markup(KaiFrame);
  const el=id=>root.querySelector('[data-kai-id="'+id+'"]');
  const paint=(node,html)=>{node.innerHTML=markup(html);};
  const append=(node,html)=>node.insertAdjacentHTML('beforeend',markup(html));
  const hidden=()=>dead||doc.hidden||!!(options.hidden&&options.hidden());
  const tapEnds=new Set(),resets=new Set(),timeouts=new Set(),deferred=[],off=[];
  const on=(node,kind,fn,opts)=>{
   node.addEventListener(kind,fn,opts);
   return ()=>node.removeEventListener(kind,fn,opts);
  };
  const tracked=(node,kind,fn,opts)=>off.push(on(node,kind,fn,opts));
  let dead=false,stopWriter=null,claimed=false,cancelGate=null,cueTick=null,KaiPrompt;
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
   KaiPrompt.visibility();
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
   KaiPrompt.leave();
   if(options.disposeCue)options.disposeCue();
   if(stopWriter)stopWriter();
   for(const remove of off.splice(0))remove();
   root.textContent='';root.classList.remove('wh-kai');
  }
  const media=options.prepareCue;
  const native=typeof TouchEvent==='function'&&navigator.maxTouchPoints>0;
  tracked(doc,'visibilitychange',visibility);
  if(native)tracked(doc,'touchstart',event=>{
   if(event.touches.length!==1)for(const reset of resets)reset();
  },{capture:true,passive:true});
  if(doc.defaultView)tracked(doc.defaultView,'pagehide',close);
 const stage=el('stage');
 const panel=el('kai-prompts'), replay=el('kai-replay'),
   help=el('kai-text-help'), answer=el('kai-text-answer');

 const guide=KaiFlow.createGuide({prepare:media,eligible:()=>!hidden()&&!(options.muted&&options.muted()),publish:view=>{
   stage.dataset.guideOwner=view.owner||'';
   stage.dataset.guideStatus=view.status;
   replay.hidden=!view.canReplay;
   help.hidden=view.owner!=='quiz';
   answer.hidden=!view.text;
   answer.textContent=view.text?'文字提示：开。':'';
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
 KaiPrompt=Object.freeze({
  enter(owner,callback){onQuiz=owner==='quiz'?callback:null;guide.enter(owner);},
  leave(){onQuiz=null;guide.clear();},
  action,
  visibility(){sample=performance.now();if(hidden())guide.pause();}
 });
 const claim=el('kai-finish');
 action(claim,()=>{
  if(claimed||stage.dataset.phase!=='local-complete'||stage.dataset.written!=='4'||typeof options.onComplete!=='function')return;
  claimed=true;
  if(options.onComplete()===false)claimed=false;
 });
/* Trusted taps for this standalone preview's SVG controls, separate from tracing. */
const KaiTap=(()=>{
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

/* A separate paper writing task, distinct from both cave-gate tracing surfaces. */
const KaiWriting=(()=>{
 'use strict';
 // R2 paper stroke geometry, NOT the cave SVG's larger stone/white trace guides.
 const source=[
  [[444,149],[482,145],[539,136]],                     // Q
  [[385,236],[442,246],[496,233],[550,220],[578,229]], // Q and reflected T
  [[444,186],[448,223],[442,287],[401,323]],           // C
  [[517,164],[514,216],[516,274],[514,344]]            // C
 ];
 const names=['第一横','第二横','撇','竖'];
 function subdivide(points,steps){
  return Array.from({length:steps+1},(_,i)=>{
   const t=i/steps,u=1-t;
   const w=points.length===3?[u*u,2*u*t,t*t]:[u*u*u,3*u*u*t,3*u*t*t,t*t*t];
   return [0,1].map(axis=>points.reduce((sum,p,j)=>sum+p[axis]*w[j],0));
  });
 }
 // At meaningful arc waypoints the shared validator follows the same in-order geometry.
 const traced=[subdivide(source[0],2),
  subdivide(source[1].slice(0,3),2).concat(subdivide(source[1].slice(2),2).slice(1)),
  subdivide(source[2],3),subdivide(source[3],4)];
 const strokes=traced.map(line=>line.map(([x,y])=>[
   Math.round((x-317)*3500/325)/10,Math.round((y-58)*3100/332)/10
 ]));
 const mat=`<rect width="960" height="450" fill="#e5a0b0"/><ellipse cx="474" cy="401" rx="520" ry="105" fill="#edb7c1"/>
   <path d="M124 325q28-83 57-22 17-44 46 7l19 35h-126z" fill="#d78da2"/><ellipse cx="166" cy="359" rx="27" ry="16" fill="#9ab4de"/>
   <path d="M728 380q5-56 49-53 40 1 43 50z" fill="#afd2a7"/><g fill="#88b8bc"><circle cx="748" cy="344" r="6"/><circle cx="770" cy="332" r="5"/><circle cx="801" cy="347" r="5"/></g>`;
 const star=(x,y,s,color)=>`<use xlink:href="#star" transform="translate(${x} ${y}) scale(${s})" fill="${color}"/>`;
 const friend=(x,y,s,c,i)=>`<g data-kai-friend="${i}" transform="translate(${x} ${y}) scale(${s})">
   <path d="M-51-2q3-66 44-63 49-13 59 58 7 28-21 34h-62q-25-3-20-29" fill="${c}"/><path d="m-20-58-8-22m48 22 8-22" stroke="${c}" stroke-width="9" stroke-linecap="round"/>
   <ellipse cy="9" rx="22" ry="15" fill="#fff1cb" opacity=".8"/><ellipse cy="-36" rx="16" ry="12" fill="#fffaf0"/><circle cy="-36" r="5" fill="#61506c"/><path d="M-8-21q8 11 16 0" fill="#885771"/></g>`;
 const stars=`<g id="kai-writing-stars" aria-label="写完四笔后的小伙伴和彩星">
   ${friend(162,290,1.02,'#ec9382',0)}${friend(250,349,.72,'#9cc372',1)}
   ${friend(706,349,.76,'#8f9fde',2)}${friend(799,293,1,'#e5c76a',3)}
   ${[[135,126,.86],[247,163,.65],[177,221,.57],[719,144,.72],[815,116,.97],[791,217,.67]].map(([x,y,s],i)=>star(x,y,s,['#ffe28e','#f7a8a6','#a8d7e8'][i%3])).join('')}</g>`;
 const train=`<g id="kai-local-train" role="img" aria-label="星星小火车，本地画面">
  <g transform="translate(480 206)"><ellipse cy="85" rx="166" ry="26" fill="#e1eaf2"/><path d="M-127 51v-75q0-12 12-12h25v-36h29v33h29q8-30 47-29l20 6 6 100v15z" fill="#ee835d" stroke="#da654e" stroke-width="6"/><rect x="-15" y="-62" width="49" height="56" rx="11" fill="#6ba6c8" stroke="#ffe0a2" stroke-width="6"/>
   <path d="M55-8h88l-8 64H64z" fill="#bd92d2" stroke="#a677bd" stroke-width="6"/><path d="M56-10h87" stroke="#f4bddc" stroke-width="16" stroke-linecap="round"/>
   <g fill="#6686b6" stroke="#4d6e99" stroke-width="5"><circle cx="-98" cy="67" r="20"/><circle cx="-5" cy="62" r="27"/><circle cx="85" cy="66" r="15"/><circle cx="129" cy="63" r="15"/></g>
   ${star(99,-15,.82,'#ffe79a')}</g></g>`;
 const complete=`<g id="kai-local-complete" role="img" aria-label="开字四笔写完">
  <rect x="326" y="74" width="308" height="260" rx="32" fill="#fff5df" stroke="#f8d8c6" stroke-width="5"/>
  ${star(480,118,.96,'#efbc6f')}
  <text x="480" y="232" text-anchor="middle" fill="#76534d" font-size="93" font-weight="bold">开</text>
  <text x="480" y="289" text-anchor="middle" fill="#74514d" font-size="23">四笔写完啦</text>
  <text x="480" y="374" text-anchor="middle" fill="#694c4c" font-size="24">四笔已完成</text></g>`;
 function mount(later){
  const scene=el('writing-scene'),stage=el('stage'),overlay=el('writing-overlay');
  let completed=false;
  function set(phase,label){stage.dataset.phase=phase;el('status').textContent=label;}
  function finish(){
   if(completed)return;
   completed=true;stage.dataset.written='4';KaiPrompt.leave();
   overlay.querySelector('#demo').hidden=true;
   append(scene,stars);
   set('writing-stars','「开」的四笔都写好了。');
   later(()=>{
    stopWriter();stopWriter=null;overlay.hidden=true;
    paint(scene,mat+train);set('writing-train','小火车驶过，预览动画。');
    later(()=>{
     paint(scene,mat+complete);
     set('local-complete','「开」的四笔都写好了。点完成回到地图。');
     el('kai-finish').hidden=false;
    },1930);
   },1130);
  }
  el('practice').setAttribute('display','none');
  stage.dataset.section='writing';stage.dataset.written='0';
  el('scene').setAttribute('aria-label','开 · 粉色田字板描红场景');el('stage-heading').textContent='写 · 四笔描红';
  scene.removeAttribute('display');paint(scene,mat);overlay.hidden=false;
  set('writing','在田字格按顺序描写「开」的四笔。');
  stopWriter=WordHarborWriting.mount(overlay,'开',strokes,names,finish,{hidden,feedback:valid=>{
   if(valid&&overlay.dataset.stroke==='0')KaiPrompt.leave();
  }});
  for(const name of ['pointerdown','pointermove','pointerup','touchstart','touchmove','touchend']){
   tracked(overlay,name,e=>{if(!e.isTrusted||hidden())e.stopImmediatePropagation();},true);
  }
  KaiPrompt.enter('writing');
 }
 return {mount};
})();

/* Standalone Kai toy-window exercise. No audio or persisted rewards. */
const KaiPractice=(()=>{
 'use strict';
 const txt=(x,y,v,s=28,color='#815124')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${s}">${v}</text>`;
 const rr=(x,y,w,h,r,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
 const questions=KaiFlow.questions;
 const speaker='<g pointer-events="none" transform="translate(207 122)" aria-hidden="true"><path d="M-25-10h12l13-10v40l-13-10h-12z" fill="#496d97"/><path d="M7-10q10 10 0 20m7-27q18 17 0 34" fill="none" stroke="#496d97" stroke-width="3" stroke-linecap="round"/></g>';
 function robot(firing){
   return '<g id="practice-robot" transform="translate(506 233)"><ellipse cy="115" rx="122" ry="22" fill="#6a8280" opacity=".35"/><path d="M-73 45Q-147 47-153 '+(firing?'5':'107')+'m227-62q71 10 87 '+(firing?'-40':'62')+'" fill="none" stroke="#bbc5c7" stroke-width="19" stroke-linecap="round"/>'+
   '<g fill="#4a88cb"><circle cx="-153" cy="'+(firing?5:107)+'" r="19"/><circle cx="161" cy="'+(firing?5:107)+'" r="19"/></g><path d="M-20-128 45-170 12-187" fill="none" stroke="#c58d68" stroke-width="6"/><circle cx="45" cy="-170" r="7" fill="#ffdf77"/><circle cx="12" cy="-187" r="7" fill="#ffdf77"/>'+
   '<rect x="-78" y="-150" width="156" height="151" rx="24" fill="#f5d365" stroke="#c7a355" stroke-width="5"/><path d="M-83-146h160l26 20v16H-83z" fill="#6288c4" stroke="#426791" stroke-width="5"/><rect x="69" y="-86" width="23" height="53" rx="8" fill="#5c8bbd"/>'+
   '<circle cx="-42" cy="-82" r="17" fill="#fff7e2" stroke="#d47c58" stroke-width="4"/><circle cx="12" cy="-82" r="17" fill="#fff7e2" stroke="#d47c58" stroke-width="4"/><circle cx="-46" cy="-81" r="9" fill="#635260"/><circle cx="9" cy="-81" r="9" fill="#635260"/>'+
   '<rect id="practice-mouth" x="-54" y="-47" width="87" height="'+(firing?42:19)+'" rx="8" fill="#e8865d"/>'+
   (firing?'<rect x="-44" y="-35" width="67" height="21" rx="4" fill="#475371"/>':'<path d="M-42-37h62" stroke="#a65348" stroke-width="3"/>')+
   '<rect x="-86" y="5" width="176" height="103" rx="16" fill="#7fae6b"/><rect x="-71" y="22" width="139" height="72" rx="9" fill="#46958d" stroke="#b0d7a1" stroke-width="5"/><path d="m-33 23-27 70m59-70-29 70m68-70L9 93" stroke="#bde3cd" opacity=".38" stroke-width="10"/><circle cx="-43" cy="77" r="13" fill="#a1b8dc"/><rect x="-12" y="60" width="24" height="25" rx="5" fill="#f1cf82"/><circle cx="43" cy="72" r="13" fill="#b4d6ca"/></g>';
 }
 function toy(type){
   if(type==='blue')return '<g transform="rotate(13)"><rect x="-36" y="-13" width="64" height="30" rx="15" fill="#67bdd0" stroke="#446e9e" stroke-width="5"/><rect x="-22" y="-26" width="32" height="20" rx="7" fill="#e5b35d"/><path d="M-10 11q0 26 19 30l7-21z" fill="#efcb68"/></g>';
   const bear=type==='bear',color=bear?'#dca95e':'#f6d467';
   return '<circle cx="-22" cy="-26" r="14" fill="'+color+'"/><circle cx="22" cy="-26" r="14" fill="'+color+'"/><ellipse cy="21" rx="25" ry="26" fill="'+color+'"/><ellipse cy="-5" rx="31" ry="28" fill="'+color+'"/><ellipse cy="10" rx="15" ry="11" fill="#ffecb6"/><circle cx="-11" cy="-8" r="3" fill="#5f5065"/><circle cx="11" cy="-8" r="3" fill="#5f5065"/><path d="M-6 3q6 8 12 0" fill="none" stroke="#866167" stroke-width="4"/>';
 }
 const landscape='<rect width="960" height="450" fill="#a6dbef"/>'+'<path d="M0 285h960v165H0z" fill="#f3d9aa"/><path d="M0 268q129-31 272 0L0 331m960-66q-105-24-258 14l258 34" fill="#99c895"/><g fill="#b5dca8"><ellipse cx="811" cy="188" rx="72" ry="28"/><ellipse cx="688" cy="174" rx="63" ry="23"/><circle cx="223" cy="189" r="38"/></g><path d="M110 245v-46h74v46z" fill="#f6bf7d"/><path d="m89 203 58-54 68 54z" fill="#ee9c76"/><path d="M9 262l61-77 66 77z" fill="#e5f6ef"/><path d="m16 253 54-66 16 66z" fill="#85b5d3"/><path d="M786 256v-52m-77 40v-62m121 95v-64" stroke="#a2a082" stroke-width="7"/>';
 const cue=(q,i)=>`<g id="practice-cue">${rr(121,89,177,i===0?122:96,16,'#e4f6fb')}
   ${i===0?speaker+txt(208,172,q.prompt,29,'#3b5f80'):txt(209,153,q.prompt,37,'#3b5f80')}</g>`;
 function showcase(from,moving=false){
  return `<g id="practice-showcase">${questions.slice(from).map((q,i)=>`<g data-window-toy="${q.toy}" aria-label="${q.label}" transform="translate(${465+(i+from)*39} 286) scale(.43)">
   <rect x="-42" y="-58" width="79" height="110" rx="9" fill="#d2eadb"/>
   <g class="${moving?'practice-window-jump':''}">${toy(q.toy)}</g></g>`).join('')}</g>`;
 }
 const confetti=()=>`<g id="practice-confetti" aria-hidden="true">${Array.from({length:22},(_,i)=>{
  const x=113+(i*137)%739,y=65+(i*49)%266,color=['#efaa64','#e58aaa','#88bfd3','#91bc73'][i%4];
  return `<rect x="${x}" y="${y}" width="7" height="12" rx="2" fill="${color}" transform="rotate(${i*31},${x},${y})"/>`;
 }).join('')}</g>`;
 function mount(later){
  const scene=el('practice'),stage=el('stage'),svg=el('scene');
  el('reading').setAttribute('display','none');
  scene.removeAttribute('display');
  stage.dataset.section='practice';
  el('stage-heading').textContent='练 · 机器人玩具橱窗';
  svg.setAttribute('aria-label','开 · 机器人玩具练习');
  let done=0,cleanups=[];
  function render(phase,i,art,label){
   cleanups.forEach(fn=>fn());cleanups=[];
   Object.assign(stage.dataset,{phase,question:String(i),toys:String(done)});
   el('status').textContent=label;
   paint(scene,landscape+art);
  }
  function question(i){
   const q=questions[i],tiles=q.options.map((c,j)=>{
    const x=284+j*112;
    return `<g data-toy-choice="${j}" role="button" aria-label="${c}" tabindex="0">${rr(x,341,82,78,13,'#e1fcf4')}${txt(x+41,393,c,40,'#35637b')}</g>`;
   }).join('');
   render('practice-question',i,robot(false)+showcase(i)+cue(q,i)+tiles,
    '第'+(i+1)+'题：'+q.prompt+(i===0?'。如听不到，可主动打开文字提示。':''));
   let cueEpoch=0;
   function ready(enabled){
    if(!enabled)cueEpoch++;
    stage.dataset.answerReady=String(enabled);
    for(const node of scene.querySelectorAll('[data-toy-choice]')){
     node.setAttribute('aria-disabled',String(!enabled));node.setAttribute('tabindex',enabled?'0':'-1');
    }
   }
   ready(i!==0);
   Array.from(scene.querySelectorAll('[data-toy-choice]')).forEach((el,j)=>{
    const active=()=>stage.dataset.phase==='practice-question'&&stage.dataset.question===String(i)&&stage.dataset.answerReady==='true';
    cleanups.push(KaiTap.bind(svg,el,[284+j*112,341,82,78],active,()=>{
     if(active()&&j===q.hit)reward(i);
    },()=>cueEpoch));
   });
   if(i===0)KaiPrompt.enter('quiz',ready);
  }
  function reward(i){
   KaiPrompt.leave();stage.dataset.answerReady='false';
   const q=questions[i],word=rr(121,89,177,96,16,'#e4f6fb')+txt(209,153,q.word,37,'#3b5f80');
   done++;
   render('practice-picked',i,robot(true)+showcase(i,true)+word,'选成「'+q.word+'」。');
   later(()=>{
    render('practice-prize',i,robot(false)+showcase(i+1)+word+
     `<g id="practice-prize" role="img" aria-label="${q.label}" data-toy="${q.toy}">
      <g transform="translate(290 257)">${Array.from({length:10},(_,i)=>`<path d="m-4-34 8 0 9-35h-26z" fill="#fff4b6" opacity=".77" transform="rotate(${36*i})"/>`).join('')}</g>
      <g class="practice-toy-away">${toy(q.toy)}</g></g>`,'机器人送出：'+q.label+'。');
    later(()=>{
     if(i<questions.length-1){question(i+1);return;}
     render('practice-complete',i,robot(false)+showcase(3)+confetti()+
      rr(100,109,245,80,16,'#e4f6fb')+txt(222,160,'三个玩具都送出了',27,'#396477'),'玩具练习完成，接着写「开」。');
     later(()=>KaiWriting.mount(later),1960);
    },1910);
   },780);
  }
  question(0);
 }
 return {mount};
})();

/* Silent visual opener: no recognition, device APIs, or result state. */
const KaiRead=(()=>{
 'use strict';
 const art='<rect width="960" height="450" fill="#a4d8ec"/>'+'<path d="M0 228h960v222H0z" fill="#9ac777"/><path d="M749 196h100l111 202v52H429z" fill="#788594"/><path d="m751 196-325 252m423-253 111 203" fill="none" stroke="#f1ecdb" stroke-width="8"/>'+
   '<g transform="translate(543 138)"><path d="M0 131V6m0 65 67-52" stroke="#ae784c" stroke-width="28" stroke-linecap="round"/><ellipse cy="-19" rx="96" ry="63" fill="#71ad58"/><circle cx="69" cy="18" r="55" fill="#87c363"/></g><path d="M808 161v-76h88v81z" fill="#fff1b7"/><path d="M784 100l65-71 74 71z" fill="#e99578"/>'+
   '<path d="M12 72h447v264L33 407 0 298z" fill="#ffedba"/><path d="M0 339l322-53v41L23 420 0 407z" fill="#caa17b"/><path id="read-red-roof" d="M0 74V0h453l54 74z" fill="#e58574"/><path d="M0 70h500M100 8v55m65-55v55m67-56v55m65-55v55m67-55v55" stroke="#c76a5e" stroke-width="5"/>'+
   '<path d="M317 135h98v138h-98Z" fill="#d2c49b" stroke="#fff9db" stroke-width="10"/><path d="M363 143v122m-42-66h91" stroke="#fff9db" stroke-width="7"/><path d="M321 284h105l71 73h-111z" fill="#cd9b72"/><path d="M341 306h100m-87 16h101m-87 16h101" stroke="#eec49c" stroke-width="5"/>'+
   '<path d="M142 165h156v126H142z" stroke="#fff5da" stroke-width="12" fill="#527b82"/><path d="M147 171v114m145-114v114" stroke="#e6d9bb" stroke-width="16"/><g id="read-lion" transform="translate(216 232)"><path d="M-32-26q-14-10-19 9 2 11-2 16-2 19 15 23 0 20 20 19 18 18 28 1 18 6 25-12 23-5 17-28 9-16-8-24 1-14-19-15-13-10-21 2-23-12-36 9z" fill="#e88758"/><circle r="33" fill="#f9c754"/><circle cx="-10" cy="-5" r="4" fill="#694955"/><circle cx="10" cy="-5" r="4" fill="#694955"/><path d="M-7 3q7 13 14 0" stroke="#855166" stroke-width="4" fill="none"/></g>'+
   '<g id="read-hearts" role="img" aria-label="三颗静态爱心" fill="#f3868a" transform="translate(755 42)"><path id="heart" d="M0 16C-31-3-15-22 0-9 15-22 31-3 0 16z"/><use xlink:href="#heart" x="35"/><use xlink:href="#heart" x="70"/></g>';
 function mount(afterRead){
  const scene=el('reading');
  el('recognition').setAttribute('display','none');
  scene.removeAttribute('display');
  el('stage').dataset.section='reading';
  el('stage').dataset.phase='read-opening';
  el('scene').setAttribute('aria-label','开 · 红屋顶和白窗板，小狮子从窗里探头');
  el('stage-heading').textContent='读 · 小狮子的窗';
  el('status').textContent='只展示画面，不录音、不判音。';
  paint(scene,art);
  const next=el('kai-read-next');next.hidden=false;
  KaiPrompt.action(next,()=>{
   if(el('stage').dataset.phase!=='read-opening')return;
   next.hidden=true;afterRead();
  });
 }
 return {mount};
})();

/* The pink wooden-door recognition scene is not the cave tracing surface. */
const KaiRecognition=(()=>{
 'use strict';
 const carrot=(x,y,s,a)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')"><path d="M-5-8q-8-16-13-13 2 14 9 18m10-1q8-11 13-9 1 8-10 14" stroke="#74a965" stroke-width="5" fill="none"/><path d="M-10 1Q-19 20 1 42Q22 20 12 3 2-4-10 1" fill="#ed873a"/><path d="M-6 10l10 5m-6 6 8 3" stroke="#edb65f" stroke-width="3"/></g>';
 function rabbit(x,y,s){
   return '<g id="rec-rabbit" transform="translate('+x+' '+y+') scale('+s+')"><ellipse cy="41" rx="33" ry="7" fill="#b7889d" opacity=".48"/><ellipse cy="17" rx="25" ry="30" fill="#a88ac7"/><path d="M-18-32q-23-61-4-61 11 0 18 57m7-3q-1-63 12-61 15 1 3 66" fill="#8de0e0" stroke="#69b5c9" stroke-width="3"/><path d="M-19-60-23-81m33 19 6-25" stroke="#f6b4c9" stroke-width="5" stroke-linecap="round"/><ellipse cy="-19" rx="38" ry="34" fill="#8de0e0"/><ellipse cy="-8" rx="29" ry="20" fill="#e1fff6"/><ellipse cx="-13" cy="-24" rx="5" ry="8" fill="#43485e"/><ellipse cx="13" cy="-24" rx="5" ry="8" fill="#43485e"/><ellipse cy="-8" rx="6" ry="5" fill="#d77d94"/><path d="M-11 2q11 13 22 0" fill="#905b67"/>'+carrot(8,10,.64,-43)+'</g>';
 }
 function fence(x,y){
   return '<g transform="translate('+x+' '+y+')"><path d="M0 50l82-10" stroke="#b87752" stroke-width="11"/><path d="M0 62l-8-59L5-12l15 11 1 61m20-1 1-51L56-4 68 8l-1 52m17-1-4-71L93-24 104-9 99 59" stroke="#e8a96a" stroke-width="9" stroke-linejoin="round" fill="none"/><path d="M0 61q-14-19 4-17 13 18 16 15 5-27 14-20 1 18-14 23" fill="#9ab96e"/></g>';
 }
 function door(x,y,s,open,latches,wobble=false,opening=false){
   const frame='<path d="M-133-91l15-40h234l17 40z" fill="#f3a55d" stroke="#d77d46" stroke-width="6" stroke-linejoin="round"/><path d="M-135-91h271M-101-130h202m-58 4 5 30m-98-30-4 30m-49-32-7 32m214-32 8 32" stroke="#db7a43" stroke-width="5" stroke-linecap="round"/><path d="M-118-80v205m236-205v205m-238 0h238" stroke="#cf8349" stroke-width="15" stroke-linecap="round"/>';
   const panel=(m)=>'<g transform="translate('+m+' 0)"><rect width="107" y="-80" height="199" rx="5" fill="#ffcc74" stroke="#e49a52" stroke-width="3"/><path d="M22-79v198m22-198v198m22-198v198m22-198v198" stroke="#edb35f" stroke-width="2"/><rect x="'+(m<0?86:8)+'" y="12" width="13" height="40" rx="4" fill="#e68c45" stroke="#b86d3e" stroke-width="3"/></g>';
   const sliding=opening?'<g class="rec-panel-left">'+panel(-110)+'</g><g class="rec-panel-right">'+panel(4)+'</g>':'';
   const gate=open?'<path d="M-110-80l32 19v166l-32 14zm220 0-32 19v166l32 14z" fill="#f9ba63" stroke="#e6a152" stroke-width="3"/>'+sliding:panel(-110)+panel(4);
   const bolts=latches?'<g id="rec-bolts" class="'+(wobble?'rec-wiggle':'')+'"><path d="M-47-19h91M-54 21h109M-24-23v89m48-89v89" stroke="#d9823b" stroke-width="13" stroke-linecap="round"/><path d="M-46-22h90M-54 17h106" stroke="#f3ad56" stroke-width="4" stroke-linecap="round"/></g>':'';
   return '<g id="rec-wood" data-open="'+String(open)+'" transform="translate('+x+' '+y+') scale('+s+')">'+fence(-237,49)+fence(150,48)+gate+frame+bolts+'</g>';
 }
 const txt=(x,y,v,s=28,color='#815124')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${s}">${v}</text>`;
 const card=(x,y,w,h,word,size)=>`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="15" fill="#fffdf0"/>${txt(x+w/2,y+h*.68,word,size)}</g>`;
 const cards=(n)=>`<g id="rec-cards">${[
  card(220,76,108,100,'开',66),card(135,192,125,59,'开门',32),
  card(275,192,125,59,'开心',32),card(113,273,289,56,'小兔子开心极了。',27)
 ].slice(0,n).join('')}</g>`;
 const pink='<rect width="960" height="450" fill="#efb8b8"/><ellipse cx="473" cy="400" rx="485" ry="101" fill="#f3c7c3"/>';
 const hint='<g pointer-events="none" transform="translate(513 267)" aria-hidden="true"><circle class="rec-mark" cx="-28" cy="-23" r="50" stroke="#fff1d2" fill="none" stroke-width="5"/><path d="M37 24l-20-18q-13-2-10 8l17 16q-12 5-7 12l16 11q21 7 29-8l5-13q4-9-6-13q-4-6-10-3z" fill="#fffaf0" stroke="#d6e5d6" stroke-width="3"/></g>';
 const confetti=()=>`<g id="rec-confetti" aria-hidden="true">${Array.from({length:18},(_,i)=>{
  const x=440+(i*137)%439,y=69+(i*49)%255,color=['#efaa64','#e58aaa','#88bfd3','#91bc73'][i%4];
  return `<rect x="${x}" y="${y}" width="7" height="12" rx="2" fill="${color}" transform="rotate(${i*31},${x},${y})"/>`;
 }).join('')}</g>`;
 function mount(later){
  const stage=el('stage'),svg=el('scene'),layer=el('recognition');
  const range=[402,185,158,130];
  el('learn-scene').setAttribute('display','none');
  layer.removeAttribute('display');
  svg.removeAttribute('aria-hidden');svg.setAttribute('aria-label','开 · 木门和兔子的认字场景');
  stage.dataset.section='recognition';
  el('stage-heading').textContent='认 · 开门';
  let cleanup=()=>{};
  function set(phase,label,markup){
   cleanup();cleanup=()=>{};
   stage.dataset.phase=phase;el('status').textContent=label;
   paint(layer,pink+markup);
  }
  function finish(){
   set('rec-complete','小兔子开心极了。',door(635,201,.88,true,false)+
    rabbit(635,283,.86)+carrot(580,301,.72,-20)+carrot(671,315,.81,33)+carrot(706,326,.54,41)+cards(4)+confetti());
   later(()=>KaiRead.mount(()=>KaiPractice.mount(later)),2280);
  }
  function showBunny(){
   set('rec-bunny','木门开了，小兔子抱着胡萝卜出来。',door(635,201,.88,true,false,false,true)+
    `<g class="rec-bunny-in">${rabbit(635,283,.86)}</g>`+cards(3));
   later(finish,1670);
  }
  function unlatch(){
   set('rec-unlatch','门闩移开了，开门。',door(635,201,.88,false,false)+cards(2));
   later(showBunny,730);
  }
  function start(){
   if(stage.dataset.phase!=='rec-latch')return;
   KaiPrompt.leave();
   set('rec-jiggle','这一段门闩像「开」。',door(635,201,.88,false,true,true)+cards(1));
   later(unlatch,980);
  }
  const id='rec-latch-button';
  const [x,y,w,h]=range;
  set('rec-latch','点一下像「开」的门闩。',door(480,226,1.16,false,true)+
   `<g id="${id}" role="button" aria-label="点木门门闩" tabindex="0"><rect class="latch-hit" x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="transparent"/></g>`+hint);
  cleanup=KaiTap.bind(svg,el(id),range,()=>stage.dataset.phase==='rec-latch',start);
  KaiPrompt.enter('latch');
 }
 return {mount};
})();

/* Development two-gate preview. Shared geometry; this SVG owns its in-world presentation. */
(()=>{
 'use strict';
 const svg=el('scene'),draw=el('draw'),status=el('status');
 const {traceState,tracePoint,tracePass}=WordHarborWriting;
 const NS='http://www.w3.org/2000/svg';
 const names=KaiFlow.names, progression=KaiFlow.doors();
 const guides=names.map((name,i)=>{
  const path=el('stroke'+(i+1)),length=path.getTotalLength(),samples=[],along=[];
  // Shared validator uses meaningful ordered waypoints. Straight strokes use their two endpoints.
  const pieces=i===2?Math.ceil(length/62):1;
  for(let j=0;j<=pieces;j++){
   const p=path.getPointAtLength(j*length/pieces);
   samples.push([p.x,p.y]);along.push(j*length/pieces);
  }
  return {name,path,length,samples,along};
 });
 const show=(el,on)=>el.setAttribute('visibility',on?'visible':'hidden');
 const display=(el,on)=>{if(on)el.removeAttribute('display');else el.setAttribute('display','none');};
 const pos=(el,[x,y])=>{el.setAttribute('cx',x);el.setAttribute('cy',y);};
 let phase='intro',index=0,total=0,door=1,gesture=null;
 function setPhase(next,label){
  phase=next;stage.dataset.phase=next;status.textContent=label;
 }
 function hint(text){
  if(phase!=='trace'||index===guides.length)return;
  const g=guides[index];pos(el('hint'),g.samples[0]);show(el('hint'),true);
  status.textContent=(door===1?'石门':'白板')+'：'+text+g.name+'。';
 }
 function reset(){
  gesture=null;show(el('contact'),false);show(el('live'),false);
 }
 function cancel(){
  if(!gesture)return;
  reset();hint('沿亮点再描');
 }
 function at(t){
  const pt=svg.createSVGPoint();pt.x=t.clientX;pt.y=t.clientY;
  const v=pt.matrixTransform(svg.getScreenCTM().inverse());
  return [v.x,v.y];
 }
 function projected(g,p){
  let best=Infinity,at=0;
  for(let i=1;i<g.samples.length;i++){
   const a=g.samples[i-1],b=g.samples[i],dx=b[0]-a[0],dy=b[1]-a[1];
   const u=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));
   const d=Math.hypot(p[0]-a[0]-u*dx,p[1]-a[1]-u*dy);
   if(d<best){best=d;at=g.along[i-1]+u*(g.along[i]-g.along[i-1]);}
  }
  return at;
 }
 const inputId=t=>typeof t.identifier==='number'?'touch:'+t.identifier:'pointer:'+t.pointerId;
 function begin(e,t){
  if(!e.isTrusted||gesture||hidden()||phase!=='trace')return;
  const g=guides[index],p=at(t),state=traceState(g.samples);
  if(!tracePoint(state,p))return;
  gesture={id:inputId(t),state,max:0};
  if(e.cancelable)e.preventDefault();
  show(el('hint'),false);pos(el('contact'),p);show(el('contact'),true);
 }
 function move(t){
  if(!gesture||!t||gesture.id!==inputId(t))return;
  const p=at(t),g=guides[index];
  tracePoint(gesture.state,p);
  if(gesture.state.bad>7){cancel();return;}
  gesture.max=Math.max(gesture.max,projected(g,p));
  const live=el('live');
  live.setAttribute('d',g.path.getAttribute('d'));live.setAttribute('stroke-dasharray',gesture.max+' '+(g.length+36));
  show(live,gesture.max>0);pos(el('contact'),p);
 }
 function accepted(){
  const current=index;
  // Only a successful pass through the existing shared validator gets here.
  if(!progression.accept(door,current,true))return;
  if(current===0)KaiPrompt.leave();
  const ink=doc.createElementNS(NS,'path');
  ink.setAttribute('d',guides[current].path.getAttribute('d'));
  el('completed').appendChild(ink);({index,total}=progression.view());
  stage.dataset.strokes=String(index);stage.dataset.total=String(total);
  if(index<guides.length){hint('顺着亮点描');return;}
  show(el('hint'),false);setPhase('lit',door===1?'四笔亮起，石门要开了。':'白板上的四笔都亮了。');
  later(door===1?open:reveal,450);
 }
 function end(e,t){
  if(!gesture||!t||gesture.id!==inputId(t))return;
  if(e.cancelable)e.preventDefault();
  if(!e.isTrusted||hidden()){cancel();return;}
  move(t);
  if(!gesture)return;
  const good=tracePass(gesture.state);
  reset();
  if(good)accepted();else hint('沿亮点再描');
 }
 tracked(draw,'pointerdown',e=>{
  if((native&&e.pointerType==='touch')||!e.isPrimary||e.button!==0)return;
  begin(e,e);if(gesture)try{draw.setPointerCapture(e.pointerId);}catch(_){}
 });
 tracked(draw,'pointermove',move);
 tracked(draw,'pointerup',e=>end(e,e));
 for(const name of ['pointercancel','lostpointercapture']){
  tracked(draw,name,e=>{if(gesture&&gesture.id===inputId(e))cancel();});
 }
 if(native){
  const find=e=>Array.from(e.changedTouches).find(t=>gesture&&inputId(t)===gesture.id);
  tracked(svg,'touchstart',e=>{
   if(gesture&&e.touches.length!==1&&gesture.id.indexOf('touch:')===0)cancel();
  },{capture:true,passive:true});
  tracked(draw,'touchstart',e=>{if(e.touches.length===1)begin(e,e.changedTouches[0]);},{passive:false});
  tracked(draw,'touchmove',e=>move(find(e)),{passive:true});
  tracked(draw,'touchend',e=>end(e,find(e)),{passive:false});
  tracked(draw,'touchcancel',e=>{if(find(e))cancel();});
 }
 cancelGate=cancel;
 function open(){
  display(el('deep'),true);display(el('seam'),false);
  setPhase('opening','石门打开了，前面还有一扇白色门。');
  later(()=>{
   display(el('stoneGate'),false);display(el('progress'),false);
   setPhase('walk','小伙伴往洞里走，看到白色板上的「开」。');
   later(()=>{
    el('buddy').setAttribute('transform','translate(585 288) scale(.51)');
    setPhase('approach-board','里面的白板上也有一个蓝色的「开」。');
    later(beginWhite,860);
   },1290);
  },1090);
 }
 // The archive uses a second full four-stroke round. C verified visible touches on the
 // white panel, not the original's exact repeat count, tolerance, or timing.
 function beginWhite(){
  if(!progression.beginBoard())return;
  ({door,index}=progression.view());stage.dataset.door=String(door);stage.dataset.strokes=String(index);
  reset();el('completed').textContent='';
  el('progress').setAttribute('stroke','url(#'+prefix+'secondInk)');
  display(el('deep'),false);display(el('whiteGate'),true);display(el('progress'),true);
  el('buddy').setAttribute('transform','translate(701 387) scale(.83)');
  setPhase('trace','白板：顺着亮点描第一横。');hint('顺着亮点描');KaiPrompt.enter('board');
 }
 function buildStars(){
  const group=el('local-stars');
  const colors=['#ffc775','#efa4c3','#a0e3ef','#ffe9b0','#cfb8f5'];
  for(let i=0;i<15;i++){
   const star=doc.createElementNS(NS,'use');
   star.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href','#'+prefix+'star');
   star.setAttribute('transform','translate('+(58+(i*137)%847)+' '+(50+(i*91)%349)+') scale('+(0.44+(i%4)*.24)+')');
   star.setAttribute('fill',colors[i%colors.length]);group.appendChild(star);
  }
  display(group,true);
 }
 function reveal(){
  if(!progression.finish())return;
  display(el('treasure'),true);
  setPhase('reveal','白板退开，露出糖果洞里的玩具。');
  later(()=>{
   display(el('whiteGate'),false);display(el('progress'),false);
   setPhase('celebrate','糖果洞双门都打开了。');
   buildStars();
   later(()=>{
    setPhase('boundary','糖果洞双门打开了。接着认识「开」。');
    later(()=>KaiRecognition.mount(later),1400);
   },1270);
  },1130);
 }
 later(()=>{
  display(el('intro'),false);
  el('progress').setAttribute('stroke','url(#'+prefix+'firstInk)');
  setPhase('trace','石门：顺着亮点描第一横。');
  hint('顺着亮点描');KaiPrompt.enter('stone');
 },1120);
})();

  return Object.freeze({close,visibility});
 }
 return Object.freeze({mount});
})();
