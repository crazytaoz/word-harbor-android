/* Redrawn local bamboo-grove art for EP47. No source frames are embedded. */
const BambooArt=(()=>{
 'use strict';
 const {p,r,e,a,l,rep}=TwoArt;
 const wrap=(s)=>'<svg class="bamboo-art" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+s+'</svg>';
 const palette='<defs><linearGradient id="bam-sky" x2="0" y2="1"><stop stop-color="#86cbe4"/><stop offset="1" stop-color="#e0eac0"/></linearGradient><linearGradient id="bam-stem"><stop stop-color="#468a64"/><stop offset=".48" stop-color="#99b872"/><stop offset="1" stop-color="#518961"/></linearGradient><radialGradient id="bam-panda" cx=".35" cy=".29" r=".8"><stop stop-color="#fff5e3"/><stop offset="1" stop-color="#dbd0c7"/></radialGradient></defs>';
 const leaf=(x,y,n=1)=>a(x,y,n,p('M-25 12q14-27 53-25-15 26-53 25Z','#7da974')+l('M-19 9 23-10','#b3c588',2));
 function trunk(w,h){
   return r(-w/2,-h,w,h,7,'url(#bam-stem)')+
    rep(4,i=>r(-w/2-3,-(i+1)*h/4,w+6,7,3,'#a9be77'))+
    l('M'+(-w*.26)+' -'+(h-10)+'v'+(h-20),'#c4ce8d',3);
 }
 function rail(){
   return trunk(33,230)+r(-28,-241,140,26,12,'url(#bam-stem)')+
    e(109,-228,9,10,'#b1c982')+e(110,-228,5,7,'#568566')+
    l('M-70-171Q-19-210 35-270','#82a567',6)+leaf(-62,-184,.67)+leaf(-33,-215,.76)+leaf(1,-240,.69);
 }
 function shoot(){
   return p('M-20 21q-2-29 10-42l4 10Q1-22 8-29l4 15 8-8q10 18 2 43Z','#ba855d')+
     l('M-18 17 20 5m-38 0 33-10M-13-7 9-16','#e6ac66',4)+e(1,21,21,6,'#a1a46b');
 }
 function panda(bow,carrying){
   return e(0,63,45,9,'#667b6b')+e(-23,52,15,20,'#514f52')+e(20,52,15,20,'#514f52')+
    (carrying?a(38,22,.58,r(-8,-28,59,68,17,'#d09962')+a(25,-24,.64,shoot())+a(43,-31,.58,shoot())):'')+
    e(0,27,42,38,'url(#bam-panda)')+e(-35,14,13,22,'#53535c')+e(35,14,13,22,'#53535c')+
    e(-32,-61,16,19,'#4d4d55')+e(31,-61,16,19,'#4d4d55')+e(0,-29,51,43,'url(#bam-panda)')+
    e(-22,-29,15,19,'#58535c')+e(24,-29,15,19,'#58535c')+
    e(-20,-31,6,9,'#fff6df')+e(22,-31,6,9,'#fff6df')+e(-20,-30,3,5,'#534960')+e(22,-30,3,5,'#534960')+
    e(1,-15,6,4,'#615363')+l('M-9-6q10 9 20 0','#746674',3)+
    (bow?p('M13-64q-10-19 2-17l14 7 12-4q12 2-2 17l-13-8-13 5Z','#d58d8d'):'')+
    (carrying?a(-21,31,.64,shoot()):'');
 }
 function grove(){
   return palette+r(0,0,1000,500,0,'url(#bam-sky)')+e(245,60,103,23,'#f6ead7')+e(743,78,111,21,'#fcf2dc')+
     p('M0 333q140-104 289-31 202-75 412 0 145-49 299-1v200H0Z','#adbf8a')+
     p('M0 405q144-33 213-41 246-38 380-5 161 36 407 26v115H0Z','#f1d49b')+
     p('M0 438q99-104 171-51 64 19-28 55-39 26 33 58H0Z','#8db582')+
     p('M1000 371q-80-9-218 34-71 40 56 48l-8 47h170Z','#8fb57c')+
     rep(5,i=>a(14+i*38,350+i*6,1.04,'<g transform="rotate('+(18-i*11)+')">'+trunk(27+i%2*13,420)+leaf(29,-293,.88)+leaf(-25,-175,.67)+'</g>'))+
     rep(4,i=>a(866+i*41,356,1,'<g transform="rotate('+(-13+i*12)+')">'+trunk(36,427)+leaf(-31,-244,.83)+leaf(24,-153,.66)+'</g>'))+
     rep(8,i=>a(i<4?47+i*24:818+(i-4)*29,404+i%3*13,.72,l('M0 21V-14','#7f9f76',4)+e(0,-17,9,8,'#9296b5')+e(0,-24,8,7,'#b79fc0')));
 }
 function bug(kind){
   const worm=rep(3,i=>e(-18+i*14,10-i*7,12,10,['#9db9ca','#8dabbc','#c78eaa'][i]))+e(15,-7,14,14,'#dc9cad')+
    e(17,-9,3,4,'#65556f')+l('M13-19l-5-7m14 7 7-6','#ce94a8',3);
   if(kind==='climb')return worm;
   if(kind==='wing')return e(-14,-9,15,19,'#ddad81')+e(11,-8,15,19,'#d89f79')+a(3,8,.95,worm);
   const cords=l('M0 0l-3-38m6 39 15-37','#c09793',3);
   return a(0,12,.85,worm)+cords+
    (kind==='cluster'?e(-20,-48,19,24,'#80b3cc')+e(20,-58,17,27,'#edc784'):'')+e(1,-49,19,27,'#d994aa');
 }
 const target=kind=>'<svg viewBox="-47 -88 94 122" aria-hidden="true">'+bug(kind)+'</svg>';
 function stage(){
   return wrap(grove()+a(410,485,1,rail())+a(588,485,1,rail())+
     [0,1].map(i=>a(i?610:432,188,.81,'<g data-bamboo-panda="'+i+'">'+panda(Boolean(i),true)+'</g>')).join('')+
     [0,1].map(i=>a(i?592:413,264,.85,'<g data-bamboo-shot="'+i+'">'+shoot()+'</g>')).join('')+
     '<text class="bamboo-glow" x="498" y="338" text-anchor="middle" fill="#f3c477" font-size="144">竹</text>');
 }
 function intro(){
   return wrap(palette+r(0,0,1000,500,0,'#c9bbdf')+e(500,242,300,211,'#e5d6e8')+
    rep(12,i=>a(97+i*71,66+(i%3)*137,.66,'<g class="bamboo-star" style="animation-delay:-'+i*107+'ms">'+star(['#e3a8b7','#f7d092','#fff5dc'][i%3])+'</g>'))+
    a(435,426,1.12,rail())+a(574,426,1.12,rail())+
    '<text class="bamboo-title" x="500" y="290" text-anchor="middle" fill="#fff9f0" stroke="#d88ea6" stroke-width="9" paint-order="stroke" font-size="168" font-weight="800">竹</text>');
 }
 function star(color){return p('M0-29 8-9 29-8 13 6 18 27 0 15-18 27-13 6-29-8-8-9Z',color);}
 function basket(){
   return l('M-65 3q1-71 65-70 64 1 65 70','#bd8054',11)+
    p('M-80-8h160l-25 64H-55Z','#d58d57')+l('M-72 9H72m-66 16h57m-121 2h53m-48 18h100','#f1b675',5)+
    l('M-56-6l18 57m16-57 8 57m20-57v57m21-57-11 60m41-60-20 58','#ba7d50',4)+r(-84,-10,168,13,6,'#efb374');
 }
 function recognizer(n){
   const drawn=n===0?452:721;
   const greenShoots=n>=2?[[-81,25],[-130,48],[-46,61],[115,23],[66,51],[153,64]].map(([x,y],i)=>{
    if(n>=3&&i<3)return '';
    return a(drawn+x,354+y,.60+(i%3)*.10,shoot());
   }).join(''):'';
   return wrap(palette+r(0,0,1000,500,0,'#b8e4ed')+e(182,116,112,23,'#edf5e6')+
    e(817,124,111,21,'#e4f3e7')+e(drawn,371,n?245:204,59,'#aecc9b')+
    a(drawn-57,n?393:379,.85,rail())+a(drawn+64,n?393:379,.82,rail())+
    (n<=1?'<text x="'+(drawn+11)+'" y="303" text-anchor="middle" fill="#407d76" font-size="130" font-weight="800">竹</text>':'')+greenShoots+
    (n?a(591,358,.9,'<g class="'+(n>=3?'bamboo-hop':'')+'">'+panda(false,false)+
      p('M-36 32q37 17 74 0l-9 28h-53Z','#e7b662')+a(39,30,.56,basket()+
      (n>=3?a(-22,-29,.61,shoot())+a(18,-30,.57,shoot()):''))+'</g>'):''));
 }
 function rice(){
   return '<g transform="rotate(-16)">'+r(-22,-24,44,74,13,'#85a979')+
     l('M-17 1h34m-30 30h25','#b8c17f',4)+e(0,-24,21,10,'#466e61')+
     rep(5,i=>e(-12+i*6,-24+i%2*4,4,3,'#f5e1ac'))+'</g>';
 }
 function roll(){
   return '<g transform="rotate(18)">'+p('M-26-33q35-19 53 5l-10 87q-28 25-42-9Z','#719d70')+
     l('M-18 45Q6 35 15-24m-31 34L22-11m-26 27 18-3','#a6bb7e',4)+
     l('M-25 4q26 13 49-2','#ca747e',5)+'</g>';
 }
 function reading(round,success){
   const count=round+Number(success), held=BambooLesson.gifts[Math.min(3,count)];
   const hang=(x,y,item,id)=>'<g data-bamboo-gift="'+id+'">'+l('M'+x+' '+(y-97)+'v67','#c57882',4)+a(x,y,.88,item)+'</g>';
   const hills=r(0,0,1000,500,0,'#b2ddeb')+e(220,106,108,27,'#f5e1dd')+e(782,127,100,21,'#fff2dc')+
     p('M0 308Q225 134 388 291 627 174 1000 263v154H0Z','#96bab0')+
     p('M0 336q207-136 405 12 312-115 595-37v144H0Z','#d8b3bd')+
     p('M0 418q209-110 497-58 183-48 503-8v148H0Z','#eecb89')+
     rep(5,i=>leaf(50+i*29,301+i*18,1))+rep(5,i=>leaf(970-i*29,291+i*19,1));
   const arch=l('M932 502Q867 111 579 88 421 63 238 165','#627f64',38)+
     l('M932 496Q864 116 579 93 421 68 239 168','#8baa72',28)+
     l('M316 128l17 25m79-61 8 31m107-36v27m119-7-11 30m109 19-16 20m90 55-20 18m70 71-22 13m68 71-23 11','#b6c384',5)+
     leaf(248,168,1.4)+leaf(363,112,1.14)+leaf(685,111,1.34)+leaf(902,368,1.2);
   const landing=success&&(round===0||round===2)?a(494,338,.83,'<g class="bamboo-fall">'+(round===0?rice():roll())+'</g>'):'';
   return wrap(palette+hills+arch+(held.includes('rice')?hang(422,235,rice(),'rice'):'')+
     (held.includes('leaf')?hang(616,229,roll(),'leaf'):'')+
     a(508,364,1.04,'<g class="'+(success?'bamboo-hop':'')+'">'+panda(false,false)+a(0,29,.76,basket()+
       (count>=1?a(-14,-18,.32,rice()):'')+(count>=3?a(21,-25,.32,roll()):''))+'</g>')+landing);
 }
 function robot(){
   return l('M-90-12q-47 8-49 61m224-60q45 8 47 61','#dbdade',20)+e(-139,52,15,12,'#638ca9')+
    e(131,52,15,12,'#668bac')+l('M-60-112l-3-31m118 31 6-31','#ca8a62',10)+e(-64,-147,10,11,'#e99e68')+e(62,-147,10,11,'#e99e68')+
    r(-92,-112,184,100,20,'#ebb86b')+r(-102,-119,204,22,10,'#6394b1')+r(-113,-87,23,48,8,'#739fc0')+r(90,-87,23,48,8,'#789ebc')+
    e(-41,-64,17,18,'#d58061')+e(40,-64,17,18,'#d58061')+e(-46,-70,5,5,'#fff0bd')+e(35,-70,5,5,'#fff0bd')+
    r(-41,-36,82,13,6,'#ad7561')+r(-83,-12,166,123,17,'#a4b77a')+
    r(-71,-2,142,91,16,'#a9cfac')+p('M-62 76V18l40-7-19 63Z','#bedac0')+
    e(-39,68,19,14,'#de9baa')+e(1,60,17,18,'#edd892')+e(40,71,20,11,'#90aac4')+
    r(-76,103,153,15,6,'#678eaa');
 }
 function toyWater(){
   return p('M-58-18h101q18 5 10 21L31 12H8L0 41h-28l8-31h-35Z','#73aeb9')+
      r(-31,-22,65,21,8,'#91bc84')+r(47,-15,22,14,5,'#edc668')+e(-41,-1,8,7,'#e7d07c');
 }
 function toyAnimal(){
   return e(-18,10,22,19,'#ebbc6a')+e(14,2,27,24,'#edc57c')+e(28,-17,12,11,'#e9ad63')+
      e(29,-2,4,5,'#766379')+e(37,6,8,5,'#f1deb2')+l('M-25 24l-4 11m40-10 2 11','#dca86e',8);
 }
 function quiz(round,correct){
   const ground=r(0,0,1000,500,0,'#b8dce2')+e(279,87,81,20,'#fff2dd')+
     p('M0 391V299q210-65 395 28 239-69 605-50v223H0Z','#e8ce96')+
     p('M0 441q183-87 515-39 322-53 485-18v116H0Z','#f0d7a2')+
     a(135,293,.92,r(-79,-74,158,80,11,'#e6a394')+p('M-94-48-2-147 97-48Z','#f5e3d8')+
       p('M-91-49-2-147l-45 99Zm91-98 45 99h37Z','#8aadc8')+
       r(-34,-42,70,53,18,'#80a2b3'))+a(310,306,.87,r(-77,-51,154,83,4,'#e9ad91')+
       p('M-89-46-30-102h66l45 56Z','#e1b580')+r(-19,-29,36,64,5,'#c98579'))+
     a(858,289,.93,r(-38,-128,77,153,9,'#f2cd84')+p('M-53-124 0-194 52-124Z','#83a6bf')+
       r(-16,-108,32,49,12,'#8baec1')+e(1,-194,12,11,'#e2af71'))+
     e(775,304,47,63,'#9abd85')+e(827,333,51,33,'#8ab489')+e(225,322,53,24,'#a3bc82');
   const knownToy=round===2?toyWater():round===3?toyAnimal():'';
   const wordObject=round===2?a(-35,-46,.85,shoot()):round===3?a(-35,-46,.45,basket()):'';
   const gift=correct?a(708,282,.86,'<g class="bamboo-toy" data-bamboo-toy="'+(['star','star','water','yellow'][round])+'">'+(knownToy||star('#f6d582'))+wordObject+'</g>'):'';
   return wrap(ground+a(537,268,1.03,robot())+gift);
 }
 function writing(){
   return wrap(r(0,0,1000,500,0,'#d7c6de')+
     p('M0 444q181-45 368-15 177 20 326-18 185-30 306 11v78H0Z','#beadd3')+
     rep(8,i=>a(38+i*131,457+i%2*27,.85,e(0,0,32,15,'#a29dbf')+e(-5,-6,25,11,'#b0a7d1')))+
     l('M91 438q0-22 12-29m-12 28-14-17m807 19q8-30 26-35m-23 28-6-26','#88ab8e',7)+
     e(102,410,8,7,'#d593aa')+e(93,415,7,7,'#db9cb3')+e(106,419,7,6,'#e5b4b8'));
 }
 function celebrate(){
   const eye=(x,y,n=1)=>a(x,y,n,e(0,0,13,16,'#fff4d8')+e(1,1,5,8,'#56536c'));
   const monster=(color,kind)=>e(0,51,46,9,'#a39cbd')+
     l('M-20 21l-14 37m53-38 17 38m-68-46-17 13m82-15 17 12',color,14)+
     (kind===3?p('M-29-28q-26-31-12-47l24 32m45 13q17-38 29-34l-19 38','#dbae71'):'')+
     e(0,0,40,47,color)+
     (kind===0?eye(0,-11,1.43):eye(-14,-10)+eye(14,-10))+
     (kind===1?p('M-42 19h85L22 49l-20-15-21 17Z','#7eaa77'):'')+
     (kind===3?l('M-32 19h63m-56 12h51','#dfad72',6):'')+
     l('M-10 15q10 10 20 0','#79607a',3);
   return wrap(['#db8e93','#afc78a','#a29cc9','#e9c483'].map((col,i)=>
      a([130,267,742,872][i],387+(i%2)*18,.96,'<g class="bamboo-hop">'+monster(col,i)+'</g>')).join(''));
 }
 return Object.freeze({wrap,palette,grove,rail,panda,shoot,bug,stage,target,intro,recognizer,reading,quiz,writing,celebrate});
})();
