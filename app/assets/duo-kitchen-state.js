(function(root,factory){
 'use strict';
 if(typeof module==='object')module.exports=factory();else root.DuoKitchenState=factory();
})(this,function(){
 'use strict';
 // The Android scene supplies foreground elapsed time; the reference duration is not yet fixed.
 const types=['meat','shrimp','meat','lime','sausage','meat','cube','pepper','meat','shrimp','meat','lime','meat','pepper','sausage','meat','cube','shrimp'];
 const count=8, spacing=143, track=count*spacing, speed=.094;
 function open(duration){
  if(!Number.isFinite(duration)||duration<=0)throw new RangeError('a positive kitchen duration is required');
  let score=0, phase='play', active=null, elapsed=0;
  const spent=Array(count).fill(-1);
  function plate(slot){
   if(!Number.isInteger(slot)||slot<0||slot>=count)return null;
   const offset=slot*spacing+190+elapsed*speed, cycle=Math.floor(offset/track);
   return {slot,cycle,x:offset%track-92,type:types[(slot+cycle*7)%types.length],spent:spent[slot]===cycle};
  }
  function advance(now){
   if(!Number.isFinite(now))throw new TypeError('invalid foreground time');
   elapsed=Math.max(elapsed,Math.min(duration,now));
   if(elapsed>=duration){phase='result';active=null;}
  }
  function begin(id,slot,x,y,now){
   advance(now);
   const p=plate(slot);
   if(phase!=='play'||active||!p||p.spent||id==null||!Number.isFinite(x)||!Number.isFinite(y))return false;
   active={id,slot,cycle:p.cycle,type:p.type,x,y,moved:false};
   return true;
  }
  function move(id,x,y,now){
   advance(now);
   if(active&&active.id===id&&Number.isFinite(x)&&Number.isFinite(y)&&Math.hypot(x-active.x,y-active.y)>11)active.moved=true;
  }
  function drop(id,x,y,now){
   move(id,x,y,now);
   if(!active||active.id!==id)return 'ignored';
   const p=active;active=null;
   if(!p.moved||!Number.isFinite(x)||!Number.isFinite(y)||((x-479)/55)**2+((y-253)/32)**2>1)return 'miss';
   // A plate may have rolled off and reappeared with different food mid-gesture.
   if(plate(p.slot).cycle===p.cycle)spent[p.slot]=p.cycle;
   if(p.type!=='meat')return 'wrong';
   score++;return 'correct';
  }
  function cancel(id){
   if(!active||id!=null&&active.id!==id)return false;
   active=null;return true;
  }
  function snapshot(){return {phase,elapsed,score,remaining:Math.max(0,duration-elapsed),drag:active?Object.assign({},active):null};}
  return {advance,plate,begin,move,drop,cancel,snapshot};
 }
 return Object.freeze({open,count});
});
