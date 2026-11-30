/* EP40 original-reference artwork, built locally from SVG primitives. */
const SixArt=(()=>{
 'use strict';
 const {r,e,p,l,a,rep,star,cloud}=TwoArt;
 const svg=(name,b)=>'<svg class="six-picture six-'+name+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+b+'</svg>';
 const eye=(x,y,z=1)=>a(x,y,z,e(0,0,12,17,'#fff5df')+e(2,0,7,10,'#5d5369')+e(3,-4,2.6,3.4,'#fff5e5'));
 function berry(scale=1,board=false){
  const skin=p('M-44-66q10-34 46-25 26-12 46 13 24 43-19 74-30 21-61-7-29-27-12-55Z','#dc8490')+
   p('M-34-77q11-30 28-31L1-92q18-23 37-11L23-85Q4-64-34-77Z','#87b78b')+
   rep(10,i=>e(-23+i%3*23,(-66+Math.floor(i/3)*17)+(i%2?3:0),3,4.8,'#f0d4a2'))+
   l('M-29-25q-27 6-17 18m74-20q28 2 18 20','#cb7785',6)+l('M-10-10v15m24-18v16','#b97286',6)+
   eye(-16,-43,.74)+eye(16,-43,.74)+l('M-10-18q10 9 21 0','#895f72',4);
  const deck=board?r(-58,5,117,13,6,'#86bed2')+r(-54,16,107,9,4,'#81a9c4')+e(-31,28,10,10,'#d6a96c')+e(28,28,10,10,'#d6a96c')+
   e(-31,28,4.5,4.5,'#e7ca87')+e(28,28,4.5,4.5,'#e7ca87'):'';
  return a(0,0,scale,deck+skin);
 }
 function friend(i){
  if(i===0)return berry(.77);
  const bodies=[
   e(0,-30,35,37,'#e7a77e')+e(2,-54,22,13,'#eeb48c')+l('M0-67q7-17 23-14','#91b69c',6),
   p('M-37-1q-24-39 25-74l9-19 10 18q39 11 36 72Z','#c6c49a')+rep(7,i=>p('M'+(-35+i*12)+' '+(-44+(i%3)*10)+'l6-13 7 15Z','#d9d5ab')),
   p('M-31-26h63L22 20h-45Z','#c3a6cc')+e(0,-41,37,28,'#df9db9')+e(0,-61,23,21,'#eab0c5')+l('M20-66l14-19','#91bbcf',8),
   p('M-33 2q48 2 50-63 20 10 17 35-2 42-54 47Z','#e7c980')+l('M18-60l9-10','#a89471',7),
   e(0,-30,35,33,'#e5a5b6')+e(15,-39,27,30,'#ebadba')+l('M3-60q10-17 29-14','#92b99a',6)
  ][i-1];
  return bodies+eye(-13,-28,.65)+eye(14,-28,.65)+l('M-7-8q8 7 15 0','#957285',3);
 }
 function storefront(i){
  const b=[r(-57,-104,113,104,14,'#e0c380')+
      p('M-80-102q59-8 81-64 16 56 67 66-65 31-148-2Z','#e8c87e')+p('M-17-15v-40q0-23 26-23 25 0 25 23v40Z','#b49bc3'),
   r(-52,-158,105,158,22,'#e8a083')+l('M17-148q-24-37 0-49l31-20','#e9caa3',11)+e(4,-125,31,26,'#f0bd90')+r(-22,-68,44,68,13,'#e6cfaf'),
   r(-64,-76,126,77,16,'#c4a4c8')+p('M-59-72q-6-40 37-36 10-40 47-14 39 5 36 51Z','#e0a6c0')+
    r(-15,-52,33,52,11,'#dcb4c0')+l('M31-119q26-27 41-24','#97bdd1',10),
   r(-43,-73,87,73,14,'#e7c298')+p('M-53-71q13-39 53-52 38 6 51 52Z','#e6a476')+r(-11,-45,23,45,9,'#e3a5a1')][i%4];
  return b;
 }
 function tile(){
  return rep(2,i=>a(i*500,0,1,
   rep(4,j=>e(54+j*131,282,71,43,j%2?'#a8c8a3':'#a2c1a4'))+
   rep(4,j=>a(121+j*135,315,.76,storefront(j+i)))+
   l('M171 320v-143q0-18 16-18 14 0 14 15','#b398ba',7)+e(199,176,9,10,'#ead6a9')+
   r(0,337,1000,163,0,'#e8b399')+r(0,334,1000,13,0,'#9dbf9a')+
   rep(10,j=>l('M'+(j*111)+' 501 '+(48+j*84)+' 342','#dda78f',1.7))+
   rep(4,j=>l('M0 '+(366+j*43)+'h1000','#dda78f',1.9))));
 }
 function scenery(){
  return svg('ride',r(0,0,1000,500,0,'#b4dce2')+a(190,119,.57,cloud('#e7f2dc'))+a(744,111,.83,cloud('#e9f3e4'))+
   p('M0 239v-72h76v51h57v-83h64v77h60v-21h43v-52h65v78h59v-65h101v54h39v-82h92v96h52v-80h75v68h83v-71h49v62h86v159H0Z','#a5cbd3')+
   '<g data-six-track="">'+tile()+a(1000,0,1,tile())+'</g><g data-six-party=""></g><g data-six-obstacles=""></g><g data-six-rider=""><g data-six-riderfx=""></g>'+berry(1,true)+'</g>'+
   rep(5,i=>'<text x="'+(788+i*32)+'" y="101" fill="#cf7d90" font-size="26" font-weight="bold">♥</text>'));
 }
 function obstacle(kind,x){
  const art=kind==='grate'?e(2,4,53,11,'#9da3ae')+e(0,0,49,10,'#adb3bd')+
    rep(5,i=>l('M'+(-35+i*16)+' -4l8 9','#8a94a2',2.3)):
   kind==='melon'?p('M-50-2l26-25 20 24Zm49 6 22-24L51 3Z','#89ad82')+
    p('M-46-4l21-20 16 20Zm48 8 19-21L47 2Z','#da9299')+e(-28,-11,2,2,'#8b737f')+e(22,-6,2,2,'#8b737f'):
    p('M-25 4-13-15 8-16 24 2Z','#aab0b8')+p('M-13-15 8-16l9 11-32 3Z','#c1bec4');
  return a(x,360,1,art);
 }
 function effects(m){
  const flame=m.flame?p('M-40 25h16q8 30-8 42-17-15-8-42Zm61 0h16q8 31-8 42-15-15-8-42Z','#eca977')+
    p('M-35 29h6q4 20-3 28-6-9-3-28Zm61 0h6q4 21-3 28-7-10-3-28Z','#f4d492'):'';
  const six=m.glow?'<text x="40" y="-83" fill="#f7e4a4" stroke="#95b494" stroke-width="2" font-size="60" font-weight="bold">六</text>':'';
  return flame+six;
 }
 function party(){
  return a(785,287,1.32,
   r(-96,-96,194,123,20,'#e6bbb6')+p('M-119-96q56-91 133-73 71 14 113 73Z','#d2889d')+
   r(-29,-54,58,80,20,'#8cb4aa')+rep(12,i=>e(-67+i%5*31,-113+Math.floor(i/5)*13,2.8,4,'#f3cd94'))+
   a(13,-142,.53,berry()))+
   [1,2,3,4,5].map((i)=>a(346+i*102,345+(i%2)*17,.75,'<g class="six-happy">'+friend(i)+'</g>')).join('');
 }
 function intro(){return svg('intro',r(0,0,1000,500,0,'#b1dfd6')+a(493,266,.85,TwoArt.blueDog())+
   r(347,178,304,190,26,'#f0dc9f')+r(362,190,274,161,18,'#fbebb8')+
   '<text x="494" y="317" text-anchor="middle" font-size="128" font-weight="bold" fill="#756775">六</text>');}
 function recognize(n){
  const flags=n>=2?l('M634 251V169m94 82v-82','#a4878e',5)+p('M633 172h72v43h-72Zm94 0h65v43h-65Z','#d38a9d')+
   '<text x="663" y="204" fill="#ffedac" font-size="32" font-weight="800">六</text><text x="748" y="204" fill="#ffedac" font-size="32" font-weight="800">一</text>':'';
  const crowd=n>=3?rep(6,i=>a(456+i*84,379+(i%2)*22,.72,'<g class="six-happy">'+friend(i)+'</g>')):n>=2?a(774,381,.7,friend(1))+a(884,390,.76,friend(2)):a(738,377,1,berry());
  const ball=n===2||n===3?a(691,318,n===2?.72:1,e(0,-34,61,50,'#bda8ce')+rep(7,i=>a(-40+i*13,-49+(i%4)*15,.48,star(['#eecc88','#edd0ab','#baa1bf'][i%3])))):
    n>=4?rep(6,i=>a(469+i*84,370-(i%2)*12,.65,r(-22,-38,47,37,8,['#d0a2c7','#96bcce','#e8bc88','#a9c8ae','#d7b0ba','#d8c898'][i])+a(0,-19,.62,star('#f5e1ad')))):'';
  return svg('know',r(0,0,1000,500,0,'#acddd5')+e(675,419,310,45,'#9cc6b8')+
    (n>=2?p('M447 122h506v67q-104-39-258 0-88-37-248 7Z','#c48199')+
      l('M462 153q241 75 489 1','#cf9aac',3)+rep(9,i=>p('M'+(484+i*49)+' '+(168+Math.sin(i*.4)*30)+'l34 6-21 28Z',['#eada9b','#cfafc9','#8cbbce','#b0c7a4'][i%4])):a(688,373,1,berry(n?1.04:1.39,true)))+
    (n>=1?a(n===1?692:670,287,.92,'<text fill="#62918d" font-size="95" text-anchor="middle" font-weight="850">六</text>'):'')+
    (n>=2?flags+crowd+ball:''));
 }
 function mouse(col,bow){
  return e(-39,-61,26,24,col)+e(38,-60,26,24,col)+
    e(-39,-61,15,14,'#eed5d9')+e(38,-60,15,14,'#eed5d9')+e(0,15,39,46,col)+
    e(0,-29,42,39,col)+e(0,-13,26,20,'#f0d8cc')+eye(-14,-37,.43)+eye(15,-37,.43)+e(0,-10,7,5,'#9e7690')+
    l('M-27-10h-17m72 0h16','#a884a0',2.7)+p('M0 19q-31-31-24-16-1 23 24 22 34 3 28-15 1-12-27 9Z',bow)+e(0,19,7,7,bow);
 }
 function shelf(n){
  const depth='#b88d79',line='#ddbd9d';
  const slots=l('M-30-111 34-83m-150 70h247M-30 41l-61 67m130-67 59 62',depth,25)+
    l('M-31-114 32-86m-150 69h247M-31 39l-61 67m132-69 59 62',line,7);
  const fruit=n>=1?rep(5,i=>a(-24+i*12,-130+i*6,.7,e(0,0,8,7,'#879cc6')+
    p('M-4-5 0-11 5-5 1-3Z','#7488b0'))):'';
  const cheese=n>=2?rep(6,i=>a(-101+i*40,-31,.86,p('M-18 0v-17L3-32l18 16V0Z','#e3c275')+
      e(-6,-9,3.3,3.3,'#c2a366')+e(8,-16,3.1,3.1,'#cba86c'))):'';
  const sweets=n>=3?a(-66,51,.87,l('M-14 43 39-16','#b4a3c5',9)+rep(3,i=>a(i*16-11,32-i*18,.8,p('M-15-8-9-15-4-7q14-5 17 10l8 5-8 7-6-6q-12 12-22-4Z',i%2?'#a9a7ce':'#d0a4be'))))+
    a(76,63,.89,'<g transform="rotate(43)">'+r(-37,-11,75,24,12,'#e5bc94')+l('M-23-10l8 15m7-14 8 15m7-13 8 14','#f1d19f',3)+'</g>'):'';
  return slots+fruit+cheese+sweets;
 }
 function reading(n,success){
  const count=n+(success?1:0);
  return '<div data-six-gifts="'+count+'">'+svg('reading',r(0,0,1000,311,0,'#f0d5ac')+
   rep(15,i=>r(i*69,0,31,313,0,'#ebcda6'))+r(0,300,1000,200,0,'#e7be9d')+
   rep(5,i=>l('M0 '+(327+i*38)+'h1000','#d9ad94',3))+
   r(72,281,133,111,22,'#abc8b2')+r(90,239,89,120,21,'#bed5ae')+p('M135 305q-33-30-1-45 17-7 24 8 16-14 27 2 2 16-27 34Z','#e2aeba')+
   l('M233 357V179','#baa3ad',7)+e(230,171,45,29,'#d89eb9')+e(204,146,17,16,'#e6aec3')+e(255,148,17,16,'#e6aec3')+
   r(758,122,154,86,9,'#fde7c7')+p('M769 195l55-52 35 35 22-24 21 39Z','#a8b9a7')+
   a(547,265,1.18,shelf(count))+a(411,413,.87,'<g class="six-happy">'+mouse('#dba6bd','#95bdd0')+'</g>')+
   a(683,411,.89,'<g class="six-happy">'+mouse('#95b8ce','#dca5bd')+'</g>'))+'</div>';
 }
 function writing(){
  return svg('writing',r(0,0,1000,500,0,'#edb29c')+e(109,449,205,61,'#ddb19c')+e(939,458,191,81,'#b7c6a5')+
    rep(6,i=>a(58+i*33,421+(i%3)*18,.55,e(0,0,25,15,['#dc9e98','#bea9c2','#a6abc4'][i%3])))+
    a(123,370,1.05,p('M0 33q-41-37-40-75 17-1 32 22 12-28 35-61 16 26-9 57 30-20 40 1Q43 18 0 33Z','#e3a8ba'))+
    a(844,399,.72,p('M-35-19h70l-8 45h-54Z','#d3ab8d')+l('M0-23v-57','#93b6a0',6)+p('M0-50q-33-21-28-33 22 0 29 25 14-28 34-25-6 21-35 33Z','#96c0a4')));
 }
 return Object.freeze({intro,scenery,obstacle,fx:effects,party,berry,friend,svg,recognize,reading,writing});
})();
