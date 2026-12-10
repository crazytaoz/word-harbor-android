/* Isolated development slice from the repository's original-art Da R2 prototype. */
const DaWorkshopUi=(()=>{
 'use strict';
 const TEMPLATE=`
<svg xmlns:xlink="http://www.w3.org/1999/xlink" id="wh-da-stage" viewBox="0 0 960 470" aria-label="打字学关：点紫色打字按钮给小鸟做屋">
<defs>
<linearGradient id="wh-da-lawn" x2="0" y2="1"><stop stop-color="#b9dd77"/><stop offset="1" stop-color="#91c868"/></linearGradient>
<linearGradient id="wh-da-sky" x2="0" y2="1"><stop stop-color="#c5eafb"/><stop offset="1" stop-color="#eff9ea"/></linearGradient>
<linearGradient id="wh-da-timber" x2="1" y2="1"><stop stop-color="#f8de90"/><stop offset="1" stop-color="#daa95d"/></linearGradient>
<linearGradient id="wh-da-oak" x2="0" y2="1"><stop stop-color="#d8a56b"/><stop offset="1" stop-color="#b77c4a"/></linearGradient>
<linearGradient id="wh-da-readBg" x2="0" y2="1"><stop stop-color="#b5ca83"/><stop offset="1" stop-color="#d5e0a7"/></linearGradient>
<pattern id="wh-da-fence" width="56" height="155" patternUnits="userSpaceOnUse"><path d="M1 154V45Q3 19 27 19Q50 20 55 44V154Z" fill="url(#wh-da-oak)" stroke="#b37d50" stroke-width="2"/><path d="M11 46v98m39-99v83" stroke="#e5b075" stroke-width="2.5" opacity=".56"/></pattern>
<g id="wh-da-chick"><path d="M-21 7l-17-10l11 15l-9 5l19 2" fill="#ecc044"/><ellipse cx="-3" cy="12" rx="23" ry="17" fill="#f3c14d"/><circle cx="7" cy="-2" r="18" fill="#ffe575"/><path d="M19-8l15 5l-13 6z" fill="#e39341"/><circle cx="11" cy="-5" r="6.8" fill="#fff9d6"/><circle cx="12" cy="-5" r="3" fill="#4a463d"/><path d="M-15 17q8-11 19 0q-10 10-19 0M-4-16l-8-7q13-4 19 6" fill="#ffd663"/><path d="M-7 27l-3 6m14-6l1 6" stroke="#db9750" stroke-width="2.8" stroke-linecap="round"/></g>
<g id="wh-da-pin"><path d="M-5 5h10L1 32H-1Z" fill="#676d6a"/><ellipse cx="0" cy="3" rx="10" ry="4.3" fill="#7f8581"/><path d="M-9 3h18v5q-9 6-18 0Z" fill="#5b6561"/><ellipse cx="0" cy="3" rx="9" ry="3" fill="#818981"/></g>
<clipPath id="wh-da-holeClip"><path d="M555 274V244Q555 226 570 224Q587 223 588 238V271Z"/></clipPath>
</defs>
<g id="wh-da-yard">
<rect width="960" height="470" fill="url(#wh-da-sky)"/>
<path d="M38 193l8-101L133 22l110 70v107Z" fill="#fff0d6"/><path d="M31 108l99-78l125 65" fill="none" stroke="#e77a65" stroke-width="25" stroke-linecap="round"/><rect x="141" y="106" width="67" height="52" rx="8" fill="#a5d5d9" stroke="#e98675" stroke-width="7"/><path d="M175 110v44m-27-23h56" stroke="#f6e5d4" stroke-width="4"/>
<rect y="105" width="960" height="155" fill="url(#wh-da-fence)"/>
<path d="M0 249H960V470H0Z" fill="url(#wh-da-lawn)"/><path d="M0 424q106-27 252 5T532 429T960 413v57H0Z" fill="#9bca6e"/>
<g><path d="M837 251q5-13 13-65q1-71-17-120l52-14q-1 67 5 113q10 67 23 84q-17 8-29-6q1 23-19 18l-9-18q-10 21-33 10z" fill="#bf9258"/>
<path d="M864 137q-27-32-66-38q-21 0-28-14M876 115q26-35 45-52" stroke="#bf9258" stroke-linecap="round" stroke-width="17" fill="none"/>
<path d="M843 223q21-63 7-126m39 137q-13-29-14-55" stroke="#d6aa69" stroke-width="7" fill="none"/>
<path d="M715 29q18-35 87-31q71-21 94 13q51-14 64 10v46q-38 17-64 4q-42 22-65 0q-31 13-65-5q-64 11-51-37Z" fill="#86c46c"/><ellipse cx="834" cy="20" rx="93" ry="30" fill="#9cd279" opacity=".72"/></g>
<ellipse cx="533" cy="398" rx="171" ry="21" fill="#6ba35c" opacity=".45"/>
<g id="wh-da-bench"><path d="M447 315l9 76h15l4-70m148-13l9 83h15l5-84" fill="#c68557"/><path d="M462 370l178-11m-167-41l-7 40" stroke="#a96c47" stroke-width="9"/><path d="M430 278l167-18l77 43l-209 23Z" fill="#fff1d2"/><path d="M430 278l35 48v23l-35-55Zm35 48l209-23v24l-209 22Z" fill="#ebd6b0"/></g>
<g id="wh-da-wood"><path d="M473 264l64-19l77 37l-94 24l-47-26Z" fill="#d9a25e"/><path d="M473 264l52-20l86 19l-84 27Z" fill="#f4d186"/>
<path id="wh-da-leftWall" visibility="hidden" d="M480 272l1-91l54-21v125l-8 9Z" fill="url(#wh-da-timber)" stroke="#e8b86d" stroke-width="3"/>
<path id="wh-da-backWall" visibility="hidden" d="M531 174l56 23v83l-56-29Z" fill="#ecc986" stroke="#e5b464" stroke-width="3"/>
<path id="wh-da-frontWall" visibility="hidden" fill-rule="evenodd" d="M529 286V197L570 160l42 48v59Z M555 274V244Q555 226 570 224Q587 223 588 238V271Z" fill="#ffe39b" stroke="#f2cf7d" stroke-width="3"/>
<path id="wh-da-entrance" visibility="hidden" d="M555 274V244Q555 226 570 224Q587 223 588 238V271Z" fill="#ae7d47"/>
<g id="wh-da-roof" visibility="hidden"><path d="M467 187l57-76l58 6l-59 94Z" fill="#ee7462"/><path d="M524 111l58 6l59 83l-14 5l-52-68l-51 74l-10-6Z" fill="#d9574d"/><path d="M482 171l48-55" stroke="#f68d73" stroke-width="4" opacity=".62"/></g>
<g id="wh-da-newBoard"><path d="M482 195l50-28l68 14l-62 32Z" fill="#ffe6a4" stroke="#ebbf73" stroke-width="3"/><path d="M490 198l50 18l52-27" fill="none" stroke="#e4b46b" stroke-width="3"/></g>
</g>
<g id="wh-da-carpenter"><ellipse cx="337" cy="328" rx="82" ry="17" fill="#6fa359" opacity=".67"/><path d="M316 293l-18 30q20 16 54-1l-5-26M350 295l9 28q25 12 49-7l-20-24" fill="#f1b34f" stroke="#f9edc9" stroke-width="6"/>
<path d="M297 274q2-52 35-68l35 1q36 28 31 71l-31 25l-62-4Z" fill="#ffcf9f"/>
<path d="M305 262l10-53l12 4l-3 49l46 3l-4-52l12-1l14 55q6 44-24 47l-58-6q-18-11-5-46Z" fill="#8e71ca" stroke="#765caa" stroke-width="3"/><circle cx="323" cy="261" r="7" fill="#f3d37d"/><circle cx="376" cy="264" r="7" fill="#f3d37d"/>
<path d="M300 237l-50 13l-24-9" fill="none" stroke="#ffcea0" stroke-width="21" stroke-linecap="round"/><path d="M229 235l-12-7m8 15l-12 1m16 0l-10 9" fill="none" stroke="#ffcea0" stroke-width="6" stroke-linecap="round"/>
<ellipse cx="343" cy="175" rx="72" ry="59" fill="#ffd5aa"/><path d="M280 172q-12-18 1-28l16 7m92-25q20-2 26 15l-15 8" stroke="#cb7c54" stroke-width="10" fill="none"/>
<ellipse cx="323" cy="174" rx="7" ry="9" fill="#513e39"/><ellipse cx="360" cy="171" rx="7" ry="9" fill="#513e39"/><ellipse cx="300" cy="186" rx="15" ry="8" fill="#f4ab92"/><ellipse cx="381" cy="183" rx="13" ry="7" fill="#f4ab92"/><path d="M334 198q13 10 25-2" stroke="#ab6455" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M265 157q3-66 61-77q58-18 83 55q-39 24-144 22Z" fill="#f7ad54"/><path d="M259 151q65-7 151-29q13 2 16 12q-23 27-163 34Z" fill="#f4ba61"/><path d="M302 102l26-17l31 47" fill="none" stroke="#ffcc78" stroke-width="10" stroke-linecap="round"/>
</g>
<g id="wh-da-swing"><path d="M388 230q32-20 48-40" fill="none" stroke="#ffcea0" stroke-width="19" stroke-linecap="round"/><path d="M421 198l39-71" stroke="#8a5d46" stroke-linecap="round" stroke-width="10"/><g transform="translate(460 132) rotate(23)"><rect x="-33" y="-13" width="66" height="26" rx="9" fill="#9c6647"/><ellipse cx="-27" cy="0" rx="10" ry="13" fill="#dbb57c"/><ellipse cx="27" cy="0" rx="9" ry="13" fill="#b8875a"/></g><ellipse cx="435" cy="190" rx="11" ry="14" fill="#ffd5a9"/></g>
<g id="wh-da-nailAnchor" transform="translate(510 179)"><g id="wh-da-movingPin"><use href="#wh-da-pin" xlink:href="#wh-da-pin"/></g></g>
<g id="wh-da-birdOnBranch" transform="translate(790 86)"><use href="#wh-da-chick" xlink:href="#wh-da-chick" transform="scale(-.95 .95)"/></g>
<g id="wh-da-flyingBird" visibility="hidden"><use href="#wh-da-chick" xlink:href="#wh-da-chick" transform="scale(.95)"/></g>
<g id="wh-da-birdInside" visibility="hidden" clip-path="url(#wh-da-holeClip)"><use href="#wh-da-chick" xlink:href="#wh-da-chick" transform="translate(569 246) scale(.8)"/></g>
<path d="M271 430l65-27l39 10l-38 27Z M323 445l71-23l31 16l-81 19Z" fill="#dcaa73"/><path d="M571 409l112-12l46 23v38l-154-1Z" fill="#719bd5" stroke="#6086bf" stroke-width="3"/><path d="M616 407v-12q5-11 29-8q12 4 15 15" fill="none" stroke="#5d87c5" stroke-width="7"/><path d="M583 424l132-3" stroke="#a3bde5" stroke-width="3"/>
<g id="wh-da-hitBurst" visibility="hidden" pointer-events="none"><text id="wh-da-pop" x="505" y="143" text-anchor="middle" fill="#e7ffab" stroke="#a5cb6b" stroke-width="5" paint-order="stroke fill" style="font-size:73px">打</text><path d="M476 175l-15-9m45 5l6-15m10 30l15-3" stroke="#ffec89" stroke-width="5" stroke-linecap="round"/></g>
<g id="wh-da-strike" visibility="visible" role="button" aria-label="打" tabindex="0"><circle cx="818" cy="341" r="39" fill="#7855b4"/><circle cx="818" cy="334" r="38" fill="#a281e3"/><path d="M796 315q8-10 21-10" fill="none" stroke="#d6baf8" stroke-width="4" stroke-linecap="round"/><text x="818" y="349" text-anchor="middle" fill="#fff7fc">打</text></g>
<text id="wh-da-hint" x="480" y="41" text-anchor="middle" fill="#587453" style="font-size:23px">点「打」，给小鸟做个家</text>
<g id="wh-da-stars" visibility="hidden" pointer-events="none">
<path d="M592 113l5 13l14 1l-11 10l3 15l-11-8l-13 8l4-15l-11-10l14-1Z" fill="#ffdc70"/>
<path d="M459 144l4 10l10 1l-8 7l2 10l-8-6l-9 6l3-10l-8-7l10-1Z" fill="#ffe399"/>
<path d="M667 205l5 14l14 1l-11 9l2 14l-10-8l-13 8l3-14l-11-9l15-1Z" fill="#ffc799"/>
</g>
</g>
<g id="wh-da-recognition" visibility="hidden" aria-label="认关开场：绿色背景与有眼睛的钉子"><rect width="960" height="470" fill="url(#wh-da-readBg)"/><path d="M0 336q465-71 960-16v150H0Z" fill="#e2e8b3" opacity=".28"/>
<g tabindex="0" role="button" aria-label="点钉子看打字" id="wh-da-nailHero" transform="translate(450 170)"><path d="M-19 24q9 110 19 131q10-21 19-131Z" fill="#626f5a"/><path d="M-47 8v22q11 28 47 28q39-1 48-27V8Z" fill="#65745e"/><ellipse cy="9" rx="48" ry="20" fill="#849079"/><circle cx="-19" cy="34" r="8" fill="#eff3db"/><circle cx="18" cy="34" r="8" fill="#eff3db"/><circle cx="-18" cy="35" r="4" fill="#365b6b"/><circle cx="19" cy="35" r="4" fill="#365b6b"/></g>
<path pointer-events="none" id="wh-da-guideHand" d="M506 246l-42-34q-10-6-15 1q-5 6 3 12l18 13q-12 0-13 8q-1 6 6 11l29 18q21 12 33-5q8-13-4-26l-15-15q-6-4-10 0" fill="#fbfcf1" stroke="#c1d9c4" stroke-width="4"/>
<rect x="812" y="12" width="130" height="42" rx="20" fill="#f5f2d5"/><text x="877" y="42" text-anchor="middle" fill="#677a54" style="font-size:23px">认一认</text>
</g><g id="wh-da-recognition-room" visibility="hidden"></g>
<g id="wh-da-read-room" visibility="hidden"></g>
<g id="wh-da-practice-room" visibility="hidden"></g>
<g id="wh-da-writing-room" visibility="hidden"></g>
</svg>
`;
 // R2 development assumptions, not counts verified from the video.
 const provisionalStrikes=Object.freeze([2,3,2,2]);
 const build=[
  {name:'固定底座',x:514,y:178,parts:[],panel:true},
  {name:'固定侧板',x:489,y:175,parts:['leftWall','backWall'],panel:true},
  {name:'固定带孔面板',x:529,y:196,parts:['leftWall','backWall','frontWall','entrance'],panel:false},
  {name:'固定红屋顶',x:493,y:161,parts:['leftWall','backWall','frontWall','entrance','roof'],panel:false}
 ];
 const parts=['leftWall','backWall','frontWall','entrance','roof'];
 function mount(host,options={}){
  const model=DaWorkshopState.create(options.strikeCounts||provisionalStrikes);
  host.innerHTML='<section class="wordharbor-da-workshop" aria-label="打字关卡">'+TEMPLATE+
    '<div class="da-writing-overlay" aria-label="写字练习" hidden></div>'+
    '<span class="da-stage-badge" aria-hidden="true"><b>学</b>　认　读　练　写</span>'+
    '<p class="da-workshop-live" role="status" aria-live="polite"></p>'+
    '<button type="button" class="da-reward-claim" hidden><span aria-hidden="true">⌂ </span>完成并回地图</button>'+
    '<p class="da-workshop-boundary" hidden>点钉子，看看「打」由哪两部分组成。</p></section>';
  const content=host.firstElementChild, timers=new Set();
  const by=id=>content.querySelector('#wh-da-'+id);
  const svg=by('stage'), button=by('strike');
  const show=(id,yes)=>by(id).setAttribute('visibility',yes?'visible':'hidden');
  const speak=s=>{content.querySelector('.da-workshop-live').textContent=s;};
  const animate=(id,cls)=>{const n=by(id);n.classList.remove(cls);n.getBoundingClientRect();n.classList.add(cls);};
  let active=true,down=null;
  function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);if(active)fn();},ms);timers.add(id);return id;}
  const hidden=()=>Boolean(options.hidden&&options.hidden());
  function sync(){
    const s=model.snapshot();
    svg.dataset.phase=s.phase==='placing'?'assembly':s.phase==='swing'||s.phase==='hit'?'learn':s.phase;
    svg.dataset.bird=s.bird;
    svg.dataset.piece=String(s.piece);svg.dataset.strikes=String(s.strikes);svg.dataset.total=String(s.total);
    button.setAttribute('aria-disabled',String(s.locked));
  }
  function paintPiece(){
    const s=model.snapshot(), cfg=build[s.piece];
    parts.forEach(id=>show(id,cfg.parts.includes(id)));show('newBoard',cfg.panel);
    by('nailAnchor').setAttribute('transform','translate('+cfg.x+' '+cfg.y+')');
    by('movingPin').setAttribute('transform','translate(0 '+(s.strikes*10)+')');
    show('nailAnchor',true);
    by('hint').textContent=s.piece===0?'点「打」，给小鸟做个家':cfg.name+' · 点「打」';
    sync();
  }
  function welcome(){
    if(options.cueVoice)options.cueVoice.stop();
    button.setAttribute('tabindex','-1');show('strike',false);
    show('birdOnBranch',false);show('flyingBird',true);
    by('hint').textContent='小鸟的新家做好了';
    animate('flyingBird','da-fly-roof');sync();
    later(()=>{
      if(!model.roof())return;
      by('flyingBird').classList.remove('da-fly-roof');by('flyingBird').style.transform='translate(553px,95px) scaleX(-1)';
      sync();
      later(()=>{
        animate('flyingBird','da-into-hole');
        later(()=>{
          if(!model.inside())return;
          show('flyingBird',false);show('birdInside',true);show('stars',true);animate('stars','da-twinkle');
          speak('小鸟住进新家了');sync();
          later(()=>{
            if(!model.recognize())return;
            show('yard',false);show('recognition',true);sync();
            svg.setAttribute('aria-label','打字认关开场：有眼睛的钉子');
            content.querySelector('.da-stage-badge').innerHTML='学　<b>认</b>　读　练　写';
            content.querySelector('.da-workshop-boundary').hidden=false;
            speak('点钉子，看看「打」由哪两部分组成。');
            if(options.cueVoice)options.cueVoice.show({kind:'guide',lane:'nail',key:'da-nail-guide',text:'点一下有眼睛的钉子。'});
            if(options.onWorkshopEnd)options.onWorkshopEnd();
          },1270);
        },760);
      },430);
    },900);
  }
  function hit(){
    if(!active||hidden()||!model.begin())return;
    sync();animate('swing','da-swing');
    later(()=>{
      if(!model.impact())return;
      const s=model.snapshot();
      by('movingPin').setAttribute('transform','translate(0 '+(s.strikes*10)+')');
      show('hitBurst',true);by('pop').setAttribute('fill',s.total%2?'#e7ffab':'#ffd09b');
      speak(build[s.piece].name+'，敲了一下');sync();
    },166);
    later(()=>{
      show('hitBurst',false);
      if(!model.settle())return;
      const s=model.snapshot();sync();
      if(s.phase==='learn')return;
      show('nailAnchor',false);
      if(s.phase==='welcome'){welcome();return;}
      later(()=>{
        if(!model.nextPiece())return;
        paintPiece();animate('wood','da-assemble');
        const cfg=build[model.snapshot().piece];
        if(cfg.panel)animate('newBoard','da-incoming');
        speak(cfg.name);
        later(()=>{model.ready();sync();},580);
      },270);
    },490);
  }
  function local(e){
    const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  }
  ZhiCourseUi.bindMotion(button,e=>{
    if(!active||hidden()||down||e.button!==0||model.snapshot().locked)return false;
    down={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};e.preventDefault();return true;
  },e=>{
    if(down&&down.id===e.pointerId&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>13)down.moved=true;
  },e=>{
    if(!down||down.id!==e.pointerId)return;
    const start=down;down=null;
    if(e.type!=='pointerup'||hidden()||start.moved||Math.hypot(e.clientX-start.x,e.clientY-start.y)>=13)return;
    const end=local(e);
    if(Math.hypot(end.x-818,end.y-336)<43)hit();
  });
  const visibility=()=>{if(hidden())down=null;};
  document.addEventListener('visibilitychange',visibility);
  button.addEventListener('keydown',e=>{
    if(e.isTrusted&&!e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();hit();}
  });
  // Assistive activation emits a trusted click without a preceding touch sequence.
  button.addEventListener('click',e=>{if(e.isTrusted&&e.detail===0)hit();});
  const boundary=content.querySelector('.da-workshop-boundary');
  const claim=content.querySelector('.da-reward-claim');
  let doneReady=false;
  const complete=()=>{
    if(!active||!doneReady||hidden()||typeof options.onComplete!=='function')return;
    doneReady=false;claim.disabled=true;options.onComplete();
  };
  if(options.onComplete){
    ZhiCourseUi.bindTap(content,n=>n===claim?n:null,complete);
    claim.addEventListener('click',e=>{if(e.isTrusted)complete();});
  }
  const writing=DaWritingUi.mount(svg,content.querySelector('.da-writing-overlay'),{
    hidden,
    speak,
    cueVoice:options.cueVoice,
    finish:()=>{
      doneReady=true;claim.hidden=false;speak('五笔都完成了，确认后返回地图。');
    }
  });
  const practice=DaPracticeUi.mount(svg,{
    hidden,cueVoice:options.cueVoice,
    speak,
    finish:()=>{
      if(options.onPracticeEnd)options.onPracticeEnd();
      writing.start();
    }
  });
  const read=DaReadUi.mount(svg,{
    hidden,
    speak,
    finish:()=>{
      if(options.onReadEnd)options.onReadEnd();
      practice.start();
    }
  });
  const stopRecognition=DaRecognitionUi.mount(svg,{
    hidden,
    speak,
    begin:()=>{
      if(options.cueVoice)options.cueVoice.stop();
      boundary.hidden=true;
      content.querySelector('.da-stage-badge').hidden=true;
    },
    finish:()=>{
      if(options.onRecognitionEnd)options.onRecognitionEnd();
      read.start();
    }
  });
  paintPiece();
  if(options.cueVoice)options.cueVoice.show({kind:'guide',key:'da-workshop-guide',text:'点右下角的紫色按钮，敲钉子，给小鸟做个家。'});
  return ()=>{
    if(!active)return;
    active=false;down=null;timers.forEach(clearTimeout);timers.clear();
    document.removeEventListener('visibilitychange',visibility);
    stopRecognition();read.dispose();practice.dispose();writing.dispose();host.textContent='';
  };
 }
 return Object.freeze({mount});
})();
