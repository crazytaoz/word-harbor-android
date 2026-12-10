/* One owner for the five project-authored MP3s. No platform speech or capture. */
(function(root,factory){
 'use strict';
 if(typeof module==='object'&&module.exports)module.exports=factory();else root.GuanVoice=factory();
})(this,function(){
 'use strict';
 const keys=Object.freeze(['guan-castle-doors-guide','guan-car-door-guide','guan-car-window-guide','guan-car-headlight-guide','guan-write-guide','guan-han']);
 const unavailable=Object.freeze({type:'unavailable',isTrusted:true});
 function create({hidden=()=>false,muted=()=>false,media=url=>new Audio(url)}={}){
  let active=null,disposed=false;
  function silent(){return disposed||hidden()||muted();}
  function stop(owner){
   if(active===owner)active=null;
   if(!owner||!owner.audio||owner.stopped)return;
   owner.stopped=true;
   for(const [name,fn] of owner.listeners)owner.audio.removeEventListener(name,fn);
   try{owner.audio.pause();}catch(_){}
  }
  function prepare(key,receive){
   stop(active);
   if(silent()||!keys.includes(key)){receive(unavailable);return;}
   const owner={audio:null,listeners:[],stopped:false,started:false};
   active=owner;
   const finish=event=>{
    if(active!==owner)return;
    stop(owner);receive(event);
   };
   try{
    const audio=owner.audio=media('audio/'+key+'.mp3');
    audio.preload='auto';
    const audible=()=>!silent()&&!audio.muted&&audio.volume>0&&!audio.seeking&&audio.playbackRate===1;
    const on=(name,action)=>{
     const fn=event=>{if(active===owner&&event.isTrusted===true)action(event);};
     owner.listeners.push([name,fn]);audio.addEventListener(name,fn);
    };
    on('playing',event=>{
     if(!audible()||audio.paused||audio.ended){finish(unavailable);return;}
     owner.started=true;receive(event);
    });
    on('ended',event=>finish(owner.started&&audio.ended&&audible()?event:unavailable));
    on('pause',event=>{if(!audio.ended)finish(event);});
    on('volumechange',()=>{if(!audible())finish(unavailable);});
    for(const name of ['error','abort','emptied','seeking','ratechange'])on(name,()=>finish(unavailable));
    const requested=audio.play();
    if(requested&&typeof requested.catch==='function')requested.catch(()=>finish(unavailable));
   }catch(_){finish(unavailable);}
   return ()=>stop(owner);
  }
  return Object.freeze({prepare,dispose:()=>{disposed=true;stop(active);}});
 }
 return Object.freeze({create,keys});
});
