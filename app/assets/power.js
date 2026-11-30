/* EP35 original SVG drawings: gym, trampoline, cat at the lake and ice cream stall. */
const PowerArt=(()=>{
 'use strict';
 const {a,e,r,p,l,rep,star,svg:old,blueDog,cloud}=TwoArt;
 const svg=(name,parts)=>old('power-'+name,parts).replace('class="two-picture ','class="power-picture ');
 function intro(){
  return svg('intro',r(0,0,1000,500,0,'#a8c6e4')+e(500,363,228,29,'#8fb2d4')+a(503,197,1.1,'<g class="two-dog-peek">'+blueDog()+'</g>')+
   r(351,179,309,186,24,'#d8ae89')+r(345,170,310,184,23,'#ffdfa9')+
   '<rect x="362" y="185" width="276" height="153" rx="12" fill="none" stroke="#dbaa87" stroke-width="3" stroke-dasharray="8 6"/>'+
   '<text x="502" y="296" text-anchor="middle" font-size="117" fill="#3f5e69">力</text>');
 }
 function weight(blue){
  const dark=blue?'#639fb9':'#7f9e6d', light=blue?'#92cada':'#b8cb83';
  return l('M-32 0h64','#89999c',12)+[[-31,''],[31,'']].map(([x])=>a(x,0,1,r(-11,-25,22,50,8,dark)+r(-10,-19,20,37,6,light)+r(-9,-16,17,9,4,'#d9e7c895'))).join('');
 }
 function athlete(round,amount,happy=false,beat=false){
  const move=42*amount,armX=-67-20*amount;
  const cloth='#e38b62', skin='#eab077',hair='#a97158';
  const body=l('M-31 19l-12 55-33 13M24 18l24 56 30 4','#9b90ad',15)+l('M-73 85h-20m153-7h22','#75a3aa',12)+
   r(-41,-61,89,90,27,cloth)+r(-38,12,81,12,4,'#f9d189')+
   l('M-34-27Q-49-18 '+armX+' '+(-19-move)+'M43-34q21-35 42-8L69-25',skin,18)+l('M53-11l14-14m-17-12 17-3','#eddfdc',8)+
   r(-40,-145,80,91,26,skin)+p('M-43-113q-7-50 40-47h12q27 6 32 37l-18-15-12 6-17-6-13 11Z',hair)+
   r(-40,-119,78,13,6,'#a79ec3')+r(-23,-120,40,12,4,'#f3dc8e')+
   e(-14,-91,4,6,'#67596d')+e(15,-91,4,6,'#67596d')+
   (happy?l('M-9-74q9 13 20 0','#8a5c60',3):l('M-11-73q10-8 20 0','#8a5c60',3))+
   a(armX,-28-move,round?1.21:1,weight(round===1));
  return '<g class="'+(beat?'power-athlete-beat':'')+'">'+body+'</g>';
 }
 function gym(){
  const window=a(374,190,1,r(-270,-115,543,231,14,'#899fc7')+r(-254,-98,510,186,8,'#a1c9df')+
   rep(11,i=>r(-241+i*45,63-(i*19)%89,35,30+(i*19)%89,3,i%2?'#8faec9':'#90b2c9'))+
   l('M-73-98V87m157-185V87M-252-8h505','#c6d5e4',7));
  const floor=p('M0 329H1000V500H0Z','#dcaec5')+l('M0 382h1000M0 456h1000','#e7bfd1',4);
  const mat=a(498,405,1,p('M-219 12q-20-10 7-43l58-26h299l57 30q17 38-7 47Z','#a1a0ce')+
   rep(10,i=>l('M'+(-190+i*37)+' 12l42-60','#bab5da',5)));
  const rack=a(131,348,1,r(-71,-35,143,77,18,'#cfa2ad')+l('M-56 28V-54m110 82V-54M-65-23H66','#c89983',8)+
   a(-38,-40,.52,weight(false))+a(33,-40,.51,weight(true))+e(-39,54,38,11,'#d8a7c1')+e(-39,48,37,9,'#92b4cb')+e(-39,41,35,9,'#b3c58d')+
   r(53,30,21,36,7,'#ead097'));
  return svg('gym',r(0,0,1000,500,0,'#bac0db')+r(0,257,1000,84,0,'#c6b9d7')+window+floor+mat+rack+
   r(784,106,103,273,33,'#d899b6')+r(813,118,46,245,21,'#819fbe')+
   rep(8,i=>l('M789 '+(119+i*30)+'l18 15m56-14 18 15','#e4acc9',3))+
   '<g data-power-tank transform="translate(836 346)"></g><g data-power-athlete transform="translate(493 323)"></g><g data-power-fx></g>');
 }
 const tank=(n,c)=>rep(n,i=>r(-19,-12-i*20,38,15,6,c)+e(0,-10-i*20,16,4,'#f1ead4aa'));
 const glyph=()=>'<text class="power-glyph" x="585" y="251" text-anchor="middle" font-size="128" font-weight="bold" stroke="#eef1c5" stroke-width="4" paint-order="stroke" fill="#97b67d">力</text>';
 function recognize(n){
  const ant=()=>e(-18,0,11,7,'#776d8c')+e(-4,-1,9,7,'#6c6683')+e(7,-4,7,6,'#7f7492')+
   l('M-14 3l-9 9m19-10-4 11m8-14 4 8M8-6l6-7','#6d6386',2.5);
  const tramp=a(691,345,1,l('M-96 3l-13 42m205-42 13 42','#798eb5',10)+e(0,2,115,22,'#7897bd')+
   e(0,-3,115,22,'#9cbbd5')+a(0,-3,.92,star('#efd498')));
  const tree=a(826,224,1,l('M0 20v144m0-116-41-28m39 47 46-37','#b1a17b',14)+
   e(-31,-8,73,37,'#a3bea0')+e(26,-13,77,31,'#a9c6a0')+e(0,-36,64,36,'#b4cba7'));
  const person=n<=1?a(n?681:510,n?306:300,n?.81:1.15,athlete(0,n?.86:.26,true,true)):
   n===2?a(681,255,.70,'<g class="power-bounce">'+athlete(0,.06,true)+'</g>'):
   a(719,371,.67,'<g transform="rotate(75)">'+athlete(0,0,false)+'</g>');
  return svg('know',r(0,0,1000,500,0,'#cbdfe8')+e(636,381,362,60,'#b1d0dc')+
   (n<=1?a(n?681:510,n?375:389,n?.70:1,e(0,0,148,25,'#a8aecf')):tree+tramp)+
   (n>=4?rep(6,i=>a(590+i*37,415+i%2*5,.77,'<g class="power-ant-walk">'+ant()+'</g>')):'')+person+
   (n===3?a(756,248,.79,star('#f1d185'))+a(794,276,.51,star('#f8dc91')):''));
 }
 function cat(strain=false){
  return l('M-22 37q-30 4-31-29 2-13 11-16','#d69b75',9)+e(1,15,28,32,'#e8c785')+
   p('M-21 22h43l-1 21H-20Z','#9a9bc3')+e(-14,43,15,8,'#ecb287')+e(19,43,14,8,'#ecb287')+
   p('M-33-48-33-84-12-64m26 3 23-25 5 34Z','#df9f78')+e(1,-43,39,32,'#e9a77c')+
   p('M-28-70v21l13-9m35 0 13 8-2-25Z','#e8c3a5')+e(4,-32,23,17,'#f1dac3')+
   l('M-11-69 0-58m-4-13 9 11m27-1-14 5m-48 9 12 6','#bf8b76',3.6)+
   (strain?l('M-14-42l10-3m13 0 11 3','#66828b',3):e(-10,-44,4,5,'#6199a5')+e(17,-44,4,5,'#6199a5'))+
   e(6,-32,3.5,2.5,'#a77676')+(strain?e(7,-22,6,5,'#996d70'):l('M1-24q6 5 12 0','#9d716b',2))+
   l('M19 9q12-16 28-21','#e7a87a',9);
 }
 function fish(){
  return p('M-54 0-89-31l-1 48 39-8Q-7 39 54 13 83-3 60-22 11-47-47-10Z','#8cc6dc')+
   p('M-3-19 4-44l20 20m-39 41 31 15 12-17Z','#77aec9')+
   l('M31-13l11 12m-1-12L31-1','#607c9d',3)+l('M9-15q-19 15-12 29m-23-19 7 8m-22-7 8 8','#b6d7df',2.8);
 }
 function chest(){
  return r(-40,-14,89,54,10,'#b89878')+p('M-43-13-37-44l73-13 17 38Z','#d5a079')+
   l('M-37-19l77-16m-58 18 3 50m37-55 5 54','#e7c48f',5)+r(-8,9,17,19,4,'#d9b87c')+
   e(-8,-40,15,14,'#cd9d80')+e(-20,-50,6,6,'#cd9d80')+e(6,-51,6,6,'#cd9d80')+
   e(-9,-37,8,6,'#ead0a8')+e(-12,-42,2,2,'#876e6b')+e(-3,-42,2,2,'#876e6b')+
   e(28,-26,9,7,'#9eb6cb')+e(-31,-23,8,5,'#b9c18a');
 }
 function reading(i,ok){
  const hills=p('M0 225V120q94-61 167 35 68-62 123 32 94-98 179-18 91-64 171 14 108-86 190-32 101-35 170 31v71Z','#e1b47f')+
   p('M0 227q100-55 198-5 94-35 199 5 117-43 233-1 124-46 370-11v55H0Z','#b4c690');
  const trees=rep(3,j=>a(79+j*63,239-j*9,1,e(0,31,23,10,'#a8c7b4')+l('M0-34v63','#9d9c82',6)+p('M0-95-30 7h59Z',j%2?'#85b7ad':'#94bdb0')));
  const water=r(0,250,1000,250,0,'#a1cddd')+rep(25,j=>l('M'+((j*103)%1000)+' '+(258+j*9)+'q28-7 58 0','#bbdde3',3));
  const dock=p('M0 347l406-20 57 42L0 436Z','#e0bc91')+l('M88 418v58m250-92v68','#ac987f',15)+
   rep(12,j=>l('M'+(15+j*38)+' '+(354-j*2)+'l26 61','#c19b7d',4));
  const bend=ok?70:36, rod=l('M328 319q89-'+bend+' 128-64 24 2 41 22','#a08876',5)+l('M498 277q'+(ok?'28 9 20 43':'8 50 19 76'),'#e9e6d5',2.2);
  const character=i===2&&ok?a(325,372,.87,'<g transform="rotate(71)">'+cat(true)+'</g>'):a(320,328,.9,'<g class="'+(ok?'power-cat-pull':'')+'">'+cat(ok)+'</g>');
  return svg('lake',r(0,0,1000,500,0,'#bedce9')+a(520,105,.78,cloud('#f0eeea'))+a(739,142,.61,cloud('#e9edf0'))+
   hills+water+trees+dock+e(114,413,17,8,'#ad947e')+r(101,394,24,22,4,'#be9e77')+character+rod+
   ((i>=2||i===1&&ok)?a(206,355,.80,chest()):'')+(i===2&&ok?a(427,379,.85,'<g class="power-fish-drop">'+fish()+'</g>'):'')+
   ((i===0&&ok)?a(540,328,.71,star('#fff0ba')):'')+
   rep(3,j=>'<text x="'+(832+j*36)+'" y="111" fill="#e6a1b9" font-size="25">♥</text>'));
 }
 function rabbit(){
  return l('M-31 3q-23 8-33-9m95 9 28-15','#e1c3d1',17)+
   e(-63,-7,9,9,'#f4e7de')+e(63,-12,10,10,'#f4e7de')+e(-70,-16,9,14,'#88b3cb')+
   e(0,14,49,40,'#dfacc8')+p('M-48-3H44l-9 32H-35Z','#9ab7d1')+r(-22,12,51,41,12,'#cf98bb')+
   e(-26,-69,13,36,'#dca9c3')+e(17,-70,13,38,'#dca9c3')+e(-25,-71,6,26,'#edc4d5')+e(18,-72,6,26,'#edc4d5')+
   e(0,-33,46,39,'#e9bad2')+p('M-40-55Q-14-83 34-62L43-39Q9-41-10-60Z','#d295b7')+
   p('M-45-61-21-115 13-69Z','#e8b185')+l('M-39-72l30-14m-20 3 21 8','#bd9277',2.6)+
   e(-15,-30,3.9,5,'#726784')+e(15,-30,3.9,5,'#726784')+e(0,-21,11,8,'#f1d5d8')+l('M-5-19q6 6 11-1','#a27a90',2);
 }
 function quiz(round,correct,leaving){
  const colors=['#f1d095','#e4a9b9','#c39a83','#a1c5db'];
  const count=round+(correct?1:0), balls=[[484,371],[522,367],[555,374],[519,347]];
  const kiosk=r(193,193,621,234,27,'#a3bdd6')+r(211,206,586,130,25,'#d5eadf')+
   l('M218 188v161m583-161v161','#7ea5c5',16)+r(159,138,693,48,16,'#e8b977')+
   rep(12,j=>r(161+j*57,140,58,52,11,j%2?'#efd093':'#dc9e9b'))+
   r(172,357,663,51,17,'#92b1cd')+r(172,349,663,21,11,'#e7c4a2')+rep(11,j=>r(190+j*57,373,19,47,7,'#afc3d5'))+
   e(282,427,37,34,'#7a94b5')+e(282,427,20,18,'#aec7d6')+e(704,427,37,34,'#7a94b5')+e(704,427,20,18,'#aec7d6');
  const tubs=['#e4a9b9','#a1c5db','#c39a83','#f1d095'].map((color,j)=>a(256+j*47,353,.9,e(0,4,22,9,'#7a98b3')+e(0,1,20,6,color))).join('');
  const dish=e(520,389,77,16,'#83a7ab')+p('M451 382Q463 434 520 426Q577 433 588 381Z','#a7c3a2');
  const filling=balls.slice(0,count).map(([x,y],j)=>a(x,y,1,'<g class="'+(correct&&j===count-1?'power-scoop-in':'')+'" data-power-scoop="'+j+'">'+e(0,0,25,21,colors[j])+e(-6,-6,16,8,'#f2e1d29c')+'</g>')).join('');
  const tools=a(675,348,1,e(0,3,30,10,'#a1bbc4')+e(0,-1,25,11,'#dde4d9')+e(-6,-5,7,7,'#c98a9a')+e(7,-1,7,7,'#d397a5')+
   r(46,-35,22,43,8,'#b5cdda')+p('M48-31l6-19 13 17Z','#9ab9ce')+r(80,-27,15,36,6,'#dab3ca'));
  const garnish=leaving?a(520,338,1,'<g class="power-scoop-in" data-power-garnish>'+p('M-32 15Q-22 1-17-4 0 4-3-21q21 3 18 22 5 1 20 16Z','#f6e8cf')+
   e(-2,-18,10,10,'#d78498')+p('M3-23q9-11 21-7L9-20Z','#9bae82')+a(18,11,.35,star('#e7b56f'))+'</g>'):'';
  const back=r(0,0,1000,500,0,'#cadae6')+p('M0 310q117-104 236-40 179-103 330-11 214-62 434-6v247H0Z','#b2c9ab')+
   rep(3,j=>a(93+(j%2)*32,229+j*24,1,l('M0 0q14 21 40 117','#ad9aa4',2)+e(0,0,16,20,['#e0a4b3','#dfbc86','#a7bad3'][j])));
  return svg('stall',back+kiosk+a(561+(round%2)*27,302,1,'<g class="'+(correct?'power-rabbit-scoop':'')+'">'+rabbit()+'</g>')+tubs+tools+dish+filling+garnish);
 }
 return {svg,intro,gym,athlete,tank,glyph,recognize,reading,quiz};
})();
