/* EP46: the rock stage and all six striped, animated sea shells are local SVG. */
const ShellArt=(()=>{
 'use strict';
 const {p,r,e,a,l,rep,star}=TwoArt;
 const wrap=(name,art)=>'<svg class="shell-art shell-'+name+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+art+'</svg>';
 const name=['粉色爱心贝','橙红贝','绿贝','亮紫贝','黄色爱心贝','蓝贝'];
 const heart=(x,y)=>a(x,y,.78,p('M0 7C-5 1-11-3-6-8q4-3 6 2 2-5 6-2C11-3 5 1 0 7Z','#77a88c'));
 function little(o){
   return e(0,36,41,11,'#655e8a')+l('M-14 23l-3 16-13 4m41-20 4 16 12 3','#eecc83',5)+
      p('M-44 17Q-49-13-34-24q8-12 20-9 13-16 25-7 13-5 25 9 16 8 12 47-12 17-48 16-36-1-44-15Z',o.palette)+
      l('M-38-11Q-31-28-15-28M-21-11q5-19 17-25M-2-13q5-20 16-20m2 24q10-15 19-14','#fbddda',3)+
      e(-14,4,12,12,'#fff0de')+e(14,4,12,12,'#fff0de')+
      (o.heart?heart(-14,4)+heart(14,4):e(-13,5,4,6,'#674d73')+e(13,5,4,6,'#674d73'))+
      l('M-6 17q6 8 13 0','#9b6380',3)+e(-29,12,6,4,'#f1b7c8')+e(29,12,6,4,'#f1b7c8');
 }
 function bubbles(){
   return rep(14,i=>'<circle class="shell-bubble" cx="'+((88+i*131)%1000)+'" cy="'+(95+i%4*92)+'" r="'+(4+i%5*2)+'" style="animation-delay:-'+i*.33+'s" fill="none" stroke="#b6dfe7" stroke-width="2"/>');
 }
 function ocean(){
   return r(0,0,1000,500,0,'#596b9e')+
      p('M0 0H1000V81Q787 118 607 92 272 89 0 121Z','#7288b6')+
      p('M0 311q172-62 355 19 254-75 645-19v189H0Z','#7e78a7')+
      e(493,409,410,56,'#6c739c')+e(498,393,366,50,'#959db3')+e(503,371,343,43,'#acb8c5')+
      l('M266 386q210 28 473-8m-502 22q254 32 523 0','#859cae',3)+bubbles();
 }
 function coral(){
  const stems='M906 435q-12-153-74-277m71 237q-39-67-88-84m91 98q40-53 44-127m-29 44q-1-58 57-89m-81 39q-55-60-97-52m59-16q-13-46-6-83';
  return l(stems,'#b76882',26)+l(stems,'#db8b91',14)+
     rep(13,i=>l('M'+(799+i*15)+' '+(260+(i*17)%138)+'l12-4','#efb0a3',4))+
     e(823,425,55,28,'#8792ae')+e(925,439,79,27,'#7582a2');
 }
 function leaves(){
   return p('M126 438Q14 327 105 193q12 96 51 133 21 23 27 75Z','#67aeb0')+
     p('M100 416Q45 370 38 277 106 287 142 416Z','#72b9b5')+
     l('M137 371Q88 298 105 208','#a8cccc',3)+
     rep(5,i=>a(35+i*35,480-(i%3)*7,.77,l('M0 17v-61m0 40-18-30m18 21 20-33',['#75a4bd','#a0c19d','#a3abc9'][i%3],7)))+
     p('M216 490q-12-52 18-61 14 27 1 49 28-23 44-13l-9 25Z','#7daab5');
 }
 function dancer(){
   return l('M-21 30l-30 83m72-83 30 83','#e9c478',23)+
    e(-59,114,20,9,'#d997b9')+e(59,114,20,9,'#d997b9')+
    p('M-32 15-26-43h55l5 61-8 30h-52Z','#e3bc81')+
    r(-33,18,67,14,7,'#83abc9')+
    '<g class="shell-dance-arms">'+l('M-26-10q-33 12-49-25m102 24q37 11 49-29','#edb0a8',12)+e(-78,-37,8,8,'#f4b8aa')+e(78,-42,8,8,'#f4b8aa')+'</g>'+
    e(0,-55,35,36,'#edafa5')+
    p('M-39-51Q-62-90-26-102-8-129 8-105 38-112 46-78q-4 19-20 25-19-24-26-34-10 18-39 36Z','#cf8cb7')+
    l('M-36-75q23-22 30-29m13 11q14 0 27 15','#e7afcb',4)+
    e(-13,-52,4,6,'#6a587d')+e(11,-52,4,6,'#6a587d')+l('M-6-41q5 7 12 0','#9a6982',3);
 }
 function intro(){
   return wrap('intro',r(0,0,1000,500,0,'#babbde')+e(503,245,193,151,'#d2c4df')+
      a(502,255,1,TwoArt.blueDog())+r(382,187,236,157,21,'#f2d9a8')+
      '<text x="499" y="314" text-anchor="middle" fill="#88719b" font-weight="bold" font-size="130">贝</text>');
 }
 function underwater(s,rows){
   const dancing=s.phase!=='search';
   const rear=rows.map((o,i)=>s.collected.includes(o.id)?'':a(o.x,o.y,.67,'<g class="shell-peek" style="animation-delay:-'+o.offset/1000+'s">'+little(o)+'</g>')).join('');
   const stage=rows.map(o=>s.collected.includes(o.id)?a(o.sx,o.sy,.75,'<g class="'+(dancing?'shell-step':s.newest===o.id?'shell-jump':'')+'">'+little(o)+'</g>'):'').join('');
   const lights=dancing?p('M381 26h36l68 348-183 8Z','#cd9ac055')+p('M627 26h36l83 346-198 5Z','#e6adc653'):'';
   const reward=s.phase==='reward'?'<p class="eight-reward" data-stage-star="learn" role="status">★ +1</p>':'';
   return wrap('ocean',ocean()+lights+rear+coral()+leaves()+stage+
      (dancing?a(512,278,.88,'<g class="shell-dancer">'+dancer()+'</g>'):'')+
      (s.phase==='reward'?a(498,170,.77,star('#ffdd94')):''))+
      rows.map((o,i)=>s.collected.includes(o.id)||dancing?'':'<button type="button" class="shell-pick" data-shell-pick="'+o.id+
       '" style="left:'+((o.x-29)/10)+'%;top:'+((o.y-35)/5)+'%" aria-label="找'+name[i]+'"></button>').join('')+
      '<p class="shell-hint" role="status">'+(dancing?'找到六只贝啦，跟它们一起跳舞。':'点四周露头的贝壳。 '+s.collected.length+' / 6')+'</p>'+reward;
 }
 function fan(color,scale=1){
   return a(0,0,scale,p('M-74 10Q-91-19-70-40q11-16 31-15 17-26 39-12 26-13 42 12 22-1 37 24 15 34-4 49L11 45h-22Z',color)+
     l('M0 35l-66-61m65 59-37-80m39 80v-89m1 89 37-80m-36 80 65-53','#fff1bb',5));
 }
 function recognizer(n){
   const sand=e(691,391,288,69,'#f8dd9b')+e(779,420,193,31,'#f6ce8c');
   const character=fan('#e7b45b',1.45)+e(-36,-11,14,18,'#fff8db')+e(33,-11,14,18,'#fff8db')+
     e(-34,-9,6,10,'#504971')+e(31,-9,6,10,'#504971')+l('M-32 56l-8 28m70-28 8 28','#d79e54',7)+
     l('M-13 13q13 13 25 0','#95607b',5)+e(-58,10,13,8,'#ed963b')+e(56,10,13,8,'#ed963b');
   return wrap('recognize',r(0,0,1000,500,0,'#a9dadd')+
     p('M0 288q217-42 419 3 226-40 581-29v238H0Z','#84cdd3')+
     l('M110 313q89 18 172 0m-208 71q83 16 156 0m609-111q61 15 130 0','#e1f0da',5)+
     (n?sand+a(693,326,1.1,'<g class="shell-step">'+character+'</g>')+
       (n>1?a(798,407,.56,fan('#ae85bb')+e(57,20,22,12,'#e2a471')+e(67,9,5,6,'#674d73')):'')+
       (n>2?a(512,390,.49,fan('#a897c5'))+a(650,438,.46,fan('#e697b3')):''):
       a(453,286,1.73,'<g class="shell-step">'+fan('#e5b759')+'</g>')));
 }
 function coast(){
  return r(0,0,1000,500,0,'#b9e0e4')+e(177,89,102,20,'#fff5df')+e(690,87,90,21,'#fff5df')+
   p('M0 222q92-39 149-2 77-11 115 28H0Z','#9bbb85')+
   p('M81 225l6-78h24l5 78Z','#fff5de')+p('M78 149l22-22 24 22Z','#c97977')+
   r(0,235,1000,265,0,'#80ccd2')+
   p('M1000 212q-175 35-245 65-159 51-248 17Q397 279 276 400 116 470 62 500h938Z','#f0d198')+
   l('M5 275q103-10 186 7m-89 69q70 13 128-4m104 59q139-108 249-77','#c9e8df',7)+
   l('M947 315q-5-93-30-142m-38 139q43-82 27-133','#997d70',12)+
   p('M919 176q-49-63-110-13 62-13 104 34-37-57-68-22 34 9 74 21 45-42 79-15-14-48-79-5Z','#82ac80')+
   e(918,191,10,12,'#b3866b');
 }
 function bird(){
  return l('M-29 47l-10 28-17 4m74-28 4 26 17 5','#d29554',9)+e(-1,10,53,47,'#fff5df')+
   p('M-47 15q48 20 78-3l13 38q-34 31-77 6Z','#80afc6')+e(16,-41,40,36,'#fff6e6')+
   e(32,-48,7,10,'#4d4b65')+p('M49-37q48-3 36 17l-41-1Z','#dca166')+
   l('M21 17l51 36-4 21','#ddb268',7)+e(68,76,13,6,'#e5be76');
 }
 function cart(){
  return e(-29,28,22,23,'#8c81aa')+e(-29,28,10,11,'#c6b3cc')+
   l('M29 4l65-24 11 1','#85adc8',8)+p('M-93-30H41L26 10q-46 18-86 2Z','#d8888a');
 }
 function reading(round,success){
   const count=round+Number(success);
   const row=ShellLesson.digs;
   const holes=row.slice(0,count).map(o=>e(o.x,o.y,32,10,'#c9a47e')).join('');
   const find=row[Math.min(round,2)];
   const gathered=Array.from({length:count},(_,i)=>a(554+i*24,352-(i%2)*12,.37,fan(['#a89bc6','#e2a494','#ae89bb'][i])+(i===2?e(0,5,17,17,'#f8e7bb'):''))).join('');
   const lift=success?a(find.x,find.y-48,.5,'<g class="shell-lift">'+fan(['#a89bc6','#e2a494','#ae89bb'][round])+(round===2?e(0,5,17,17,'#f8e7bb'):'')+'</g>'):'';
   return wrap('reading',coast()+holes+a(573,382,.94,cart())+gathered+
     a((success?find.x:Math.min(864,find.x+104))-39,find.y-63,.85,'<g class="'+(success?'shell-dig':'')+'">'+bird()+'</g>')+lift);
 }
 function juice(round,correct){
   const land=r(0,0,1000,500,0,'#bee0d7')+
     p('M0 260q91-103 245-40 190 30 279-24 114-52 238 12 100-2 238-64v225H0Z','#9fc198')+
     p('M0 344q240-17 433 2 330-19 567-35v189H0Z','#d5d897');
   const stand=a(248,308,.93,r(-130,-113,236,184,19,'#eab4b4')+r(-112,-78,153,82,11,'#fbdfb4')+
     r(-105,-68,138,60,6,'#88b7a9')+p('M-143-111l24-43H98l19 43Z','#fbebca')+
     rep(4,i=>p('M'+(-127+i*62)+' -151h26l-19 42h-31Z','#de898e'))+e(-84,80,21,22,'#867b90')+e(63,80,21,22,'#867b90'));
   const machine=a(567,315,.97,
     l('M58-138q-5-60-68-58-67 5-72 41m1 2v68q0 18-27 18h-25v33','#f4c3c8',14)+
     l('M58-138q-5-60-68-58-67 5-72 41m1 2v68q0 18-27 18h-25v33',correct?'#e9ad64':'#f8e6cb',6)+
     r(-83,-139,167,150,33,'#f7e5bd')+p('M-77-74q36-11 75 0t80-5v60Q69 6 45 8h-99Q-77 3-77-20Z','#e7aa63')+
     r(-96,-146,192,26,12,'#df9bb0')+r(-94,4,192,40,15,'#db9aaf')+
     rep(6,i=>e(-65+i*26,-132,6,6,correct?'#b4d48a':'#f8cf88'))+
     e(-46,24,6,6,'#d78092')+e(-22,24,6,6,'#d78092')+e(47,24,13,13,'#f5e4d2'));
   const monster=a(797,330,.83,'<g class="'+(correct?'shell-sip':'')+'">'+
     l('M-34 56l-18 23m79-25 16 25','#869f79',16)+p('M-55-59q9-43 24-26l8 21m52-1 10-25q12-18 18 29','#a17e68')+
     e(0,-5,66,61,'#9fbc78')+e(-26,-16,15,20,'#fff2d7')+e(25,-16,15,20,'#fff2d7')+
     e(-24,-11,6,9,'#575369')+e(22,-11,6,9,'#575369')+e(0,18,17,11,'#7a5d77')+
     e(3,22,12,6,'#d69bae')+l('M42 26q18-25 30-18','#849f75',12)+
     p('M60 0h29l-4 32H65Z',correct?'#e5aa65':'#fbebcf')+'</g>');
   return wrap('quiz',land+stand+machine+monster+
     a(886,378,.8,e(-26,0,29,17,'#78a582')+l('M-51-1h49','#bdd098',3)+e(20,6,9,10,'#9297b4')+
       e(35,3,9,10,'#a294b4')+e(57,0,19,15,'#dfa09b')+e(87,2,14,12,'#acbe83')));
 }
 function writing(){
   return wrap('writing',r(0,0,1000,500,0,'#a2cbc1')+
     p('M0 500v-43q64-18 151-6 135 13 194-11 20 18 122 26 342-46 533-18v52Z','#7ab7ae')+
     a(117,455,.9,p('M-56 22q-16-32 9-62 12 39 37 49-10-51 16-76 22 26 9 75 24-35 48-37 0 39-56 52Z','#79aa91'))+
     a(895,451,.9,e(0,13,50,18,'#97a0be')+e(-14,1,32,24,'#ab9cbb')+e(-25,-4,5,5,'#ead39b')+e(17,8,6,6,'#e9c989')));
 }
 return Object.freeze({intro,underwater,wrap,little,recognizer,reading,juice,writing});


})();
