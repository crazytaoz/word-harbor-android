/* 站 test-host component. No map, storage, assessment or microphone dependencies. */
const ZhanCourseUi=(()=>{
 'use strict';
 let seq=0;
 function mount(root, options={}){
  if(!root || !root.ownerDocument)throw new TypeError('Zhan needs a host element');
  const doc=root.ownerDocument, prefix='zh-station-'+(++seq)+'-';
  const markup=html=>html
   .replace(/\bid="([\w-]+)"/g,(_m,id)=>'id="'+prefix+id+'" data-zhan-id="'+id+'"')
   .replace(/(url\(\s*#|(?:xlink:)?href="#)([\w-]+)/g,(_m,ref,id)=>ref+prefix+id);
  root.classList.add('wh-zhan');
  root.innerHTML=markup(ZhanFrame);
  const by=id=>root.querySelector('[data-zhan-id="'+id+'"]');
  const hidden=()=>doc.hidden||!!(options.hidden&&options.hidden());
  let dead=false, writerCleanup=null, gesture=null, claimed=false;
  const timers=new Set(), deferred=[], off=[];
  function later(fn,ms){
   const id=setTimeout(()=>{
    timers.delete(id);
    if(dead)return;
    if(hidden()){deferred.push(fn);return;}
    fn();
   },ms);
   timers.add(id);return id;
  }
  function cancel(id){timers.delete(id);clearTimeout(id);}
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
  const voice=ZhanVoice.mount({by,action,hidden,muted:options.muted,toggleMute:options.toggleMute,
   media:options.media,assetRoot:options.assetRoot});
  function visibility(){
   if(dead)return;
   if(hidden()){gesture=null;voice.pause();return;}
   const tasks=deferred.splice(0);for(const fn of tasks)if(!dead)fn();
  }
  function close(){
   if(dead)return;
   dead=true;gesture=null;
   for(const id of timers)clearTimeout(id);
   timers.clear();deferred.length=0;voice.clear();
   if(writerCleanup)writerCleanup();
   for(const fn of off.splice(0))fn();
   root.textContent='';root.classList.remove('wh-zhan');
  }
  on(doc,'visibilitychange',visibility);
/* Zhan preview: project-drawn R2 handwriting paths, same validator as the app. */
const ZhanWriting=(()=>{
 'use strict';
 const source=[
  [[425,129],[446,153]],[[393,191],[431,184],[469,181]],[[401,221],[410,248]],
  [[450,217],[435,249]],[[386,288],[429,280],[470,272]],[[530,137],[521,188],[519,238]],
  [[520,184],[565,177]],[[491,248],[495,277],[501,317]],[[493,249],[541,242],[565,241],[561,266],[552,302]],
  [[501,308],[527,307],[553,304]]
 ];
 // Original field (x347–627, y75–354) to the shared 350 × 310 writing grid.
 const strokes=source.map(line=>line.map(([x,y])=>[
   Math.round((x-347)*3500/280)/10,Math.round((y-75)*3100/279)/10
 ]));
 const names=['点','横','点','撇','提','竖','横','竖','横折','横'];
 const txt=(x,y,s,size=30,fill='#775943')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" font-size="${size}">${s}</text>`;
 const star=(x,y,s,color)=>`<path transform="translate(${x} ${y}) scale(${s})" fill="${color}" d="M0-20l6 13l15 2l-11 11l3 15L0 14l-13 7l3-15l-11-11l15-2z"/>`;
 const cactus=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="35" rx="48" ry="12" fill="#dc9f62"/><path d="M0 34q-3-39-3-64m1 39q-37-3-42-34m43 25q32-7 32-35" stroke="#a3bd72" stroke-width="22" stroke-linecap="round" fill="none"/><path d="M-1 35q-2-29-2-61m0 33q-27-4-31-24m32 18q24-9 24-30" stroke="#87aa68" stroke-width="3" fill="none"/><circle cx="-5" cy="-32" r="6" fill="#f3cf86"/></g>`;
 const background=`<rect width="960" height="470" fill="#f7bd78"/><path d="M0 337q347-66 960 14v119H0z" fill="#f2ae68"/>${cactus(164,355,1.39)}${cactus(267,303,.62)}${cactus(797,358,1.1)}
  <rect x="20" y="14" width="214" height="44" rx="21" fill="#fff5d5"/>${txt(127,46,'写 · 青绿描红',23)}`;
 const mascot=(x,y,color,index)=>`<g data-zhan-mascot="${index}" transform="translate(${x} ${y})">
  <ellipse cy="31" rx="36" ry="9" fill="#ac785e" opacity=".27"/><path d="M-27 21q-12-30-2-49q10-21 29-20q20-1 30 18q15 24-1 51q-17 16-56 0z" fill="${color}" stroke="#896a7d" stroke-width="3"/>
  <use xlink:href="#eyes" transform="translate(0 -14)"/><path d="M-30 4l-16-9m76 9l16-9" stroke="#947383" stroke-width="6" stroke-linecap="round"/></g>`;
 const reward=`<g id="zhan-writing-reward" pointer-events="none">${mascot(137,231,'#e987a1',0)}${mascot(243,274,'#9bca82',1)}${mascot(733,275,'#89b9e2',2)}${mascot(825,231,'#f1cf6d',3)}
  ${[[118,105],[819,111],[244,121],[711,113],[96,308],[867,312]].map(([x,y],i)=>star(x,y,.76,['#ffe07d','#ff8a88','#b1d6fd'][i%3])).join('')}</g>`;
 const train=`<g id="zhan-reward-train" role="img" aria-label="小火车载着星星">
  <ellipse cx="474" cy="331" rx="147" ry="16" fill="#af7453" opacity=".28"/>
  <rect x="362" y="225" width="164" height="92" rx="28" fill="#e77b52" stroke="#ffd283" stroke-width="4"/>
  <rect x="484" y="244" width="99" height="58" rx="14" fill="#bf97db" stroke="#f7a5cc" stroke-width="4"/>
  <rect x="421" y="183" width="86" height="74" rx="14" fill="#f9a066"/>
  <rect x="442" y="195" width="39" height="39" rx="8" fill="#7dc5ec"/>
  <use xlink:href="#wheel" transform="translate(394 310) scale(.95)"/>
  <use xlink:href="#wheel" transform="translate(482 310) scale(.95)"/>
  <use xlink:href="#wheel" transform="translate(552 305) scale(.82)"/>
  ${star(534,273,.92,'#ffec92')}${star(615,211,.62,'#fff2a1')}</g>`;

 function mount(stage){
  const scene=by('writing-scene'), overlay=by('writing-overlay');
  let completed=false;
  function set(phase,label){
   stage.dataset.phase=phase;
   stage.setAttribute('aria-label',label);
   by('status').textContent=label;
  }
  function finish(){
   if(completed)return;
   completed=true;stage.dataset.written='10';
   appendBits(scene,reward);
   set('writing-reward','「站」十笔完成，四位伙伴庆祝。');
   later(()=>{
    if(writerCleanup){writerCleanup();writerCleanup=null;}overlay.hidden=true;
    renderBits(scene,background+train);
    set('writing-train','小火车载着星星。');
    later(()=>{
     renderBits(scene,background+reward+txt(480,223,'「站」十笔完成',41));
     set('claim','「站」十笔完成。请点完成按钮回到地图。');
     const button=by('claim');button.hidden=false;
     action(button,()=>{
      if(stage.dataset.phase!=='claim'||claimed)return;
      claimed=true;button.disabled=true;
      if(!options.onComplete){close();return;}
      if(options.onComplete()===false){
       claimed=false;button.disabled=false;
       by('status').textContent='未能保存「站」。请再点一次完成按钮。';
       button.textContent='保存失败，重试';
      }
     });
    },2290);
   },1100);
  }
  by('practice').setAttribute('display','none');
  scene.removeAttribute('display');renderBits(scene,background);
  stage.dataset.written='0';overlay.hidden=false;
  set('writing','在田字格按顺序描写「站」的十笔。');
  writerCleanup=WordHarborWriting.mount(overlay,'站',strokes,names,finish,{hidden});
 }
 return {mount};
})();

const ZhanPractice=(()=>{
 'use strict';
 const txt=(x,y,s,size=30,fill='#425d66',extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" font-size="${size}" ${extra}>${s}</text>`;
 const rr=(x,y,w,h,r,fill,edge='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${edge}" stroke-width="4"/>`;
 const c=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
 const ellipse=(x,y,rx,ry,f)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
 const pill=s=>rr(20,14,214,44,21,'#fff5d5')+txt(127,46,s,23,'#785543');
 const qs=[
  {prompt:'听音选字',slots:['男','工','白','站'],hit:3,answer:'站'},
  {prompt:'进？',slots:['皮','站','片','白'],hit:1,answer:'进站'},
  {prompt:'？队',slots:['工','男','站','打'],hit:2,answer:'站队'}
 ];
 const flavors=['#ec98a8','#8ccfe9','#eacd87','#b58c7b'];
 function rabbit(scoop){
  return `<g><path d="M477 182q-73-79-54-126q14-32 48 36l34 66m24 13q51-126 76-112q33 21-31 114" fill="#e99cb4" stroke="#dd789b" stroke-width="13"/>${ellipse(524,258,51,68,'#ed8aa9')}${ellipse(519,155,68,55,'#f1a2bb')}<path d="M494 119l40-72l21 66z" fill="#e4b66e" stroke="#bf955f" stroke-width="3"/><path d="M511 93l35 7m-40 4l46 8m-31-32l30 8" stroke="#c28f5b" stroke-width="3"/>
  ${c(492,152,11,'#7d554d')}${c(549,153,11,'#7d554d')}${c(489,148,3,'#fff0df')}${c(547,148,3,'#fff0df')}${ellipse(520,175,9,5,'#c86487')}<path d="M484 232q-53 34-82 7m153-12q47 36 77 19" fill="none" stroke="#eca0b7" stroke-width="15" stroke-linecap="round"/>
  <g class="${scoop?'ladle ladle-'+scoop:''}"><path d="M392 240l-39-45" stroke="#749eb4" stroke-width="9" stroke-linecap="round"/>${ellipse(347,185,18,21,'#93b7cd')}</g>
  <path d="M493 217v53m58-53v52" stroke="#fff4dd" stroke-width="10"/></g>`;
 }
 function ice(scoops,animate){
  const blocks=flavors.slice(0,scoops+1).map((f,i)=>`<g data-ice-scoop="${i}" class="${animate&&i===scoops?'newScoop':''}">${ellipse(534+[0,-7,8,1][i],286-i*9,15,12,f)}</g>`).join('');
  return `<g id="ice-scene"><rect width="960" height="470" fill="#d7efe5"/><path d="M0 230q124-172 286-59q129-151 279-64q183-106 395 25v163H0z" fill="#9bd29c"/><path d="M0 289q252-115 414-81q148 55 546-76v338H0z" fill="#abd881"/>
 ${rr(163,18,40,432,8,'#69b4c5')}${rr(852,18,40,432,8,'#69b4c5')}${rr(197,215,647,73,3,'#5998ae')}${rabbit(animate?scoops:0)}
 ${rr(150,303,736,170,11,'#6dadc6')}${[0,1,2,3,4,5,6].map(i=>rr(182+102*i,323,57,143,1,'#5892b7')).join('')}
 ${[193,855].map(x=>ellipse(x,454,71,71,'#a37562')+ellipse(x,454,60,60,'#a4ced3')+`<path d="M${x-55} 454h110m-55-53v107m-38-91l76 76m0-76l-76 76" stroke="#709eb2" stroke-width="4"/>`+c(x,454,16,'#76a7bb')).join('')}
 ${rr(135,269,768,67,16,'#efd29e')}${rr(147,272,742,45,11,'#fff0c8')}
 ${flavors.map((f,i)=>ellipse(217+i*74,291,34,15,'#d5bbad')+ellipse(217+i*74,291,27,10,f)).join('')}
 ${rr(618,274,249,36,8,'#ded1bc')}${ellipse(668,289,42,18,'#83bacc')}${[0,1,2,3,4].map(i=>c(642+i*12,275-i%2*4,11,'#dc737b')).join('')}${rr(742,257,35,48,8,'#a3d8d6')}${ellipse(759,257,23,8,'#e2afc5')}${rr(810,266,25,28,5,'#d1b393')}
 ${blocks}
 ${scoops===3?`<g id="ice-finish" class="${animate?'newScoop':''}"><path d="M539 259l18-29l8 5l-20 27z" fill="#e9b86c" stroke="#af7947" stroke-width="1.5"/><path d="M552 239l9 5m-13 1l9 5m-12 0l8 5" stroke="#bd8650" fill="none"/>${ellipse(535,251,13,9,'#fff7dd')}${ellipse(535,246,8,7,'#fff7dd')}${c(529,236,7,'#d66e78')}</g>`:''}
 <path d="M511 291h46q-5 18-21 18q-19-1-25-18m23 17v12m-12 0h24" fill="#8bc3d4" stroke="#6f9db3" stroke-width="4"/>
 ${[0,1,2,3,4,5,6].map(i=>rr(193+98*i,-15,98,57,16,i%2?'#e1ba63':'#d68475')).join('')}${pill('练 · 冰淇淋车')}</g>`;
 }
 const speaker='<g pointer-events="none" transform="translate(200 167)" aria-hidden="true"><path d="M-25-10h12l13-10v40l-13-10h-12z" fill="#577c9c"/><path d="M7-10q10 10 0 20m7-27q18 17 0 34" fill="none" stroke="#577c9c" stroke-width="3" stroke-linecap="round"/></g>';
 const cue=(q,i)=>`<g id="ice-cue">${rr(121,117,170,i===0?148:104,16,'#e0f6f7','#b6dce5')}
   ${i===0?speaker+txt(206,221,q.prompt,28,'#487d93')+txt(206,248,'开发版配音 · 非原声',16,'#466778'):txt(206,184,q.prompt,40,'#487d93')}
  </g>`;
 function mount(stage,bind,voice){
  const scene=by('practice'), status=by('status');
  by('reading').setAttribute('display','none');
  scene.removeAttribute('display');
  function render(phase,i,scoops,markup,label){
   stage.dataset.phase=phase;
   stage.dataset.question=String(i);
   stage.dataset.scoops=String(scoops);
   stage.setAttribute('aria-label',label);
   status.textContent=label;
   renderBits(scene,markup);
  }
  function question(i){
   const q=qs[i], label='第'+(i+1)+'题：'+q.prompt+(i===0?'。开发配音。如听不到，可主动点文字提示。':'');
   const choices=q.slots.map((word,j)=>{
    const x=285+120*j;
    return `<g data-ice-choice="${j}" role="button" aria-label="${word}" tabindex="0">
      <g class="ice-choice-art">${rr(x,368,98,74,13,'#e4f9fa','#b6dce5')}${txt(x+49,418,word,45,'#467d93')}</g>
    </g>`;
   }).join('');
   render('ice-question',i,i+1,ice(i,false)+cue(q,i)+choices,label);
   const ready=value=>{
    stage.dataset.answerReady=String(value);
    for(const node of scene.querySelectorAll('[data-ice-choice]')){
     node.setAttribute('aria-disabled',String(!value));node.setAttribute('tabindex',value?'0':'-1');
    }
   };
   ready(i!==0);
   Array.from(scene.querySelectorAll('[data-ice-choice]')).forEach((el,j)=>{
    const x=285+120*j;
    const active=()=>stage.dataset.phase==='ice-question'&&stage.dataset.question===String(i)&&stage.dataset.answerReady==='true';
    bind(el,active,p=>p.x>=x&&p.x<=x+98&&p.y>=368&&p.y<=442,()=>{
     if(!active()||j!==q.hit)return;
     reward(i);
    });
   });
   if(i===0)voice.show('zhan-han',ready);
  }
  function reward(i){
   voice.clear();
   const q=qs[i];
   render('ice-reward',i,i+2,ice(i+1,true)+rr(121,117,170,104,16,'#e0f6f7')+
    txt(206,184,q.answer,37,'#487d93'),q.answer+'，增加一个冰淇淋球。');
   later(()=>{
    if(i<qs.length-1){question(i+1);return;}
    render('ice-complete',i,4,ice(3,false)+rr(104,117,190,103,16,'#e0f6f7')+
     txt(199,180,'冰淇淋完成',28,'#487d93')+txt(480,430,'接下来写站',22,'#fff8df'),'冰淇淋完成。接下来写站。');
    later(()=>ZhanWriting.mount(stage),2000);
   },i===qs.length-1?2940:1790);
  }
  question(0);
 }
 return {mount};
})();

const ZhanRead=(()=>{
 'use strict';
 const txt=(x,y,s,size=30,fill='#425d66',extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" font-size="${size}" ${extra}>${s}</text>`;
 const rr=(x,y,w,h,r,fill,edge='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${edge}" stroke-width="4"/>`;
 const c=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
 const ellipse=(x,y,rx,ry,f)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
 const pill=s=>rr(20,14,214,44,21,'#fff5d5')+txt(127,46,s,23,'#785543');
 const toy=()=>`<rect width="960" height="470" fill="#f6efb0"/><path d="M0 258Q63 107 229 166q154-117 298-95q182 18 257 98q108-76 176 8v105z" fill="#f5c2b1"/><path d="M65 199v50m126-91v94m120-134v129m122-166v162m122-159v159m122-112v117m122-51v49m107-88v94" stroke="#ffdecb" stroke-width="37"/>
  ${rr(222,0,61,249,21,'#d49c92')}${rr(710,0,58,246,21,'#d8a297')}${ellipse(510,400,320,93,'#edadae')}${ellipse(510,403,276,65,'#c4a4dc')}${ellipse(510,407,227,45,'#e7b5cf')}
  ${c(487,35,70,'#f29a70')}<path d="M452 12l54-35m-47 76l95-66m-61 104l77-77" stroke="#ffd0ad" stroke-width="14" opacity=".8"/>
  ${ellipse(101,123,40,52,'#b1d87e')}${ellipse(51,168,34,48,'#70c6ba')}${ellipse(148,68,31,43,'#e8a4b8')}<path d="M51 216v52m48-94v84m48-146v127" stroke="#d3a9a0" stroke-width="2"/>
  ${rr(55,305,124,84,11,'#eb916f')}<path d="M46 305l69-68l75 68z" fill="#f4cb69"/>${rr(111,345,31,44,10,'#b56455')}
  ${[0,1,2].map((i)=>rr(750+i*67,279-i*6,63,51,13,['#7ebcd5','#efcc71','#e38d6a'][i])+c(760+i*67,334-i*6,10,'#629cb8')+c(796+i*67,334-i*6,10,'#629cb8')).join('')}
  ${rr(332,298,111,57,12,'#60bbb9')}${rr(343,394,104,57,12,'#62b7b0')}<path d="M357 351l21 54m49-54l-14 54" stroke="#63c5c6" stroke-width="18"/> ${rr(370,247,53,60,8,'#458cbf')}${rr(388,258,23,37,3,'#b2d8d1')}<path d="M390 265h18m-18 7h18m-18 7h18m-18 7h18" stroke="#377c91" stroke-width="3"/><path d="M440 327q34-4 32 36" stroke="#41615d" stroke-width="5" fill="none"/>
  ${rr(462,350,169,94,15,'#68c8bf')}${rr(496,395,102,31,4,'#f2d689')}
  <g transform="translate(557 326) rotate(20)">${ellipse(0,0,79,49,'#52b9b3')}${rr(-30,-31,68,54,10,'#f5d992')}${txt(5,5,'– –',33,'#36545e')}<path d="M61-10l35-22" stroke="#55aead" stroke-width="6"/>${c(99,-33,10,'#e57c67')}<path d="M-26 40l-25 16m77-12l22 10" stroke="#f8faf2" stroke-width="12" stroke-linecap="round"/></g>${pill('读 · 玩具屋')}${txt(864,53,'♥ ♥ ♥',30,'#dc7084')}`;
 function mount(stage,afterRead){
  const scene=by('reading');
  const status=by('status');
  stage.dataset.phase='read-opening';
  stage.setAttribute('aria-label','读 · 倾斜的青色机器人。只演示画面，不录音、不判音。');
  status.textContent='读关画面预览，不录音、不判音。';
  by('recognition').setAttribute('display','none');
  scene.removeAttribute('display');
  renderBits(scene,toy()+txt(495,45,'画面预览 · 不录音、不判音',22,'#745666'));
  later(()=>{
   stage.dataset.phase='read-card';
   appendBits(scene,`<g id="read-word-card" class="read-word-reveal">
    <rect width="960" height="470" fill="#473f68" opacity=".27"/>
    ${rr(427,86,108,102,18,'#def7fa','#acdce8')}${txt(481,155,'站',58,'#517e96')}
    ${txt(480,425,'只预览字卡 · 不录音、不判音',21,'#fffdf0')}</g>`);
   const more=by('continue');more.hidden=false;
   action(more,()=>{if(stage.dataset.phase!=='read-card')return;more.hidden=true;afterRead();});
  },1280);
 }
 return {mount};
})();

const ZhanRecognition=(()=>{
 'use strict';
 const txt=(x,y,s,size=30,fill='#425d66',extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" font-size="${size}" ${extra}>${s}</text>`;
 const rr=(x,y,w,h,r,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
 const ellipse=(x,y,rx,ry,f)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
 const sign=(x,y,scale)=>`<g transform="translate(${x} ${y}) scale(${scale})">${ellipse(0,43,44,10,'#d7acc6')}<path d="M-34 43v-16h15l4-18h-17q-9-8 0-16h64q8 9 0 16H13l4 18h17v16z" fill="#eaa45b"/><circle cy="-34" r="29" fill="#ffd782" stroke="#fff1a6" stroke-width="4"/><use xlink:href="#busicon" y="-34"/></g>`;
 const cap=(x,y,s)=>`<use xlink:href="#p-cap" transform="translate(${x} ${y}) scale(${s})"/>`;
 const names=['蓝帽','紫色','粉色','黄色'];
 function creature(i,x,y){
  if(i===0)return cap(x,y,.62);
  const a=[null,['#a89bd5','#b0d7c2'],['#e681b3','#ffc7cc'],['#d77b4f','#ffc878']][i];
  return `<g transform="translate(${x} ${y})">${ellipse(0,36,23,5,'#c9acc5')}${ellipse(0,10,26,27,a[0])}${ellipse(0,-11,22,32,a[1])}<path d="M-13-36q8-11 13-4q12-8 16 4" stroke="${i===3?'#87553f':a[0]}" stroke-width="11" stroke-linecap="round"/><use xlink:href="#eyes" transform="translate(1 -14) scale(.8)"/></g>`;
 }
 const pink=()=>`<rect width="960" height="470" fill="#eed4e7"/><path d="M0 333q386-163 960-108v245H0z" fill="#f3d9e8"/><path d="M0 432q561-142 960-128v166H0z" fill="#f6e1ee"/>${rr(20,14,214,44,21,'#fff5d5')}${txt(127,46,'认 · 站牌',23,'#785543')}`;
 const cards=j=>`<g id="rec-cards">${rr(200,88,103,114,18,'#fff9fa')+txt(252,168,'站',70,'#7c506e')}
  ${j>=1?rr(118,227,126,60,14,'#fff9fa')+txt(181,268,'站队',34,'#7c506e'):''}
  ${j>=2?rr(260,227,126,60,14,'#fff9fa')+txt(323,268,'进站',34,'#7c506e'):''}
  ${j>=3?rr(118,316,268,62,14,'#fff9fa')+txt(252,355,'公交车出站了。',28,'#7c506e'):''}</g>`;
 const person=(i,x,y,arrive=false)=>`<g data-rec-waiting="${i}" aria-label="${names[i]}乘客" class="${arrive?'rec-person-arrive':''}">${creature(i,x,y)}</g>`;
 const coach=(aboard,open,phase='')=>`<g id="rec-blue-coach" class="${phase}"><path d="M556 212l21-44q12-20 40-20h207q29 1 32 32v112H556z" fill="#4a8fcb" stroke="#3b75b1" stroke-width="4"/><rect x="584" y="143" width="274" height="27" rx="13" fill="#62afd8"/><path d="M562 186h58v32l-62 8z" fill="#d2e7e9"/>${rr(626,178,38,86,4,open?'#796676':'#89c3d6')}
  ${[672,715,758,801].map((x,i)=>rr(x,181,37,56,4,'#d9eef0')+(i<aboard?`<g data-rec-aboard="${i}" aria-label="${names[i]}乘客已上车" transform="translate(${x+17} 222) scale(.48)">${creature(i,0,0)}</g>`:'')).join('')}
  <use xlink:href="#wheel" transform="translate(596 280) scale(.67)"/><use xlink:href="#wheel" transform="translate(820 280) scale(.67)"/></g>`;
 const confetti=()=>`<g id="rec-confetti" aria-hidden="true">${Array.from({length:16},(_,i)=>{
  const x=421+(i*137)%461, y=80+(i*43)%272, color=['#f6bb56','#e97f9e','#90bcdb','#9abf7a'][i%4];
  return `<rect x="${x}" y="${y}" width="7" height="13" rx="2" fill="${color}" transform="rotate(${i*31},${x},${y})"/>`;
 }).join('')}</g>`;
 function mount(stage,bind,voice){
  const layer=by('recognition');
  layer.removeAttribute('display');
  function set(phase,label,art,boarded=0){
   stage.dataset.phase=phase;
   stage.dataset.boarded=String(boarded);
   stage.setAttribute('aria-label',label);
   by('status').textContent=label;
   renderBits(layer,pink()+art);
  }
  function depart(){
   set('recognition-depart','公交车出站了。黄色乘客还在站牌旁。',coach(3,false,'rec-coach-depart')+
    cards(3)+sign(610,252,.74)+person(3,672,246),3);
   later(()=>{
    set('recognition-complete','公交车出站了。黄色乘客还在站牌旁。',cards(3)+sign(610,252,.74)+person(3,672,246)+
      confetti(),3);
    later(()=>ZhanRead.mount(stage,()=>ZhanPractice.mount(stage,bind,voice)),2400);
   },1540);
  }
  function board(n){
   const label=n===0?'进站：蓝色公交到站。':'进站：'+n+' 位乘客已上车。';
   set('recognition-board',label,cards(2)+coach(n,n<3,n===0?'rec-coach-arrive':'')+
    sign(574,264,.74)+[0,1,2,3].slice(n).map(i=>person(i,635+i*49,276)).join(''),n);
   if(n<3)later(()=>board(n+1),n===0?1220:820);
   else later(depart,980);
  }
  function queue(){
   set('recognition-queue','站队：四位乘客来到站牌旁。',cards(1)+sign(574,252,.74)+
    [0,1,2,3].map(i=>person(i,635+i*49,245,i>0)).join(''));
   later(()=>board(0),2280);
  }
  function start(){
   if(stage.dataset.phase!=='recognition-ready')return;
   voice.clear();
   set('recognition-word','站：蓝帽乘客来到站牌旁。',cards(0)+sign(574,252,1.04)+person(0,680,246,true));
   later(queue,2110);
  }
  // The only control in 认 is the first orange bus-icon sign; the story advances on its own.
  set('recognition-ready','点橙黄色公交图标站牌，认识「站」。',`<g id="rec-sign-button" role="button" aria-label="点公交站牌" tabindex="0">
   <rect class="rec-hit" x="416" y="144" width="128" height="200" rx="30" fill="transparent"/>
   <g pointer-events="none">${sign(480,254,1.7)}</g></g>
   <path pointer-events="none" transform="translate(502 245) scale(1.35)" d="M31 19L6 4Q-2-7 7-9l38 20l5-4q7 1 9 9l-6 18q-8 10-19 3l-18-10q-9-8 1-13z" fill="#fcf7ed" stroke="#d7d0d5" stroke-width="2"/>
   ${txt(480,387,'点公交站牌',27,'#745666')}`);
  bind(by('rec-sign-button'),()=>stage.dataset.phase==='recognition-ready',
       p=>p.x>=416&&p.x<=544&&p.y>=144&&p.y<=344,start);
  voice.show('zhan-sign-guide');
 }
 return {mount};
})();

 const svg=by('stage');
 const xlink='http://www.w3.org/1999/xlink';
 const ns='http://www.w3.org/2000/svg';
 const passengers=[
  {id:'cap',name:'蓝帽乘客',x:313},
  {id:'bowtie',name:'红领结乘客',x:388},
  {id:'headbow',name:'粉蝴蝶结乘客',x:463},
  {id:'shades',name:'墨镜乘客',x:538}
 ];
 const stops=[
  {id:'bowtie',name:'红领结',color:'#f9ba72',stand:'#e9a364'},
  {id:'shades',name:'墨镜',color:'#7ebfca',stand:'#6fb6c4'},
  {id:'headbow',name:'粉蝴蝶结',color:'#efb1c1',stand:'#db91ad'},
  {id:'cap',name:'蓝帽子',color:'#bdabe4',stand:'#ab99d0'}
 ];
 const show=(id,on)=>by(id).setAttribute('visibility',on?'visible':'hidden');
 const use=(id,href)=>by(id).setAttributeNS(xlink,'xlink:href','#'+prefix+href);
 const announce=s=>{by('status').textContent=s;};
 const animate=(id,cls)=>{
  const e=by(id);e.setAttribute('class','');e.getBoundingClientRect();e.setAttribute('class',cls);
 };
 let i=0,phase='intro',firstCueTimer=null;
 const remaining=new Set(passengers.map(p=>p.id));
 const phaseTo=name=>{phase=name;svg.dataset.phase=name;};
 const door=open=>{
  show('doorOpen',open);show('doorClosed',!open);svg.dataset.door=open?'open':'closed';
 };
 const display=()=>{
  svg.dataset.remaining=String(remaining.size);
  svg.dataset.stop=stops[i].id;
  svg.dataset.completed=String(stops.length-remaining.size);
  for(const p of passengers){
   const active=phase==='waiting'&&remaining.has(p.id);
   by(p.id).setAttribute('tabindex',active?'0':'-1');by(p.id).setAttribute('aria-disabled',active?'false':'true');
   show(p.id,remaining.has(p.id));
  }
 };
 const hasTouch=typeof TouchEvent==='function'&&navigator.maxTouchPoints>0;
 const inputId=t=>typeof t.identifier==='number'?'touch:'+t.identifier:'pointer:'+t.pointerId;
 if(hasTouch)on(svg,'touchstart',e=>{
  if(e.touches.length!==1&&gesture&&gesture.id.indexOf('touch:')===0)gesture=null;
 },{capture:true,passive:true});
 function candidate(e,n,t,active){
  if(e.isTrusted&&!hidden()&&!dead&&active()&&!gesture){
   gesture={id:inputId(t),node:n,x:t.clientX,y:t.clientY,moved:false};
   return true;
  }
  return false;
 }
 function motion(t){
  if(!t||!gesture||gesture.id!==inputId(t))return;
  if(Math.hypot(t.clientX-gesture.x,t.clientY-gesture.y)>13)gesture.moved=true;
 }
 function finishTap(e,n,t,contains,activate){
  if(!t||!gesture||gesture.node!==n||gesture.id!==inputId(t))return;
  motion(t);
  const moved=gesture.moved;gesture=null;
  if(moved||!e.isTrusted||hidden()||dead)return;
  const pt=svg.createSVGPoint();
  pt.x=t.clientX;pt.y=t.clientY;
  const local=pt.matrixTransform(svg.getScreenCTM().inverse());
  if(contains(local))activate();
 }
 function bind(n,active,contains,activate){
  on(n,'pointerdown',e=>{
   if((hasTouch&&e.pointerType==='touch')||!e.isPrimary||e.button!==0)return;
   if(candidate(e,n,e,active)){
    e.preventDefault();
    try{n.setPointerCapture(e.pointerId);}catch(_){}
   }
  });
  on(n,'pointermove',motion);
  on(n,'pointerup',e=>finishTap(e,n,e,contains,activate));
  for(const name of ['pointercancel','lostpointercapture']){
   on(n,name,e=>{if(gesture&&gesture.id===inputId(e))gesture=null;});
  }
  // Keep the native touchend path even when an older Android WebView cancels PointerEvents.
  if(hasTouch){
   const locate=e=>Array.from(e.changedTouches).find(t=>gesture&&inputId(t)===gesture.id);
   on(n,'touchstart',e=>{
    if(e.touches.length!==1){gesture=null;return;}
    if(candidate(e,n,e.changedTouches[0],active)&&e.cancelable)e.preventDefault();
   },{passive:false});
   on(n,'touchmove',e=>{motion(locate(e));if(gesture&&e.cancelable)e.preventDefault();},{passive:false});
   on(n,'touchend',e=>{const t=locate(e);if(t){if(e.cancelable)e.preventDefault();finishTap(e,n,t,contains,activate);}},{passive:false});
   on(n,'touchcancel',e=>{if(locate(e))gesture=null;});
  }
  on(n,'keydown',e=>{
   if(e.isTrusted&&!e.repeat&&!hidden()&&!dead&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(active())activate();}
  });
 }
 for(const p of passengers){
  const window=doc.createElementNS(ns,'rect');
  for(const [k,v] of Object.entries({x:p.x-34,y:212,width:68,height:61,rx:5,fill:'url(#'+prefix+'glass)',stroke:'#cb954e','stroke-width':2,'data-window':p.id}))window.setAttribute(k,v);
  by('windows').appendChild(window);
  const n=doc.createElementNS(ns,'g');
  n.setAttribute('id',prefix+p.id);n.setAttribute('data-zhan-id',p.id);n.setAttribute('role','button');n.setAttribute('class','passenger');n.setAttribute('aria-label',p.name);
  const hit=doc.createElementNS(ns,'rect');
  for(const [k,v] of Object.entries({class:'touchBox',x:p.x-34,y:208,width:68,height:68,rx:4,fill:'transparent'}))hit.setAttribute(k,v);
  const art=doc.createElementNS(ns,'use');
  art.setAttributeNS(xlink,'xlink:href','#'+prefix+'p-'+p.id);
  art.setAttribute('transform','translate('+p.x+',246) scale(.43)');
  art.setAttribute('pointer-events','none');
  n.append(hit,art);by('passengers').appendChild(n);
  bind(n,()=>phase==='waiting'&&remaining.has(p.id),
       pt=>pt.x>=p.x-34&&pt.x<=p.x+34&&pt.y>=208&&pt.y<=276,()=>choose(p.id));
 }
 function clearFirstCue(){
  if(firstCueTimer!==null){cancel(firstCueTimer);firstCueTimer=null;}
  show('first-stop-ring',false);show('hint',false);
 }
 function waiting(){
  clearFirstCue();phaseTo('waiting');display();door(false);
  show('roadside',true);show('landed',false);show('exiting',false);animate('roadside','');
  const stop=stops[i];use('signIcon','icon-'+stop.id);
  by('signFace').setAttribute('fill',stop.color);by('signStand').setAttribute('fill',stop.stand);
  by('instruction').textContent='看站牌，点对应的乘客';
  announce(stop.name+'站到了。看看谁带着一样的标记。');
  if(i===0){
   // Correct window is already tappable and the bus is waiting before the cue starts.
   voice.show('zhan-bus-guide');
   by('hint').setAttribute('transform','translate(388 241)');
   // 35:10 P8 shows the roadside marker and the hand over window 2 together.
   // Their local timing is illustrative. The roadside marker is not a tap target.
   firstCueTimer=later(()=>{
    firstCueTimer=null;
    if(i===0&&phase==='waiting'){
     show('first-stop-ring',true);show('hint',true);animate('hint','point');
    }
   },1700);
  }
 }
 function choose(id){
  if(phase!=='waiting'||!remaining.has(id))return;
  const stop=stops[i];
  if(id!==stop.id)return; // No original wrong-tap feedback was verified.
  voice.clear();clearFirstCue();phaseTo('dismounting');remaining.delete(id);display();door(true);
  use('exitArt','p-'+id);use('landedArt','p-'+id);
  show('exiting',true);animate('exiting','dismount');
  by('instruction').textContent=stop.name+'站 · 到站下车';
  announce(stop.name+'乘客从车门下车。');
  later(()=>{
   show('exiting',false);show('landed',true);door(false);
   phaseTo('parked');
   later(()=>{
    if(!remaining.size){finish();return;}
    phaseTo('driving');announce('巴士开往下一站。');
    animate('roadside','roadgone');animate('courseSide','roadshift');animate('busRide','busbob');
    later(()=>{
     i++;display();show('landed',false);animate('courseSide','');animate('busRide','');
     const stop=stops[i];use('signIcon','icon-'+stop.id);by('signFace').setAttribute('fill',stop.color);by('signStand').setAttribute('fill',stop.stand);
     animate('roadside','roadnew');
     later(waiting,1310);
    },1270);
   },1470);
  },760);
 }
 function finish(){
  phaseTo('departing');animate('busRide','busleave');announce('四位乘客都到站了。');
  later(()=>{
   phaseTo('complete');
   by('lesson').setAttribute('display','none');
   ZhanRecognition.mount(svg,bind,voice);
  },1280);
 }
 phaseTo('intro');display();door(false);later(waiting,1250);
  return Object.freeze({close,visibility});
 }
 return Object.freeze({mount});
})();
