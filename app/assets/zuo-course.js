/* 坐 scoped course. No map, storage, assessment or microphone dependencies. */
const ZuoCourseUi=(()=>{
 'use strict';
 let seq=0;
 function mount(root, options={}){
  if(!root || !root.ownerDocument)throw new TypeError('Zuo needs a host element');
  const doc=root.ownerDocument, prefix='zh-sit-'+(++seq)+'-';
  const markup=html=>html
   .replace(/\bid="([\w-]+)"/g,(_m,id)=>'id="'+prefix+id+'" data-zuo-id="'+id+'"')
   .replace(/(url\(\s*#|(?:xlink:)?href="#)([\w-]+)/g,(_m,ref,id)=>ref+prefix+id);
  root.classList.add('wh-zuo');
  root.innerHTML=markup(ZuoFrame);
  const by=id=>root.querySelector('[data-zuo-id="'+id+'"]');
  const hidden=()=>doc.hidden||!!(options.hidden&&options.hidden());
  let dead=false, writerCleanup=null, recCleanup=null, claimed=false, cueTimer=null, animation=null;
  const timers=new Set(), deferred=[], off=[], gestureResets=new Set();
  function later(fn,ms){
   const id=setTimeout(()=>{
    timers.delete(id);
    if(dead)return;
    if(hidden()){deferred.push(fn);return;}
    fn();
   },ms);
   timers.add(id);return id;
  }
  function on(el,event,fn,opts){
   el.addEventListener(event,fn,opts);
   off.push(()=>el.removeEventListener(event,fn,opts));
  }
  function renderBits(node,html){node.innerHTML=markup(html);}
  function appendBits(node,html){node.insertAdjacentHTML('beforeend',markup(html));}
  // A real WebView touch can arrive without a compatibility click. Use the
  // same cancel, single touch and distance rules for the HTML controls.
  function action(el,fn){
   const active=()=>!hidden()&&!dead&&!el.hidden&&!el.disabled;
   let finger=null;
   on(el,'click',e=>{if(e.isTrusted&&active())fn();});
   on(el,'touchstart',e=>{
    const t=e.changedTouches[0];
    finger=e.isTrusted&&active()&&t&&e.touches.length===1?{id:t.identifier,x:t.clientX,y:t.clientY}:null;
   },{passive:true});
   const moved=t=>Math.hypot(t.clientX-finger.x,t.clientY-finger.y)>13;
   on(el,'touchmove',e=>{
    if(!finger)return;
    const t=Array.from(e.changedTouches).find(touch=>touch.identifier===finger.id);
    if(e.touches.length!==1||t&&moved(t))finger=null;
   },{passive:true});
   on(el,'touchcancel',()=>{finger=null;});
   on(el,'touchend',e=>{
    if(!finger)return;
    const t=Array.from(e.changedTouches).find(touch=>touch.identifier===finger.id);
    if(!t)return;
    const inPlace=!moved(t)&&el.contains(doc.elementFromPoint(t.clientX,t.clientY));
    finger=null;
    if(!e.isTrusted||!active()||!inPlace||!e.cancelable)return;
    e.preventDefault();fn();
   },{passive:false});
  }
  const prepare=options.prepareCue;
  const canHear=()=>!hidden()&&!(options.muted&&options.muted());
  const noMotion=typeof options.reducedMotion==='boolean'?options.reducedMotion:
   !!(doc.defaultView&&doc.defaultView.matchMedia&&doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const primer=ZuoJumpPrimer.create({reduced:noMotion,publish:renderPrimer});
  const openingCue=ZuoCueWindow.create({prepare,eligible:canHear,publish:state=>{
   by('stage').dataset.openingCue=state;
   primer.signal(state);
  }});
  let quizHeard=false,quizOpen=false,quizReady=null;
  const syncQuiz=()=>{if(quizReady)quizReady(quizHeard||!by('text-answer').hidden);};
  const quizCue=ZuoCueWindow.create({prepare,eligible:canHear,publish:state=>{
   if(!quizOpen)return;
   by('stage').dataset.quizCue=state;
   if(state==='heard')quizHeard=true;
   syncQuiz();
  }});
  let guideKey=null;
  const guide=ZuoCueWindow.create({prepare,eligible:canHear,publish:status=>{
   if(guideKey)by('stage').dataset.guideState=status;
  }});
  function paintGuideReplay(){
   const opening=mode==='ready'&&(primer.view().phase==='waiting'||primer.view().phase==='heard');
   by('guide-replay').hidden=typeof prepare!=='function'||!opening&&!guideKey;
  }
  function clearGuide(){
   guide.clear();guideKey=null;
   delete by('stage').dataset.guideKey;delete by('stage').dataset.guideState;
   paintGuideReplay();
  }
  function showGuide(key,autoplay=true){
   clearGuide();guideKey=key;by('stage').dataset.guideKey=key;
   by('stage').dataset.guideState='idle';paintGuideReplay();
   if(autoplay)guide.request(key);
  }
  action(by('guide-replay'),()=>{
   if(mode==='ready'&&primer.replay(!hidden())){
    openingCue.request('zuo-jump-guide');return;
   }
   if(guideKey)guide.request(guideKey);
  });
  function closeQuiz(){
   quizOpen=false;quizReady=null;quizHeard=false;quizCue.clear();
   by('listen-controls').hidden=true;by('text-answer').hidden=true;by('text-answer').textContent='';
  }
  function listenQuiz(){
   if(!quizOpen)return;
   quizHeard=false;by('text-answer').hidden=true;by('text-answer').textContent='';syncQuiz();
   quizCue.request('zuo-han');
  }
  function openQuiz(availability){
   closeQuiz();quizOpen=true;quizReady=availability;by('listen-controls').hidden=false;
   by('listen').hidden=typeof prepare!=='function';
   listenQuiz();
  }
  action(by('text-help'),()=>{
   if(!quizOpen)return;
   quizCue.clear();
   const reveal=by('text-answer').hidden;by('text-answer').hidden=!reveal;
   by('text-answer').textContent=reveal?'文字提示：坐。':'';
   syncQuiz();
  });
  action(by('listen'),listenQuiz);
  let sampleAt=performance.now();
  if(typeof prepare==='function')cueTimer=setInterval(()=>{
   const now=performance.now(),delta=now-sampleAt;sampleAt=now;
   if(!hidden()){openingCue.tick(delta);guide.tick(delta);quizCue.tick(delta);}
  },100);
  function visibility(){
   if(dead)return;
   resetRunnerInput();sampleAt=performance.now();
   for(const reset of gestureResets)reset();
   if(hidden()){openingCue.interrupt();guide.interrupt();quizCue.interrupt();return;}
   const tasks=deferred.splice(0);for(const fn of tasks)if(!dead)fn();
  }
  function close(){
   if(dead)return;
   dead=true;
   if(animation!==null)cancelAnimationFrame(animation);
   if(cueTimer!==null)clearInterval(cueTimer);
   for(const id of timers)clearTimeout(id);
   timers.clear();deferred.length=0;primer.close();openingCue.clear();guide.clear();closeQuiz();
   if(options.disposeCue)options.disposeCue();
   if(recCleanup)recCleanup();
   gestureResets.clear();
   if(writerCleanup)writerCleanup();
   for(const fn of off.splice(0))fn();
   root.textContent='';root.classList.remove('wh-zuo');
  }
  on(doc,'visibilitychange',visibility);
/* Standalone Zuo writing uses the existing shared trainer without changing its validator. */
const ZuoWriting=(()=>{
 'use strict';
 // R3 drawing positions projected from the coral writing tray to the shared 350 × 310 writing grid.
 const source=[
  [[431,157],[421,187],[391,225]], [[422,191],[445,216]],
  [[541,151],[523,186],[501,226]], [[525,190],[551,216]],
  [[436,256],[481,253],[526,249]], [[479,122],[480,200],[481,300]],
  [[398,308],[470,303],[560,300]]
 ];
 const strokes=source.map(line=>line.map(([x,y])=>[
  Math.round((x-327)*3500/303)/10,Math.round((y-64)*3100/301)/10
 ]));
 const names=['撇','点','撇','点','横','竖','横'];
 const coral=`<rect width="960" height="432" fill="#efa19a"/><ellipse cx="451" cy="366" rx="371" ry="27" fill="#f6aca2"/>
  <path d="M145 354q-18-49 14-50q16 4 22 22q22-23 42-11q10 18-14 40z" fill="#cd828b"/>
  <path d="M752 362q-4-47 32-50q28-2 42 46z" fill="#94c2a2"/><circle cx="782" cy="328" r="4" fill="#9b94bc"/><circle cx="803" cy="340" r="4" fill="#9b94bc"/>`;
 const star=(x,y,s,color)=>`<use xlink:href="#star" transform="translate(${x} ${y}) scale(${s})" fill="${color}"/>`;
 const stars=`<g id="zuo-local-stars" role="img" aria-label="写完七笔后的本地彩星动画">
   ${[[152,119,1.58],[227,186,1.2],[132,264,.9],[730,99,1.37],[802,156,1.78],[827,248,1.1]]
    .map(([x,y,s],i)=>star(x,y,s,['#ffe19b','#fec5a4','#d4e5e6'][i%3])).join('')}
  </g>`;
 const complete=`<g id="zuo-local-complete" role="img" aria-label="坐字七笔完成">
  <rect x="326" y="74" width="308" height="260" rx="32" fill="#fff5df" stroke="#f8d8c6" stroke-width="5"/>
  ${star(480,118,1.28,'#efbc6f')}
  <text x="480" y="235" text-anchor="middle" fill="#705083" font-size="93" font-weight="bold">坐</text>
  <text x="480" y="289" text-anchor="middle" fill="#74514d" font-size="23">七笔写完啦</text>

 </g>`;
 function mount(later){
  const scene=by('writing-scene'),stage=by('stage'),overlay=by('writing-overlay');
  let completed=false;
  function set(phase,label){
   stage.dataset.phase=phase;
   by('status').textContent=label;
  }
  function finish(){
   if(completed)return;
   completed=true;stage.dataset.written='7';
   overlay.querySelector('#demo').hidden=true;
   appendBits(scene,stars);
   set('writing-reward','「坐」的七笔都写好了。');
   later(()=>{
    if(writerCleanup){writerCleanup();writerCleanup=null;}overlay.hidden=true;
    renderBits(scene,coral+complete);
    set('claim','「坐」七笔完成。请点完成按钮回到地图。');
    const button=by('finish');button.hidden=false;
    action(button,()=>{
     if(stage.dataset.phase!=='claim'||claimed)return;
     claimed=true;button.disabled=true;
     if(!options.onComplete){close();return;}
     if(options.onComplete()===false){
      claimed=false;button.disabled=false;button.textContent='保存失败，重试';
      by('status').textContent='还没保存「坐」，请重试。';
     }
    });
   },1820);
  }
  by('practice').setAttribute('display','none');
  stage.dataset.section='writing';stage.dataset.written='0';
  by('scene').setAttribute('aria-label','坐 · 珊瑚红描红场景');
  by('learn').textContent='写';by('lane-title').textContent='描七笔';
  scene.removeAttribute('display');renderBits(scene,coral);
  overlay.hidden=false;set('writing','在田字格按顺序描写「坐」。');
  writerCleanup=WordHarborWriting.mount(overlay,'坐',strokes,names,finish,{hidden});
 }
 return {mount};
})();

/* Standalone Zuo fruit-juice exercise. No listening input or progress writes. */
const ZuoPractice=(()=>{
 'use strict';
 const txt=(x,y,v,s=28,color='#815124')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${s}">${v}</text>`;
 const rr=(x,y,w,h,r,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
 const questions=[
  {options:['坐','站','片','多'],hit:0,prompt:'听音选字',word:'坐'},
  {options:['厂','白','只','坐'],hit:3,prompt:'？车',word:'坐车'},
  {options:['片','多','坐','鱼'],hit:2,prompt:'？下',word:'坐下'}
 ];
 const speaker='<g pointer-events="none" transform="translate(232 133)" aria-hidden="true"><path d="M-25-10h12l13-10v40l-13-10h-12z" fill="#4d7a94"/><path d="M7-10q10 10 0 20m7-27q18 17 0 34" fill="none" stroke="#4d7a94" stroke-width="3" stroke-linecap="round"/></g>';
 const quizbg=`<rect width="960" height="432" fill="#8bd3e6"/><path d="M0 230q97-135 259-12q88-38 208 36q110-73 199-77q125-126 295 7v249H0z" fill="#96c968"/>
 <path d="M0 298q332-30 460 5q235 15 500-50v179H0z" fill="#bad870"/>
 <g transform="translate(82 92)"><path d="M1 151V23q0-22 60-28h133q39 9 57 57l22 59v40Z" fill="#fff0cb"/><path d="M1 90q77-7 133 17q41 16 132-4l8 48H0Z" fill="#e89088"/><rect x="106" y="33" width="99" height="71" rx="6" fill="#605273"/><path d="M110 33h95l16 21H90Z" fill="#f1ae93"/><path d="m105 35 15 18m10-18 15 18m10-18 15 18m10-18 15 18" stroke="#fff5d6" stroke-width="7"/><path d="M102 108h123" stroke="#a9574c" stroke-width="12"/><circle cx="65" cy="150" r="18" fill="#534555"/><circle cx="223" cy="150" r="18" fill="#534555"/></g>
 <path d="M462 106Q373 88 377 45q19-19 34 8q18 18-18 33q-40 19-3 57l38 19" fill="none" stroke="#b76a9d" stroke-width="7"/>
 <path d="M441 106q8-56 79-58q66 4 79 58l-22 193H467z" fill="#d9f0e2" fill-opacity=".84" stroke="#e9b879" stroke-width="5"/>
 <path d="M455 151H586L568 281H472Z" fill="#efa64b"/><path d="M449 109H590" stroke="#d1849a" stroke-width="19" stroke-linecap="round"/>
 <path d="M479 291h85l23 72H457Z" fill="#e5a0ae"/><circle cx="558" cy="329" r="13" fill="#efc7c1"/><circle cx="488" cy="330" r="5" fill="#70ac84"/>
 <path d="M472 210q-27-4-38 12h-23" stroke="#d1798f" stroke-width="9" fill="none" stroke-linecap="round"/>
 <g transform="translate(759 294)"><path d="M-68-18Q0 64 68-18l-9-11H-57Z" fill="#79ac50"/><path d="M-63-22Q0 47 63-22Z" fill="#ec765e"/><g fill="#794750"><circle cx="-24" cy="-12" r="3"/><circle cx="0" cy="-7" r="3"/><circle cx="27" cy="-12" r="3"/></g><g fill="#8597ca"><circle cx="-52" cy="24" r="9"/><circle cx="-43" cy="19" r="7"/><circle cx="-35" cy="28" r="8"/></g><g fill="#e17d70"><circle cx="37" cy="20" r="14"/><circle cx="63" cy="21" r="12"/></g></g>`;
 function creature(drink,full){
   return `<g id="practice-creature" transform="translate(369 283)"><ellipse cy="42" rx="49" ry="8" fill="#81a253" opacity=".45"/><ellipse cy="0" rx="38" ry="43" fill="#85bc5a"/><ellipse cx="-4" cy="-34" rx="49" ry="36" fill="#9bcf6a"/><path d="M-42-55l-11-18 22 9m63 7 11-13-4 22" fill="#a97750"/><circle cx="-18" cy="-41" r="11" fill="#fff4dd"/><circle cx="11" cy="-43" r="11" fill="#fff4dd"/><circle cx="-14" cy="-41" r="5" fill="#604151"/><circle cx="15" cy="-43" r="5" fill="#604151"/><path d="M-13-27q12 11 28 0" fill="#604151"/><path d="M18 7q24-9 32-19M-18 35l-10 8m41-8 9 8" stroke="#70a455" stroke-width="10" fill="none" stroke-linecap="round"/>
   <g id="practice-cup" data-full="${full||drink?'yes':'no'}" transform="translate(${drink?10:43} ${drink?-34:-21}) rotate(${drink?-40:0})"><path d="M-11 0h24L9 29H-6Z" fill="#c7edce" stroke="#a3bf9e" stroke-width="2"/><path d="M-8 12H10L8 27H-5Z" fill="${full||drink?'#ec9e4e':'#d7f0d7'}"/></g></g>`;
 }
 const cue=(q,i)=>`<g id="practice-cue">${rr(128,101,207,i===0?122:92,16,'#e4faf3')}
  ${i===0?speaker+txt(232,185,q.prompt,28,'#396477'):txt(231,162,q.prompt,37,'#396477')}</g>`;
 const confetti=()=>`<g id="practice-confetti" aria-hidden="true">${Array.from({length:18},(_,i)=>{
  const x=136+(i*137)%703,y=84+(i*49)%226,color=['#efaa64','#e58aaa','#88bfd3','#91bc73'][i%4];
  return `<rect x="${x}" y="${y}" width="7" height="12" rx="2" fill="${color}" transform="rotate(${i*31},${x},${y})"/>`;
 }).join('')}</g>`;
 const lights=filled=>Array.from({length:5},(_,i)=>`<circle cx="${457+i*32}" cy="110" r="7" fill="${filled?'#b4e966':'#f9d377'}"/>`).join('');
 const machine=active=>quizbg+lights(active);
 function mount(bind,later){
  const scene=by('practice'),stage=by('stage'),svg=by('scene');
  by('reading').setAttribute('display','none');
  scene.removeAttribute('display');
  stage.dataset.section='practice';
  by('learn').textContent='练';by('lane-title').textContent='果汁车';
  svg.setAttribute('aria-label','坐 · 果汁车练习');
  let done=0, cleanups=[];
  function render(phase,i,art,label){
   cleanups.forEach(fn=>fn());cleanups=[];
   Object.assign(stage.dataset,{phase,question:String(i),cups:String(done)});
   by('status').textContent=label;
   renderBits(scene,art);
  }
  function question(i){
   const q=questions[i], tiles=q.options.map((c,j)=>{
    const x=269+j*117;
    return `<g data-juice-choice="${j}" role="button" aria-label="${c}" tabindex="0">${rr(x,340,83,73,14,'#e1fcf4')}${txt(x+41,390,c,37,'#35637b')}</g>`;
   }).join('');
   render('practice-question',i,machine(false)+creature(false,false)+cue(q,i)+tiles,
    '第'+(i+1)+'题：'+q.prompt+(i===0?'。如听不到，可主动点文字提示。':''));
   function ready(enabled){
    stage.dataset.answerReady=String(enabled);
    for(const node of scene.querySelectorAll('[data-juice-choice]')){
     node.setAttribute('aria-disabled',String(!enabled));node.setAttribute('tabindex',enabled?'0':'-1');
    }
   }
   ready(i!==0);
   Array.from(scene.querySelectorAll('[data-juice-choice]')).forEach((el,j)=>{
    const active=()=>stage.dataset.phase==='practice-question'&&stage.dataset.question===String(i)&&stage.dataset.answerReady==='true';
    cleanups.push(bind(svg,el,[269+j*117,340,83,73],active,()=>{
     if(active()&&j===q.hit)reward(i);
    }));
   });
   if(i===0)openQuiz(ready);
  }
  function reward(i){
   closeQuiz();
   const q=questions[i];done++;
   const wordCard=rr(128,101,207,92,16,'#e4faf3')+txt(231,162,q.word,37,'#396477');
   render('practice-juice',i,machine(true)+
    '<path id="practice-stream" d="M430 225q-9 16-17 42" stroke="#f1a94f" stroke-width="7" stroke-linecap="round" fill="none"/>'+
    creature(false,true)+wordCard,'「'+q.word+'」。果汁机亮灯出汁。');
   later(()=>{
    render('practice-sip',i,machine(false)+creature(true,true)+wordCard,'小伙伴举起橙色果汁。');
    later(()=>{
     if(i<questions.length-1){question(i+1);return;}
     render('practice-complete',i,machine(false)+creature(true,true)+confetti()+
      rr(128,101,228,92,16,'#e4faf3')+txt(242,151,'果汁做好啦',31,'#396477'),'果汁做好啦，接着写坐。');
     later(()=>ZuoWriting.mount(later),1960);
    },1170);
   },970);
  }
  question(0);
 }
 return {mount};
})();

/* Silent visual opener: no recording, score, or inferred reaction. */
const ZuoRead=(()=>{
 'use strict';
 const art=`<rect width="960" height="432" fill="#9cdee3"/><path d="M0 245q145-121 297 0q153-123 330 0q160-120 333-40v228H0z" fill="#7ec8ae"/><path d="M0 355q145-83 350 0l38 77H0zm960 0q-145-83-350 0l-38 77h388z" fill="#92c957"/><path d="M45 1q-11 60 41 54q40-4 56-55M808 1q18 63 58 48q13-9 12-50" fill="none" stroke="#4e8d55" stroke-width="7"/><path id="read-dome" d="M305 302q0-211 173-211q176 0 176 211z" fill="#f3e8b3" fill-opacity=".72" stroke="#f0c983" stroke-width="5"/><path d="M307 299h347l-6 39q-5 12-27 12H340q-20 0-25-16z" fill="#d29251"/><path id="read-wooden-soil" d="M478 111v185m-81-103h162M456 82h42" stroke="#c99052" stroke-width="23" stroke-linecap="round"/><path d="M476 20v58" stroke="#8e7c56" stroke-width="9"/><path d="M819 299q42-76 136-24l8 24z" fill="#f4bc45"/><path d="M890 302v80" stroke="#eba153" stroke-width="16"/>`;
 const kid=(x,i)=>'<g data-read-figure="'+i+'" transform="translate('+x+' 367)"><path d="M-24 0l20-48 24 48m-22-77v35m-12-19 27 9m2-18-27 16" stroke="#e9ad49" stroke-width="10" stroke-linecap="round" fill="none"/><circle cy="-88" r="15" fill="#fce2c4"/><path d="M-19-91q2-16 19-25q15 9 19 25z" fill="#d67d32"/><path d="M-31 0h12m37 0h12" stroke="#b37a96" stroke-width="9" stroke-linecap="round"/></g>';
 function mount(afterRead,later){
  const scene=by('reading');
  by('recognition').setAttribute('display','none');
  scene.removeAttribute('display');
  by('stage').dataset.section='reading';
  by('stage').dataset.phase='read-opening';
  by('scene').setAttribute('aria-label','坐 · 森林中的两个黄色人形、透明罩和木质土');
  by('learn').textContent='读';
  by('lane-title').textContent='只看画面';
  by('status').textContent='读关只展示画面，不录音、不判音。';
  renderBits(scene,art+kid(253,0)+kid(746,1)+
   '<text id="read-hearts" x="908" y="46" text-anchor="end" fill="#d65d6f" font-size="32" aria-label="三颗静态爱心">♥ ♥ ♥</text>');
  const next=by('continue-read');next.hidden=false;
  action(next,()=>{
   if(by('stage').dataset.phase!=='read-opening')return;
   next.hidden=true;afterRead();
  });
 }
 return {mount};
})();

/* Standalone Zuo recognition: one 土 tap and one car tap. No audio or progress writes. */
const ZuoRecognition=(()=>{
 'use strict';
 const txt=(x,y,v,s=28,color='#815124')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${s}">${v}</text>`;
 const use=(id,tx='')=>`<use xlink:href="#${id}" transform="${tx}"/>`;
 const cream='<rect width="960" height="432" fill="url(#paper)"/>';
 const worm=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-12 9Q-14-20-2-26Q15-34 16-10l-3 19z" fill="#c964a0"/><circle cx="2" cy="-16" r="6" fill="#fff1d2"/><circle cx="12" cy="-16" r="6" fill="#fff1d2"/><circle cx="5" cy="-16" r="2.7" fill="#594467"/><circle cx="14" cy="-16" r="2.7" fill="#594467"/></g>`;
 const soil=(x,y)=>`<g transform="translate(${x} ${y})">${use('soil')}</g>`;
 const person=(name,x,y,h,s=.65)=>`<g data-rec-person="${name}" transform="translate(${x} ${y}) scale(${s})">${use('runner')+use(h)}</g>`;
 const hint=(x,y)=>`<g pointer-events="none" transform="translate(${x} ${y})" aria-hidden="true"><circle class="rec-cue" r="27" fill="none" stroke="#fff9db" stroke-width="5"/><path d="M2 6l18 13 3-16 10 5 1 11-13 18L0 18z" fill="#fff5e0" opacity=".91"/></g>`;
 const card=(x,y,w,h,word,size)=>`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="15" fill="#fffdf0"/>${txt(x+w/2,y+h*.68,word,size)}</g>`;
 const cards=(n)=>`<g id="rec-cards">${[
  card(215,75,97,96,'坐',62),card(131,188,119,57,'坐下',32),
  card(263,188,119,57,'坐车',32),card(104,271,298,56,'我们坐车回家了。',28)
 ].slice(0,n).join('')}</g>`;
 const confetti=()=>`<g id="rec-confetti" aria-hidden="true">${Array.from({length:16},(_,i)=>{
  const x=429+(i*137)%456,y=70+(i*49)%255,color=['#efaa64','#e58aaa','#88bfd3','#91bc73'][i%4];
  return `<rect x="${x}" y="${y}" width="7" height="12" rx="2" fill="${color}" transform="rotate(${i*31},${x},${y})"/>`;
 }).join('')}</g>`;
 function car(x,boarding=0,mode=''){
  return `<g transform="translate(${x} 319)"><g id="rec-blue-car" class="${mode}">
   <ellipse cy="15" rx="93" ry="9" fill="#9a7154" opacity=".25"/><path d="M-90-5v-49q0-26 16-31h107q18 4 41 47l9 23-5 25H-79Z" fill="#fff5d5"/><path d="M-91-39H39l33-6 10 30-4 25H-80L-91 4Z" fill="#58b9c9"/>
   <rect x="-72" y="-75" width="31" height="30" rx="5" fill="#496d7c"/><rect x="-37" y="-75" width="29" height="30" rx="5" fill="#496d7c"/><rect x="-4" y="-75" width="28" height="30" rx="5" fill="#496d7c"/><path d="M37-75q21 13 31 32l-31 6z" fill="#8ad6dd"/>
   <rect x="-25" y="-98" width="39" height="12" rx="4" fill="#e9a365"/><rect x="14" y="-98" width="34" height="12" rx="4" fill="#6ba6c5"/><circle cx="-56" cy="12" r="14" fill="#513b48"/><circle cx="44" cy="12" r="14" fill="#513b48"/><circle cx="-56" cy="12" r="6" fill="#a5a3a8"/><circle cx="44" cy="12" r="6" fill="#a5a3a8"/>
   ${mode==='rec-door'?'<path d="M22-73H39V8H20z" fill="#353849"/>':''}
   ${boarding>0?`<g data-rec-inside="bow"><circle cx="-22" cy="-56" r="8" fill="#ed6d5f"/>${use('bow','translate(-22 -44) scale(.27)')}</g>`:''}
   ${boarding>1?`<g data-rec-inside="cap"><circle cx="9" cy="-56" r="8" fill="#ed6d5f"/>${use('cap','translate(9 -44) scale(.27)')}</g>`:''}</g></g>`;
 }
 const control=(id,label,r,art)=>`<g id="${id}" role="button" aria-label="${label}" tabindex="0">
  <rect class="rec-hit" x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="15" fill="transparent"/>
  <g pointer-events="none">${art}</g></g>`;
 function bindTap(svg,node,r,active,activate){
  let press=null;
  const native=typeof TouchEvent==='function'&&navigator.maxTouchPoints>0;
  const key=t=>typeof t.identifier==='number'?'touch:'+t.identifier:'pointer:'+t.pointerId;
  const begin=(e,t)=>{
   if(!e.isTrusted||press||!active()||hidden())return;
   press={id:key(t),x:t.clientX,y:t.clientY,moved:false};
   if(e.cancelable)e.preventDefault();
  };
  const drag=t=>{
   if(press&&t&&press.id===key(t)&&Math.hypot(t.clientX-press.x,t.clientY-press.y)>14)press.moved=true;
  };
  const end=(e,t)=>{
   if(!press||!t||press.id!==key(t))return;
   drag(t);const saved=press;press=null;
   if(e.cancelable)e.preventDefault();
   if(saved.moved||!e.isTrusted||!active()||hidden())return;
   const point=svg.createSVGPoint();point.x=t.clientX;point.y=t.clientY;
   const p=point.matrixTransform(svg.getScreenCTM().inverse());
   if(p.x>=r[0]&&p.x<=r[0]+r[2]&&p.y>=r[1]&&p.y<=r[1]+r[3])activate();
  };
  const cancel=t=>{if(press&&t&&key(t)===press.id)press=null;};
  node.addEventListener('pointerdown',e=>{
   if((native&&e.pointerType==='touch')||!e.isPrimary||e.button!==0)return;
   begin(e,e);if(press)try{node.setPointerCapture(e.pointerId);}catch(_){}
  });
  node.addEventListener('pointermove',drag);
  node.addEventListener('pointerup',e=>end(e,e));
  for(const name of ['pointercancel','lostpointercapture'])node.addEventListener(name,cancel);
  const rejectMultiple=e=>{
   if(e.touches.length!==1&&press&&press.id.indexOf('touch:')===0)press=null;
  };
  if(native){
   svg.addEventListener('touchstart',rejectMultiple,{capture:true,passive:true});
   const locate=e=>Array.from(e.changedTouches).find(t=>press&&key(t)===press.id);
   node.addEventListener('touchstart',e=>{
    if(e.touches.length===1)begin(e,e.changedTouches[0]);
    else press=null;
   },{passive:false});
   node.addEventListener('touchmove',e=>drag(locate(e)),{passive:true});
   node.addEventListener('touchend',e=>end(e,locate(e)),{passive:false});
   node.addEventListener('touchcancel',e=>cancel(locate(e)));
  }
  node.addEventListener('keydown',e=>{
   if(e.isTrusted&&!e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(active()&&!hidden())activate();}
  });
  const visibility=()=>{press=null;};
  gestureResets.add(visibility);
  return ()=>{
   press=null;
   if(native)svg.removeEventListener('touchstart',rejectMultiple,true);
   gestureResets.delete(visibility);
  };
 }
 function mount(){
  const stage=by('stage'),svg=by('scene'),layer=by('recognition');
  stage.dataset.section='recognition';
  svg.removeAttribute('aria-hidden');svg.setAttribute('aria-label','坐 · 认字场景');
  by('forest').setAttribute('display','none');by('celebrate').setAttribute('display','none');
  layer.removeAttribute('display');by('learn').textContent='认';by('lane-title').textContent='坐下与坐车';
  let cleanup=()=>{};
  function set(phase,label,art,inside=0){
   cleanup();cleanup=()=>{};clearGuide();
   stage.dataset.phase=phase;stage.dataset.inside=String(inside);
   by('status').textContent=label;renderBits(layer,cream+art);
  }
  function wire(id,r,phase,fn){cleanup=bindTap(svg,by(id),r,()=>stage.dataset.phase===phase,fn);}
  const ground=soil(738,272)+worm(849,272);
  function depart(){
   set('rec-depart','小车载着两个人出发。',cards(3)+ground+car(545,2,'rec-car-away'),2);
   later(()=>{
    set('rec-complete','我们坐车回家了。',cards(4)+ground+confetti(),2);
    later(()=>ZuoRead.mount(()=>ZuoPractice.mount(bindTap,later),later),2280);
   },1630);
  }
  function board(n){
   if(n===0){
    set('rec-boarding','车门打开了，两个人走向小车。',cards(2)+ground+car(545,0,'rec-door')+
     `<g class="rec-board-first">${person('bow',640,319,'bow',.51)}</g>`+person('cap',725,321,'cap',.51));
    later(()=>board(1),790);return;
   }
   if(n===1){
    set('rec-boarding','第一位乘客已上车。',cards(2)+ground+car(545,1,'rec-door')+
     `<g class="rec-board-second">${person('cap',660,321,'cap',.51)}</g>`,1);
    later(()=>board(2),760);return;
   }
   set('rec-passengers','「坐车」：两个人都在小车里。',cards(3)+ground+car(545,2),2);
   later(depart,1530);
  }
  function vanReady(){
   const r=[449,218,190,126],id='rec-car-button';
   set('rec-car','「坐下」。点蓝白小车。',cards(2)+ground+
    person('bow',689,175,'bow',.57)+person('cap',785,175,'cap',.57)+control(id,'点蓝白小车',r,car(545)+hint(535,271)));
   wire(id,r,'rec-car',()=>board(0));showGuide('zuo-car-guide');
  }
  function sit(){
   set('rec-sit','两位「人」坐到了「土」的两边，合起来是「坐」。',soil(480,328)+worm(601,328)+
    `<g class="rec-seat-left">${person('bow',435,230,'bow')}</g><g class="rec-seat-right">${person('cap',525,230,'cap')}</g>
    <g class="rec-character" id="rec-big-zuo">${txt(480,339,'坐',136)}</g>`);
   later(vanReady,2170);
  }
  const r=[379,186,202,153],id='rec-soil-button';
  set('rec-soil','点带绿草的「土」台。',control(id,'点土台',r,soil(480,328)+hint(480,209))+worm(613,328));
  wire(id,r,'rec-soil',sit);showGuide('zuo-soil-guide');
  recCleanup=()=>cleanup();
 }
 return {mount};
})();

 const stage=by('stage'), runAction=by('action'), status=by('status');
 const svg='http://www.w3.org/2000/svg', xlink='http://www.w3.org/1999/xlink';
 // R3 visual anchors and development-only spacing/timing. No score, life loss, or replay.
 const SPEED=178, A=408, B=523, FLOOR=394, SEAT=516;
 const route=[
  ['prickle',900],['seat',1410],['water',1860],['seat',2350],['bubble',2830],
  ['rock',3120],['tall',3550],['seat',4080],['finish',4600]
 ].map(([kind,x])=>({kind,x}));
 const glyph={prickle:'prickle',water:'water',seat:'soil',tall:'high-prickle',bubble:'bubble',rock:'rock',finish:'finish-line'};
 const use=(node,id)=>node.setAttributeNS(xlink,'xlink:href','#'+prefix+id);
 let camera=0,mode='intro',splashUntil=0,splashes=0,jumps=0,seats=0,place=0,jumpAt=-10,
   airSeen=false,elapsed=0,milestone=0,step=0,last=null,ribbon=false,press=null;
 route.forEach(row=>{
   const g=doc.createElementNS(svg,'g'),u=doc.createElementNS(svg,'use');
   g.dataset.feature=row.kind;use(u,glyph[row.kind]);g.appendChild(u);
   by('obstacles').appendChild(g);row.node=g;row.use=u;
 });
 const note=msg=>{if(status.textContent!==msg)status.textContent=msg;};
 function phase(next,msg,duration=0){
   press=null;mode=next;milestone=elapsed+duration;note(msg);
 }
 function opening(){
   primer.open();
   openingCue.request('zuo-jump-guide');
 }
 function renderPrimer(state){
   const start=by('start-run'), cue=by('jump-primer-art');
   const practice=state.phase==='practice-ready'||state.phase==='practice-jump';
   const listening=state.phase==='waiting'||state.phase==='heard';
   // EOF redraws the same arrow; it must not cancel an in-progress touch.
   // Replay, phase changes and lifecycle interrupts still cancel it normally.
   const readyEof=mode==='ready'&&stage.dataset.primer==='waiting'&&state.phase==='heard';
   stage.dataset.primer=state.phase;cue.hidden=!practice&&!listening;
   start.hidden=state.phase!=='waiting'&&state.phase!=='heard';
   if(state.phase==='waiting'||state.phase==='heard'){
     const waiting=state.phase==='waiting';
     start.textContent=waiting?'▶ 跳过提示':'▶ 开始跑';
     const message=waiting?'先听提示，也可以跳过。':'准备好再点开始跑。跑起来后，点紫色箭头跳跃。';
     if(readyEof)note(message);else phase('ready',message);
   }else if(state.phase==='practice-ready'){
     phase('practice-ready','点一下紫色箭头，先试跳。落地后再往前跑。');
   }else if(state.phase==='practice-jump'){
     phase('practice-jump','两个人原地试跳；前面的障碍没有移动。');
   }else if(state.phase==='run'){
     // Landing is processed before the running frame spends any movement time.
     openingCue.clear();camera=0;step=0;place=0;
     stage.dataset.launched='true';stage.dataset.launchReason=state.reason;
     launch();
   }
   draw();paintGuideReplay();
 }
 action(by('start-run'),()=>{
   if(mode!=='ready'||hidden()||!primer.begin(true))return;
   openingCue.clear();
 });
 function launch(){
   jumpAt=-10;
   phase('run','看前方：按紫色箭头，让两个人跳起来。');
 }
 function doAction(){
   if(hidden()||dead)return;
   if(mode==='ready'){
     openingCue.clear();primer.jumpWhileListening(true);return;
   }
   if(mode==='practice-ready'){primer.jump(true);return;}
   if(mode==='seat-ready'){clearGuide();phase('seating','两个人一起坐到「土」的两边。',.82);}
   else if(mode==='run'&&elapsed-jumpAt>.95){jumpAt=elapsed;jumps++;}
 }
 const canAct=()=>!dead&&!hidden()&&(mode==='ready'||mode==='practice-ready'||mode==='run'||mode==='seat-ready');
 const nativeTouch=typeof TouchEvent==='function'&&navigator.maxTouchPoints>0;
 const inputId=t=>typeof t.identifier==='number'?'touch:'+t.identifier:'pointer:'+t.pointerId;
 function begin(e,t){
   if(!e.isTrusted||!canAct()||press)return;
   press={id:inputId(t),x:t.clientX,y:t.clientY,kind:mode,moved:false};
   if(e.cancelable)e.preventDefault();
 }
 function move(t){
   if(press&&t&&press.id===inputId(t)&&Math.hypot(t.clientX-press.x,t.clientY-press.y)>14)press.moved=true;
 }
 function end(e,t){
   if(!press||!t||press.id!==inputId(t))return;
   move(t);
   const started=press;press=null;
   const box=runAction.getBoundingClientRect();
   if(e.cancelable)e.preventDefault();
   if(e.isTrusted&&!started.moved&&started.kind===mode&&canAct()&&
      t.clientX>=box.left&&t.clientX<=box.right&&t.clientY>=box.top&&t.clientY<=box.bottom)doAction();
 }
 on(runAction,'pointerdown',e=>{
   if((nativeTouch&&e.pointerType==='touch')||!e.isPrimary||e.button!==0)return;
   begin(e,e);
   if(press)try{runAction.setPointerCapture(e.pointerId);}catch(_){}
 });
 on(runAction,'pointermove',move);
 on(runAction,'pointerup',e=>end(e,e));
 for(const name of ['pointercancel','lostpointercapture']){
   on(runAction,name,e=>{if(press&&press.id===inputId(e))press=null;});
 }
 if(nativeTouch){
   const locate=e=>Array.from(e.changedTouches).find(t=>press&&inputId(t)===press.id);
   on(stage,'touchstart',e=>{
     if(e.touches.length!==1&&press&&press.id.indexOf('touch:')===0)press=null;
   },{capture:true,passive:true});
   on(runAction,'touchstart',e=>{if(e.touches.length===1)begin(e,e.changedTouches[0]);},{passive:false});
   on(runAction,'touchmove',e=>move(locate(e)),{passive:true});
   on(runAction,'touchend',e=>end(e,locate(e)),{passive:false});
   on(runAction,'touchcancel',e=>{if(locate(e))press=null;});
 }
 on(runAction,'keydown',e=>{
   if(e.isTrusted&&!e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();doAction();}
 });
 on(runAction,'click',e=>{if(e.isTrusted&&e.detail===0)doAction();});
 function resetRunnerInput(){press=null;last=null;}
 const hop=(t,span)=>t>=0&&t<=span?Math.sin(Math.PI*t/span):0;
 const set=(id,attr,v)=>by(id).setAttribute(attr,String(v));
 const show=(id,v)=>set(id,'visibility',v?'visible':'hidden');
 function tick(dt){
   elapsed+=dt;
   if(mode==='intro'){
     if(elapsed>=1.15)opening();
     return;
   }
   if(mode==='practice-jump'){primer.tick(dt*1000,true);return;}
   if(mode==='run'){
     camera+=SPEED*dt;step+=dt;
     const row=route[place],x=row.x-camera;
     if(row.kind==='seat'&&x<=SEAT){
       camera=row.x-SEAT;jumpAt=-10;
       phase('seat-ready','到了带绿草的「土」台。按紫色「坐」，让两个人都坐下。');
       draw();showGuide('zuo-sit-guide',seats===0);return;
     }
     if(row.kind==='finish'){
       if(x<=B&&!ribbon){
         ribbon=true;use(row.use,'finish-broken');phase('finish','冲过红绸，跑到终点啦！',1.65);
       }
       return;
     }
     if(row.kind!=='seat'){
       if(x<=B&&x+42>=A&&hop(elapsed-jumpAt,.95)>.48)airSeen=true;
       if(x<B-16&&!row.scored){
         row.scored=true;
         // Only splashing has an evidenced collision response here. Do not infer heart loss.
         if(row.kind==='water'&&!airSeen){
           splashes++;splashUntil=elapsed+.66;
           note('踩出水花，接着往前跑。');
         }
       }
       if(x<A-90){place++;airSeen=false;}
     }
   } else if(mode==='seating'&&elapsed>=milestone){
     seats++;phase('seated','两个「人」坐到了「土」的左右，合成「坐」。',1.58);
   } else if(mode==='seated'&&elapsed>=milestone){
     phase('leaving','站起来，接着往前跑。',.86);place++;
   } else if(mode==='leaving'){
     camera+=SPEED*.64*dt;
     if(elapsed>=milestone)launch();
   } else if(mode==='finish'&&elapsed>=milestone){
     phase('complete','已跑过红绸。接着认识「坐」。');
   }
 }
 function draw(){
   const row=route[place],active=mode==='ready'||mode==='practice-ready'||mode==='run'||mode==='seat-ready',sit=mode==='seat-ready';
   Object.assign(stage.dataset,{phase:mode,seats,hearts:3,jumps,splashes,obstacle:row.kind,
     range:Math.round(row.x-camera),ribbon:ribbon?'split':'waiting'});
   show('intro',mode==='intro');show('forest',mode!=='intro');show('celebrate',mode==='complete');
   runAction.disabled=!active;
   runAction.dataset.kind=sit||mode==='seating'||mode==='seated'||mode==='leaving'?'sit':'jump';
   const label=runAction.dataset.kind==='sit'?'坐':'↑';
   const name=runAction.dataset.kind==='sit'?'让两个人坐下':mode==='practice-ready'||mode==='ready'?'试着跳一下':'跳跃';
   if(runAction.textContent!==label)runAction.textContent=label;
   if(runAction.getAttribute('aria-label')!==name)runAction.setAttribute('aria-label',name);
   show('hint-hand',mode==='run'&&place===0&&jumps===0);
   show('practice-ghost',noMotion&&mode==='practice-jump');
   set('far','transform','translate('+(-(camera*.06)%198)+' 0)');
   set('grove','transform','translate('+(-(camera*.28)%530)+' 0)');
   set('verge','transform','translate('+(-(camera*.6)%140)+' 0)');
   route.forEach(r=>r.node.setAttribute('transform','translate('+(r.x-camera)+' '+FLOOR+')'));
   const wind=elapsed-jumpAt;
   function actor(id,base,index){
     const isA=index===0, foot=step*14+index*2;
     let x=base,y=FLOOR-5-(mode==='run'?Math.abs(Math.sin(foot))*5:0),sc=1,tilt=Math.sin(foot)*6;
     if(mode==='practice-jump'&&!noMotion){
       const sample=primer.view().fraction;
       y-=104*hop(sample,1);tilt=(isA?-1:1)*10*hop(sample,1);
     }else if(wind<1.04&&mode==='run'){
       y-=108*hop(wind-index*.09,.95);tilt=(isA?-1:1)*12*hop(wind,.95);
     }
     if(mode==='finish'||mode==='complete'){
       const travel=mode==='complete'?1:Math.min(1,Math.max(0,1-(milestone-elapsed)/1.65));
       x+=travel*(isA?270:295);
     }
     if(mode==='seating'||mode==='seated'){
       const age=mode==='seated'?1:Math.max(0,Math.min(1,1-(milestone-elapsed-index*.07)/.82));
       x=base+(SEAT+(isA?-44:44)-base)*age;y=FLOOR-5-86*age-75*hop(age,1);
       sc=1-.39*age;tilt=0;
     }else if(mode==='leaving'){
       const age=Math.max(0,1-(milestone-elapsed)/.86);
       x=(SEAT+(isA?-44:44)-SPEED*.64*age)+(base-(SEAT+(isA?-44:44)-SPEED*.64))*age;
       y=FLOOR-5-86*(1-age)-65*hop(age-index*.08,1);sc=.61+.39*age;tilt=Math.sin(age*Math.PI)*14;
     }
     set(id,'transform','translate('+x+' '+y+') rotate('+tilt+') scale('+sc+')');
     set(isA?'shadowA':'shadowB','cx',x);
   }
   actor('a',A,0);actor('b',B,1);
   show('combined',mode==='seated');
   const water=route.find(r=>r.kind==='water');
   show('splash',elapsed<splashUntil);
   set('splash','transform','translate('+(water.x-camera)+' '+(FLOOR-28)+')');
 }
 function frame(stamp){
   const dt=last===null?0:Math.min(.045,(stamp-last)/1000);last=stamp;
   if(!hidden()){tick(dt);draw();}
   if(mode!=='complete')animation=requestAnimationFrame(frame);
   else{animation=null;later(ZuoRecognition.mount,1370);}
 }
 animation=requestAnimationFrame(frame);
  return Object.freeze({close,visibility});
 }
 return Object.freeze({mount});
})();
