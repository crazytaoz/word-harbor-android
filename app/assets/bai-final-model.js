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
 function dist(x,y,xx,yy){return Math.sqrt((x-xx)*(x-xx)+(y-yy)*(y-yy));}
 function gates(path){
   var out=[path[0].slice()];
   for(var k=1;k<path.length;k++){
     var a=path[k-1],b=path[k],parts=Math.max(1,Math.ceil(dist(a[0],a[1],b[0],b[1])/13));
     for(var i=1;i<=parts;i++)out.push([a[0]+(b[0]-a[0])*i/parts,a[1]+(b[1]-a[1])*i/parts]);
   }return out;
 }
 function create(){
   var state={round:0,boarded:0,boarding:false,stroke:0,trace:null};
   function answer(ch){
     if(state.boarding||state.round>=questions.length)return 'locked';
     if(ch!=='白')return 'retry';
     state.boarding=true;return 'board';
   }
   function settled(){
     if(!state.boarding)return false;
     state.boarding=false;state.boarded++;state.round++;return true;
   }
   function begin(id,x,y){
     if(state.trace||state.stroke>=paths.length)return false;
     var want=gates(paths[state.stroke]),start=want[0];
     if(dist(x,y,start[0],start[1])>20)return false;
     state.trace={id:id,index:1,want:want,pts:[[x,y]],invalid:false,px:x,py:y,off:0};
     return true;
   }
   function sample(id,x,y){
     var t=state.trace;if(!t||t.id!==id)return false;
     var m=dist(x,y,t.px,t.py);
     if(m>88){t.invalid=true;return false;}
     var pieces=Math.max(1,Math.ceil(m/4)),ax=t.px,ay=t.py;
     for(var k=1;k<=pieces;k++){
       var sx=ax+(x-ax)*k/pieces,sy=ay+(y-ay)*k/pieces;
       var a=t.want[Math.max(0,t.index-1)],b=t.want[Math.min(t.index,t.want.length-1)];
       if(Math.min(dist(sx,sy,a[0],a[1]),dist(sx,sy,b[0],b[1]))>25){if(++t.off>=12)t.invalid=true;}
       else t.off=Math.max(0,t.off-1);
       if(t.index<t.want.length&&dist(sx,sy,b[0],b[1])<10)t.index++;
     }
     if(t.pts.length<350)t.pts.push([x,y]);t.px=x;t.py=y;
     return true;
   }
   function end(id,x,y,cancel){
     var t=state.trace;if(!t||t.id!==id)return false;
     if(!cancel)sample(id,x,y);
     var last=t.want[t.want.length-1];
     var yes=!cancel&&!t.invalid&&t.index===t.want.length&&dist(x,y,last[0],last[1])<=21;
     state.trace=null;if(yes)state.stroke++;return yes;
   }
   function cancel(){state.trace=null;}
   return {state:state,answer:answer,settled:settled,begin:begin,sample:sample,end:end,cancel:cancel};
 }
 var api={create:create,questions:questions,paths:paths,names:names};
 if(typeof module==='object'&&module.exports)module.exports=api;else host.BaiFinalModel=api;
})(this);
