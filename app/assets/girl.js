/* EP36 layered original SVG: silhouette runner, chorus, dress-up and juice. */
const GirlArt=(()=>{
 'use strict';
 const {a,e,r,p,l,rep,star,svg:old,blueDog,cloud}=TwoArt;
 const svg=(name,inside)=>old('girl-'+name,inside).replace('class="two-picture ','class="girl-picture ');
 function intro(){
  return svg('intro',r(0,0,1000,500,0,'#91bfcf')+e(502,363,220,28,'#7ba7bd')+
   a(503,197,1.1,'<g class="two-dog-peek">'+blueDog()+'</g>')+r(351,175,304,188,27,'#d9ad89')+r(343,168,309,182,24,'#ffe0ad')+
   '<rect x="363" y="186" width="268" height="146" rx="12" fill="none" stroke="#dcb58b" stroke-width="3" stroke-dasharray="8 6"/>'+
   '<text x="501" y="302" text-anchor="middle" font-size="116" fill="#49646c">女</text>');
 }
 const gateShape='M-31-67q4-30 31-30t31 30q0 15-10 23l17 6 58-17q19 5 8 22L37-10 24 19 10 37l26 33q9 16-7 22-7 1-14-7L-9 52-27 83q-13 16-24 7-8-7 0-17l27-46-5-38-69-22q-13-12-2-21 8-4 15-1l61 16 5-4q-11-9-12-24Z';
 function gate(match){
  const base=p('M-136-114H136q13 0 13 13V91q0 12-12 12h-274q-12 0-12-13v-191q0-13 13-13Z','#dea370');
  const wood=rep(6,i=>l('M-138 '+(-91+i*32)+'q43-'+(8+i%3*4)+' 91 0t72 0 110-2','#ecb283',3.5));
  const boundary='<path d="'+gateShape+'" fill="none" stroke="'+(match?'#ffe6aa':'#b98263')+'" stroke-width="6"/>';
  return '<defs><mask id="girl-gate-cut"><rect x="-158" y="-121" width="316" height="241" fill="white"/>'+p(gateShape,'black')+'</mask></defs>'+
   '<g mask="url(#girl-gate-cut)">'+base+wood+'</g>'+boundary;
 }
 function track(){
  const bank=p('M0 251Q107 141 246 190Q380 104 527 189Q653 129 788 172Q902 122 1000 210V500H0Z','#b4ce92')+
   p('M0 280q172-48 330-20 142-69 302-24 157-39 368-2V500H0Z','#b9d68e');
  const tree=(x,y,s)=>a(x,y,s,l('M0 3v90m0-43-23-22m26 13 27-35','#9ca377',9)+e(-17,-4,46,52,'#81a887')+e(30,-17,41,50,'#8ab388')+e(-3,-45,43,49,'#9dbb90')+e(34,-29,6,6,'#e5b785')+e(-35,-19,5,5,'#e3b488'));
  const fan=a(775,189,.41,p('M-20 48-10-44h21l15 92Z','#d7c29a')+l('M0-40l-53-39m53 39 54-30m-54 30-39 46m39-46 37 49','#e5d0ac',10)+e(0,-39,11,11,'#b3a78b'));
  return svg('runner',r(0,0,1000,500,0,'#bcdfeb')+a(284,118,.82,cloud('#f0efe2'))+a(669,112,.55,cloud('#ebefe1'))+bank+fan+
   p('M465 177h68L886 500H105Z','#edd3a1')+l('M465 177 105 500m428-323 353 323','#e2b789',7)+
   rep(8,i=>{const q=(i+1)/8,y=178+q*q*322,h=37+q*q*347;return l('M'+(498-h)+' '+y+'h'+(2*h),'#dfbb8b',3+q*5);})+
   tree(107,246,1.22)+tree(861,247,1.3)+tree(273,189,.54)+tree(711,185,.50)+
   '<g data-girl-gate></g><g data-girl-runner></g><g data-girl-fx></g>');
 }
 function runner(pose){
  const skin='#e5aa89', hair='#895d67', shorts='#989bc7';
  const legs=pose?l('M-14-29 14-14-14-3m28-31-28 20 31 13','#d5c4d8',15):l('M-13-33-21-8-23 2m36-35 8 28 6 8','#d5c4d8',14);
  const shoes=pose?e(-15,-1,14,7,'#aea4c7')+e(19,0,15,7,'#aea4c7'):e(-25,3,14,7,'#aca7d2')+e(30,3,14,7,'#aca7d2');
  return e(0,8,48,10,'#ae957a58')+legs+shoes+r(-24,-63,48,38,15,shorts)+
   (pose?l('M-19-82-48-91-69-87m88 5 29-9 21 4',skin,14):l('M-22-82-36-63-28-51m50-32 16 19-8 12',skin,13))+
   r(-28,-96,56,48,19,'#e6a2ab')+e(0,-117,32,26,hair)+e(-28,-131,16,14,hair)+e(28,-131,16,14,hair)+e(0,-100,14,6,skin);
 }
 const flash=()=>'<text class="girl-gate-flash" x="495" y="329" text-anchor="middle" font-size="118" font-weight="bold" stroke="#fff3cb" stroke-width="4" paint-order="stroke" fill="#edb0a1">女</text>';
 function kid(clothes='ballet',i=0){
  const skin=['#eac0a1','#e4b49c','#e0b197'][i], hair=['#946b70','#775e7c','#a77a60'][i];
  const dress={ballet:['#9f9dca','#c9bde0'],pink:['#df9fb3','#ecb5c6'],blue:['#a1b9d9','#b8cee7'],green:['#a8ba8f','#c4d0a7'],pyjama:['#e5a6b8','#edbdc9'],rabbit:['#e8dfc9','#f0e4d9'],fairy:['#a7c6e3','#bcd7e5'],queen:['#e7ac80','#e8c584']}[clothes];
  const legs=l('M-13 37-16 67m28-30 5 30','#efe7de',11)+e(-17,69,15,8,'#baa7cf')+e(18,69,15,8,'#baa7cf');
  let adorn='';
  if(clothes==='rabbit')adorn=e(-15,-94,8,25,'#f2ecdc')+e(15,-94,8,25,'#f2ecdc')+e(-15,-96,4,17,'#edc7ca')+e(15,-96,4,17,'#edc7ca')+e(0,13,16,18,'#f0bec8');
  if(clothes==='fairy')adorn=p('M-28-59q28-13 56 0l-9 10-17-8-15 9Z','#b0c199')+e(-13,-55,5,5,'#f2b0c7')+e(16,-57,6,5,'#f2c8d8')+
   l('M55 16l22-42','#b99eaa',4)+a(79,-26,.66,star('#f1d88e'));
  if(clothes==='queen')adorn=p('M-20-67-24-87l14 9 10-17 11 17 13-9-4 20Z','#edd190')+e(0,-82,4,4,'#d990a6')+p('M-4 15H4L13 57h-26Z','#fff0da');
  const wings=clothes==='fairy'?p('M-9 18q-49-48-47-2 4 24 47 1m18 1q49-48 47-2-4 24-47 1','#d2e1ed'):'';
  const twin=clothes==='pyjama'||clothes==='rabbit'||clothes==='fairy'||clothes==='queen';
  const head=e(0,-41,32,30,hair)+(i===1?p('M-30-53q-20 30 4 53 14-5 11-24m42-30q24 29-2 51-14-2-5-22Z',hair):twin?e(-29,-40,9,15,hair)+e(29,-40,9,15,hair):i===2?r(-34,-55,69,12,6,'#9fbf97'):e(-28,-65,13,12,hair)+e(28,-65,13,12,hair))+
   e(0,-36,26,24,skin)+p('M-29-49q20-20 55-3v10q-18-6-28-12-6 10-27 10Z',hair)+
   e(-9,-36,3,3.9,'#765f71')+e(10,-36,3,3.9,'#765f71')+l('M-6-25q6 5 12 0','#b17c83',2);
  return wings+legs+l('M-20 0-42 9m62-9 21 8',skin,11)+r(-22,-14,44,42,14,dress[0])+
   p('M-19 15h38l24 '+(clothes==='queen'?48:26)+'h-86Z',dress[1])+head+adorn;
 }
 function recognize(n){
  const pos=n?620:520;
  const scene=r(0,0,1000,500,0,'#bfdee7')+e(650,391,313,68,'#a7cbd8')+
   (n>=4?p('M559 83 497 385h219Z','#e7b4ce7c')+p('M753 90 625 393h284Z','#c9d6a178'):'');
  const persons=a(pos,287,n?1.2:1.63,'<g class="'+(n>=4?'girl-sing':'girl-twirl')+'">'+kid(n<2?'ballet':'pink')+(n>=4?micro():'')+'</g>')+
    (n>=3?a(505,312,1.03,'<g class="'+(n>=4?'girl-sing':'')+'">'+kid('blue',1)+(n>=4?micro():'')+'</g>')+
     a(769,304,1.05,'<g class="'+(n>=4?'girl-sing':'')+'">'+kid('green',2)+(n>=4?micro():'')+'</g>'):'');
  const amps=n>=4?[448,853].map(x=>a(x,390,.8,r(-25,-31,49,72,8,'#a29ac7')+e(0,-14,13,13,'#787ca7')+e(0,16,16,16,'#7980ab'))).join(''):'';
  return svg('chorus',scene+persons+amps);
 }
 const micro=()=>l('M34 8l12-24','#9e90b9',6)+e(46,-17,6,5,'#bdaaCE');
 function reading(i,ok,repeat){
  const idx=Math.min(3,i+(ok?1:0)), garments=['pyjama','rabbit','fairy','queen'];
  const wallpaper=rep(64,j=>a((j*71+22)%1000,75+(j*41)%280,.25+j%4*.075,star('#d4ddeb')));
  const mirror=a(155,239,1,l('M-35 62-49 140m79-77 19 80','#bc9a83',10)+
   rep(12,j=>e(Math.sin(j*Math.PI/6)*57,Math.cos(j*Math.PI/6)*76,14,14,'#ecc18c'))+
   e(0,0,59,82,'#efd3a4')+e(0,0,47,69,'#bacddd')+l('M-29-10 15-45m-19 49 32-30','#dbebea',4)+
   r(-55,117,104,30,8,'#ddb992')+r(-49,142,13,30,6,'#c7a383')+r(30,142,13,30,6,'#c7a383'));
  const cabinet=a(448,301,1,r(-63,-63,125,111,10,'#d9ad82')+rep(3,j=>r(-59,-56+j*31,118,27,5,'#e8bf93')+
   e(0,-43+j*31,6,6,'#9eaec9')+e(-3,-50+j*31,2,4,'#9eaec9')+e(3,-50+j*31,2,4,'#9eaec9'))+
   e(-12,-68,23,8,'#b39fc6')+r(-25,-78,26,13,7,'#a58bb6'));
  const rack=a(785,296,1,l('M-115 98V-78q0-20 17-20H85q20 0 20 21V99M-125 99h20m185 0h25','#c9ac89',9)+
   ['#dbaaC7','#e5b48d','#b2c9e2','#d9c09d'].map((c,j)=>a(-75+j*48,-42,.8,l('M0-67v14l-33 25h66L0-53','#b49c8d',2.8)+
    (j===3?'':p('M-26-33-49-3-31 8-19-1-21 58H22L20-1 30 8 49-3 26-33 11-34 8-14-8-14-11-34Z',c)))).join(''));
  const rug=e(536,405,177,58,'#e4ae88')+e(536,403,148,45,'#ebc0a0')+e(536,402,112,29,'#e2ac91');
  return svg('dressing',r(0,0,1000,500,0,'#bdd2e2')+wallpaper+p('M0 356h1000v144H0Z','#e2c4ac')+
   l('M0 356h1000M0 465h1000','#d7b2a0',4)+mirror+cabinet+rack+rug+
   a(569,333,1.18,'<g data-girl-costume="'+garments[idx]+'" class="'+(ok?'girl-dress-pop':'')+'">'+kid(garments[idx])+'</g>')+
   (ok?a(430,291,1.3,star('#ffedba'))+a(677,260,.8,star('#f8e4a9')):'')+
   rep(3,j=>'<text x="'+(832+j*36)+'" y="111" fill="'+(repeat&&j===2?'#c1bccd':'#e4a1bd')+'" font-size="25">♥</text>'));
 }
 function monster(ok){
  return p('M-44-50-53-78q-5-15 8-16 16-3 29 26m37 4q14-33 28-28 11 4 2 23l-11 20Z','#b79b83')+
   e(-6,1,51,56,'#adc38d')+e(1,-44,48,47,'#a5be89')+e(11,-34,40,35,'#bdce9c')+
   e(-43,44,17,11,'#91ac87')+e(28,48,19,11,'#91ac87')+e(8,23,29,34,'#cfd4a9')+
   (ok?l('M-11-41q6-7 13 0m18 0q5-7 12 0','#647e74',3):e(-4,-43,4,5,'#667a71')+e(25,-43,4,5,'#667a71'))+
   l('M-6-26q12 15 27 0','#6f8577',3)+e(-35,-25,5,3,'#bfd09d')+e(-38,-11,4,3,'#8da884')+
   l('M25 9q18 4 31-8','#a2b78b',11)+a(55,-4,.8,r(-13,-23,30,46,7,'#bfd9e0')+r(-10,ok?-18:-6,24,ok?35:22,5,'#e9b485'));
 }
 function quiz(round,ok,leaving){
  const fruit=rep(14,i=>a(825+(i%5)*24,360+Math.floor(i/5)*17,.74,e(0,0,12,11,['#d99ea1','#aaaacf','#c8cb92'][i%3])+l('M-4-9 1-13 5-9','#9bb989',2)));
  const truck=a(175,311,1,r(-169,-117,344,223,22,'#e2ad9e')+r(-167,-135,343,74,17,'#eab19f')+
   rep(9,i=>r(-167+i*38,-136,40,58,8,i%2?'#e0a399':'#f0d5b7'))+
   r(-86,-75,231,115,18,'#e9cabc')+r(-64,-57,194,73,15,'#adc5d0')+e(-98,97,38,33,'#97a0b9')+e(116,97,38,33,'#97a0b9'));
  const lights=rep(7,j=>e(-88+j*29,82,7,7,ok?'#bad590':'#efd69a'));
  const machine=a(618,258,1,p('M-49-104h98l39 50v95H-84v-84Z','#c4d8e2')+r(-75,-45,151,107,16,'#dfc3d8')+
   r(-54,-27,108,82,12,'#bedaE4')+r(-48,-4,96,51,13,'#ecb983')+
   r(-106,61,213,71,22,'#d9adca')+lights+r(-73,97,142,54,13,'#bc9fca')+
   e(-51,121,10,10,'#eec788')+e(-23,121,10,10,'#b0ca9b')+e(7,121,8,8,'#e9dacb')+
   l('M-47 27q-15-37-69-15l-26 22h-34','#d297ba',9)+l('M-176 34v25','#d29abf',10)+
   (ok?l('M-176 58q-9 27-4 51','#edb380',8):''));
  return svg('juice',r(0,0,1000,500,0,'#bddde8')+p('M0 285q121-96 288-24 161-72 381-22 180-80 331 2v259H0Z','#b6ccaa')+
   truck+machine+p('M798 354q22-34 53-15l-13 34Z','#d898a3')+l('M799 355q18 18 39 19','#9db583',6)+fruit+
   a(380,362,1.14,'<g class="'+(ok?'girl-sip':'')+'">'+monster(ok)+'</g>','data-girl-cups="'+(round+Number(ok))+'"')+
   (leaving?TwoArt.confetti():''));
 }
 return {svg,intro,gate,track,runner,flash,kid,recognize,reading,quiz};
})();
