/* Redrawn river and icy waterfall for the next two Water stages. */
const WaterScenes=(()=>{
 'use strict';
 const {p,r,e,a,l,rep}=TwoArt,{wrap,eye,color:c}=WaterArt;
 const creature=(color,kind,smile=true)=>{
  const palette={orange:['#f9b269','#e88761','#fff1d2','#ac5e51'],blue:['#98e2e7','#63bfc5','#ccf5ef','#5e8491'],yellow:['#ffe992','#eebc55','#fff4d0','#99764d']}[color];
  const [light,dark,face,ink]=palette;
  const hair=kind==='buds'?
   [-36,34].map((x,i)=>a(x,i?-23:-26,1,l('M0 9v-13','#4ba9ac',5)+e(-6,-4,5,8,light)+e(1,-8,6,9,light)+e(7,-4,5,7,dark))).join(''):
   e(-25,-30,15,19,light)+e(24,-32,15,18,light)+e(-25,-31,8,10,dark)+e(25,-34,8,9,dark);
  return hair+e(0,20,28,30,dark)+e(-19,41,12,8,dark)+e(17,41,12,8,dark)+e(0,-6,39,35,light)+
   e(-1,-6,28,25,face)+a(-9,-12,.74,eye())+a(9,-12,.74,eye())+
   (smile?l('M-10 2q9 12 20-1',ink,4):l('M-10 9q8-11 20-1',ink,4))+
   p('M0 37q-25-14-14-19 9-5 14 2 9-7 15-1 6 6-15 18Z',face);
 };
 const cloud=()=>p('M-69 4q-12-17 19-30 3-27 31-23 26-18 50 14 34-7 52 21 5 24-25 24-84 5-127-6Z','#f0f9f6');
 const spruce=()=>p('M-31 21q-5-23 6-41 4-9 13-27 10-28 25-7 6 8 11 29 18 27 9 46-35 16-64 0Z','#72ba8b')+
  l('M-23 2q17-13 25 0 11-12 26 0m-48-18q20-10 26 1 11-14 17-5','#5ba779',2);
 const boulder=(size)=>'<g transform="scale('+size+')">'+
  p('M-69 13l-9-53 34-34 61-16 46 28 16 70-18 37-102 5Z','#97ab90')+
  p('M-78-40l59-23 36-27 46 29-34 33-40 23-58 18Z','#bac3a4')+
  p('M-42 45l17-45 54-22 33-33 17 64-18 36Z','#8a9e85')+'</g>';
 const river='M252 162Q360 146 445 208c76 45 93 105 185 108l370 1v91l-362-1c-148-1-201-74-239-140-38-63-83-101-147-89Z';
 const fish=()=>e(4,-2,15,8,'#f8cb4f')+p('M-8 0l-15-9 1 18Z','#eba952')+e(12,-4,2,2,'#765552');
 function know(step,hits){
  const water=step>0,actor=step>0,cracked=hits===1;
  return wrap(r(0,0,1000,500,0,'#f7b5b1')+e(548,592,636,211,'#ffd3b87a')+
   p(river,water?'#65cbdf':'#f6d29c')+l('M254 158Q365 142 449 204c89 63 89 108 181 108h370','#fff6ec7a',5)+
   (water?rep(16,i=>'<path class="water-current" d="M'+(429+(i*49)%558)+' '+(266+((i*73)%116))+'q20 2 48 0" fill="none" stroke="#bce9e7" stroke-width="2" opacity=".48"/>'):'')+
   a(221,164,.57,spruce())+a(264,157,.9,spruce())+a(312,150,.36,spruce())+
   a(455,285,.32,boulder(.9))+
   (water?'':a(394,213,1.33,boulder(1)+(cracked?l('M-40-18L-21-5-8-22 4 3l20-13 18 8m-38 5-16 13 9 20','#667573',2.4):'')))+
   (actor?'<g class="water-river-actor water-river-'+step+'" transform="translate('+(step===1?661:735)+' '+(step===1?278:338)+')">'+
    (step>=3?e(0,26,38,12,'#91cf6e')+e(0,25,27,6,'#4ab6b0'):'')+a(0,0,1.04,creature('orange','buds'))+
    (step>=2?l('M-55 38l-8-6m83 3 12-9m-89 13q-19 3-21 7m126-10q19 1 25 7','#dcfdff',4):'')+'</g>':'')+
   (step===4?a(796,360,.73,fish())+a(852,379,.9,fish())+a(620,367,.68,fish()):''));
 }
 const snowcap=()=>p('M-81 13q-12-60 44-88 27-16 62 2 36 18 51 59 12 32-19 26-18-8-22 18-8 25-18 0-19-20-52-5-36 17-46-12Z','#f7fcfc');
 const column=()=>p('M-55 143L-68-35q6-57 67-56 60 3 67 57L46 144Z','#5984da')+
   p('M-55 57q41 13 102-11l-2 37q-57 18-96 1zm1 62q44 12 100-10l-2 37H-52Z','#446fcb')+a(0,-60,.58,snowcap());
 const sphereTree=()=>l('M0 59q-8-43 2-70','#9d9960',10)+e(-29,0,24,27,c('gold'))+e(22,3,22,25,c('gold'))+e(1,-21,31,34,c('gold'))+e(0,21,28,23,c('gold'));
 const kettle=()=>e(0,13,51,36,c('rose'))+e(0,-21,33,13,c('rose'))+e(0,-29,12,7,'#f572a6')+
  p('M-37 18q-36 13-46-24l20 5 25 3Z',c('rose'))+l('M35 2q36-29 44 6 1 17-19 22','#e786b5',10)+e(-1,11,15,13,'#fff5ed')+l('M-10 9h20m-10 1v8','#7fb3d6',2);
 const rockHeart=()=>p('M0 19q-39-21-26-41 9-10 26 9 16-19 27-8 12 19-27 40Z',c('blue'));
 function reading(n,shown){
  const fall=shown?'#56cfe1':'#587eda';
  return wrap(r(0,0,1000,500,0,c('sky'))+a(209,112,.61,cloud())+a(858,101,.39,cloud())+
   e(37,305,126,150,c('lilac'))+e(954,438,114,169,c('rose'))+p('M0 414q213-73 394-60 198 9 363-4 139 1 243 64v87H0Z','#82dbeb')+
   '<path d="M512 110q90 15 190-4l-5 279-195-2Z" fill="'+fall+'"/>'+
   (shown?rep(18,i=>'<path class="water-waterfall-ray" d="M'+(515+(i*31)%177)+' '+(145+(i*47)%221)+'v'+(20+(i%5)*8)+'" fill="none" stroke="#d6fcfb" stroke-width="2" opacity=".48"/>'):'')+
   '<text x="605" y="270" text-anchor="middle" fill="'+(shown?'#dcf8c3':'#4c70c9')+'" font-size="101" font-weight="800" opacity=".85">水</text>'+
   a(487,261,1.29,column())+a(730,245,1.42,column())+
   e(610,426,222,59,shown?'#75d9e3':'#6789cd')+e(611,381,67,19,'#537acf')+
   a(365,270,1.19,sphereTree())+a(883,344,.93,sphereTree())+
   a(398,363,1.05,kettle())+a(487,389,1.04,rockHeart())+a(760,402,.81,e(0,0,26,20,c('rose'))+l('M-10-2q10 10 18 0','#af658c',3))+
   a(263,413,1.35,creature(['blue','yellow','orange'][n],n===2?'buds':'ears',shown))+
   (shown&&n>0?a(280,419,1,l('M-3-7q33 2 23 37','#f7f1cf',6)+l('M6-4l5 4m9 12v5','#f4be63',5)):''));
 }
 const fairTree=(color)=>l('M0 50v-68','#b59676',9)+e(1,-17,41,20,color);
 const toy=(i)=>i===0?r(-25,-8,50,24,7,'#eb867d')+p('M-16-8l9-14H9l15 14Z','#82cfe5')+
  e(-15,16,6,6,'#364c6e')+e(16,16,6,6,'#364c6e'):i===1?creature('yellow','ears'):creature('blue','buds');
 function quiz(n,hit,done,special){
  const arm=(side,raised)=>'<g transform="translate('+(side<0?'386':'625')+' '+(raised?'284':'304')+') scale('+side+' 1)">'+
   l(raised?'M0 0q68-6 79-47':'M0 0q60 3 81 53','#ddd9bd',18)+
   l(raised?'M0 0q68-6 79-47':'M0 0q60 3 81 53','#f5eace',7)+
   a(raised?79:81,raised?-47:53,1,e(0,0,18,17,c('steel'))+l('M3 9q28 4 15 24m-26-23q-15 18-3 25','#9a9e90',7))+'</g>';
  return wrap(r(0,0,1000,500,0,c('sky'))+a(338,146,.37,cloud())+a(773,91,.99,cloud())+
   p('M0 301q169-79 405-7 256 84 595-12v218H0Z','#f4bd87')+
   p('M0 295q108-27 259 17 20 24-37 40-84-5-222-21ZM1000 300q-168-28-286 38 43 23 286-3Z','#92c99a')+
   a(91,270,1.15,r(-48,-24,96,63,3,'#fef4d4')+p('M-59-7 0-60 59-7Z','#f4fdff')+
    p('M-57-7 0-60l-33 53zm27 0L0-60-8-7zm43 0L0-60 35-7zm34 0L0-60l59 53Z','#76b4e8')+r(-14,6,28,30,8,'#75aeb8'))+
   a(161,247,1,r(-21,2,43,59,11,'#ffb17a')+p('M-54 1 4-42l53 39q6 19-9 19h-96q-14 0-6-15Z','#efa28a')+r(-8,26,17,26,7,'#91bac6'))+
   a(207,271,.82,fairTree('#70bdad'))+a(262,294,.65,fairTree('#88c3a9'))+a(827,281,1.38,fairTree('#7ec0a8'))+
   a(918,296,1.13,fairTree('#9ec880'))+a(960,246,.85,r(-10,-94,20,115,7,'#81a9c5')+e(0,-95,27,17,c('steel'))+e(0,-99,18,6,c('gold')))+
   e(510,410,151,23,'#b881694a')+arm(-1,hit&&n%2===1)+arm(1,hit&&n%2===0)+
   r(385,167,244,142,18,c('gold'))+r(376,157,257,38,10,c('steel'))+
   l('M570 158l38-19-40-21','#e98d76',5)+e(608,139,6,6,c('gold'))+e(566,116,7,7,c('gold'))+
   a(431,221,2.1,e(0,0,11,11,'#e88d77')+eye())+a(499,222,2.12,e(0,0,11,11,'#e88d77')+eye())+
   r(410,256,140,21,10,'#ed8967')+l('M424 266h111','#ac6151',3)+
   r(368,291,264,112,16,'#a8c763')+r(388,306,206,77,11,c('teal'))+
   p('M389 366l44-59h19l-43 75Zm68 16 55-75h17l-54 75Z','#ffffff42')+
   rep(3,i=>a(424+i*64,352,i===0?.85:.44,toy(i)))+
   (hit&&!done?'<g class="water-toy-pop" transform="translate('+(special?'275':n%2===0?'778':'242')+' 188)">'+a(0,0,.81,special?special(n):toy(n%3))+'</g>':''));
 }
 function write(){
  const grass=()=>p('M-40 12q-19-22 8-29 16-6 25 6-2-29 25-32 31 8 23 42 21-4 23 14-50 13-104-1Z','#55b8ad')+
   l('M-24 13q13-24 40-40m-23 42q22-4 40-14','#7ccdbe',3);
  return wrap(r(0,0,1000,500,0,'#52bcb2')+p('M0 361q171-33 442 24 281 29 558-20v132H0Z','#75cec0')+
   a(207,361,1.17,grass())+a(733,316,.42,grass())+a(817,414,.52,grass())+
   a(831,388,1.09,p('M-51 26q1-45 27-48 59-19 74 34l-1 16q-56 14-100-2Z',c('lilac'))+
    rep(6,i=>e(-27+(i*29)%65,-9+i%3*13,3.8,4,c('gold'))))+
   a(187,402,.79,e(0,0,27,14,c('gold'))+a(-8,-3,.29,eye())+a(8,-3,.29,eye())));
 }
 function win(){
  const ruby=e(0,20,78,64,c('rose'))+e(0,-29,66,59,c('rose'))+
   p('M-51-53l-11-40q23-6 34 31m53 0q16-34 34-28l-5 41Z',c('gold'))+
   e(0,-18,24,29,c('white'))+e(2,-16,11,15,'#654c65')+e(-2,-24,5,8,'#fff')+
   l('M-10 18q10 16 24 0','#a45164',7)+e(0,51,43,32,c('gold'))+
   e(-42,73,27,17,c('rose'))+e(40,74,28,17,c('rose'));
  const blossom=(color)=>rep(5,i=>'<g transform="rotate('+(72*i)+')">'+e(0,-23,14,20,c(color))+'</g>')+e(0,0,14,15,c('gold'));
  return wrap(e(500,177,190,130,'#f3db8d35')+a(370,230,.93,blossom('gold'))+a(633,222,1.05,blossom('rose'))+a(500,182,1.26,ruby),'water-win-art');
 }
 return Object.freeze({know,reading,quiz,write,win,creature,boulder,cloud});
})();
