/* One silent, local audio object held by the eligible map, then owned by one Duo intro. */
(function(root,factory){
 'use strict';
 if(typeof module==='object')module.exports=factory();else root.DuoAudioPrewarm=factory();
})(this,function(){
 'use strict';
 const source='audio/duo-kitchen-guide.mp3';
 function release(audio){
  if(!audio)return;
  try{audio.pause();}catch(_){}
  try{audio.removeAttribute('src');}catch(_){}
  try{audio.load();}catch(_){}
 }
 function create({eligible,schedule,cancel,makeMedia,now}){
  let pending=null,slot=null,attempted=false,last={state:'idle'};
  function cancelIdle(){
   const old=pending;pending=null;
   if(old)cancel(old.job);
  }
  function allocate(origin){
   const startedAt=now();
   let audio=null;
   try{
    audio=makeMedia(source);
    audio.preload='auto';
    // Audio(src) selects the resource. Do not restart it with load() or play from the map.
    return {audio,startedAt,origin};
   }catch(_){release(audio);return null;}
  }
  function clear(){
   const occupied=pending!==null||slot!==null;
   cancelIdle();const old=slot;slot=null;attempted=false;
   if(old)release(old.audio);
   if(occupied)last={...last,state:'released'};
  }
  function sync(){
   if(!eligible()){clear();return;}
   if(attempted||pending)return;
   last={state:'scheduled',scheduledAt:now()};
   const ticket={job:null};pending=ticket;
   ticket.job=schedule(via=>{
    if(pending!==ticket)return;
    pending=null;
    if(!eligible()||attempted){last={...last,state:'ineligible-at-dispatch'};return;}
    attempted=true;
    last={...last,dispatchAt:now(),via};
    const made=allocate('map');
    if(!made){last={...last,state:'constructor-failure'};return;}
    if(!eligible()){release(made.audio);last={...last,state:'ineligible-after-construct'};return;}
    slot=made;last={...last,state:'held'};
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
  // The host calls this only from the authorized Duo selection, never an idle task.
  // It starts local resource selection before layout, but cannot start audible playback.
  const prepareEntry=()=>allocate('entry');
  return Object.freeze({sync,take,clear,prepareEntry,snapshot:()=>Object.freeze({...last})});
 }
 return Object.freeze({source,create,release});
});
