/* One silent, local audio object held by the eligible map, then owned by one Duo intro. */
(function(root,factory){
 'use strict';
 if(typeof module==='object')module.exports=factory();else root.DuoAudioPrewarm=factory();
})(this,function(){
 'use strict';
 const source='audio/duo-kitchen-guide.mp3';
 function release(audio){
  if(!audio)return;
  try{audio.pause();audio.removeAttribute('src');audio.load();}catch(_){}
 }
 function create({eligible,schedule,cancel,makeMedia,now}){
  let pending=null,slot=null,attempted=false;
  function cancelIdle(){
   const old=pending;pending=null;
   if(old)cancel(old.job);
  }
  function clear(){
   cancelIdle();const old=slot;slot=null;attempted=false;
   if(old)release(old.audio);
  }
  function sync(){
   if(!eligible()){clear();return;}
   if(attempted||pending)return;
   const ticket={job:null};pending=ticket;
   ticket.job=schedule(()=>{
    if(pending!==ticket)return;
    pending=null;
    if(!eligible()||attempted)return;
    attempted=true;
    let audio=null;
    try{
     const startedAt=now();
     audio=makeMedia(source);
     audio.preload='auto';
     // The Audio(src) constructor initiates resource selection. Do not restart
     // it with load() here and never call play() from the map.
     if(!eligible()){release(audio);return;}
     slot={audio,startedAt};
    }catch(_){release(audio);}
   });
  }
  function take(){
   cancelIdle();
   const old=slot;slot=null;attempted=false;
   if(!old)return null;
   // An error, stale playback or an ineligible map cannot be handed to the scene.
   if(!eligible()||old.audio.error||old.audio.paused!==true||old.audio.currentTime!==0||old.audio.ended){
    release(old.audio);return null;
   }
   return old; // Transfer ownership: clear() must no longer dispose this object.
  }
  return Object.freeze({sync,take,clear});
 }
 return Object.freeze({source,create,release});
});
