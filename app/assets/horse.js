/* EP31 original vector sets: candy track, pumpkin cart, river stones and orchard. */
const HorseArt=(()=>{
 'use strict';
 const {p,e,r,l,a,svg:old,rep,star,cloud,blueDog}=TwoArt;
 const svg=(n,b)=>old('horse-'+n,b).replace('class="two-picture ','class="horse-picture ');
 function intro(){
   return svg('intro',r(0,0,1000,500,0,'#c6b6dd')+e(513,389,238,34,'#a994ca')+
     a(504,193,1.06,'<g class="two-dog-peek">'+blueDog()+'</g>')+
     r(329,188,336,198,24,'#cbb08a')+r(318,184,333,189,23,'#ecd6a5')+r(341,206,281,143,16,'#fff0bd')+
     '<rect x="354" y="216" width="253" height="124" rx="12" fill="none" stroke="#d2b78d" stroke-width="3" stroke-dasharray="8 6"/>'+
     l('M435 235l104-7-7 51m-80-34v37l104-5q8 16-17 43l-18-10m-94-8 83-5','#6e5a75',7.5)+e(452,190,18,11,'#fff3dc')+e(546,190,18,11,'#fff3dc'));
 }
 function whiteHorse(kind='rest'){
   const running=kind==='run'||kind==='jump',cl=running?'horse-running':'';
   const leg=(x,y,i)=>a(x,y,1,'<g class="'+cl+'-'+(i%2)+'">'+l('M0 0 -5 29 2 44','#f5e5d7',13)+e(1,43,10,6,'#aa7b70')+'</g>');
   const legs=[[-47,-16],[-26,-11],[26,-12],[47,-17]].map(([x,y],i)=>leg(x,y,i)).join('');
   return legs+'<g class="'+(kind==='jump'?'horse-jump-body':cl)+'">'+p('M57-48q42-28 62 11-16-6-16 23-25-26-46-21Z','#e9bc73')+
      l('M68-45q29-12 44 7','#f1d48c',5)+e(6,-33,64,37,'#f8eadb')+e(7,-25,56,28,'#fff2dd')+
      p('M-54-82q24-3 45 54l-47 18-19-31Z','#f8eddd')+
      p('M-37-86q22-8 35 39-16-8-25-6-9-23-20-22Z','#e9b96c')+
      p('M-72-101-70-129-51-104m-5 9 13-28 6 25Z','#f8e9d9')+e(-68,-78,38,34,'#f9efdf')+
      e(-91,-66,30,18,'#edba95')+e(-103,-69,5,4,'#b27f7f')+l('M-102-57q13 9 23-1','#c1948d',3)+
      p('M-84-104q14-16 35-1l14 16-25-8-21 5Z','#ebbe76')+e(-68,-79,9,13,'#6d546d')+e(-66,-84,3,4,'#fff9e2')+
      l('M-77-90l-6-6m-15 24Q-56-62-29-53','#d48591',4)+
      p('M-18-57q33-16 70 0l-6 31h-60Z','#d48891')+l('M-17-30h63m-63-26q18-9 56-6','#ebbc76',4)+
      a(14,-43,.63,star('#f8d18a'))+'</g>';
 }
 function candyLayer(){
   return rep(6,i=>a(67+i*177,i%2?253:291,i%3?.76:1,e(0,31,61,18,'#83b89f')+
     r(-13,-107,26,142,9,'#d5a5c3')+rep(4,j=>l(`M-9 ${-78+j*28}l18 8`,'#efd3ce',4))+
     p('M-68-94Q-53-158-3-159q50-1 72 64-23 17-47 3-13 19-35 6-26 12-55-8Z','#e7acc5')+
     e(-7,-130,34,19,'#f3d6aa')+e(-28,-113,10,7,'#f7d7cf')));
 }
 function track(){
   return svg('learn',r(0,0,1000,500,0,'#addfe9')+a(151,124,.87,cloud('#f4f6ec'))+a(849,118,.91,cloud('#f4f5ed'))+
     p('M0 258 116 151 212 202 312 151 414 272 572 191 718 251 879 150 1000 202v298H0Z','#b5a1cf')+
     p('M815 190 879 150 937 183l-27 10-39-22-26 29ZM275 182l37-31 30 37-22-4-12 7Z','#f0e0e5')+
     p('M0 313q159-98 344-26 146 57 331-23 167-62 325-15v251H0Z','#cea8c9')+
     r(0,292,1000,208,0,'#a5c5a2')+'<g data-horse-terrain>'+a(-1062,0,1,candyLayer())+candyLayer()+a(1062,0,1,candyLayer())+'</g>'+
     p('M0 341q175-9 367 6 173 10 346-8l287-10v143H0Z','#edc397')+r(0,453,1000,47,0,'#8fbcad')+
     rep(12,i=>a(43+i*86,470+(i*17)%29,.63,p('M-23 9Q-30-14-13-13L-1 5Q4-39 19-24L16 3q12-11 21 0l-18 13Z','#97c7c5')+e(-14,10,17,8,'#c5c4cc'))) +
     '<g data-horse-obstacles></g><g data-horse-shadow></g><g data-horse-runner></g><g data-horse-effect></g>');
 }
 function stageObject(k){
   if(k==='stone')return e(0,10,42,13,'#ad8d8b66')+p('M-40 7q7-31 36-37 28-5 43 37Z','#d99ab5')+e(-10,-11,14,7,'#eec2d1')+e(29,6,12,9,'#e3a9bc');
   if(k==='fence')return r(-51,-48,106,11,4,'#cda482')+r(-49,-24,99,10,4,'#d6af8b')+
     rep(4,j=>r(-47+j*32,-62,13,74,4,'#c59d80')+e(-40+j*32,-45,2.8,2.8,'#ae8c7b'));
   if(k==='ring')return '<ellipse cx="0" cy="-53" rx="34" ry="45" fill="none" stroke="#e89a77" stroke-width="13"/>'+
     '<ellipse cx="0" cy="-53" rx="33" ry="43" fill="none" stroke="#fad790" stroke-width="6"/>'+
     p('M-19-82q-17-26-5-38 7 21 18 16m8 1q10-29 19-18-5 11 3 22Z','#efa875')+e(0,8,34,8,'#a6868055');
   if(k==='stump')return r(-25,-40,48,48,8,'#bf9579')+e(-2,-39,24,10,'#e9c49a')+l('M-14-41q10-5 21 2m-26 10v26m28-31v21','#a88676',3)+
      a(29,4,.55,p('M-23 14q-28-38-4-38 15 6 21 29 7-30 24-30 4 14-9 35Z','#95b77d'));
   if(k==='finish')return l('M-38 9V-100m78 109v-110','#dfbb79',7)+e(-38,-103,11,11,'#e68887')+e(40,-102,11,11,'#e68887')+
     r(-39,-99,80,19,8,'#f2d39a')+l('M-26-93h57','#dba37e',3);
   return e(0,-82,37,32,'#92c9e0b8')+e(0,-82,30,24,'#bce1ed9e')+a(0,-82,.54,glyph());
 }
 function glyph(){
   return l('M-25-27 25-30 19-9m-35-11v14l49-4Q31 8 23 26l-13-8m-43 2 48-4','#fff8c6',8);
 }
 function rider(){
   return e(1,-51,25,24,'#f0bb97')+r(-20,-29,48,40,15,'#eec678')+
     l('M-11 9-20 32m38-22 7 20','#80a9c9',10)+e(-23,33,11,6,'#a88072')+e(28,31,11,6,'#a88072')+
     p('M-25-70q10-24 52-12l10 18H-31Z','#a9816f')+e(1,-70,36,8,'#c39572')+
     e(-8,-52,4,6,'#745c70')+e(10,-53,4,6,'#745c70')+l('M-3-43q9 6 14-2','#a37179',3)+l('M-16-24 21-20l14 14','#dc9b8a',7);
 }
 function cart(n){
   return e(0,23,92,20,'#7e938655')+
     l('M-132 9-73-19','#a88674',7)+e(-132,9,4,4,'#e8c782')+
     e(5,-27,76,56,'#e6ab75')+e(-20,-26,45,50,'#eeb883')+e(31,-23,48,52,'#eab181')+
     e(6,-42,31,29,'#b98c81')+e(6,-42,23,22,'#795d73')+
     l('M4-80 18-100q22-6 36-1','#8fa879',8)+p('M15-94q-36-24-49-9 12 20 49 9Z','#92b78a')+
     (n>=3?a(7,-43,.54,FourArt.read?e(0,0,32,26,'#b594c7')+e(-13,-2,5,7,'#675b76')+e(12,-2,5,7,'#675b76'):''):'')+
     a(-39,21,1,'<g class="horse-wheel">'+wheel(24)+'</g>')+a(49,21,1,'<g class="horse-wheel">'+wheel(26)+'</g>');
 }
 function wheel(size,metal=false){
   return e(0,0,size,size,metal?'#726877':'#a27f77')+e(0,0,size*.72,size*.72,metal?'#81a9ca':'#e9c68d')+
     l(`M-${size*.65} 0h${size*1.3}M0 -${size*.64}v${size*1.28}`,metal?'#a4b7ce':'#bb9880',4)+e(0,0,size*.25,size*.25,'#e3c8a3');
 }
 function know(n){
   return svg('know',r(0,0,1000,500,0,'#bce3e5')+e(721,321,280,162,'#d2edef')+e(711,384,246,38,'#aacecc')+
     '<g class="'+(n===3?'horse-cart-roll':'')+'">'+a(n>=2?659:744,356,n===0?1.33:1.05,
       whiteHorse(n===3?'run':'rest')+(n>0?a(12,-67,.76,rider()):''))+(n>=2?a(859,337,.92,cart(n)):'')+'</g>'+
     (n===3?TwoArt.confetti():''));
 }
 function river(){
   return r(0,0,1000,500,0,'#aee3e8')+a(163,125,.8,cloud('#f1f6e3'))+a(830,110,.85,cloud('#f2f8e9'))+
     p('M0 285q108-80 267-29 170 49 273 0 162-68 460-18v262H0Z','#afd08f')+
     rep(7,i=>a(44+i*145,296-i%3*14,.75,l('M0 5v-64m-1 21-21-12','#a88270',9)+e(-12,-59,36,37,['#83b89f','#92bf93','#bfd089'][i%3])+e(25,-70,37,31,'#9fc794'))) +
     p('M0 327q99 5 160 42 88 59 183-34 93-85 204-39 115 52 227 21 161-44 226-6v189H0Z','#8bcbdc')+
     rep(9,j=>l(`M${17+j*109} ${382+(j*31)%108}q31-8 72 0`,'#b9e5e3',3))+
     p('M0 332q151-16 218 81L0 451Zm1000-40q-133 10-229 109h229Z','#9ec895')+
     [336,489,646].map((x,i)=>a(x,383+i%2*9,1,e(0,3,57,24,'#b49088')+e(0,-7,53,20,'#e2afaa'),'data-horse-stone="'+i+'"')).join('')+
     a(878,446,.88,e(0,8,45,20,'#82b99d')+e(0,-4,18,12,'#8ac093')+e(-11,-15,9,8,'#8ac093')+e(9,-15,9,8,'#8ac093'));
 }
 function read(i,ok){
   const from=[816,646,489][i],to=ok?[646,489,193][i]:from;
   return svg('read',river()+a(to,367,i===2?.91:1,
     '<g class="'+(ok?(i===2?'horse-double-cross':'horse-cross'):'')+'" style="--horse-dx:'+(from-to)+'px;--horse-second:143px">'+whiteHorse(ok?'jump':'rest')+'</g>',
     'data-horse-crossing="'+(i+(ok?1:0))+'"')+(i===2&&ok?TwoArt.confetti():''));
 }
 function fruit(i){
   const c=['#d9838f','#e9a9ae','#e5c578','#e3ad7b'][i];
   return i===2?p('M-10 7q-1-11 7-13 1-14 10-6 4 3 4 11 9 7 2 15-14 10-25-3Z',c)+l('M1-12l6-9','#9aa87f',3):
      e(0,1,14,13,c)+e(-4,-3,6,5,'#f2c4a5')+l('M0-9q3-13 13-9','#8fb17e',4);
 }
 function orchard(i){
   return r(0,0,1000,500,0,'#ace0e8')+a(174,134,.77,cloud('#f1f7e6'))+a(831,113,.83,cloud('#f3f7e7'))+
     p('M0 267 166 159 292 244 488 174 678 239 837 164 1000 263v237H0Z','#a2b9ce')+
     p('M0 273q149-56 317 1 153 65 404 2 174-54 279 5v219H0Z','#a3c891')+
     p('M0 359q192-22 370 6 126 21 315-3 155-24 315-16v154H0Z','#e6bb94')+
     rep(3,j=>a(52+j*102,298-j%2*17,.65,e(0,3,41,20,'#f3e5d5')+e(35,-2,15,13,'#90808c')+l('M-14 15v13m35-11v13','#897985',6)))+
     a(513,300,1,r(-11,-85,25,128,10,'#ac8876')+l('M-3-34q-25-48-62-71m68 71q28-45 63-64','#aa8978',15)+
     e(0,-116,112,67,['#90bd8b','#e9b0b7','#e8ad7f','#aacf95'][i])+
     rep(4,j=>a(-58+j*37,-110+(j%2)*31,1,fruit(i))));
 }
 function tractor(n,celebrate){
   return r(-156,-28,111,47,8,'#bc9b83')+l('M-152-20H-48m-96 12h94m-79 19 92 15','#ceb09b',5)+
     a(-113,28,.61,wheel(32,true))+r(-36,-52,141,78,14,'#e5be72')+r(3,-43,90,24,8,'#f1ce89')+
     r(64,-39,25,43,6,'#b9b2ba')+l('M65-29h21m-21 8h21m-21 8h21m-21 8h21','#888191',3)+
     l('M49-52v-54h19','#9695a2',10)+a(73,-107,.64,e(0,0,20,11,'#f4edde')+e(14,-11,16,12,'#f4efdd'))+
     a(-22,21,1,wheel(38,true))+a(86,28,.7,wheel(29,true))+
     a(-25,-61,.85,e(-24,-12,16,15,'#c8957d')+e(23,-11,16,15,'#c8957d')+e(0,-19,30,33,'#d6a284')+
     e(0,-10,22,22,'#f1ccb1')+l('M-22-35h45','#d88f86',6)+e(-9,-15,5,7,'#6b5969')+e(9,-15,5,7,'#6b5969')+
     l('M-6 2q8 10 16-1','#a8787b',3)+l(celebrate?'M-11 15-35-1m45 15 23-18':'M-11 15-6 26m16-11 26 5','#84aecb',10))+
     rep(n,j=>a(-140+j*24,-26,.9,fruit(j),'data-horse-picked="'+j+'"'));
 }
 function quiz(i,ok,end){
   const n=ok?i+1:i;
   return svg('quiz',orchard(i)+a(650,367,1.12,tractor(n,end),'class="'+(end?'horse-tractor-end':'horse-tractor-arrive')+'"')+
     (ok?a(512,197,.92,'<g class="horse-fruit-drop">'+fruit(i)+'</g>'):'')+(end?TwoArt.confetti():''));
 }
 return Object.freeze({a,e,intro,track,stageObject,whiteHorse,glyph,know,read,quiz});
})();
