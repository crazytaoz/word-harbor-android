/* EP32 original vector artwork; the field, neighborhood and farm are separate stages. */
const FootArt=(()=>{
 'use strict';
 const {a,e,r,p,l,rep,star,cloud,svg:old,blueDog}=TwoArt;
 const svg=(name,b)=>old('foot-'+name,b).replace('class="two-picture ','class="foot-picture ');
 function intro(){
  return svg('intro',r(0,0,1000,500,0,'#c7b8de')+e(515,391,239,32,'#aa99c7')+
   a(504,193,1.07,'<g class="two-dog-peek">'+blueDog()+'</g>')+r(330,188,335,196,26,'#d0b58e')+
   r(319,184,333,190,23,'#f0d6a7')+r(342,206,280,143,15,'#ffedbc')+
   '<rect x="354" y="215" width="255" height="126" rx="12" fill="none" stroke="#ceb68b" stroke-width="3" stroke-dasharray="9 6"/>'+
   l('M443 231l7 26 80-3 8-31-96 8m48 29v46m0-25 45-5m-77-2q-8 28-39 54m42-31q37 32 93 30','#60506a',7.4)+e(454,192,18,11,'#fff4df')+e(549,192,18,11,'#fff4df'));
 }
 function ball(kind='ball'){
  if(kind==='spike')return p('M0-22l6 9 12-5-2 11 10 8-10 6 3 13-12-5-8 10-7-12-12 4 3-12-10-7 12-6-2-12 10 6Z','#e7a06c')+e(0,0,13,12,'#f4bf82');
  return e(0,0,21,21,'#f7f0e3')+p('M-7-15 8-14 14 1 2 10-11 0Z','#807283')+
   p('M-15-15l-8 13 8 5 3-12m21 18 7-5 6 2-6 10-10 5m-11 0-5-10-9 1 7 7Z','#817382');
 }
 function robot(kicking=false,hold=false){
  return a(-25,12,1,l('M0-44q-5 24-21 36','#739ead',15)+e(-22,-4,13,9,'#608fa9'))+
   a(24,-25,1,'<g class="'+(kicking?'foot-robot-kick':'')+'">'+l('M0 0q9 23 17 33','#78adb8',16)+e(19,35,18,9,'#608fa9')+'</g>')+
   r(-40,-102,81,73,19,'#79b9ca')+r(-32,-95,65,53,12,'#b2d9de')+r(-22,-49,47,22,7,'#73a6bd')+
   l('M-19-94-37-113m57 18 16-18','#7095b0',5)+e(-39,-115,7,7,'#8ab8cc')+e(36,-115,7,7,'#8ab8cc')+
   e(-15,-72,8,11,'#f1f0dd')+e(16,-72,8,11,'#f1f0dd')+e(-13,-71,4,6,'#676983')+e(18,-71,4,6,'#676983')+
   l('M-8-56q9 8 18-1','#7994a7',4)+l('M-32-55-56-24m88-31 23 25','#8fc3cc',10)+e(-58,-24,8,8,'#9fced4')+e(54,-28,8,8,'#9fced4')+
   (hold?a(30,-40,.77,ball()):'');
 }
 function smallFriend(i){
  const c=['#e1b679','#dfa185','#a9c893'][i];
  return e(0,5,27,19,c)+e(0,-12,28,26,c)+(i===2?e(-11,-42,8,21,'#e7e1cf')+e(11,-42,8,21,'#e7e1cf'):
   p('M-21-26l-10-20 27 11m16 12 17-23-2 26Z',c))+
   e(-9,-14,4,6,'#756477')+e(11,-14,4,6,'#756477')+l('M-7-3q9 8 17 0','#9a786e',3)+
   (i===1?l('M-14-28l6 8m7-12 1 11m13-7-4 9','#c68f79',3):'');
 }
 function field(){
  const fence=rep(12,j=>l(`M${11+j*92} 201l50-71 44 73`,'#a4b7ad',2))+l('M0 203h1000m-1000-71h1000','#92aaa8',4);
  const goal=p('M696 208h178l58 92-131 21Z','#dfe8dabb')+
     rep(9,j=>l(`M${704+j*20} 211l${86-j*4} 109`,'#f4f0dc',2.5))+
     rep(5,j=>l(`M${698+j*18} ${215+j*23}l${178-j*8} -8`,'#f4f0dc',2.3))+
     l('M693 316v-111h185l54 97-132 28-106-15','#e6c97e',8);
  return svg('learn',r(0,0,1000,500,0,'#afe1e9')+a(139,118,.77,cloud('#f5f6e9'))+a(816,130,.74,cloud('#f5f7eb'))+
   rep(6,j=>a(74+j*166,213,.73,r(-11,-71,23,89,9,'#b59882')+e(0,-88,71,43,'#daa599')))+fence+
   r(0,212,1000,288,0,'#a4cd8c')+rep(5,j=>r(0,231+j*53,1000,23,0,'#b2d495'))+
   l('M0 324h1000m-425-90v214M112 241h785v196H112Z','#e9ecca',3)+goal+
   a(195,237,.86,r(-118,-39,236,39,7,'#c6a283')+l('M-105 1v25m211-25v25','#b69884',7)+
     a(-70,-47,.73,smallFriend(0))+a(2,-47,.73,smallFriend(1))+a(76,-48,.72,smallFriend(2)))+
   '<ellipse cx="475" cy="387" rx="55" ry="16" stroke="#f4df84" stroke-width="4" stroke-dasharray="7 6" fill="none"/>'+
   '<g data-foot-robot></g><g data-foot-ball></g><g data-foot-shots></g><g data-foot-fireworks></g>');
 }
 function boy(n){
  const leg=(x,y)=>a(x,y,1,l('M0 0-5 44','#edb491',12)+
   (n?r(-12,26,22,18,5,'#9bb8d0')+e(4,46,20,8,'#df9d75')+l('M-12 48h29','#f2dcc2',4):e(6,45,19,8,'#eab796')));
  return leg(-19,1)+leg(19,1)+r(-30,-39,68,46,15,'#df9c76')+l('M-17-28v26m43-28v26','#f1d9c6',4)+
   r(-41,-99,83,65,17,'#f2e8d8')+e(2,-128,43,39,'#edb893')+
   p('M-42-124v-44q43-23 77 5l15 31-29-9-17 9-9-13-17 17Z','#a57a6d')+
   e(14,-124,6,8,'#786178')+l('M13-110q8 7 17 1','#a27d78',3)+
   l(n>=2?'M-32-79-11-45m38-36-8 33':'M-31-82-45-43m74-40 20 36','#edb693',10)+(n>=3&&n!==4?a(7,-49,.82,ball()):'');
 }
 function know(n){
  return svg('know',r(0,0,1000,500,0,'#c6d6a1')+e(724,319,279,161,'#d8e5b4')+e(701,402,224,33,'#aec590')+
   a(714,359,n===0?1.34:1.17,'<g class="'+(n===4?'foot-boy-hop':'')+'">'+boy(n)+'</g>')+
   (n===0?e(708,413,47,16,'#fbe4a588'):(n===1||n===2)?a(822,401,1,ball()):n===4?a(819,381,1,ball()):'')+(n===4?TwoArt.confetti():''));
 }
 function read(i,ok){
  const plaza=r(0,0,1000,500,0,'#dfcbc4')+r(61,94,365,254,15,'#e9d6a5')+r(579,110,375,228,18,'#bfd3b1')+
   r(155,166,132,102,13,'#f2ebe0')+l('M221 171v87m-59-44h121','#a5b4af',5)+
   r(644,154,219,120,13,'#d7e6d6')+r(615,146,272,48,12,'#efddb5')+
   rep(8,j=>r(627+j*32,148,15,44,7,'#b2c69d'))+
   r(0,346,1000,154,0,'#d5a499')+rep(7,j=>l(`M${j*157} 348l-52 152m-30-151h110`,'#bd928f',3));
  return svg('read',plaza+a(354,386,1.48,robot(ok,!ok))+
    (ok?a(462,302,1.01,'<g class="foot-juggle">'+ball()+'</g>','data-foot-juggle="'+i+'"'):'')+
    a(731,363,1.1,r(-62,-35,139,44,13,'#ce9393')+a(26,-45,1,smallFriend(1))+a(-81,13,.87,smallFriend(0)))+
    (ok&&i===2?TwoArt.confetti():''));
 }
 function animal(i){
  const c=['#e6a9ba','#f2ead9','#e3aab2','#ddd6d6'][i];
  if(i===1)return e(-9,3,28,19,c)+l('M8-3q-5-26 12-37','#f3ead6',13)+e(22,-40,15,11,c)+e(25,-42,3,4,'#6e647d')+p('M34-40l18 5-16 7Z','#e2ae79')+l('M-8 15v11m16-10v10','#e0ac79',4);
  return e(0,4,29,21,c)+e(3,-13,27,26,c)+(i===0?e(-9,-41,8,22,c)+e(14,-43,8,23,c):
   i===3?p('M-18-33l-10-13-7 16m51-2 14-15 5 18Z','#bd9c87')+e(-12,-22,10,8,'#8f8399'):
   p('M-19-26l-9-15 16 10m26 8 11-17-15 10Z',c))+
     e(-6,-17,4.5,6,'#756679')+e(15,-17,4.5,6,'#756679')+e(6,-4,15,8,'#df9aa6')+
     e(1,-5,2.5,3,'#a97185')+e(12,-4,2.5,3,'#a97185');
 }
 function wheel(large){
  const d=large?35:25;
  return e(0,0,d,d,'#796e7c')+e(0,0,d*.74,d*.74,'#e4bf79')+e(0,0,d*.31,d*.31,'#a59691');
 }
 function farm(i,ok,end){
  const field=r(0,0,1000,500,0,'#b3e0e5')+a(161,124,.83,cloud('#f3f5e4'))+a(827,136,.83,cloud('#f3f5e4'))+
    p('M0 280q159-94 337-22 157 64 358 1 138-49 305 22v219H0Z','#a6ce8c')+
    p('M0 347q221-17 379-4 242 39 621 9v148H0Z','#e7c191')+
    p('M0 434q217-17 327 17 125 34 373-6 212-24 300-4v59H0Z','#93cddd')+
    a(807,260,1.05,r(-15,-128,37,149,13,'#c49f7f')+a(3,-113,1,'<g class="foot-mill">'+l('M-53-38 50 33M35-56-37 55','#f0e5d1',14)+e(0,0,9,9,'#d1aa82')+'</g>'))+
    rep(6,j=>a(34+j*37,310,.78,l('M0 1v-61','#a2b472',5)+e(-2,-41,7,14,'#e8c574')+p('M-3-17q-22-14-20-30 18 11 20 30Z','#a5be7a')));
  const n=ok?i+1:i;
  const wagon=r(-212,-44,187,58,10,'#bd967c')+l('M-204-32h172m-171 19h173','#d6af90',5)+
   a(-170,20,1,wheel(false))+a(-63,20,1,wheel(false))+
   rep(n,j=>a(-184+j*43,-43,.69,'<g class="'+(ok&&j===i?'foot-animal-board':'')+'">'+animal(j)+'</g>','data-foot-boarded="'+j+'"'));
  const tractor=r(-15,-64,146,77,14,'#d88b8a')+r(50,-71,81,40,8,'#e7a197')+
   l('M119-60h-38m38 9h-38m38 9h-38','#9a858c',3)+l('M83-65v-45h14','#a097a6',9)+
   a(7,13,1,wheel(true))+a(113,17,1,wheel(false))+
   a(15,-87,.92,e(0,0,26,23,'#e7bda0')+p('M-28-8v-20h52l5 19Z','#83a7c7')+e(-8,0,4,6,'#6e6274')+e(9,0,4,6,'#6e6274')+l('M-8 10q9-3 18 0','#896e77',4));
  return svg('quiz',field+a(668,363,1.07,'<g class="'+(end?'foot-tractor-end':'')+'">'+wagon+tractor+'</g>')+
   (!ok?a(272+i*11,372,.98,animal(i),'data-foot-waiting="'+i+'"'):'')+(end?TwoArt.confetti():''));
 }
 return Object.freeze({a,e,ball,robot,intro,field,know,read,farm});
})();
