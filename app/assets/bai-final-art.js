(function(host){
 'use strict';
 var r=function(x,y,w,h,rx,col){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+col+'"/>';};
 var e=function(x,y,a,b,col){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+col+'"/>';};
 var p=function(d,col,stroke,width){return '<path d="'+d+'" fill="'+col+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"':'')+'/>';};
 var g=function(x,y,s,code,extra){return '<g '+(extra||'')+' transform="translate('+x+' '+y+') scale('+s+')">'+code+'</g>';};
 var svg=function(words,defs){return '<svg viewBox="0 0 1000 455" preserveAspectRatio="none" focusable="false"><defs>'+defs+'</defs>'+words+'</svg>';};
 var grad=function(id,tone1,tone2){return '<linearGradient id="'+id+'" x1="0%" x2="0%" y1="0%" y2="100%"><stop stop-color="'+tone1+'"/><stop offset="1" stop-color="'+tone2+'"/></linearGradient>';};
 function rider(i,party){
  var col=['#dc4c69','#63b5ce','#f57b59'][i],
      silhouette=i===0?'M-28 20q-7-25 5-49 14-29 37-30 20 1 27 19-17-10-19 2 17 20 15 56-3 15-17 20h-34q-10-1-14-18Z':
      i===1?'M-17 33q-7-11-3-31 6-16 0-35-7-27 4-41 18-21 34-3 11 18 2 45-6 14 2 35 6 21-4 32Z':
      'M-28 27q-11-18 2-38-10-37 14-47 21-11 38 6 15 15 8 39 15 16 6 28-4 11-16 10l-6 11-12-5-8 7-7-8q-8 8-14-3Z';
  var face=i===0?e(12,-24,14,16,'#fce0bd')+e(16,-26,4,5,'#774745'):
      i===1?e(0,-51,14,19,'#fde1b6')+e(-5,-52,2.4,3.8,'#735e69')+e(6,-53,2.4,3.8,'#735e69')+e(-14,-79,6,6,'#7fc5d6'):
      e(13,-35,12,12,'#fff1c8')+e(15,-35,6.2,6.6,'#734542')+e(14,-37,2,2,'white');
  var happy=i===1?p('M-3-44q5 4 9-1','none','#84606c',1.8):p('M9-15q9 5 15 0','none','#803f49',2);
  return p(silhouette,col)+face+happy+(party?p(i%2?'M17-5q14-5 20-21':'M-14-9q-19-3-21-19','none',col,8):'');
 }
 function harbor(boarded,boarding,party){
  var defs=grad('port-sea','#89d1b4','#398c9d')+grad('port-hull','#e59c60','#ad5e3d')+
     '<linearGradient id="port-sky" x1="0%" x2="80%" y1="30%" y2="0%"><stop stop-color="#f799a5"/><stop offset=".52" stop-color="#ffc98d"/><stop offset="1" stop-color="#ffeb8e"/></linearGradient>'+
     '<linearGradient id="port-pier"><stop stop-color="#fa838c"/><stop offset="1" stop-color="#ffc177"/></linearGradient>';
  var back=r(0,0,1000,455,0,'url(#port-sky)')+e(130,100,85,16,'#ffe2d2')+
    e(150,87,63,18,'#ffded1')+e(760,46,99,15,'#fff3da')+r(0,221,1000,142,0,'url(#port-sea)')+
    p('M753 254q67-59 110 0q-41-7-109 0Z','#4680a2')+e(839,249,5,4,'#c7eecb');
  for(var j=0;j<5;j++)back+=r(j*28+6,172+(j%2)*18,24,49,2,'#f7d8ac')+
    p('M'+(j*28)+' '+(176+(j%2)*18)+'l17-26 16 24Z','#d58d67');
  var mast='';
  [384,517,650].forEach(function(x,i){
    var y=[85,35,87][i];
    mast+=p('M'+x+' '+y+'v201','none','#a45a3d',8)+p('M'+x+' '+y+'l-116 164m116-163 90 177','none','#88614e',1.1)+
     p('M'+(x-22)+' '+(y-7)+'l45 25m-41-27 46 27m-41-27 44 24','none','#fff4d6',4);
  });
  var deck=[{x:643,y:235},{x:579,y:225},{x:448,y:230}];
  var people='';
  for(var n=0;n<boarded;n++)people+=g(deck[n].x,deck[n].y,.83,
   '<g class="'+(party?'bai-celebrate-rider':'')+'" style="animation-delay:'+(-n*.17)+'s">'+rider(n,party)+'</g>','data-aboard="'+n+'"');
  var hull=p('M205 249q-25-49-25-66 16 32 67 34h54l27 46q43 14 103-8c69-49 141-35 177-12 57 11 120-28 139-72 9-24-9-33-16-14-3 10 5 15 11 7q-9 24-21 10c-12-13 3-44 24-41 41 2 5 91-25 120l-46 60q-10 30-45 33H311q-49-5-79-35Z','url(#port-hull)')+
      p('M261 270q87 72 331 46 76-5 117-43m-405 19q126 53 273 35m-186-60q45 26 108 7-35 22-68 23','none','#c57d56',4)+
      p('M447 343v-53q8-30 35-31 38 0 39 34v50Z','#d68859')+
      p('M456 342v-49q5-23 27-24 26 0 29 24v49Z','#af6446');
  var pier=r(0,339,1000,116,0,'url(#port-pier)');
  for(var l=0;l<7;l++){pier+=r(54+l*138,311,18,40,4,'#7c608c')+r(49+l*138,307,28,8,3,'#9b7c9a');
    if(l<6)pier+=p('M'+(61+l*138)+' 316q68 35 138 0','none','#624d77',3);}
  var shore='';
  for(var v=boarded;v<3;v++)shore+=g(565+v*63,361,1.12,
    '<g class="'+(boarding&&v===boarded?'bai-walk-aboard':'')+'">'+rider(v,false)+'</g>','data-ashore="'+v+'"');
  return svg(back+mast+people+hull+pier+shore,defs);
 }
 function pencilField(done){
   var defs=grad('white-write-bg','#9281ea','#b8a8fa');
   var back=r(0,0,1000,455,0,'url(#white-write-bg)')+e(506,402,384,52,'#7c72c51a');
   function pot(x,y,scale,tone){
     return g(x,y,scale,e(3,27,24,7,'#6b59ab65')+
       p('M-22-20q-7 32 3 47h32q13-19 9-47Z',tone)+e(0,-17,23,7,'#8bd2ef')+
       e(-4,-18,13,4,'#57a6dc')+e(-11,1,3,3,'#b3dcf9'));
   }
   back+=pot(208,304,1.6,'#519ee4')+pot(185,345,.7,'#52b8b2')+
      pot(783,287,1.05,'#529ee2')+pot(290,252,.54,'#77c1d5')+
      p('M241 369q-11-34-4-52m2 47q20-18 25-13m-29 12q-19-2-29-12','none','#72cacc',5)+
      e(236,326,15,19,'#ffc677')+e(227,322,13,9,'#ffda78')+e(250,319,11,11,'#ffd57b')+e(236,324,9,10,'#e1e3ff');
   return svg(back,defs);
 }
 function mascots(){
   var seed=[['#ed6e5e','#f9dc85'],['#80c866','#3ca987'],['#629be8','#bbe0f7'],['#f5cb5b','#fff0b0']];
   var parts=[];
   seed.forEach(function(a,i){
     var isOne=i===0, ears=i===3?'M-23-32-37-62q11-10 20 24m39 8 15-29q9 9-2 37':i===2?'M-19-30-29-50q12-9 18 12m21-4 12-15 9 10-10 19':'M-20-25l-17-25q20-5 25 14m28 0 16-15-5 25';
     parts.push('<div class="bai-write-mascot m'+i+'"><svg viewBox="-65 -74 131 140" aria-hidden="true">'+
      e(0,50,37,8,'#69585d45')+p(ears,i===0?'#fda461':i===3?'#3ea5ae':i===2?'#8a6bd6':'#55964d')+
      p('M-40 41q-18-14-10-42 6-26 27-41 30-15 51 9 26 16 22 47-3 25-27 35-31 19-63-8Z',a[0])+
      e(0,25,24,15,a[1])+(isOne?e(0,-17,18,18,'#fff9e6')+e(0,-18,6,6,'#67504e'):
        e(-13,-16,10,12,'#fff5d5')+e(12,-16,10,12,'#fff5d5')+e(-12,-15,3.6,4,'#5d5470')+e(10,-15,3.6,4,'#5d5470'))+
      p('M-11 0q11 14 22 0','none','#8b575b',3)+'</svg></div>');
   });return parts.join('');
 }
 host.BaiFinalArt={harbor:harbor,pencilField:pencilField,mascots:mascots};
})(this);
