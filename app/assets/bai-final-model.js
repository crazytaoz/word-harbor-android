(function(host){
 'use strict';
 var questions=[
  {label:'♫',options:['伞','厂','白','中']},
  {label:'？菜',options:['爸','白','工','厂']},
  {label:'？兔',options:['妈','白','飞','头']}
 ];
 var paths=[
   [[144,45],[137,59],[125,74],[113,90],[103,116]],
   [[82,119],[79,147],[81,179],[83,208],[85,258]],
   [[83,119],[118,116],[157,110],[193,101],[221,101],[214,132],[211,164],[202,197],[192,229]],
   [[87,163],[112,161],[142,156],[175,154]],
   [[88,209],[117,207],[144,204],[172,203],[188,210]]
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
 var api={create:create,questions:questions,paths:paths.map(p=>p.map(([x,y])=>[x+25,y+5])),names:names};
 if(typeof module==='object'&&module.exports)module.exports=api;else host.BaiFinalModel=api;
})(this);
