/* Duo-only offline prompt owner. No microphone, network or shared narrator changes. */
const DuoVoice=(()=>{
 'use strict';
 const packaged=new Set(['duo-kitchen-guide','duo-plate-guide','duo-write-guide','duo-han']);
 function mount(root,{preparedGuide=null,hidden,muted,toggleMute}){
  let active=true,cue=null,run=null,status='idle',qualified=false,textHelp=false;
  const panel=document.createElement('section');
  panel.className='duo-voice';panel.hidden=true;panel.setAttribute('aria-label','多关语音');
  // Keep the mute control reachable even when a scene has no active guide.
  const mute=document.createElement('button');mute.type='button';mute.className='bubble duo-voice-mute';
  const controls=document.createElement('div');controls.className='duo-voice-controls';
  const button=(label,cls)=>{
   const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;
   controls.appendChild(b);return b;
  };
  const replay=button('重听玩法','duo-replay'), help=button('文字帮助','duo-help'),
   skip=button('开始／跳过','duo-skip');
  const message=document.createElement('p');message.setAttribute('aria-live','polite');
  panel.append(controls,message);root.append(panel,mute);
  function listenable(){return !!(cue&&packaged.has(cue.key));}
  function mayChoose(){return !!(active&&cue&&cue.kind==='target'&&!hidden()&&(qualified||textHelp));}
  function paint(){
   const target=cue&&cue.kind==='target', guide=cue&&cue.kind==='guide';
   mute.textContent=muted()?'打开声音':'关闭声音';
   panel.hidden=!cue;panel.dataset.kind=cue?cue.kind:'';panel.dataset.lane=cue&&cue.lane||'';panel.dataset.phase=status;
   skip.hidden=!cue||!cue.skip;skip.disabled=hidden();
   replay.textContent=target?'🔊 再听题目':'🔊 重听玩法';
   replay.hidden=!listenable();replay.disabled=muted()||hidden();
   help.hidden=!target;help.textContent=textHelp?'关闭文字帮助':'文字帮助';
   help.setAttribute('aria-expanded',String(textHelp));
   if(target){
    const labels={loading:'正在准备听题…',playing:'请听完再选字。',heard:'请选择听到的字。',
     muted:'声音已关闭。可打开声音，或选文字帮助。',unavailable:'暂时播不了。可重听或选文字帮助。',
     interrupted:'声音中断。请重听或选文字帮助。',idle:'请点喇叭听题。'};
    message.textContent=textHelp?'文字帮助：找「'+cue.text+'」。':labels[status]||labels.idle;
    if(cue.update)cue.update(mayChoose());
   }else message.textContent=guide?(cue.text+(cue.skip&&status==='loading'?' 🔊 正在准备语音，也可以先开始。':'')):'';
  }
  function report(type){
   if(active&&cue&&cue.report)cue.report(type);
  }
  function stopAudio(){
   const old=run;run=null;
   if(!old)return;
   clearTimeout(old.timeout);
   for(const [name,handler] of old.handlers)old.audio.removeEventListener(name,handler);
   DuoAudioPrewarm.release(old.audio);
  }
  function stop(){
   cue=null;status='idle';qualified=false;textHelp=false;
   stopAudio();paint();
  }
  function dropPrepared(){
   const old=preparedGuide;preparedGuide=null;
   if(old)DuoAudioPrewarm.release(old.audio);
  }
  function play(){
   stopAudio();textHelp=false;qualified=false;
   if(!active||!cue){dropPrepared();return;}
   if(muted()){dropPrepared();status='muted';paint();report('muted');return;}
   if(hidden()){dropPrepared();status='interrupted';paint();return;}
   if(!listenable()){dropPrepared();status='unavailable';paint();report('unavailable');return;}
   status='loading';paint();
   const owner={audio:null,handlers:[],timeout:null,played:false,intent:null};
   function finish(next){
    if(run!==owner)return;
    const heard=next==='heard';
    stopAudio();qualified=heard;status=next;paint();report(heard?'ended':next);
   }
   try{
    let warm=null;
    if(cue.key==='duo-kitchen-guide'&&cue.skip){
     warm=preparedGuide;preparedGuide=null; // Only the first intro can borrow it.
    }else dropPrepared();
    if(warm&&(warm.audio.error||warm.audio.paused!==true||warm.audio.currentTime!==0||warm.audio.ended)){
     DuoAudioPrewarm.release(warm.audio);warm=null;
    }
    const audio=owner.audio=warm?warm.audio:new Audio('audio/'+cue.key+'.mp3');
    run=owner;
    if(cue.audioOwner)cue.audioOwner({origin:warm?warm.origin:'scene',readyState:audio.readyState,startedAt:warm&&warm.startedAt});
    if(audio.error){finish('unavailable');return;}
    const sound=()=>!audio.muted&&audio.volume>0&&!audio.seeking;
    const bind=(type,fn)=>{
     const handler=event=>{
      if(!event.isTrusted||run!==owner||owner.intent===null)return;
      // Do not hand off queued previous-load events as this run's playback.
      if(event.timeStamp>0&&event.timeStamp+5<owner.intent)return;
      if(hidden())finish('interrupted');else if(muted())finish('muted');else fn();
     };
     owner.handlers.push([type,handler]);audio.addEventListener(type,handler);
    };
    if(cue.key==='duo-kitchen-guide')bind('canplay',()=>{
     if(!owner.played&&audio.readyState>=3)report('canplay');
    });
    bind('playing',()=>{
     if(audio.paused||audio.ended||!sound()){finish('unavailable');return;}
     owner.played=true;status='playing';paint();report('playing');
    });
    bind('ended',()=>finish(owner.played&&audio.ended&&sound()?'heard':'unavailable'));
    bind('pause',()=>{if(!audio.ended)finish('interrupted');});
    bind('volumechange',()=>{if(!sound())finish('unavailable');});
    for(const type of ['error','abort','emptied','seeking'])bind(type,()=>finish('unavailable'));
    if(!cue.skip)owner.timeout=setTimeout(()=>finish('unavailable'),15000);
    // Match the native-validated staging clock: sample only at the actual play call, after setup.
    owner.intent=performance.now();
    if(cue&&cue.playIntent)cue.playIntent(owner.intent);
    if(run!==owner)return; // A synchronous outer deadline may cancel before actually calling play.
    const started=audio.play();
    if(started&&typeof started.catch==='function')started.catch(()=>finish('unavailable'));
   }catch(_){
    if(run===owner)finish('unavailable');else{status='unavailable';paint();report('unavailable');}
   }
  }
  function show(next){
   stop();cue=next;play();
  }
  function action(element,fn){
   let trusted=false;
   element.addEventListener('touchend',event=>{
    trusted=event.isTrusted;
    setTimeout(()=>{trusted=false;},0);
   },{capture:true,passive:true});
   const valid=()=>active&&!hidden()&&!element.disabled&&!element.hidden;
   ZhiCourseUi.bindTap(element,target=>valid()&&element.contains(target)?element:null,()=>{if(trusted)fn();});
   element.addEventListener('click',event=>{if(event.isTrusted&&valid())fn();});
  }
  action(replay,play);
  action(skip,()=>{if(cue&&cue.skip)cue.skip();});
  action(help,()=>{
   if(!cue||cue.kind!=='target')return;
   if(textHelp){textHelp=false;status=muted()?'muted':qualified?'heard':'idle';}
   else{stopAudio();textHelp=true;}
   paint();
  });
  action(mute,()=>{
   toggleMute();
   if(muted()){stopAudio();if(cue){qualified=false;status='muted';}}
   else if(cue){status='idle';}
   paint();if(muted())report('muted');
  });
  paint();
  return Object.freeze({show,stop,mayChoose,
   replay:()=>{if(cue&&cue.kind==='target'&&!hidden()&&!muted())play();},
   clearSkip:()=>{if(cue){cue.skip=null;paint();}},
   cancelPlayback:()=>{stopAudio();status='idle';paint();},
   sync(){
    if(!active)return;
    if(cue&&cue.visibility)cue.visibility();
    if(hidden()){
     dropPrepared();
     if(run){stopAudio();qualified=false;status='interrupted';}
    }
    paint();
   },
   dispose(){active=false;cue=null;dropPrepared();stopAudio();panel.remove();mute.remove();}
  });
 }
 return Object.freeze({mount});
})();
