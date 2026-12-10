/* R2 space art; the first real project cue has a manual text fallback, never an announced answer by default. */
const DaPracticeUi=(()=>{
 'use strict';
 const txt=(x,y,s,size=30,fill='#24476a',extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" style="font-size:${size}px" ${extra}>${s}</text>`;
 const rr=(x,y,w,h,r,fill,edge='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${edge}" stroke-width="4"/>`;
 const pill=(s)=>rr(20,14,205,44,21,'#fff5d5')+txt(122,46,s,23,'#785543');
 const c=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
 function robo(i,x,y){
  const color=['#ef6355','#93c97c','#ea84ad'][i], shell=['#ef6952','#ecf6df','#fbe5ed'][i];
  const arms=i===0?`<path d="M-38 7q-44 4-50-47m125 47q44 4 50-47" fill="none" stroke="#eb6054" stroke-width="24" stroke-linecap="round"/>`:i===1?`<path d="M-34-4l-33 32m99-32l38 32" stroke="#879b99" stroke-width="14" stroke-linecap="round"/>`:'';
  return `<g transform="translate(${x} ${y})">${arms}${rr(-42,-53,84,86,i===2?39:19,shell,color)}${rr(-31,-35,62,47,12,'#233c59')}${c(-12,-12,6,'#96f1e8')}${c(13,-12,6,'#96f1e8')}${rr(-34,29,25,11,5,color)}${rr(9,29,25,11,5,color)}<path d="M-27 44l-9 18l16-10m50-8l9 18l-16-10" fill="#71eef0"/>${i===2?`<path d="M-3-54l-23-18v25l24-8l24-17v25z" fill="#e67ba6"/>`:i===1?`<path d="M-13-69v19m27-19v19" stroke="#9cd38b" stroke-width="6" stroke-linecap="round"/>`:''}</g>`;
 }
 function space(count,arrival,depart){
  return `<rect width="960" height="470" fill="#213766"/><path d="M0 329h960v141H0z" fill="#477ba7"/><path d="M0 60H597l-49 241H0Z" fill="#6ec7ec" stroke="#43658e" stroke-width="19"/><path d="M0 233q78-59 160 14q78-86 159 3q82-58 247 3l-10 33H0z" fill="#c6f4f4"/><path d="M387 259V156h23v104m33 0V175h26v83m46 3v-53h33v53" fill="#a0dfee"/>
  <path d="M618 53l307-20l25 240l-336 28z" fill="#344e8a" stroke="#557ac0" stroke-width="10"/>${rr(646,85,241,133,14,'#155976','#228aa4')}<path d="M660 108h210m-210 20h210m-210 21h210m-210 20h210m-210 21h210" stroke="#248c9d" stroke-width="3"/>${count?txt(710,164,'◇ '+count+'/3',30,'#80f4ec'):''}
  ${rr(644,241,75,47,7,'#56bbde')}${rr(732,235,65,58,8,'#ddab49')}${rr(808,238,18,57,6,'#132b5a')}${c(866,261,23,'#f8cb64')}${c(857,239,14,'#ed7965')}
  ${rr(52,87,206,251,34,'#efbd59','#5273a5')}${rr(104,113,139,194,12,arrival?'#24587e':'#ffe094','#3c5f8c')}<path d="M106 204h135M39 312h240M99 341l-50 74h249l-45-74" stroke="#45618b" stroke-width="17" fill="none"/>${pill('练 · 太空机器人')}
  <g class="${depart?'da-robot-fly':''}">${[571,476,380].slice(0,count).map((x,i)=>`<g data-da-robot="${i}" class="${arrival&&i===count-1?'da-robot-rise':''}">${robo(i,x,300+(i%2)*30)}</g>`).join('')}</g>`;
 }

 const announceArt=`<path d="M371 118h10l10-8v27l-10-8h-10z" fill="#ecffff"/><path d="M397 115q10 9 0 18m4-22q15 13 0 26" fill="none" stroke="#ecffff" stroke-width="2.5"/>`;
 const button=(index,label,art)=>`<g data-da-choice="${index}" role="button" aria-label="${label}" tabindex="0">${art}</g>`;
 function mount(svg,callbacks){
  const layer=svg.querySelector('#wh-da-practice-room'),timers=new Set();
  const model=DaPracticeState.create();
  let active=true,started=false;
  function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);if(active)fn();},ms);timers.add(id);return id;}
  function set(label,markup){
    const s=model.snapshot();svg.dataset.phase=s.phase;svg.dataset.robots=String(s.robots);
    svg.dataset.question=String(s.index);svg.setAttribute('aria-label',label);
    layer.innerHTML=markup;callbacks.speak(label);
  }
  function bind(node,fn,enabled=()=>true){
    let press=null;
    ZhiCourseUi.bindMotion(node,e=>{
      if(!active||callbacks.hidden()||press||e.button!==0||model.snapshot().phase!=='quiz'||!enabled())return false;
      press={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};e.preventDefault();return true;
    },e=>{
      if(press&&press.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>16)press.moved=true;
    },e=>{
      if(!press||press.id!==e.pointerId)return;
      const start=press,b=node.getBoundingClientRect();press=null;
      if(e.type==='pointerup'&&!callbacks.hidden()&&!start.moved&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<16&&
         e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom)fn();
    });
    node.addEventListener('keydown',e=>{if(e.isTrusted&&!e.repeat&&!callbacks.hidden()&&(e.key===' '||e.key==='Enter')){e.preventDefault();fn();}});
    node.addEventListener('click',e=>{if(e.isTrusted&&e.detail===0&&!callbacks.hidden())fn();});
  }
  function draw(){
    const s=model.snapshot(),q=s.question;
    const choices=q.slots.map((word,i)=>button(i,word,rr(318+124*i,372,104,75,12,'#1c7d9e','#72ebed')+
      txt(370+124*i,424,word,45,'#e4fffd'))).join('');
    const cue=s.index===0?'听音选字':q.prompt;
    const speaker='<g data-da-speaker role="button" aria-label="听一听题目" tabindex="0">'+
      rr(347,100,82,57,12,'transparent')+announceArt+'</g>';
    set('第'+(s.index+1)+'题：'+cue,
      space(s.robots,false,false)+rr(340,92,217,72,12,'#206c8c','#73ecee')+
      (s.index===0?speaker:'')+txt(s.index===0?478:449,138,cue,s.index===0?27:41,'#ecffff')+
      choices+txt(166,355,'',21,'#ffe8aa','id="wh-da-quiz-note"'));
    const cards=Array.from(layer.querySelectorAll('[data-da-choice]'));
    cards.forEach((node,i)=>bind(node,()=>choose(i),canChoose));
    if(s.index===0&&callbacks.cueVoice){
      bind(layer.querySelector('[data-da-speaker]'),()=>callbacks.cueVoice.replay());
      callbacks.cueVoice.show({kind:'target',key:'da-han',text:'打',
       update:ready=>cards.forEach(card=>card.setAttribute('aria-disabled',String(!ready)))});
    }
  }
  function canChoose(){
    const s=model.snapshot();
    return s.phase==='quiz'&&(s.index!==0||callbacks.cueVoice&&callbacks.cueVoice.mayChoose());
  }
  function choose(i){
    if(!active||callbacks.hidden()||!canChoose())return;
    const result=model.choose(i),s=model.snapshot();
    if(result==='wrong'){
      const hint=layer.querySelector('#wh-da-quiz-note');
      hint.textContent='再看看题目。';callbacks.speak('再看看题目。');
    }else if(result==='correct'){
      if(s.index===0&&callbacks.cueVoice)callbacks.cueVoice.stop();
      set(s.question.word+'，'+s.question.robot+'出舱',
        space(s.robots,true,false)+rr(340,92,217,72,12,'#206c8c','#73ecee')+txt(449,138,s.question.word,44,'#ecffff'));
      later(()=>{
        if(!model.next())return;
        if(model.snapshot().phase==='quiz')draw();else depart();
      },2900);
    }
  }
  function depart(){
    set('三只机器人同框，随后飞向窗外',space(3,false,true));
    later(()=>{
      if(!model.finish())return;
      set('太空机器人练关结束',space(0,false,false));
      callbacks.finish();
    },2400);
  }
  function start(){
    if(!active||started)return;
    started=true;
    svg.querySelector('#wh-da-read-room').setAttribute('visibility','hidden');
    layer.setAttribute('visibility','visible');draw();
  }
  function dispose(){active=false;timers.forEach(clearTimeout);timers.clear();}
  return Object.freeze({start,dispose});
 }
 return Object.freeze({mount});
})();
