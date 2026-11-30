/* EP37: an original layered toy workshop, with ten fitting areas. */
const CarArt=(()=>{
 'use strict';
 const {a,e,r,p,l,rep,star,svg:old,blueDog,cloud}=TwoArt;
 const svg=(name,inside)=>old('car-'+name,inside).replace('class="two-picture ','class="car-picture ');
 const fit=Object.freeze([
  ['红车门','door',558,271,44],['近前轮','wheel',427,311,42],['远前轮','wheel',394,263,41],['远后轮','wheel',620,224,40],['近后轮','wheel',658,290,42],
  ['前排座椅','seat',508,225,38],['后排座椅','seat',569,208,40],['发动机','engine',453,240,42],['红车壳','body',553,211,56],['挡风玻璃车头','hood',449,232,48]
 ].map(([label,type,tx,ty,radius],i)=>Object.freeze({label,type,x:262+(i%5)*119,y:428,tx,ty,radius})));
 function intro(){
  return svg('intro',r(0,0,1000,500,0,'#97c8ce')+e(502,363,220,28,'#80abbf')+
   a(503,197,1.1,'<g class="two-dog-peek">'+blueDog()+'</g>')+r(351,175,304,188,27,'#d9ad89')+r(343,168,309,182,24,'#ffe0ad')+
   '<rect x="363" y="186" width="268" height="146" rx="12" fill="none" stroke="#dcb58b" stroke-width="3" stroke-dasharray="8 6"/>'+
   '<text x="501" y="302" text-anchor="middle" font-size="116" fill="#49646c">车</text>');
 }
 function part(key,ghost=false){
  const outline={door:'M-54-17-37-43 22-45 54-17 42 35h-89Z',wheel:'M-26 0a26 25 0 1 0 52 0a26 25 0 1 0-52 0Z',
   seat:'M-23 27q-7 0-7-8l1-24q0-8 12-8l2-36h30l2 32 10 3 4 35q0 7-9 7Z',engine:'M-34-18h66l11 27-16 15h-54L-44 9Z',
   body:'M-119 27-99-16-51-57l69-3 48 21 41 8 15 52-30 14H-86Z',hood:'M-62 30-53 2-29-37 38-40 71-7 62 36Z'};
  if(ghost)return '<path d="'+outline[key]+'" fill="#fff6d53a" stroke="#fffbeb" stroke-width="4" stroke-dasharray="7 6"/>';
  if(key==='door')return p(outline.door,'#d77f7f')+p('M-39-21-28-37 18-39 35-21Z','#a4cad3')+r(22,-11,15,4,2,'#f0c2ae')+l('M-42 24h74','#bd7979',3);
  if(key==='wheel')return e(0,0,26,25,'#727483')+e(0,0,17,17,'#a8a5a8')+e(0,0,7,7,'#cbc3be')+rep(5,i=>e(Math.cos(i*1.256)*10,Math.sin(i*1.256)*10,2.5,2.5,'#8c8794'));
  if(key==='seat')return p(outline.seat,'#b08a74')+r(-16,-43,33,15,6,'#c6a086')+r(-18,-23,34,35,11,'#c09b83')+e(0,13,21,8,'#d0aa8b');
  if(key==='engine')return p(outline.engine,'#ce966d')+p('M-33-17h63L19 8h-48Z','#e8ba8b')+rep(4,k=>e(-22+k*13,-7,4,4,'#f4dbac')+l('M'+(-17+k*11)+' 0q-3 14-7 17','#bdc0bc',3));
  if(key==='body')return p(outline.body,'#d6807e')+p('M-89-16-46-52l64-2 32 15-43 12-38 4Z','#9fc6d1')+
   p('M-22-23 48-39l37 13 12 23H-22Z','#a7cad2')+l('M-112 22q60 16 227-2','#efaa96',5)+e(97,11,8,6,'#ede0be');
  return p(outline.hood,'#dc8882')+p('M-44 0-25-32 35-35 58-6Z','#a8d2de')+
   p('M-59 23Q0 40 63 21v13q-60 18-111 1Z','#bd7e82')+e(-31,22,13,7,'#ffe3a4')+e(40,22,13,7,'#ffe3a4')+e(-53,-5,7,7,'#827786')+e(64,-9,7,7,'#827786');
 }
 function board(pieces){
  const glyph='<defs><clipPath id="car-glyph"><rect x="795" y="349" width="125" height="0" data-car-glyph-fill/></clipPath></defs>'+
    '<text x="854" y="334" text-anchor="middle" font-size="105" font-weight="bold" fill="#e3bd94" stroke="#9ebfcb" stroke-width="3" paint-order="stroke">车</text>'+
    '<text x="854" y="334" text-anchor="middle" font-size="105" font-weight="bold" fill="#d68b8c" clip-path="url(#car-glyph)">车</text>';
  const floor=r(0,0,1000,500,0,'#e8c4ac')+p('M0 222h1000v278H0Z','#e8c6a5')+
   rep(7,j=>l('M0 '+(228+j*43)+'H1000','#e0b398',3))+rep(11,j=>l('M'+(j*103)+' 223l'+(j-5)*73+' 277','#e2b79b',3.5));
  const chassis='<g data-car-base>'+p('M353 260q5-15 24-29l65-24 171-24 56 27 21 61-75 22-183 42-63-37Z','#d7966c')+
   p('M378 247 633 195l36 28-251 65Z','#efb786')+p('M421 265l63-12 11-25-64 14Z','#b38370')+
   e(507,229,12,7,'#b38573')+e(571,214,12,7,'#b38573')+p('M617 198l15-13 39 24-19 13Z','#c98e6f')+
   l('M405 309l32 9m199-24 37 6m-282-42-18 5m239-39 19-6','#b48476',8)+'</g>';
  const toy=a(166,265,1.18,e(1,1,45,40,'#c8a183')+e(31,-25,29,28,'#dfaf96')+e(18,-22,21,23,'#e9b7b1')+
   l('M55-18v28q0 17 13 7','#cb9e9b',11)+e(40,-29,4,5,'#867581')+e(-20,31,19,17,'#93afca')+e(31,28,19,17,'#93afca'));
  const pig=a(884,169,.85,e(0,11,57,30,'#dbadb4')+e(-39,-8,33,29,'#dfadb6')+p('M-66-20-69-50-48-32m14 0 17-24 4 28Z','#daa4b0')+e(-67,1,18,13,'#e9bcc2')+e(-45,-10,3,4,'#8e7581')+
   l('M48 2q29-19 22-33-5-10-17 3','#ce9bae',4));
  const tray=r(181,390,639,78,23,'#dfab75')+r(178,381,645,80,23,'#f5d49a')+r(207,393,588,54,14,'#ebbc87');
  return svg('workshop',floor+e(519,312,324,105,'#dfaaae')+e(519,309,301,91,'#ecc2c0')+e(519,309,249,72,'none')+
    '<ellipse cx="519" cy="309" rx="253" ry="70" fill="none" stroke="#f5dbce" stroke-width="7"/>'+e(521,308,79,24,'#f4d9c9')+
    l('M215 211v-100h137v100','#d59a8b',13)+rep(8,i=>l('M'+(222+i*17)+' 107v8','#ecd0b5',9))+toy+pig+a(730,152,1.1,star('#cda8c4'))+tray+glyph+
    '<g data-car-build-car>'+chassis+pieces.map((q,i)=>a(q.tx,q.ty,1,part(q.type,true),'data-car-outline="'+i+'" style="display:none"')).join('')+
    pieces.map((q,i)=>a(q.x,q.y,1,part(q.type),'data-car-part="'+i+'"')).join('')+'</g><g data-car-assembly-fx></g>');
 }
 function toyCar(kind='taxi',wheel=true){
  const body=kind==='taxi'?'#e9bf71':kind==='police'?'#9eb5cc':'#d58480';
  const light=kind==='taxi'?'#f3d899':kind==='police'?'#cee0e5':'#e7a19c';
  return (wheel?a(-78,24,.84,part('wheel'))+a(76,24,.84,part('wheel')):'')+
   p('M-125 21v-28q1-32 47-36l29-51h93l43 50 35 12 17 54-24 15h-230Z',body)+
   p('M-68-45-43-83h40v38Zm78 0v-38h30l34 39Z','#9cc7d4')+
   l('M5-35v67m-116-12h222',light,5)+e(-106,1,15,8,'#fff0ba')+e(113,-2,14,8,'#fff0ba')+
   (kind==='taxi'?r(-23,-106,54,16,6,'#e4bd7a')+rep(7,i=>r(-53+i*15,-22+((i%2)*7),11,7,2,'#888798'))+
    e(-56,-61,4,6,'#697f96')+e(-26,-64,4,6,'#697f96')+l('M-53-53q10 6 20-1','#798ca3',2):'');
 }
 function giraffe(hide=false,dizzy=false){
  const neck=l('M-8 66q-13-35-8-68', '#e8ae79',31);
  const body=hide?'':e(-5,78,37,18,'#e7b580')+
   l('M-26 84v28m45-28v28','#d7a57e',8)+e(-17,76,8,5,'#cb9274')+e(10,82,7,4,'#ca9377');
  return body+neck+l('M-15 16q13 8 23 4','#e0a2b1',12)+p('M-22 27q-9 24 4 29l11-23Z','#df9bac')+
   e(-10,-9,36,26,'#e6b482')+e(-58,-12,20,15,'#efc193')+e(22,-20,18,15,'#ddac84')+
   l('M-21-30-29-54m24 25 4-23','#b58d78',6)+e(-30,-55,7,6,'#b28b7f')+e(0,-53,7,6,'#b28b7f')+
   e(-22,-13,13,12,'#e5d3ab')+e(5,-13,13,12,'#e5d3ab')+l('M-10-13H-6','#9b8e7e',3)+
   e(-22,-14,4,5,'#7e7480')+e(5,-14,4,5,'#7e7480')+l('M-53-7q9 9 17 1','#b78c7f',2)+
   (dizzy?a(46,-51,.58,star('#efd289'))+a(-57,-65,.55,star('#f0d389')):'');
 }
 function recognize(n){
  const ground=e(616,386,347,70,'#a9ccd5')+e(676,400,282,27,'#acc8c7');
  const v=a(n?684:518,337,n?1.17:1.44,'<g class="'+(n>=3?'car-taxi-wiggle':'car-taxi-bob')+'">'+toyCar()+'</g>');
  const g=n>=2?a(n===2?661:684,n>=3?259:280,1.16,'<g class="'+(n===4?'car-giraffe-dizzy':'')+'">'+giraffe(true,n===4)+'</g>'):
   n===1?a(827,289,.91,giraffe()):'';
  return svg('taxi',r(0,0,1000,500,0,'#bbdce6')+ground+v+g);
 }
 function reading(i,ok){
  const s=i+Number(ok),roof=s>=3;
  const backdrop=r(0,0,1000,500,0,'#e7bcad')+r(0,351,1000,149,0,'#dfb7ad')+
   l('M0 119h1000m-1000 28h1000','#d39da4',8)+
   rep(6,j=>r(98+j*163,102,99,12,4,'#ddb09c'))+e(518,392,299,72,'#caa8b2')+e(519,378,279,58,'#efdfd3')+e(521,365,199,37,'#aad0d5')+
   a(170,261,1,r(-77,-63,155,115,14,'#b98993')+r(-68,-54,130,65,11,'#b6d7d5')+rep(7,j=>r(-69+j*19,23,14,9,3,'#efc5b5')))+
   a(832,253,1,r(-92,-94,184,189,19,'#dfbd93')+rep(10,j=>a(Math.cos(j*.628)*50,Math.sin(j*.628)*49,.75,star('#c7a1a8')))+e(0,0,40,40,'#d7b1a6')+e(0,0,17,17,'#baa4bf'));
  const arms=[295,511,725].map((x,j)=>a(x,133,1,'<g class="'+(ok&&(j===i||i===0)?'car-arm-lower':'')+'">'+
   l('M0 0q-9 9 1 18q10 9 0 18q-9 9 1 18','#b48591',5)+r(-12,55,24,15,5,'#e3b3a0')+
   l('M-8 67q-19 13 0 22m17-22q19 13 0 22','#bb938f',7)+'</g>')).join('');
  const chassis=a(521,348,1,l('M-121 21l51-41 138 1 52 38-61 27H-61Z','#82adbd',10));
  const shell=s>=1?a(521,325,1.08,toyCar('police',s>=2)):'';
  return svg('factory',backdrop+arms+chassis+shell+(roof?e(520,215,17,9,'#91a8c6')+e(520,205,13,15,'#df95a4')+
   '<g class="car-light">'+p('M413 325 154 304 146 357Z','#fff1bea0')+a(520,190,2,star('#f3bcc4'))+'</g>':'')+
   rep(3,j=>'<text x="'+(829+j*36)+'" y="111" fill="#e2a0b7" font-size="24">♥</text>'));
 }
 function prize(i){
   if(i===0)return l('M-41-35h85m-42 0v20','#e7c58b',7)+p('M-19 6-76-6-70-22-61-14-25-4Z','#99b9d4')+e(7,1,36,19,'#8db5d4')+
    e(24,-3,14,10,'#c5dae1')+l('M-17 19v10h53v-11','#8fa7c4',5);
   if(i===1)return e(0,25,28,29,'#dcb174')+e(0,23,17,18,'#ead2a1')+e(-21,-45,12,12,'#d8aa75')+e(20,-45,12,12,'#d8aa75')+e(0,-23,29,26,'#dfb57c')+
    e(-9,-26,3,4,'#897481')+e(9,-26,3,4,'#897481')+e(0,-14,11,8,'#edcf9d')+e(0,-17,3,3,'#957989');
   return a(0,-2,.53,toyCar('toy'))+l('M19-44l10-22','#aa8b91',3)+e(29,-67,4,4,'#cab398');
 }
 function quiz(round,ok,leaving){
  const trees=rep(8,j=>a(49+j*143,316+(j%3)*7,.6,e(0,-38,46,42,j%2?'#a8c69d':'#b7cb95')+l('M0-29V40','#ada184',7)));
  const tent=a(244,274,.83,p('M-100 5 0-67 108 5Z','#9eb8d6')+p('M0-67 22-73 56-29 41 5H0Z','#dae2e7')+
   p('M-100 7h208v59h-208Z','#a7bacf')+rep(5,j=>r(-90+j*39,8,14,55,4,'#d7ddeb')));
  const bot=a(547,313,1.08,l('M-79-4q-51 3-69-31m226 31q38-4 62-35','#e4e3d7',18)+e(-144,-30,15,15,'#8eaecb')+e(134,-29,15,15,'#8eaecb')+
   r(-79,-15,167,91,21,'#a8c393')+r(-51,6,117,59,14,'#8dafb9')+
   a(-23,32,.31,prize(2))+a(11,40,.33,prize(1))+a(42,34,.33,prize(0))+
   e(-43,81,27,13,'#94b3cd')+e(45,81,28,13,'#94b3cd')+
   r(-65,-126,130,109,20,'#e2c78b')+r(-74,-127,148,20,7,'#91acc9')+
   l('M0-121q26-25 47-17t25-16','#cdaa7e',6)+e(74,-158,8,8,'#efd18d')+
   e(-24,-83,20,19,'#d9ab7f')+e(25,-83,20,19,'#d9ab7f')+e(-24,-83,11,11,'#708ba7')+e(25,-83,11,11,'#708ba7')+
   r(-28,-54,57,ok?21:12,6,'#c58e79'));
  const award=ok&&!leaving?a(303,233,1.11,'<g class="car-toy-reward" data-car-prize="'+round+'">'+a(0,1,4.5,star('#f6dc98'))+prize(round)+'</g>'):'';
  return svg('robot',r(0,0,1000,500,0,'#bddce7')+a(684,115,.67,cloud('#e8efec'))+
   p('M0 321q145-100 352-54 126-59 306-14 176-68 342 8v239H0Z','#bfcca2')+
   trees+tent+p('M0 372 1000 349v151H0Z','#e0bf9b')+bot+award);
 }
 function writing(){
  return svg('write',r(0,0,1000,500,0,'#cbc7e3')+e(85,442,177,64,'#b8b7d7')+e(889,449,203,61,'#b1bdd8')+
   [110,198,876,942].map((x,i)=>a(x,427-i%2*9,.86,p('M-24-19h48l-8 43h-33Z','#90aac6')+e(0,-18,23,9,'#a0b7ce')+
    l('M0-20q-3-61-17-75m17 75q19-33 29-45','#9cbda9',7)+a(-18,-87,.53,star('#e4ce8b')))).join(''));
 }
 function boardPassenger(){
  const kid=e(0,2,13,18,'#8aacc3')+e(0,-24,15,16,'#ddae8e')+p('M-15-29-27-48-9-44-4-57 8-44 24-54 27-37 13-26Z','#8cabc9')+
   r(-13,-30,28,12,5,'#926f7c')+e(-5,-24,4,4,'#edbf8e')+e(7,-24,4,4,'#edbf8e')+
   l('M-7 14-10 35m17-21 5 22','#a8a3b9',5);
  return a(716,297,1,'<g class="car-passenger">'+kid+'</g>');
 }
 return {svg,fit,intro,part,board,recognize,reading,quiz,writing,boardPassenger};
})();
