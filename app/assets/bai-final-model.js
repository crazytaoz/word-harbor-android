(function(host){
 'use strict';
 var questions=[
  {label:'♫',options:['伞','厂','白','中']},
  {label:'？菜',options:['爸','白','工','厂']},
  {label:'？兔',options:['妈','白','飞','头']}
 ];
 // Regular-script proportions: a centered top left-fall and three parallel horizontals.
 // Outline, demonstration, and tracing all use these same stroke centerlines.
 var paths=[
   [[179,51],[169,65],[156,80],[144,94],[129,108]],
   [[112,108],[112,144],[112,183],[112,221],[112,248]],
   [[112,108],[151,108],[191,108],[229,108],[239,108],[239,144],[239,183],[239,221],[239,248]],
   [[112,174],[151,174],[191,174],[239,174]],
   [[112,239],[151,239],[191,239],[239,239]]
 ];
 var names=['撇','竖','横折','横','横'];
 function create(){
   var state={round:0,boarded:0,boarding:false};
   function answer(ch){
     if(state.boarding||state.round>=questions.length)return 'locked';
     if(ch!=='白')return 'retry';
     state.boarding=true;return 'board';
   }
   function settled(){
     if(!state.boarding)return false;
     state.boarding=false;state.boarded++;state.round++;return true;
   }
   return {state:state,answer:answer,settled:settled};
 }
 var api={create:create,questions:questions,paths:paths,names:names};
 if(typeof module==='object'&&module.exports)module.exports=api;else host.BaiFinalModel=api;
})(this);
