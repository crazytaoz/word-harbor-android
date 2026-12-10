/* Pian-only offline prompt owner. No microphone, network or shared narrator changes. */
const PianVoice=(()=>{
 'use strict';
 const packaged=new Set(['pian-studio-guide','pian-dress-guide','pian-shutter-guide','pian-han',
  'pian-know-photographer-guide','pian-small-photo-guide','pian-envelope-guide','pian-send-guide']);
 function mount(root,{hidden,muted,toggleMute}){
  let active=true,cue=null,run=null,status='idle',qualified=false,textHelp=false;
  const panel=document.createElement('section');
  panel.className='pian-voice';panel.hidden=true;panel.setAttribute('aria-label','片关语音');
  // Keep the mute control reachable even when a scene has no active guide.
  const mute=document.createElement('button');mute.type='button';mute.className='bubble pian-voice-mute';
  const controls=document.createElement('div');controls.className='pian-voice-controls';
  const button=(label,cls)=>{
   const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;
   controls.appendChild(b);return b;
  };
  const replay=button('重听玩法','pian-replay'), help=button('文字帮助','pian-help');
  const message=document.createElement('p');message.setAttribute('aria-live','polite');
  panel.append(controls,message);root.append(panel,mute);
  function listenable(){return !!(cue&&packaged.has(cue.key));}
  function mayChoose(){return !!(active&&cue&&cue.kind==='target'&&!hidden()&&(qualified||textHelp));}
  function paint(){
   const target=cue&&cue.kind==='target', guide=cue&&cue.kind==='guide';
   mute.textContent=muted()?'打开声音':'关闭声音';
   panel.hidden=!cue;panel.dataset.kind=cue?cue.kind:'';panel.dataset.phase=status;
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
   }else message.textContent=guide?cue.text:'';
  }
  function stopAudio(){
   const old=run;run=null;
   if(!old)return;
   clearTimeout(old.timeout);
   for(const [name,handler] of old.handlers)old.audio.removeEventListener(name,handler);
   old.audio.pause();old.audio.removeAttribute('src');old.audio.load();
  }
  function stop(){
   cue=null;status='idle';qualified=false;textHelp=false;
   stopAudio();paint();
  }
  function play(){
   stopAudio();textHelp=false;qualified=false;
   if(!active||!cue)return;
   if(muted()){status='muted';paint();return;}
   if(hidden()){status='interrupted';paint();return;}
   if(!listenable()){status='unavailable';paint();return;}
   status='loading';paint();
   const owner={audio:null,handlers:[],timeout:null,played:false};
   function finish(next){
    if(run!==owner)return;
    const heard=next==='heard';
    stopAudio();qualified=heard;status=next;paint();
   }
   try{
    const audio=owner.audio=new Audio('audio/'+cue.key+'.mp3');
    run=owner;
    const sound=()=>!audio.muted&&audio.volume>0&&!audio.seeking;
    const bind=(type,fn)=>{
     const handler=event=>{
      if(!event.isTrusted||run!==owner)return;
      if(hidden())finish('interrupted');else if(muted())finish('muted');else fn();
     };
     owner.handlers.push([type,handler]);audio.addEventListener(type,handler);
    };
    bind('playing',()=>{
     if(audio.paused||audio.ended||!sound()){finish('unavailable');return;}
     owner.played=true;status='playing';paint();
    });
    bind('ended',()=>finish(owner.played&&audio.ended&&sound()?'heard':'unavailable'));
    bind('pause',()=>{if(!audio.ended)finish('interrupted');});
    bind('volumechange',()=>{if(!sound())finish('unavailable');});
    for(const type of ['error','abort','emptied','seeking'])bind(type,()=>finish('unavailable'));
    owner.timeout=setTimeout(()=>finish('unavailable'),15000);
    const started=audio.play();
    if(started&&typeof started.catch==='function')started.catch(()=>finish('unavailable'));
   }catch(_){
    if(run===owner)finish('unavailable');else{status='unavailable';paint();}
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
   paint();
  });
  paint();
  return Object.freeze({show,stop,mayChoose,
   sync(){
    if(!active)return;
    if(hidden()&&run){stopAudio();qualified=false;status='interrupted';}
    paint();
   },
   dispose(){active=false;cue=null;stopAudio();panel.remove();mute.remove();}
  });
 }
 return Object.freeze({mount});
})();
