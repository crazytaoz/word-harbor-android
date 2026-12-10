/* An optional, bounded cue lease. The caller must pass actual trusted media events. */
(function(root,factory){
 'use strict';
 if(typeof module==='object'&&module.exports)module.exports=factory();else root.ZuoCueWindow=factory();
})(this,function(){
 'use strict';
 const budgets=Object.freeze({start:8000,playing:8200,total:16200});
 function create({prepare,eligible=()=>true,publish=()=>{}}={}){
  let lease=null;
  function clear(){
   const current=lease;lease=null;
   if(current&&typeof current.cancel==='function'){try{current.cancel();}catch(_){}}
  }
  function finish(current,state){
   if(current!==lease)return;
   clear();publish(state);
  }
  function request(key){
   clear();
   if(!eligible()||typeof prepare!=='function'){publish('unavailable');return;}
   const current={elapsed:0,playingAt:null,cancel:null};lease=current;
   publish('pending');
   try{
    const cancel=prepare(key,event=>{
     if(lease!==current||!event||event.isTrusted!==true)return;
     if(!eligible()){finish(current,'interrupted');return;}
     if(event.type==='playing'){
      if(current.playingAt===null){current.playingAt=current.elapsed;publish('playing');}
     }else if(event.type==='ended'){
      if(current.playingAt!==null)finish(current,'heard');
      else finish(current,'unavailable');
     }else if(['error','abort','pause','muted','unavailable','seeking'].includes(event.type)){
      finish(current,'unavailable');
     }
    });
    if(lease===current)current.cancel=cancel;
    else if(typeof cancel==='function')cancel();
   }catch(_){finish(current,'unavailable');}
  }
  function tick(foregroundMs){
   const current=lease;
   if(!current)return;
   if(!eligible()){finish(current,'interrupted');return;}
   if(!Number.isFinite(foregroundMs)||foregroundMs<=0)return;
   current.elapsed+=foregroundMs;
   if(current.elapsed>=budgets.total||
    current.playingAt===null&&current.elapsed>=budgets.start||
    current.playingAt!==null&&current.elapsed-current.playingAt>=budgets.playing)finish(current,'timeout');
  }
  function interrupt(){if(lease)finish(lease,'interrupted');}
  return Object.freeze({request,tick,interrupt,clear});
 }
 return Object.freeze({create,budgets});
});
