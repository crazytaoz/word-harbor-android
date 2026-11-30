/* EP33 original cooking-themed story. The player moves a fictional scanner, not tools. */
const KnifeArt=(()=>{
 'use strict';
 const {a,e,r,p,l,rep,star,cloud,svg:old,blueDog}=TwoArt;
 const svg=(name,b)=>old('knife-'+name,b).replace('class="two-picture ','class="knife-picture ');
 function blade(wide=false,color='#bd8b71'){
  return r(-44,-8,38,17,7,color)+p(wide?'M-8-20H59v37Q22 21-8 15Z':'M-8-13Q44-15 64-4 44 11-8 11Z','#bfcdd9')+
   l(wide?'M-2 10q26 3 55 0':'M-1 4Q36 6 53-1','#eaf0e9',3)+e(-33,-1,3,3,'#e4bb91');
 }
 function faceBlade(wide=false){
  return blade(wide,'#dd9978')+e(15,-3,4.8,6,'#6d6c82')+e(31,-3,4.8,6,'#6d6c82')+l('M17 5q8 5 13 0','#8292a7',2)+l('M2 11-6 26m31-16 9 16','#9a9cb1',3);
 }
 function intro(){
  return svg('intro',r(0,0,1000,500,0,'#c9b8df')+e(513,389,251,33,'#aa97c8')+
   a(504,193,1.07,'<g class="two-dog-peek">'+blueDog()+'</g>')+r(333,190,326,194,25,'#d0b38b')+
   r(318,184,333,189,24,'#efd6a6')+r(342,207,281,143,15,'#ffedbe')+
   '<rect x="354" y="215" width="251" height="124" rx="12" fill="none" stroke="#cfb68e" stroke-width="3" stroke-dasharray="9 6"/>'+
   l('M433 239l116-12q-5 49-34 91l-21-18m-6-67q-11 53-59 88','#67526b',8)+e(454,191,18,11,'#fff4df')+e(550,191,18,11,'#fff4df'));
 }
 function cook(happy=false){
  return '<g class="'+(happy?'knife-cook-hop':'')+'">'+r(-42,-68,85,76,24,'#e8ede0')+p('M-21-41h48l18 56h-81Z','#a0bd83')+
   e(0,-92,50,45,'#8ebed3')+e(-11,-142,24,24,'#f4eddb')+e(18,-144,26,24,'#f4eddb')+e(-37,-131,21,19,'#f4eddb')+
   r(-52,-132,106,34,10,'#f4eddb')+e(-18,-91,7,10,'#665c77')+e(19,-91,7,10,'#665c77')+
   l('M-11-71q10 11 24-3','#7a839a',4)+l('M-42-56-62-35m108-22 29-28','#9cc7d5',12)+
   e(-66,-32,10,8,'#9cc7d5')+e(73,-86,10,8,'#9cc7d5')+a(-65,-29,.62,r(-28,-17,56,21,6,'#d4878b'))+
   e(-22,8,18,8,'#799eb5')+e(24,8,18,8,'#799eb5')+'</g>';
 }
 function tiles(){
  return r(0,0,1000,500,0,'#e8cda7')+r(0,119,1000,232,0,'#ede8da')+
    rep(13,j=>l(`M${j*84} 119v231`,'#d8d1ca',3))+rep(5,j=>l(`M0 ${124+j*51}h1000`,'#dbd4ca',3));
 }
 function microwave(color){return r(-72,-36,144,67,10,color)+r(-60,-27,86,42,6,'#9697a6')+r(-50,-21,63,28,5,'#b8b5bf')+e(48,-15,8,8,'#e6d4c6')+e(47,7,7,7,'#cfbdba');}
 function kitchen(){
  const cabinets=rep(6,j=>a(96+j*137,147,1,r(-62,-39,120,70,9,'#e5c579')+r(-52,-30,98,51,8,'#efd28b')+l('M-15 14h30','#90afb0',7)));
  return svg('learn',tiles()+cabinets+r(0,307,895,116,0,'#d9b284')+r(0,289,890,25,8,'#f0d5af')+
    a(161,260,.92,microwave('#e7dfd6'))+a(322,271,.95,e(0,-15,47,12,'#efa875')+r(-47,-13,97,31,12,'#dd996f')+l('M-37-14h73m-62-11h38','#c88a70',7))+
    a(427,156,1,p('M-63 21-40-17h86l48 38Z','#85b0cf')+r(-21,-56,51,45,8,'#a1c5d7')+l('M-61 22h154','#749ab9',5))+
    a(541,269,.98,r(-42,-12,86,24,9,'#a6aab7')+e(0,-11,44,12,'#cac3cb')+l('M27-5 68-22','#999baa',6))+
    a(649,208,.72,p('M-23-12-31 19-12 32l38-22 9-29-19-11-17 17-7-9Z','#e5a371')+l('M-9-19v-20','#b5947e',4))+
    a(671,270,.82,e(0,-14,47,30,'#bba4c8')+r(-41,-2,84,18,7,'#a790bd')+e(23,-10,9,8,'#d8cfe0'))+
    a(790,260,.78,microwave('#90bdc0'))+r(892,123,102,244,11,'#e1a381')+l('M895 215h94m-81-32v19m0 49v38','#ba8b7a',6)+
    a(814,417,1,e(0,4,105,26,'#e8c6a4')+r(-57,16,20,38,4,'#c6a383')+r(50,15,19,36,4,'#c6a383')+
      p('M-26-21H36L25 23h-40Z','#b197c9')+e(5,-22,32,9,'#c7b4d6')+l('M-25-19q-5-43 29-43 34 0 35 42','#a98cb9',4))+
    '<g data-knife-chef></g><g data-knife-lens></g><g data-knife-effect></g>');
 }
 function scanner(on,i){
  const paths=[l('M-35-6h74l-8 31h-55Z','#88bdc9',3),l('M-24-26-41 11-25 28 31 11 40-31 9-33-7-18','#83b9c7',3),
    l('M-42 17-25-24h62l32 40H-42Zm19-12h71','#84b9c6',3),r(-53,-30,104,56,5,'#5f91a7')+
    r(-45,-12,19,32,4,'#7caec0')+r(-20,-16,14,34,4,'#83bdc6')];
  return r(-109,-65,218,129,18,'#675a72')+r(-92,-48,177,94,12,'#526c89')+r(98,-24,47,51,13,'#7680a3')+
   e(0,-58,10,7,on?'#b9e9a5':'#ebaa97')+rep(4,j=>l(`M-88 ${-29+j*19}H82`,'#7693a6',1.4))+
   (i>=0?paths[i]:r(-58,-23,127,53,6,'#739aa9')+l('M-47 20h104m-87-41v39m40-39v39','#8badb7',2))+
   (on?a(i===0?1:28,8,.79,blade(i===2||i===3)):'' );
 }
 function know(n){
  const decor=n===1?a(702,366,.89,e(0,9,85,22,'#f5e8d6')+e(-10,-6,31,24,'#e0bd82')):
    n>=2?a(788,337,.96,e(0,-9,67,54,'#e7ad75')+e(-18,-9,39,48,'#efba82')+l('M-4-59v-17h19','#8eb38d',9)+a(-4,-8,1.76,star('#aa8b82'))):'';
  return svg('know',r(0,0,1000,500,0,'#b7dce7')+e(739,315,280,172,'#cee9e9')+decor+
   a(n>=2?674:742,255,n===0?1.75:1.46,n>=3?faceBlade(false):blade(n<2),'class="knife-know-object"')+(n===4?TwoArt.confetti():''));
 }
 function produce(green,done){
  return green?rep(done?5:6,j=>a((j-2)*14,-j%2*12,1,p('M-12 18q-18-27 2-38 23 4 21 31Z',['#92bc82','#a9c990','#b7ce96'][j%3]))):
    p('M-44 8Q-36-28 42 6L21 37Z','#df9caa')+l('M-40 9 24 33 42 8','#8eb58d',7)+
      (done?l('M-12 3-19 22m34-17-7 24','#f1c2bf',3):'');
 }
 function read(i,ok){
  const front=tiles()+r(0,123,137,257,18,'#e3ab89')+l('M5 217h125m-33-24v11m1 34v18','#b98b80',6)+
    r(248,135,488,216,29,'#d6aa86')+l('M268 169h454m-447 121h438','#edc29a',5)+
    r(0,329,1000,171,0,'#d3a896')+r(0,373,1000,50,11,'#deb49d')+
    rep(14,j=>e(22+j*76,418,21,7,'#cba28a'));
  const food=i===2&&ok?'':a(278,357,1.03,e(0,14,85,19,'#f3e7dc')+a(0,-8,1,produce(i===2,ok&&i===1)));
  const helper=a(829,362,1.31,e(0,-25,69,78,'#b397c9')+e(0,-68,55,49,'#c3a8d4')+
    rep(5,j=>l(`M${-47+j*24} -96l${-16+j*8} -36`,'#b299c9',8))+e(-19,-66,8,11,'#6b627c')+e(19,-66,8,11,'#6b627c')+
    l('M-11-50q15 12 25-2','#8c728d',4)+p('M-42-26q41 31 85-2L25 36h-47Z','#d9a3be'));
  return svg('read',front+'<g data-knife-prep="'+(i+(ok?1:0))+'">'+food+'</g>'+helper+(ok||i>0?a(482,244,1.05,'<g class="'+(ok&&i===1?'knife-prep':'')+'">'+faceBlade(false)+'</g>')+
    a(634,243,1.05,'<g class="'+(ok&&i===2?'knife-prep knife-prep-wide':'')+'">'+faceBlade(true)+'</g>'):'')+(i===2&&ok?TwoArt.confetti():''));
 }
 const books=['#bea4cd','#de9ba5','#92b9d8','#9fc391'];
 function book(i){return r(-47,-13,94,32,5,books[i])+r(-40,3,80,12,3,'#f2e9d6')+l('M-35 7h66m-67-15h73','#d8c3cc',3);}
 function quiz(i,ok,end){
  const n=ok?i+1:i;
  const backdrop=r(0,0,1000,500,0,'#e8cfb2')+r(0,340,1000,160,0,'#dcb391')+
    e(489,378,367,87,'#b3c992')+r(190,246,469,32,8,'#cca17f')+l('M218 278v113m414-113v104','#b08a74',16)+
    a(420,230,1,e(0,11,54,13,'#f4e5d7')+r(-45,-29,90,42,11,'#e4abc0')+e(0,-29,47,13,'#f3c6cf')+e(0,-46,10,8,'#cf879d'))+
    a(546,219,.85,r(-25,-25,50,57,6,'#ecce82')+l('M11-21 27-62','#cfa47e',5)+e(13,1,12,14,'#f2dd9c'))+
    a(129,347,1,r(-42,-40,88,77,14,'#b99ec4')+e(-16,-10,6,9,'#806d8e')+e(21,-10,6,9,'#806d8e'));
  const stack=rep(n,j=>a(817-j*35,391-j*34,1,'<g class="'+(ok&&j===i?'knife-book-land':'')+'">'+book(j)+'</g>','data-knife-book="'+j+'"'));
  const avatar=e(0,-14,53,53,'#90bdc7')+e(0,-41,47,30,'#a9cfd3')+p('M-41-57-38-91-12-67m24 0 21-24 13 34Z','#ae95c9')+
    e(-15,-45,6,8,'#696680')+e(17,-45,6,8,'#696680')+l('M-9-30q12 11 23-2','#7b7d92',4)+r(-29,8,58,20,5,'#9db8ba');
  return svg('quiz',backdrop+stack+a(end?574:897,end?240:369,1,'<g class="'+(end?'knife-upstairs':'')+'">'+avatar+'</g>')+(end?TwoArt.confetti():''));
 }
 return Object.freeze({a,intro,cook,kitchen,scanner,faceBlade,know,read,quiz});
})();
