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
 return {svg,intro,gym,athlete,tank,glyph,recognize};
})();
