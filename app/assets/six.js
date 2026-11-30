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
 return Object.freeze({intro,scenery,obstacle,fx:effects,party,berry,friend,svg});
})();
