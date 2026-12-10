/* Local, project-authored audio for the Zhan preview only. No capture, scores, or storage. */
(function(root,factory){
 'use strict';
 if(typeof module==='object')module.exports=factory();else root.ZhanVoice=factory();
})(this,function(){
 'use strict';
 const cues=new Set(['zhan-bus-guide','zhan-sign-guide','zhan-han']);
 function player({media,silent,report,assetRoot='audio/'}){
  let run=null;
  function stop(){
   const previous=run;run=null;
   if(!previous||!previous.audio)return;
   for(const [name,fn] of previous.listeners)previous.audio.removeEventListener(name,fn);
   try{previous.audio.pause();}catch(_){}
  }
  function play(key,after){
   stop();
   if(silent()){report(key,'silent');return;}
   if(!cues.has(key)){report(key,'unavailable');return;}
   const owner={audio:null,listeners:[],heard:false};
   run=owner;report(key,'starting');
   function finish(status){
    if(run!==owner)return;
    stop();report(key,status);
    if(status==='ended'&&!silent()&&after)after();
   }
   try{
    const a=owner.audio=media(assetRoot+key+'.mp3');
    const on=(name,fn)=>{
     const guarded=e=>{if(run!==owner||e.isTrusted!==true)return;if(silent()){finish('silent');return;}fn();};
     owner.listeners.push([name,guarded]);a.addEventListener(name,guarded);
    };
    const audible=()=>!a.muted&&a.volume>0&&!a.seeking;
    on('playing',()=>{
     if(audible()&&!a.paused&&!a.ended){owner.heard=true;report(key,'playing');}
     else finish('unavailable');
    });
    on('ended',()=>{if(a.ended)finish(owner.heard&&audible()?'ended':'unavailable');});
    on('pause',()=>{if(!a.ended)finish('interrupted');});
    for(const name of ['error','abort','emptied','seeking'])on(name,()=>finish('unavailable'));
    on('volumechange',()=>{if(!audible())finish('silent');});
    const p=a.play();
    if(p&&typeof p.catch==='function')p.catch(()=>finish('unavailable'));
   }catch(_){finish('unavailable');}
  }
  return Object.freeze({play,stop});
 }
 function mount({by,on,action,hidden,muted,toggleMute,media,assetRoot}){
  const panel=by('zhan-voice'), replay=by('zhan-voice-replay'), help=by('zhan-voice-help'),
    mute=by('zhan-voice-mute'), text=by('zhan-voice-text');
  let scope=null,localMuted=false, gate=null, heard=false;
  const isMuted=()=>muted?muted():localMuted;
  const silent=()=>!scope||isMuted()||hidden();
  function report(key,status){if(scope){panel.dataset.cue=key;panel.dataset.status=status;}}
  const voice=player({media:media||((url)=>new Audio(url)),assetRoot,silent,report});
  function gateReady(){if(gate)gate(heard||!text.hidden);}
  function clear(){
   voice.stop();scope=null;gate=null;heard=false;text.hidden=true;text.textContent='';
   panel.hidden=true;delete panel.dataset.status;delete panel.dataset.cue;
  }
  function renderMute(){
   mute.textContent=isMuted()?'打开声音':'关闭声音';
   mute.setAttribute('aria-pressed',String(isMuted()));
  }
  function play(){
   // Each requested playback must qualify this hearing on its own.
   heard=false;
   text.hidden=true;text.textContent='';gateReady();
   voice.play(scope,()=>{heard=true;gateReady();});
  }
  function show(next,onReady){
   clear();scope=next;gate=onReady||null;panel.hidden=false;
   replay.textContent=next==='zhan-han'?'重听题目':'重听操作提示';
   help.hidden=next!=='zhan-han';renderMute();play();
  }
  const bind=action||((b,fn)=>on(b,'click',e=>{if(e.isTrusted&&!hidden())fn();}));
  bind(replay,()=>{if(scope)play();});
  bind(help,()=>{
   if(scope!=='zhan-han')return;
   const show=text.hidden;
   voice.stop();report(scope,'idle');
   text.hidden=!show;text.textContent=show?'文字提示：站。':'';
   gateReady();
  });
  bind(mute,()=>{
   if(toggleMute)toggleMute();else localMuted=!localMuted;
   renderMute();if(isMuted()){voice.stop();report(scope,'silent');}
  });
  function pause(){voice.stop();report(scope,'hidden');}
  return Object.freeze({show,clear,pause});
 }
 return Object.freeze({player,mount});
});
