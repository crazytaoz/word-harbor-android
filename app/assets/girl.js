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
 return {svg,intro,gate,track,runner,flash,kid,recognize};
})();
