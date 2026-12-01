/* Private, playable technology demo. No CDN, camera, microphone or telemetry. */
(()=>{
  'use strict';
  const by=id=>document.getElementById(id);
  const host=by('scene'),stage=by('stage'),lane=by('lane'),start=by('start'),help=by('help'),target=by('target');
  const keys=['fist','victory','palm','character'];
  const names=['拳头','剪刀手','手掌','手字'];
  const faces=['拳','V','掌','手'];
  const lesson=[
    [2.15,2],[3.08,0],[4.05,1],[5.11,3],[6.18,2],[7.15,1],
    [8.22,0],[9.15,3],[10.20,1],[11.08,2],[12.13,0],[13.15,3],
    [14.24,2],[15.15,1],[16.19,0],[17.20,3]
  ];
  const duration=18.35, lead=1.95;
  const cues=lesson.map(([at,i])=>({at,key:keys[i]}));
  const audioNotes=[60,65,67,69,67,65,62,60];
  const quiet=typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gfx=null,rendering=null,context=null,view='idle',engine=null,frame=0,renderedAt=-Infinity,nativePaused=false;
  let pose=null,poseAt=-10,hitAt=-10,musicSlot=-1,muted=false,fallbackPose=null;
  const notes=new Set();
  const options=by('choices');const icons=[];
  const diagnostics={agent:navigator.userAgent,primaryRevision:null,revision:null,mode:null,reason:null,attempts:[],frame:null,
    frames:0,spanMs:0,maxGapMs:0};
  window.wordHarborGraphics=()=>JSON.parse(JSON.stringify(diagnostics));
  function log(line){if(window.console&&typeof console.info==='function')console.info('WordHarborDemo: '+line);}
  function setMode(mode,reason){
    diagnostics.mode=mode;
    diagnostics.reason=reason;
    stage.dataset.mode=mode;
    stage.dataset.renderReason=reason;
    log('mode='+mode+' reason='+reason);
    by('mode').textContent=mode==='3d'?'3D 试作':mode==='loading'?'正在检测 3D':'2D 兼容模式';
  }
  function retire(){
    const old=rendering,prev=context;
    rendering=null;
    context=null;
    if(old){
      try{old.dispose();}catch(err){log('renderer-dispose-error='+String(err.message||'').slice(0,240));}
      old.canvas.remove();
    }
    if(prev)HandGraphics.abandon(prev.gl);
  }
  function fallback(reason){
    retire();
    setMode('flat',reason);
    host.classList.add('fallback');
    fallbackPose=null;host.innerHTML=HandArt.stage(null);
  }
  function tryGraphics(kinds){
    const T=window.THREE;
    diagnostics.revision=T.REVISION;
    for(let i=0;i<kinds.length;i++){
      const kind=kinds[i],result={revision:diagnostics.revision,kind,result:'started'};
      diagnostics.attempts.push(result);
      try{
        log('graphics begin revision='+diagnostics.revision+' kind='+kind);
        context=HandGraphics.make(kind);
        result.caps=context.caps;
        log('graphics context ready kind='+kind);
        rendering=HandScene.create(host,faces,context);
        log('graphics scene ready kind='+kind);
        // Do not report 3D or attach a canvas merely because it has a context.
        const t=performance.now();
        diagnostics.frame=rendering.draw(0,null,10,[],true);
        diagnostics.frame.firstDrawMs=Math.round(performance.now()-t);
        const canvas=rendering.canvas;
        canvas.addEventListener('webglcontextlost',e=>{
          if(!rendering||canvas!==rendering.canvas)return;
          e.preventDefault();
          fallback('context-lost');
          if(engine)display(engine.state(),engine.state().time);
        });
        host.textContent='';
        host.appendChild(canvas);
        host.classList.remove('fallback');
        result.result='frame-readback-verified';
        log('graphics='+JSON.stringify({revision:diagnostics.revision,attempt:result,frame:diagnostics.frame}));
        setMode('3d','first-frame-drawn');
        return true;
      }catch(err){
        result.result=err.code||'scene-init-failed';
        result.detail=String(err.message||'').slice(0,240);
        log('graphics='+JSON.stringify({revision:diagnostics.revision,attempt:result}));
        retire();
      }
    }
    return false;
  }
  function attemptReason(attempts){
    for(let i=attempts.length-1;i>=0;i--){
      if(attempts[i].result!=='context-unavailable')return attempts[i].result;
    }
    return 'context-unavailable';
  }
  function finishBoot(){
    if(window.wordHarborReady===true)return;
    start.disabled=false;
    display(null,0);
    queue();
    window.wordHarborReady=true;
    log('offline controls ready');
  }
  function initialize(){
    const T=window.THREE;
    diagnostics.primaryRevision=T?T.REVISION:null;
    log('local script ready Three='+(diagnostics.primaryRevision||'unavailable'));
    diagnostics.revision=diagnostics.primaryRevision;
    if(!T){fallback('three-unavailable');finishBoot();return;}
    if(T.REVISION!=='150'&&T.REVISION!=='128'){
      fallback('unexpected-three-version');finishBoot();return;
    }
    // Syntax is targeted at Chromium 78 at build time. A transpiler does not polyfill web APIs.
    if(typeof WebGLRenderingContext==='undefined'&&typeof WebGL2RenderingContext==='undefined'){
      fallback('no-webgl-api');finishBoot();return;
    }
    const forced=window.location.hash==='#webgl1';
    if(tryGraphics(forced?['webgl']:['webgl2','webgl'])){
      finishBoot();return;
    }
    const reason=attemptReason(diagnostics.attempts);
    if(T.REVISION!=='150'||reason==='context-unavailable'){
      fallback(reason);finishBoot();return;
    }
    const fallbackScript=document.createElement('script');
    fallbackScript.onload=()=>{
      if(!window.THREE||window.THREE.REVISION!=='128'){
        fallback('unexpected-fallback-three-version');
      }else if(!tryGraphics(['webgl'])){
        fallback(attemptReason(diagnostics.attempts.slice(-1)));
      }
      finishBoot();
    };
    fallbackScript.onerror=()=>{fallback('fallback-three-unavailable');finishBoot();};
    // Exact official r150 remains unmodified. The prepackaged r128 path handles
    // GL1 shader failures, including r150.0's shared GLSL3 bicubic texture helpers.
    fallbackScript.src='vendor/three-r128.js';
    document.head.appendChild(fallbackScript);
  }
  function clock(){return performance.now()/1000;}
  function stopNotes(){
    notes.forEach(e=>{try{e[0].stop();}catch(err){}e[0].disconnect();e[1].disconnect();});
    notes.clear();
  }
  function cue(hz,vol,length,wave){
    if(!gfx||muted||gfx.state!=='running')return;
    const t=gfx.currentTime,o=gfx.createOscillator(),g=gfx.createGain(),record=[o,g];
    o.type=wave;o.frequency.value=hz;o.connect(g);g.connect(gfx.destination);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.025);
    g.gain.exponentialRampToValueAtTime(.0001,t+length);notes.add(record);
    o.onended=()=>{if(notes.delete(record)){o.disconnect();g.disconnect();}};
    o.start();o.stop(t+length+.012);
  }
  function allowSound(){
    if(muted)return;
    try{
      if(!gfx)gfx=new (window.AudioContext||window.webkitAudioContext)();
      const play=gfx.resume();if(play&&play.catch)play.catch(()=>{});
    }catch(err){gfx=null;}
  }
  function announce(line){if(help.textContent!==line)help.textContent=line;}
  function display(s,t){
    const pending=s?s.cues.filter(n=>n.status==='pending'&&n.at-t<lead&&n.at-t>-.34).map(n=>({
      x:.35+.66*(n.at-t)/lead,idx:keys.indexOf(n.key)
    })):[];
    icons.forEach((x,i)=>{
      const active=!!pending[i], index=active?pending[i].idx:-1;
      x.hidden=!active;
      if(active){
        if(x.dataset.key!==keys[index]){x.innerHTML=HandArt.icon(keys[index]);x.dataset.key=keys[index];}
        x.style.left=pending[i].x*100+'%';
      }
    });
    const age=t-poseAt, p=age<.58?pose:null;
    if(rendering){
      try{
        rendering.draw(t,p,age,pending,quiet);
      }catch(err){
        log('frame-error='+String(err.message||'').slice(0,240));
        fallback(err.code||'frame-render-failed');
      }
    }
    if(!rendering&&fallbackPose!==p){fallbackPose=p;host.innerHTML=HandArt.stage(p);}
    target.classList.toggle('hit',t-hitAt<.32&&t>=hitAt);
    by('song').firstChild.style.width=(s?s.progress*100:0)+'%';
    by('score').textContent=s?s.score:0;
    stage.dataset.pose=p||'';
  }
  let activeRenderedAt=null;
  function renderFrame(now){
    frame=0;
    if(nativePaused||document.hidden)return;
    if(now-renderedAt<29){frame=requestAnimationFrame(renderFrame);return;}
    renderedAt=now;
    const s=engine&&engine.state(),t=s?s.time:(quiet?0:clock()%70);
    if(view==='play'){
      const slot=Math.floor(t/.26);
      if(slot!==musicSlot){
        musicSlot=slot;
        const n=audioNotes[slot%audioNotes.length];
        cue(440*Math.pow(2,(n-69)/12),.054,.16,'sine');
        if(slot%4===0)cue(110,.075,.20,'triangle');
      }
      if(t-hitAt>=.70)announce('图案滑到圆圈时，点下方一样的图案。');
    }
    display(s,t);
    if(rendering&&view==='play'){
      diagnostics.frames++;
      if(activeRenderedAt!==null){
        const gap=now-activeRenderedAt;
        diagnostics.spanMs+=gap;
        diagnostics.maxGapMs=Math.max(gap,diagnostics.maxGapMs);
      }
      activeRenderedAt=now;
    }else activeRenderedAt=null;
    if(view==='play'&&s.done){
      stopNotes();view='done';stage.dataset.state=view;
      log('session='+JSON.stringify({score:s.score,mode:diagnostics.mode,revision:diagnostics.revision,
        frames:diagnostics.frames,spanMs:Math.round(diagnostics.spanMs),maxGapMs:Math.round(diagnostics.maxGapMs)}));
      start.hidden=false;start.textContent='再来一次';
      announce(s.score?'挑战完成！得分 '+s.score:'挑战完成！再试一次吧。');
    }
    if(view==='play'||(view==='idle'&&!quiet))frame=requestAnimationFrame(renderFrame);
  }
  function queue(){if(!frame)frame=requestAnimationFrame(renderFrame);}
  function button(i){
    if(view!=='play'||nativePaused||document.hidden)return;
    const key=keys[i],hit=engine.input(key),t=engine.state().time;
    pose=key;poseAt=t;
    if(hit.outcome==='hit'){
      hitAt=t;announce('踩中节拍！ +100');cue(880,.13,.19,'sine');
      log('hit='+key+' score='+hit.score+' mode='+stage.dataset.mode);
    }else if(hit.outcome==='wrong'){
      announce('看看圆圈里的图案，再跟上下一拍。');
    }
  }
  for(let i=0;i<keys.length;i++){
    const b=document.createElement('button');
    b.className='choice';b.dataset.gesture=keys[i];b.setAttribute('aria-label',names[i]);b.innerHTML=HandArt.icon(keys[i])+'<span>'+names[i]+'</span>';
    b.addEventListener('click',()=>button(i));options.appendChild(b);
  }
  for(let j=0;j<5;j++){
    const i=document.createElement('div');i.className='note';i.hidden=true;lane.appendChild(i);icons.push(i);
  }
  start.onclick=()=>{
    if(view==='play')return;
    allowSound();
    if(view!=='pause'){
      engine=Rhythm.create({clock,cues,duration,early:.27,late:.30,points:100});
      hitAt=-10;poseAt=-10;pose=null;musicSlot=-1;
      diagnostics.frames=0;diagnostics.spanMs=0;diagnostics.maxGapMs=0;
    }
    engine.start();view='play';start.hidden=true;stage.dataset.state=view;queue();
  };
  by('sound').onclick=()=>{
    muted=!muted;by('sound').setAttribute('aria-pressed',String(!muted));
    if(muted)stopNotes();else allowSound();
  };
  function sync(){
    if(nativePaused||document.hidden){
      if(frame)cancelAnimationFrame(frame);frame=0;stopNotes();activeRenderedAt=null;
      if(view==='play'){
        engine.pause();view='pause';stage.dataset.state=view;
        start.hidden=false;start.textContent='继续挑战';
      }
    }else queue();
  }
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('resize',queue);
  window.wordHarborPauseAudio=()=>{nativePaused=true;sync();};
  window.wordHarborResumeAudio=()=>{nativePaused=false;sync();};
  window.wordHarborBack=()=>{
    if(engine)engine.pause();
    engine=null;stopNotes();view='idle';pose=null;poseAt=-10;hitAt=-10;
    stage.dataset.state=view;start.hidden=false;start.textContent='开始节奏挑战';
    announce('图案滑到圆圈时，点下方一样的图案。');
    display(null,0);queue();
  };
  // Android may draw controls with native TextViews when its WebView's
  // GPU text compositor fails. The application still owns game state;
  // commands never specify arbitrary JS, URLs or browser content.
  let useNativeControls=false;
  window.wordHarborShowNativeControls=()=>{
    useNativeControls=true;
    document.documentElement.classList.add('native-controls');
  };
  window.wordHarborNativeState=()=>{
    if(!useNativeControls)return null;
    const s=engine&&engine.state();
    return {view,mode:diagnostics.mode,score:s?s.score:0,progress:s?s.progress:0,
      hint:help.textContent,muted,startDisabled:start.disabled};
  };
  window.wordHarborNativeCommand=key=>{
    if(!useNativeControls||nativePaused||document.hidden)return false;
    if(key==='start'){if(!start.disabled)start.onclick();return !start.disabled;}
    if(key==='sound'){by('sound').onclick();return true;}
    const i=keys.indexOf(key);
    if(i<0||view!=='play')return false;
    button(i);return true;
  };
  stage.dataset.state=view;
  if(typeof window.requestAnimationFrame!=='function'||typeof window.cancelAnimationFrame!=='function'||
      !window.performance||typeof window.performance.now!=='function'){
    fallback('missing-clock-api');
    start.disabled=true;
    announce('当前浏览器无法运行节奏挑战，请检查系统 WebView。');
    window.wordHarborReady=true;
  }else{
    setMode('loading','checking-graphics');
    host.classList.add('fallback');
    host.innerHTML=HandArt.stage(null);
    finishBoot();
    // Load the pinned graphics code only after showing offline controls.
    // The local WebView can take longer to parse it than to commit the HTML.
    setTimeout(()=>{
      const primary=document.createElement('script');
      primary.src='vendor/three.js';
      primary.onload=initialize;
      primary.onerror=()=>fallback('three-unavailable');
      document.head.appendChild(primary);
    },350);
  }
})();
