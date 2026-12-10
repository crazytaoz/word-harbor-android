(function(root,factory){
 'use strict';
 if(typeof module==='object')module.exports=factory();else root.DaWorkshopState=factory();
})(this,function(){
 'use strict';
 function create(steps){
  if(!Array.isArray(steps)||steps.length!==4||!steps.every(n=>Number.isSafeInteger(n)&&n>0))throw new RangeError('four positive strike counts required');
  const limits=steps.slice();
  let phase='learn',piece=0,strikes=0,total=0,bird='branch';
  function move(from,to){
   if(phase!==from)return false;
   phase=to;return true;
  }
  function begin(){return move('learn','swing');}
  function impact(){
   if(!move('swing','hit'))return false;
   strikes++;total++;return true;
  }
  function settle(){
   if(phase!=='hit')return false;
   if(strikes<limits[piece])phase='learn';
   else if(piece<limits.length-1)phase='assembly';
   else{phase='welcome';bird='flying';}
   return true;
  }
  function nextPiece(){
   if(!move('assembly','placing'))return false;
   piece++;strikes=0;return true;
  }
  function ready(){return move('placing','learn');}
  function roof(){
   if(phase!=='welcome'||bird!=='flying')return false;
   bird='roof';return true;
  }
  function inside(){
   if(phase!=='welcome'||bird!=='roof')return false;
   bird='inside';return true;
  }
  function recognize(){return bird==='inside'&&move('welcome','recognition');}
  const snapshot=()=>({phase,piece,strikes,total,bird,locked:phase!=='learn'});
  return Object.freeze({begin,impact,settle,nextPiece,ready,roof,inside,recognize,snapshot});
 }
 return Object.freeze({create});
});
