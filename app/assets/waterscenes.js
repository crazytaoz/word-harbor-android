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
 return Object.freeze({know,reading,creature,boulder,cloud});
})();
