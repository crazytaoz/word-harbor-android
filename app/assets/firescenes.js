/* Redrawn episode setting: horn character, stew, cornfield and violet desk. */
const FireScenes=(()=>{
 'use strict';
 const {p,r,e,a,l,rep}=TwoArt,{wrap,eye,cloud,flame,color:c,smoke}=FireArt;
 const firewood=(size=1.0)=>e(0,39,106,22,'#61574432')+
  l('M-65 33-15-28m26-1L70 33','#c68a5b',24)+
  l('M-70 30-22-29m40-4 60 59','#dfad7a',8)+
  a(0,-29,size,'<g class="fire-flicker">'+flame()+'</g>');
 const horn=(blow)=>'<g transform="rotate('+(blow?-19:0)+')">'+
  l('M-6-44 12-73-28-89','#ea84aa',15)+p('M-29-102q-37-23-44 8 4 38 25 36L-7-80Z',c('rose'))+
  e(-62,-84,11,26,'#d66e9d')+'</g>'+
  e(-15,31,20,28,c('rose'))+e(-23,52,16,11,'#eb8daa')+e(-1,53,14,9,'#f297b1')+
  e(-18,10,39,39,c('rose'))+a(-33,0,1.08,eye())+a(-10,1,1.1,eye())+
  l('M-32 19q13 13 25 0','#dd5d91',8)+e(1,31,13,8,'#f6a0ad')+l('M-30 20q-14 17-11 20','#e88fb2',5);
 const pot=()=>e(0,4,99,21,c('yellow'))+e(-83,4,24,10,'#b67e58')+e(84,4,23,10,'#b67e58')+
  e(0,-1,83,14,'#dc895c')+p('M-85-3q4 69 83 63 81-2 85-65-57 26-168 2Z',c('yellow'))+
  e(-55,-9,24,13,c('mint'))+e(49,-8,26,12,c('mint'))+e(22,-9,26,16,'#eb8e6e')+
  e(-21,-6,16,13,c('lilac'))+r(-33,-39,31,28,5,'#ffc671')+
  a(11,-29,.76,l('M1 7v17','#ddc095',10)+e(0,2,23,14,'#ac8c75'))+
  '<g class="fire-steam">'+a(-42,-53,.37,smoke())+a(25,-55,.38,smoke())+'</g>';
 function know(n){
  return wrap(r(0,0,1000,500,0,'#a9e3ea')+p('M0 371q192-4 441 11 301-23 559-17v135H0Z','#bce9ed')+
   a(603,354,1.12,firewood(n>=2?1.13:.77))+(n>=3?a(603,252,1.07,pot()):'')+
   e(828,389,60,11,'#679ba46a')+a(836,317,1.31,horn(n===2))+
   (n===2?l('M765 273q-24-11-55 1m53 13q-19-6-48 18','#e4fbf6',4):''));
 }
 const earBear=(pink,happy)=>{
  const main=pink?'#efadcc':'#f9efea',shadow=pink?'#d57fab':'#dec7c2',face=pink?'#ffd3db':'#fff9ee';
  return e(-28,-54,18,19,main)+e(32,-55,19,19,main)+e(-28,-55,10,9,shadow)+e(31,-55,10,10,shadow)+
   e(-4,30,52,49,main)+e(-30,60,27,19,shadow)+e(30,60,26,19,shadow)+
   e(0,-18,51,46,main)+e(22,0,25,19,face)+e(32,-4,9,6,shadow)+
   a(7,-14,1.03,eye())+a(27,-16,.86,eye())+
   l(happy?'M14 13q10 10 21-1':'M19 11q6-5 12 0',shadow,5)+e(-41,24,17,26,shadow)+e(42,22,17,24,main);
 };
 const corn=(n)=>p('M0 31q-36 17-42-49 14 0 42 39 15-46 38-42 5 59-38 52Z',c('leaf'))+
  e(0,-29,13,34,c(n>=2?'orange':'yellow'))+
  rep(21,i=>e(-8+(i%3)*8,-53+Math.floor(i/3)*8,3.8,3.3,n>=2?'#df9851':'#f4b859'));
 function reading(n,shown){
  const level=n+(shown?1:0);
  return wrap(r(0,0,1000,500,0,c('sky'))+a(232,108,1.25,cloud())+a(705,81,.94,cloud())+
   p('M0 320q199-22 545-7 244 6 455-16v203H0Z','#f4bd96')+
   rep(17,i=>a(568+i*22,301+(i%3)*18,.65+(i%4)*.26,l('M1 27V-49','#679353',5)+a(0,-29,1,corn(0))))+
   a(203,336,1.8,earBear(true,shown))+a(742,383,.86,earBear(false,level>0))+
   a(491,373,.96,firewood(.82))+l('M281 363q63-44 127-142','#bd834d',9)+
   '<g transform="translate(431 210) rotate(43)">'+a(0,0,1.18,corn(level))+'</g>'+
   (level===3?a(427,161,.85,e(0,0,10,5,'#fffada')+e(11,7,9,5,'#fffada')):'')+
   a(921,369,2.1, corn(0))+a(79,497,1.62,corn(0)));
 }
 function write(){
  const jug=(col)=>p('M-22-41h44q-14 20 8 28 24 30-2 54-23 18-51-3-15-29 1-51 12-14 0-28Z',col)+
   e(0,-42,19,6,'#76afcf')+e(0,-42,13,3,'#6095bd')+e(-13,15,4,3,'#aadee1');
  return wrap(r(0,0,1000,500,0,'#afa1ee')+
   p('M0 397q218-46 482-13 281 27 518-9v154H0Z','#bdb2f2')+
   a(162,368,1.03,jug(c('blue')))+a(122,423,.51,jug(c('glass')))+a(800,371,.64,jug(c('blue')))+a(263,309,.4,jug(c('glass')))+
   a(199,425,1,l('M0 24V-3','#7ab7bb',4)+rep(7,i=>'<g transform="rotate('+(i*360/7)+')">'+e(0,-13,7,10,c('yellow'))+'</g>')+e(0,0,9,8,'#fff9dc'))+
   [235,365,769,859].map((x,i)=>a(x,440+(i%2)*18,.51,e(-10,-2,16,6,'#77c4d2')+e(9,-2,16,6,'#81c2de'))).join(''));
 }
 return Object.freeze({know,reading,write});
})();
