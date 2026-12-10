/* Duo preroll. The active round owns a separate foreground clock. */
(function(root,factory){
 'use strict';
 if(typeof module==='object')module.exports=factory();else root.DuoPreroll=factory();
})(this,function(){
 'use strict';
const budget=Object.freeze({
 construct:7500, startup:9000, readyToPlaying:3500, maxStartup:12000, playingToEnded:8200, hard:27700
});
function createPreroll(begin){
 let phase='preparing', last=null, wasVisible=false, elapsed=0, startedAt=null, readyAt=null, playingAt=null, reason=null;
 function sample(t,visible){
  const now=last===null?t:Math.max(last,t);
  if(last!==null&&wasVisible)elapsed+=now-last;
  last=now;wasVisible=visible===true;
 }
 function pending(){return ['preparing','waiting-playing','playing'].includes(phase);}
 function open(why){
  if(!wasVisible||!pending())return;
  phase='active';reason=why;
  begin(why); // Commit state first, so pause from stopping an old guide cannot restart.
 }
 function deadline(){
  if(playingAt!==null)return Math.min(playingAt+budget.playingToEnded,budget.hard);
  if(startedAt===null)return budget.construct;
  const waiting=startedAt+budget.startup;
  if(readyAt===null)return Math.min(waiting,budget.hard);
  return Math.min(Math.max(waiting,readyAt+budget.readyToPlaying),startedAt+budget.maxStartup,budget.hard);
 }
 function check(){
  if(!pending()||elapsed<deadline())return;
  open(playingAt!==null?'finish-timeout':startedAt!==null?'startup-timeout':'construct-timeout');
 }
 return Object.freeze({
  tick(t,visible){if(pending()){sample(t,visible);check();}},
  media(status,t,visible){
   if(!pending())return;
   sample(t,visible);
   if(!visible)return;
   // Actual failures never make the player wait out a watchdog.
   if(status==='silent'||status==='muted'||status==='unavailable'||status==='interrupted'){open(status);return;}
   check();
   if(!pending())return;
   if(status==='play-intent'&&startedAt===null){
    startedAt=elapsed;phase='waiting-playing';
   }else if(startedAt!==null&&status==='canplay'&&readyAt===null&&playingAt===null){
    readyAt=elapsed;
   }else if(startedAt!==null&&status==='playing'&&playingAt===null){
    playingAt=elapsed;phase='playing';
   }else if(status==='ended'&&playingAt!==null)open('ended');
  },
  skip(t,visible){if(pending()){sample(t,visible);open('skip');}},
  dispose(){phase='disposed';},
  snapshot:()=>Object.freeze({phase,elapsed,startedAt,readyAt,playingAt,deadline:deadline(),reason})
 });
}
return Object.freeze({budget,createPreroll});
});
