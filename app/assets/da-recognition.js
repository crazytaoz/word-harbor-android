/* Original-art R2 recognition port; no inferred reading, recording or audio. */
const DaRecognitionUi=(()=>{
 'use strict';
 const txt=(x,y,s,size=30,fill='#24476a',extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" style="font-size:${size}px" ${extra}>${s}</text>`;
 const rr=(x,y,w,h,r,fill,edge='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${edge}" stroke-width="4"/>`;
 const pill=s=>rr(20,14,205,44,21,'#fff5d5')+txt(122,46,s,23,'#785543');
 const c=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
 function mount(svg,callbacks){
  const by=id=>svg.querySelector('#wh-da-'+id);
  const layer=by('recognition-room'),nailTarget=by('nailHero'),timers=new Set();
  const show=(el,state)=>el.setAttribute('visibility',state?'visible':'hidden');
  let active=true,down=null;
  function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);if(active)fn();},ms);timers.add(id);return id;}
  function set(phase,label,markup){
    svg.dataset.phase=phase;svg.setAttribute('aria-label',label);
    callbacks.speak(label);layer.innerHTML=markup;
  }
  function finish(){
    svg.dataset.phase='recognition-done';
    svg.setAttribute('aria-label','打字认关完成');
    callbacks.finish();
  }
 const nail=(x,y,scale)=>`<g transform="translate(${x} ${y}) scale(${scale})"><path d="M-19 24q9 110 19 131q10-21 19-131Z" fill="#626f5a"/><path d="M-47 8v22q11 28 47 28q39-1 48-27V8Z" fill="#65745e"/><ellipse cy="9" rx="48" ry="20" fill="#849079"/>${c(-18,35,8,'#eff3db')}${c(18,35,8,'#eff3db')}${c(-18,35,4,'#365b6b')}${c(19,35,4,'#365b6b')}</g>`;
 const hand=`<path d="M168 269l-48-47v-47l39 10l52 24v-62q0-15 12-15t12 16v48h8v-58q0-14 12-14t12 15v55h9v-42q0-14 12-14t11 15v48h7v-29q0-12 11-12t11 14v74q0 37-30 52l-42 17q-33 10-53-10z" fill="#f3bc8c" stroke="#cf976c" stroke-width="5"/>`;
 function components(){
  if(!active||svg.dataset.phase!=='recognition')return;
  show(by('recognition'),false);show(layer,true);
  callbacks.begin();
  set('parts','手是提手旁，钉子变成丁',`<rect width="960" height="470" fill="url(#wh-da-readBg)"/>${pill('认 · 手与钉子')}
  <g class="da-course-move">${hand}</g>${nail(685,162,.95)}<g id="wh-da-radicals" visibility="hidden">${txt(266,240,'扌',104,'#617d40')}${txt(685,238,'丁',104,'#f1efd1')}${txt(479,240,'＋',64,'#78985a')}</g>`);
  later(()=>show(by('radicals'),true),1120);
  later(()=>{by('radicals').innerHTML=txt(478,293,'打',175,'#5e7c39');callbacks.speak('扌 和 丁 合成 打');},2540);
  later(()=>room(0),3820);
 }
 function room(step){
  const words=['打','敲打','打扫'], word=words[step];
  svg.dataset.recognitionStep=String(step);
  const debris=step!==0?`<g id="wh-da-crumbs">
  <g transform="translate(689,328) rotate(72)"><path d="M-21-9h42l-6 28h-30z" fill="#9cd8e9" stroke="#538ca1" stroke-width="4"/><ellipse cy="-9" rx="21" ry="7" fill="#d0edec" stroke="#538ca1" stroke-width="4"/></g>
  ${[[609,350],[640,374],[675,347],[720,373],[747,349]].map(([x,y],i)=>`<path d="M${x} ${y}l12-5l11 9l-17 8z" fill="${i%2?'#b47759':'#eec18f'}"/>`).join('')}</g>`:'';
  const base=`<rect width="960" height="470" fill="#a3d8d1"/><path d="M480 0V291m42-290v287m42-287v289m42-290v290m42-290v290m42-290v289m42-289v290m42-290v290m42-290v290m42-290v290m42-290v290" stroke="#c1e8df" stroke-width="17"/><path d="M0 295h960v175H0z" fill="#d9a77c"/><path d="M0 334h960M0 386h960M0 436h960M260 296L197 470m316-174l7 174m213-174l75 174" stroke="#be8c67" stroke-width="4"/>${pill('认 · 词语小屋')}${rr(56,131,282,172,26,'#fffff2')}${txt(197,236,word,step===0?94:67,'#3b5e54','id="wh-da-word-card"')}
  <g id="wh-da-leafFrame" transform="rotate(${step===0?-15:0} 690 150)" class="${step===1?'da-frame-fix':''}">${rr(620,78,140,145,8,'#f5aa55','#bd7546')}${rr(633,91,114,119,4,'#fff1c4')}<path d="M652 186q-5-67 80-78q-9 68-80 78m1-1l57-51" fill="#88b36b" stroke="#5d9b60" stroke-width="4"/></g>
  <g>${rr(784,258,74,79,14,'#579ccb','#306b92')}${rr(772,251,98,19,9,'#73bcde')}${txt(820,310,'♻',27,'#c9e8ed')}</g>${debris}`;
  const robot=`<g class="da-cleaner-go">${rr(742,288,110,43,17,'#e7b744','#b26c36')}${c(764,330,16,'#4e5471')}${c(827,330,16,'#4e5471')}${c(770,289,14,'#ee765b')}${rr(717,307,47,19,7,'#559dd6','#386d95')}${rr(703,317,31,20,6,'#68bbdf')}</g>`;
  set('word-room',word,`${base}${step===0?nail(550,186,.67):step===1?`<g class="da-course-move">${nail(596,181,.52)}</g>`:robot}`);
  if(step===2)later(()=>{const n=by('crumbs');if(n)show(n,false);},1890);
  later(()=>{if(step<2)room(step+1);else finish();},step===0?2650:3200);
 }

  ZhiCourseUi.bindMotion(nailTarget,e=>{
    if(!active||callbacks.hidden()||svg.dataset.phase!=='recognition'||down||e.button!==0)return false;
    down={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};e.preventDefault();return true;
  },e=>{
    if(down&&down.id===e.pointerId&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>16)down.moved=true;
  },e=>{
    if(!down||down.id!==e.pointerId)return;
    const start=down,b=nailTarget.getBoundingClientRect();down=null;
    if(e.type==='pointerup'&&!callbacks.hidden()&&!start.moved&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<16&&
       e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom)components();
  });
  const visibility=()=>{if(callbacks.hidden())down=null;};
  document.addEventListener('visibilitychange',visibility);
  nailTarget.addEventListener('keydown',e=>{
    if(e.isTrusted&&!e.repeat&&!callbacks.hidden()&&(e.key===' '||e.key==='Enter')){e.preventDefault();components();}
  });
  nailTarget.addEventListener('click',e=>{if(e.isTrusted&&e.detail===0&&!callbacks.hidden())components();});
  return ()=>{
    active=false;down=null;timers.forEach(clearTimeout);timers.clear();
    document.removeEventListener('visibilitychange',visibility);
  };
 }
 return Object.freeze({mount});
})();
