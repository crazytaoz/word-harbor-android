/* First lesson: 目. No analytics, external requests, microphone or voice scoring. */
(() => {
  'use strict';
  const stages=['learn','know','read','quiz','write'];
  const names=['学','认','读','练','写'];
  const labels=['眼睛的故事','认识「目」','开口读一读','码头找字','动手写一写'];
  const words=[
    {word:'目',pinyin:'mù',sound:'mu',meaning:'「目」就是眼睛。'},
    {word:'目光',pinyin:'mù guāng',sound:'muguang',meaning:'眼睛看向的方向。'},
    {word:'眉目',pinyin:'méi mù',sound:'meimu',meaning:'这里指眉毛和眼睛。'}
  ];
  const quiz=[
    {cue:'听一听，找出听到的字',prompt:'♫',sound:'mu',choices:['火','目','上','个']},
    {cue:'选一个字，把词补完整',prompt:'眉？',sound:'meimu',choices:['目','石','月','田']},
    {cue:'选一个字，把词补完整',prompt:'？光',sound:'muguang',choices:['日','田','目','山']}
  ];
  const strokes=[
    [[100,64],[102,126],[101,187],[99,248]],
    [[103,65],[153,64],[202,64],[252,64],[253,125],[253,187],[253,250]],
    [[105,124],[153,124],[202,123],[250,123]],
    [[106,183],[153,184],[202,184],[249,183]],
    [[106,243],[153,241],[202,241],[249,242]]
  ];
  const strokeNames=['竖','横折','横','横','横'];
  const by=(x)=>document.getElementById(x);
  const shell=by('stage');
  const load=(k,f)=>{try{const value=JSON.parse(localStorage.getItem(k));return value===null?f:value;}catch(err){return f;}};
  const save=(k,v)=>{try{ localStorage.setItem(k,JSON.stringify(v)); }catch(err){} };
  let highest=Math.max(0,Math.min(4,Number(load('wordharbor.progress',0))||0));
  let finished=load('wordharbor.finished',false)===true, muted=load('wordharbor.muted',false)===true;
  let autoTimers=[], scene='map', story=0, flash=0, read=0, round=0, correct=false, stroke=0;
  let currentVoice=null, pendingBoarding=null, gfx=0;
  const wordsSound=['mu','muguang','meimu','learn1','learn2','learn3','read','correct','again','win','stroke','intro'];
  const voice=new Map();
  const audioContext=()=>{try{if(!gfx)gfx=new (window.AudioContext||window.webkitAudioContext)();return gfx;}catch(err){return null;}};
  function settleVoice(run){
    if(!run||currentVoice!==run)return;
    currentVoice=null;
    shell.classList.remove('speaking');
    if(run.done)run.done();
  }
  function stopAudio(){
    const run=currentVoice;
    if(run){run.audio.pause();settleVoice(run);}
  }
  function say(k,done){
    if(muted||wordsSound.indexOf(k)<0){if(done)done();return;}
    stopAudio();
    let a=voice.get(k);
    if(!a){
      a=new Audio('audio/'+k+'.mp3');
      a.addEventListener('playing',()=>{
        if(currentVoice&&currentVoice.audio===a&&!a.paused)shell.classList.add('speaking');
      });
      a.addEventListener('ended',()=>{
        if(currentVoice&&currentVoice.audio===a&&a.ended)settleVoice(currentVoice);
      });
      a.addEventListener('error',()=>{
        if(currentVoice&&currentVoice.audio===a)settleVoice(currentVoice);
      });
      voice.set(k,a);
    }
    if(a.readyState>0)a.currentTime=0;
    const run={audio:a,done};
    currentVoice=run;
    try{
      const result=a.play();if(result&&result.catch)result.catch(()=>settleVoice(run));
    }catch(err){settleVoice(run);}
  }
  function jingle(good){
    if(muted)return; const a=audioContext(); if(!a)return;
    const result=a.resume();if(result&&result.catch)result.catch(()=>{});
    const t=a.currentTime;
    (good?[523.25,659.25,783.99]:[290,244]).forEach((note,i)=>{
      const start=t+i*.09,osc=a.createOscillator(), gain=a.createGain();
      osc.type='sine';osc.frequency.value=note;osc.connect(gain);gain.connect(a.destination);
      gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.085,start+.02);
      gain.gain.exponentialRampToValueAtTime(.001,start+.17);osc.start(start);osc.stop(start+.19);
    });
  }
  const later=(fn,ms)=>{const timer=setTimeout(fn,ms);autoTimers.push(timer);return timer;};
  const clear=()=>{pendingBoarding=null;autoTimers.forEach(clearTimeout);autoTimers=[];};
  const speaker='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 19h9l12-9v28l-12-9H7z" fill="currentColor"/><path d="M34 17q7 7 0 14m5-20q13 12 0 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
  const mic='<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="18" y="5" width="12" height="23" rx="6" fill="currentColor"/><path d="M13 22v2a11 11 0 0 0 22 0v-2m-11 13v7m-7 0h14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
  function chrome(){
    if(scene==='map')return `<header class="top"><span class="flag">字趣港湾</span><button id="mute" class="bubble icon" aria-label="${muted?'打开声音':'关闭声音'}">${muted?'静音':speaker}</button></header>`;
    return `<header class="top"><button id="home" class="bubble icon" aria-label="回到地图"><span aria-hidden="true">‹</span></button>
      <nav aria-label="闯关阶段">${names.map((n,i)=>`<button data-stage="${i}" class="tab tab${i} ${stages[i]===scene||i===4&&scene==='win'?'here':''}" aria-label="${labels[i]}" ${i>highest?'disabled':''} ${stages[i]===scene?'aria-current="step"':''}>${n}</button>`).join('')}</nav>
      <button id="mute" class="bubble icon" aria-label="${muted?'打开声音':'关闭声音'}">${muted?'静音':speaker}</button></header>`;
  }
  function sceneTo(s,sound){
    clear(); stopAudio(); scene=s;
    const index=stages.indexOf(s);
    if(index>=0){highest=Math.max(highest,index);save('wordharbor.progress',highest);}
    if(s==='learn')story=0;
    if(s==='know')flash=0;
    if(s==='read')read=0;
    if(s==='quiz'){round=0;correct=false;}
    if(s==='write')stroke=0;
    render();
    if(sound)say(sound);
    else if(s==='learn')say('learn1');
    else if(s==='know')say('mu');
    else if(s==='read')say('read');
  }
  function map(){
    return `<section class="mapcard"><span class="kicker">启蒙识字 · 第 1 关</span><h1>字趣港湾</h1>
      <p>跟着伙伴逛字趣小镇</p>
      <div class="notches"><span>学</span><span>认</span><span>读</span><span>练</span><span>写</span></div>
      <button id="start" class="pill mainbtn">${finished?'再玩一次':highest?'继续学习':'出发认字'}</button></section>
      <div class="maptrack">${['人','个','上','目','耳','下','手'].map((han,i)=>
        `<i class="maptrack-${i}">${i===3?'<button id="lesson-marker" aria-label="打开目字关卡">目</button>':'<span aria-hidden="true">'+han+'</span>'}</i>`).join('')}</div>
      <div class="maptoys">${Art.mascot('dog','mapmic')}${Art.mascot('alpaca','mapmoss')}${Art.mascot('swing','mapbead')}</div>
      <div class="islandStep"><span>目</span><small>眼睛的秘密</small></div>`;
  }
  const storySteps=[
    ['奇怪的店招','小镇上来了一张新海报。你能从画里找到眼睛吗？'],
    ['眼睛像什么？','看，一只眼睛转过来，像不像一个长长的方框？'],
    ['眼睛变成字','外面是方框，里面加上两条横，就成了「目」。']
  ];
  function learn(){
    const [head,sub]=storySteps[story];
    const icon=story===0?'<div class="eye-sign" aria-hidden="true"><i></i></div>':story===1?'<div class="eye-sign upright" aria-hidden="true"><i></i></div>':'<div class="big-sign">目</div>';
    return `<section class="teachboard story-${story}"><span class="kicker">第 ${story+1} 幕 / 3</span>${icon}<h1>${head}</h1><p>${sub}</p></section>
      <div class="learntoys">${Art.mascot('builder','story-builder')}${Art.mascot('shades','story-shades')}${Art.mascot('radio','story-radio')}${Art.mascot('reader','story-reader')}${Art.mascot('monocle','story-monocle')}</div>
      ${story===2?'<div class="flycapsule" aria-hidden="true">✶</div>':''}
      <div class="bottom"><button class="bubble icon" data-say="learn${story+1}" aria-label="重播讲解">${speaker}</button><button id="next" class="pill">${story===2?'去认字':'继续看'} <span>›</span></button></div>`;
  }
  function know(){
    const o=words[flash];
    return `<section class="knowledge"><span class="kicker">点一点字卡，听它怎么读</span><button class="wordcard" data-say="${o.sound}" aria-label="播放 ${o.word} 的读音"><small>${o.pinyin}</small><strong>${o.word}</strong><i>${speaker}</i></button>
      <div class="chips">${words.map((a,i)=>`<button data-word="${i}" aria-pressed="${flash===i}">${a.word}</button>`).join('')}</div><p>${o.meaning}</p></section>
      ${Art.mascot('boy','knowtoy')}${flash===1?'<div class="eye-beam" aria-hidden="true"></div>':''}<div class="bottom"><button id="next" class="pill">去读一读 <span>›</span></button></div>`;
  }
  function readPage(){
    const a=words[read];
    return `<div class="hearts" aria-hidden="true">${[0,1,2].map(i=>`<span class="${i<read?'done':''}">♥</span>`).join('')}</div>
      <section class="readcard"><span class="kicker">跟读练习 · ${read+1} / ${words.length}</span><span class="reading">${a.word}</span><small>${a.pinyin}</small>
      <button class="bubble icon mic" data-say="${a.sound}" aria-label="播放示范读音">${mic}</button>
      <p>点麦克风听示范，自己读一遍。</p><small class="no-score">离线跟读，不录音、不评分</small></section>
      ${Art.mascot('monocle','readtoy')}<span class="readstar" aria-hidden="true">✦</span><div class="bottom"><button id="next" class="pill">${read===2?'去码头练习':'读下一个'} <span>›</span></button></div>`;
  }
  function quizPage(){
    const q=quiz[round];
    return `<section class="quizhead"><span class="kicker">码头挑战 · ${round+1} / ${quiz.length}</span><h1>${q.cue}</h1>
      <button class="cue" data-say="${q.sound}" aria-label="${round===0?'播放题目读音':'听完整词语'}">${round===0?speaker:q.prompt}</button>
      </section><div class="dockcrew">${Art.mascot('portorange','passenger '+(correct?'board':''))}${Art.mascot('portgreen','waiter')}${Art.mascot('pirateblue','crew')}${Art.mascot('piratered','crew second')}</div>
      <div class="answers">${q.choices.map(c=>`<button class="answer ${correct&&c==='目'?'right':''}" data-answer="${c}" ${correct?'disabled':''}>${c}</button>`).join('')}</div>
      <p class="feedback" id="feedback" role="status">${correct?'答对啦！伙伴上船。':'帮伙伴找到登船的字。'}</p>`;
  }
  function path(points){return points.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' ');}
  function writePage(){
    return `<section class="writecard"><div class="writebar"><span class="kicker">第 ${Math.min(stroke+1,5)} / 5 笔</span><strong>沿着亮点描「目」</strong></div>
      <svg id="trace" class="trace" viewBox="0 0 350 310" role="img" aria-label="目的五笔描红田字格">
       <path d="M175 0V310M0 155H350" stroke="#f0b6aa" stroke-width="2" stroke-dasharray="6 7" fill="none"/>
       ${strokes.map((p,i)=>`<path class="outline ${i<stroke?'ink':''}" d="${path(p)}"/>`).join('')}
       <path id="drawn" class="ink" fill="none"/>
       <circle id="hintDot" cx="${strokes[Math.min(stroke,4)][0][0]}" cy="${strokes[Math.min(stroke,4)][0][1]}" r="10" class="hintDot"/>
       <g id="hintHand" class="hintHand" transform="translate(${strokes[Math.min(stroke,4)][0].join(' ')})">
        <path d="M0 1c2-3 5-3 7 0l14 14 1-4c2-2 5-1 6 0l6 8 2-1c3-1 6 2 9 7l3 7c4 10-3 19-13 19l-8-1c-4-1-6-5-11-10L7 30c-2-3 2-6 5-4l9 7L0 6c-1-2-1-4 0-5Z" fill="#fffaf5" stroke="#cee7f0" stroke-width="3"/>
       </g>
      </svg>
      <p id="trace-status" role="status">${stroke<5?'这一笔：'+strokeNames[stroke]:'五笔写好啦！'}</p></section>
      ${Art.mascot('swing','writetoy')}<button class="bubble help" id="demo">看这一笔</button>`;
  }
  function win(){
    const colors=['#ffd464','#ff7c86','#89d9a2','#7dd1f1','#b58df3'];
    return `<div class="veil"></div><div class="confetti" aria-hidden="true">${Array.from({length:38},(_,i)=>`<i style="--x:${(i*23)%100}%;--d:${i%10*.065}s;--a:${i*53}deg;--c:${colors[i%5]}"></i>`).join('')}</div>
      <section class="winner"><span class="star" aria-hidden="true">★</span>${Art.mascot('dog','wintoy')}${Art.mascot('shades','win-left')}${Art.mascot('monocle','win-right')}<h1>胜利过关</h1><p>你会认、会读，也会写「目」啦！</p>
        <button class="pill" id="replay">回到字卡地图</button></section>`;
  }
  const screens={map,learn,know,read:readPage,quiz:quizPage,write:writePage,win};
  function render(){
    shell.dataset.scene=scene;
    shell.innerHTML=Art.scene(scene==='win'?'write':scene)+chrome()+`<div class="screen">${screens[scene]()}</div>`;
    if(scene==='write')attachTrace();
  }
  function afterCorrect(){
    if(round<2){round++;correct=false;render();if(round===0)say('mu');}
    else sceneTo('write','stroke');
  }
  function celebrateCorrect(){
    correct=true;render();jingle(true);
    let animationDone=false, voiceDone=false;
    const advance=()=>{
      if(pendingBoarding!==advance||!animationDone||!voiceDone)return;
      pendingBoarding=null;
      clearTimeout(deadline);
      afterCorrect();
    };
    pendingBoarding=advance;
    later(()=>{animationDone=true;advance();},1300);
    const deadline=later(()=>{
      // On a stalled decoder, leave the quiz playable instead of waiting forever.
      if(pendingBoarding===advance)stopAudio();
      voiceDone=true;advance();
    },4000);
    say('correct',()=>{voiceDone=true;advance();});
  }
  shell.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.id==='mute'){muted=!muted;save('wordharbor.muted',muted);if(muted)stopAudio();b.innerHTML=muted?'静音':speaker;b.setAttribute('aria-label',muted?'打开声音':'关闭声音');return;}
    if(b.id==='home'||b.id==='replay'){sceneTo('map');return;}
    if(b.id==='start'||b.id==='lesson-marker'){sceneTo(finished?'learn':stages[highest]);return;}
    if(b.dataset.stage!==undefined){sceneTo(stages[Number(b.dataset.stage)]);return;}
    if(b.dataset.say){if(scene!=='quiz'||!correct)say(b.dataset.say);return;}
    if(b.dataset.word!==undefined){flash=Number(b.dataset.word);render();say(words[flash].sound);return;}
    if(b.id==='next'){
      if(scene==='learn'){if(story<2){story++;render();say('learn'+(story+1));}else sceneTo('know');}
      else if(scene==='know')sceneTo('read');
      else if(scene==='read'){if(read<2){read++;render();say(words[read].sound);}else sceneTo('quiz','mu');}
      return;
    }
    if(b.dataset.answer&&scene==='quiz'&&!correct){
      if(b.dataset.answer==='目'){celebrateCorrect();}
      else{b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');by('feedback').textContent='再听一听，试试另一张。';jingle(false);say('again');}
    }
  });
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  function closest(a,b,p){
    const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;
    const u=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l));return [distance([a[0]+u*dx,a[1]+u*dy],p),u];
  }
  function traceState(points){return {points,step:0,last:null,bad:0,started:false};}
  function tracePoint(s,p){
    const a=s.points;
    if(!s.started){if(distance(a[0],p)>34)return false;s.started=true;s.last=p;return true;}
    const from=s.last||p, n=Math.max(1,Math.ceil(distance(from,p)/5));
    for(let i=1;i<=n;i++){
      const q=[from[0]+(p[0]-from[0])*i/n,from[1]+(p[1]-from[1])*i/n];
      if(s.step>=a.length-1){if(distance(q,a[a.length-1])>31)s.bad++;continue;}
      const seg=closest(a[s.step],a[s.step+1],q);
      if(seg[0]>30){s.bad++;if(s.bad>7)break;}
      else s.bad=Math.max(0,s.bad-1);
      if(seg[0]<25&&seg[1]>=.79&&distance(a[s.step+1],q)<25)s.step++;
    }
    s.last=p;return true;
  }
  function tracePass(s){return s.started&&s.bad<=7&&s.step===s.points.length-1&&distance(s.last,s.points[s.step])<=26;}
  function attachTrace(){
    const canvas=by('trace'), dst=by('drawn'), status=by('trace-status'), hint=by('hintDot'), hand=by('hintHand');
    let active=null, pointer=null, trail=[], anim=null, playingDemo=false;
    const point=e=>{const pt=canvas.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(canvas.getScreenCTM().inverse());return [q.x,q.y];};
    const reset=()=>{active=null;pointer=null;trail=[];dst.setAttribute('d','');hint.classList.remove('invisible');hand.classList.remove('invisible');};
    const down=e=>{
      if(stroke>=5||active||playingDemo)return;
      const s=traceState(strokes[stroke]), p=point(e);
      if(!tracePoint(s,p)){status.textContent='先从亮点开始哦。';return;}
      active=s; pointer=e.pointerId; trail=[p]; hint.classList.add('invisible');hand.classList.add('invisible');
      try{if(canvas.setPointerCapture)canvas.setPointerCapture(pointer);}catch(err){}
      e.preventDefault();
    };
    const move=e=>{
      if(!active||e.pointerId!==pointer)return;
      const p=point(e);tracePoint(active,p);trail.push(p);dst.setAttribute('d',path(trail));
      if(active.bad>7){reset();status.textContent='慢一点，沿着灰色笔画再试。';}
    };
    const up=e=>{
      if(!active||e.pointerId!==pointer)return;
      tracePoint(active,point(e));
      const ok=tracePass(active);reset();
      if(!ok){status.textContent='再试一次，沿着灰色笔画写到末尾。';jingle(false);return;}
      stroke++;jingle(true);render();
      if(stroke===5){finished=true;save('wordharbor.finished',true);later(()=>{sceneTo('win','win');jingle(true);},650);}
    };
    if(window.PointerEvent){
      canvas.addEventListener('pointerdown',down);
      canvas.addEventListener('pointermove',move);
      canvas.addEventListener('pointerup',up);
      canvas.addEventListener('pointercancel',reset);
      canvas.addEventListener('lostpointercapture',reset);
    }else{
      // Some Android 7 devices originally shipped a WebView without Pointer Events.
      const handleTouch=fn=>e=>{
        const touches=e.changedTouches;
        for(let i=0;i<touches.length;i++){
          const touch=touches[i];
          if(pointer===null||touch.identifier===pointer){
            e.preventDefault();
            fn({pointerId:touch.identifier,clientX:touch.clientX,clientY:touch.clientY,
              preventDefault:()=>{}});
            break;
          }
        }
      };
      canvas.addEventListener('touchstart',handleTouch(down),{passive:false});
      canvas.addEventListener('touchmove',handleTouch(move),{passive:false});
      canvas.addEventListener('touchend',handleTouch(up),{passive:false});
      canvas.addEventListener('touchcancel',handleTouch(reset),{passive:false});
    }
    by('demo').onclick=()=>{
      if(active||stroke>=5||playingDemo)return;
      const pts=strokes[stroke], p=canvas.querySelectorAll('.outline')[stroke],len=p.getTotalLength();
      playingDemo=true; const start=performance.now();
      const tick=(now)=>{
        if(!document.documentElement.contains(canvas))return;
        const f=Math.min((now-start)/1400,1), q=p.getPointAtLength(f*len);
        hint.setAttribute('cx',q.x);hint.setAttribute('cy',q.y);hand.setAttribute('transform','translate('+q.x+' '+q.y+')');
        if(f<1)anim=requestAnimationFrame(tick);
        else{playingDemo=false;hint.setAttribute('cx',pts[0][0]);hint.setAttribute('cy',pts[0][1]);hand.setAttribute('transform','translate('+pts[0].join(' ')+')');}
      };
      if(anim)cancelAnimationFrame(anim);jingle(true);anim=requestAnimationFrame(tick);
    };
  }
  window.wordHarborBack=()=>{if(scene!=='map')sceneTo('map');};
  window.wordHarborPauseAudio=stopAudio;
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAudio();});
  render();
  window.wordHarborReady=true;
})();
