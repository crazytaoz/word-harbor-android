'use strict';
const StoneLesson=(()=>{
 const w=(word,pinyin,id)=>({word,pinyin,sound:'stone-'+id});
 const shi=w('石','shí','shi'),fall=w('落石','luò shí','fall'),rock=w('石头','shí tou','rock');
 return {data:{id:9,han:'石',sound:shi.sound,guide:'stone-guide',win:'stone-win',activity:'敲下石块，帮小蚂蚁搭出石字',
  words:[shi,fall,rock],readWords:[shi,rock,w('石材','shí cái','material')],sentence:'我们要当心落石。',
  knowSounds:[shi.sound,fall.sound,rock.sound,'stone-sentence'],
  quiz:[['♫',shi.sound,'山云石雨'],['♫',shi.sound,'雨火石云'],['落？',fall.sound,'雨石火风'],['？头',rock.sound,'风雨石田']].map(([prompt,sound,choices])=>({prompt,sound,choices:choices.split('')})),
  strokes:[[[101,89],[145,85],[192,79],[241,72]],[[164,91],[150,127],[125,162],[94,195],[51,225]],[[140,164],[144,193],[148,221],[151,241]],[[144,165],[182,158],[219,151],[245,156],[241,184],[235,216]],[[151,232],[177,228],[206,224],[237,220]]],
  strokeNames:['横','撇','竖','横折','横']}};
})();
const StoneArt=(()=>{
 const s=(cls,body)=>'<div class="stone-art stone-'+cls+'" aria-hidden="true"><svg viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">'+body+'</svg></div>';
 const r=(x,y,w,h,rx,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
 const e=(x,y,rx,ry,f)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
 const p=(d,f)=>'<path d="'+d+'" fill="'+f+'"/>';
 const l=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const a=(x,y,k,v)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+v+'</g>';
 const n=(v,f)=>Array.from({length:v},(_,i)=>f(i)).join('');
 const leaf=(x,y,k,deg)=>'<g transform="translate('+x+' '+y+') rotate('+deg+') scale('+k+')">'+p('M0 0Q35-69 116-62 116-4 0 0Z','#237e5d')+p('M0 0Q51-4 112-58 73-36 0 0Z','#51ae6a')+'</g>';
 function field(){
  return r(0,0,1000,500,0,'#c7ebf7')+
   p('M140 289l50-122 65 21 17-92 59 25 78-106 72 26 38-41h419l-95 165-103 40-28 107Z','#86c7e9')+
   l('M631 359Q451 230 389 145C341 70 381 17 422 19c87 4 22 107-19 57 M588 307Q497 240 505 143c15-67 120-47 77 19-17 19-49 14-50-14','#339ece',22)+
   l('M635 350Q567 221 654 126c47-49 73 32 30 39','#5cbdeb',17)+
   [[88,254,1.9,-4],[91,219,1.8,184],[129,150,1.7,-56],[502,189,1.3,-4],[672,155,1.4,-61],[747,238,1.2,-28]].map(v=>leaf(...v)).join('')+
   p('M0 372Q62 250 161 310 227 215 322 297 419 212 515 298 687 233 1000 315v185H0Z','#7abd83')+
   p('M0 359Q261 347 456 328 758 307 1000 323v177H0Z','#c4edab')+
   p('M0 439Q333 391 614 423t386-1v78H0Z','#b2e59b')+
   n(12,i=>l('M'+(21+i*80)+' '+(420+(i%3)*22)+'q-4-10-10-13m10 13q0-12 5-15m-4 15q7-10 12-10','#8abf82',3));
 }
 const rockFace=(i)=>[
  'M-172 115l-25-47 15-88 65-66 61-43 99-26 56 10 54 74 31 88 8 56-23 42Z',
  'M-172 115l-25-47 15-88 65-66 67-52 48 53 72 14 55-16 29 20 34 107 4 33-23 42Z',
  'M-172 115l-25-47 17-46 85-24 64-29 86-47 53 15 46-17 32 36 6 90-23 69Z',
  'M-163 115l-35-43 38-64 70-12 84-37 60-10 77-37 40 14-29 86 31 103Z'][i];
 function boulder(i){
  if(i>=4)return '';
  return p(rockFace(i),'url(#stone-boulder)')+p('M-174 75l29-21 62 12 41 22 74-21 54 8 73-29 14 69h-345Z','#79816a')+
   l('M-163 58l41 5 41-21 46 3 21-24 M6 94l51-22 8-29','#827b66',2)+
   (i===1?a(-35,-91,.64,bird()):'');
 }
 function block(w,h){
  return p('M0 8L10 0H'+(w-12)+'l12 10v'+(h-17)+'l-10 7H8L0 '+(h-7)+'Z','url(#stone-block)')+
   p('M0 8l13 6v'+(h-14)+'H8L0 '+(h-7)+'Z','#7c7568')+
   l('M'+(w*.25)+' 9l21 8 4 11 22 8M'+(w*.7)+' '+(h-9)+'l13-8 22 2','#8f8878',2);
 }
 const defs='<defs><linearGradient id="stone-boulder" x2=".77" y2="1"><stop stop-color="#d6c9a7"/><stop offset="1" stop-color="#8e967c"/></linearGradient><linearGradient id="stone-block" x2=".7" y2="1"><stop stop-color="#e0d2b7"/><stop offset="1" stop-color="#b1a38c"/></linearGradient></defs>';
 function shape(i,door=false){
  return e(178,336,180,13,'#6a76512e')+
   (i>=1?a(112,229,1,block(53,99))+a(157,277,1,block(137,51)):'')+
   (i>=2?a(245,181,1,block(49,109))+a(112,170,1,block(182,46)):'')+
   (door&&i>=2?r(165,216,80,65,2,'#d78945')+n(5,j=>l('M'+(175+13*j)+' 219v57','#a65f3a',2))+e(207,252,11,8,'#f2a574')+e(204,253,1.6,2,'#ac6456')+e(211,253,1.6,2,'#ac6456'):'')+
   (i>=3?'<g transform="translate(113 138) skewX(-17)">'+block(57,187)+'</g>':'')+
   (i>=4?a(26,79,1,block(292,61)):'');
 }
 function ant(){
  return l('M-10-10l-11-8m18 19-12 14m22-13 9 14M-5-26l-6-12m17 12 4-14','#8e542d',2)+e(-11,-37,3,3,'#b17f4b')+e(10,-39,3,3,'#b17f4b')+e(0,1,16,8,'#ba6b29')+e(3,-17,14,15,'#edab51')+e(0,-19,4,5,'#fff5d5')+e(8,-19,4,5,'#fff5d5')+e(1,-19,1.5,2,'#3c4447')+e(9,-19,1.5,2,'#3c4447')+l('M1-11q5 4 9-1','#844522',1.8);
 }
 function bird(){
  return p('M8-9l43 5-19 16-23-8Z','#327cd4')+e(0,0,31,16,'#3a96dc')+e(-16,-19,18,17,'#5aabec')+p('M-25-25l-26 2 17 16 13-7Z','#f4bd6d')+e(-18,-24,5,6,'#fff')+e(-19,-24,2.4,3,'#374551')+e(6,0,20,8,'#2c78c2')+l('M-7 12l-4 10h12m8-11 0 11h10','#dd9555',3);
 }
 function truck(loaded){
  return e(0,31,175,15,'#727b5133')+r(-160,-22,311,40,9,'#e64e39')+r(-148,-66,120,56,12,'#f7634e')+r(-107,-98,78,66,8,'#f65440')+
   p('M-96-90h55v47h-66Z','#b8e3f2')+a(-63,-48,.68,ant())+
   l('M-165 8h32m-25-55h17m-23 12h17M-8-27v-75q0-15 17-14','#dadff2',7)+
   p('M16-91l135 11-11 58H26Z','#7971ab')+p('M30-78l106 10-7 36H42Z','#9a8bc8')+l('M14-93l136 11 14 11','#ffd56b',8)+
   (loaded?n(6,i=>a(32+i*19,-99+i%2*4,.7,p('M-16 12l6-14 14-7 13 15-1 6Z','#d4c7a6'))):'')+
   e(84,-51,12,8,'#f6d569')+e(81,-59,3,8,'#f6d569')+e(88,-59,3,8,'#f6d569')+e(80,-51,1.3,1.8,'#6e5779')+e(88,-51,1.3,1.8,'#6e5779')+
   n(3,i=>'<g class="stone-tire">'+e([-111,43,114][i],24,24,24,'#716255')+e([-111,43,114][i],24,11,11,'#94bcc5')+e([-111,43,114][i],24,5,5,'#547884')+'</g>');
 }
 const hammer=()=>r(-2,-8,126,17,7,'#c4813b')+r(87,-10,16,21,3,'#e6b458')+
   '<rect x="-32" y="-35" width="56" height="70" rx="13" fill="#6c94b3"/>'+e(-4,-31,28,12,'#526e90')+p('M-25-23q10 7 12 6v45q-9-2-12-9Z','#87abc3');
 function learn(i,busy){
  return s('learn',defs+field()+a(724,226,.92,boulder(i))+
    shape(i)+a(528,351,1.05,ant())+
    (i===4?'<text x="220" y="278" text-anchor="middle" fill="#fff9e0" stroke="#fb9673" stroke-width="3" font-size="190" font-weight="800" class="stone-glyph">石</text>':'')+
    (i<4?'<g class="'+(busy?'stone-delivery':'')+'">'+a(694,430,.91,truck(busy))+'</g>':'')+
    (i<4?'<g class="'+(busy?'stone-hit':'')+'">'+a(750,181,.94,hammer())+'</g>':'')+
    (busy?'<g class="stone-dust">'+n(9,j=>e(614+(j%4)*39,171+Math.floor(j/4)*34,22+j%4*3,16+j%3*3,'#fff4d0'))+
      n(8,j=>a(594+j*37,195+j%3*23,.8,j%2?e(0,0,10,14,'#ffc450'):p('M-15 0 0-17 14 0 0 16Z',j%3?'#e57cbd':'#f27766')))+'</g>':''));
 }
 function learner(){
  return e(0,20,25,32,'#f0aa59')+p('M14 29q27 3 35-12-5 24-29 29Z','#ed944a')+
    e(-24,-15,14,10,'#eea458')+e(24,-15,14,10,'#eea458')+p('M-34-18l15 5-7 7Z','#f3c27b')+
    p('M34-18l-15 5 7 7Z','#f3c27b')+p('M-7-28l8-16 7 16Z','#f5c85a')+e(0,-10,28,25,'#ffc86e')+
    e(-10,-13,3,4,'#453c45')+e(10,-13,3,4,'#453c45')+e(-16,-1,7,5,'#ee9888')+e(16,-1,7,5,'#ee9888')+
    l('M-6 1q7 8 13 0','#8c4d2e',2)+e(-13,50,12,6,'#edac68')+e(13,50,12,6,'#edac68');
 }
 function recognition(i){
  const large=i===0, x=large?400:605,y=large?134:170,k=large?1.12:.84;
  const pillar=p('M-102 185l-17-31 13-171 31-23 51 9-19 64-14 145Z','#8d9189')+
   p('M-90 181l19-158 49-18-19 47-13 128Z','#b7b7aa')+p('M-117-25l21-29 270-8 22 17-11 38-79 22-203-8Z','#a5aba0')+
   p('M-102-33l80 8 60-16 87 2 46-19-267 4Z','#d7d9ca')+
   l('M-70 31l13 9-11 38 7 18-14 61M76-9l40-6','#747d79',3)+
   p('M-102-53l38-1-3 15-6 24-19 10-3-18Z','#6eae63')+
   p('M46-58h67l-10 14-33 10-10 11-25-3Z','#82b574');
  const b=i<3?p('M62 164l-10-25 16-45 38-30 47 16 24 61-19 32h-74Z','#a3aaa5')+
    p('M107 67l-42 34-12 37 25-8 11 31 63 8-44-31-10-26 56-30Z','#c6cdca'):
    p('M55 170l-2-82 14-18h98l16 16 12 77-14 12H69Z','#969c93')+
    p('M78 142L69 111l26-21 29 5 16-7 23 25-10 20-9 24-53 3Z','#c7c7ba')+
    l('M63 84l22 4 7 17m65-26-10 19 23 11 4 32','#64766e',3);
  const debris=n(i===2?18:9,j=>a((j*37)%199-72,i===2?112+(j*31)%106:-74+j%3*13,.63,
    p('M-12 1l8-12 14 2 5 14-18 4Z',['#798986','#a6b0a7','#b8c2b9'][j%3])));
  return s('know',r(0,0,1000,500,0,'#a8e1eb')+
    e(x,y+163*k,160*k,24*k,'#639da85e')+a(x,y,k,pillar+b+'<g '+(i===2?'class="stone-fall"':'')+'>'+debris+'</g>')+
    (large?'<text x="450" y="338" text-anchor="middle" fill="#326779" font-size="235" class="stone-outline">石</text>':'')+
    a(x+226*k,y+160*k,.99*k,learner()));
 }
 function pig(carry){
  return e(0,49,45,11,'#aba15063')+e(-24,43,20,10,'#3086ae')+e(26,43,21,10,'#3086ae')+
   e(10,9,38,44,'#248fbd')+p('M-26-14h70l-2 23q-19-8-37 0h-32Z','#f5ede0')+
   e(36,-44,23,29,'#ea9f8c')+e(-37,-48,22,22,'#eca48e')+e(0,-48,48,42,'#ffc1a8')+
   e(-20,-40,10,13,'#fff6ea')+e(-23,-40,5,7,'#40535b')+e(-36,-25,19,14,'#f79d8d')+
   e(-43,-25,2.4,4,'#a65f62')+e(-31,-25,2.4,4,'#a65f62')+
   p('M-33-76q1-35 42-38 35 6 36 34-34 20-78 4Z','#45a7ce')+
   p('M-44-83q26-4 39 8l33 4-5 10q-56-1-67-22Z','#a7dce7')+
   (carry?p('M-82-11l7-21 26-9 34 9-2 31-18 10-38-7Z','#8a8b7b')+e(-31,-2,15,8,'#ffc1a8'):'');
 }
 const cloud=(x,y,k)=>a(x,y,k,e(-24,0,30,19,'#ecfbff')+e(8,-11,37,27,'#f0fcff')+e(28,5,28,20,'#dbf2fa'));
 function read(i,success){
  const count=i+(success?1:0);
  return s('read',defs+r(0,0,1000,500,0,'#ace8ee')+cloud(206,116,1.4)+cloud(538,105,1.2)+cloud(866,94,1.13)+
   p('M0 266q199-59 379-34t621 7v261H0Z','#b8d57e')+
   n(12,j=>a(192+j*51,240+(j%3)*6,1,r(-17,-34,33,54,13,'#eeb269')+e(-6,-10,3,3,'#d49156')+e(7,-9,3,3,'#d49156')))+
   p('M0 369q131-113 458-90t542 48v173H0Z','#ffe197')+
   p('M851 308q18-28 18-91h34q-3 58 16 91Z','#ac744c')+
   a(883,199,1.36,e(-28,3,36,22,'#84bc62')+e(20,-8,37,29,'#95c75e')+e(12,-36,30,23,'#afd676'))+
   a(48,436,1.24,e(0,0,52,43,'#e98348')+e(11,0,33,39,'#b85d39')+e(15,0,25,34,'#83523a'))+
   a(843,454,1.1,p('M-82 21l18-38 34-22 52 11 33 32-19 34H-65Z','#aaa390'))+
   (count?a(125,77,1.22,shape(count+1,true)):'')+
   '<g '+(success?'class="stone-carry"':'')+'>'+a(820,387,1.12,pig(count!==3))+'</g>');
 }
 const routeY=[117,185,305,379];
 const rail=i=>'M-35 250H218C366 250 339 '+routeY[i]+' 482 '+routeY[i]+'H655C819 '+routeY[i]+' 823 250 937 250H1050';
 const trains=(i)=>[
  a(-7,-37,1,p('M-21-9q1 23 37 19l11-13-24 3-7-20Z','#ffd056')+l('M-17-2q18 17 42 0','#eeac35',5)),
  r(-20,-45,15,29,6,'#bc7f51')+r(0,-43,18,31,6,'#cb8e55')+p('M8-20l18-25 7 12Z','#6dbb83'),
  r(-7,-53,18,37,8,'#e6ad58')+e(7,-51,18,13,'#ffcb70')+e(20,-50,12,8,'#ffe7a5')+e(4,-58,2,2,'#443933')+l('M0-57l-4-10m11 7 4-9','#b9864c',3),
  e(-12,-34,16,24,'#ed866e')+e(-11,-37,6,6,'#ffd181')+p('M9-26l9-21 11 10 12-6-4 20-14 6Z','#64b8d6')
 ][i]+r(-31,-21,63,29,6,['#ed9285','#7fc7ae','#90b3df','#ffc768'][i])+l('M-30-18h61','#737ec0',6)+e(-18,10,8,7,'#8268ac')+e(17,10,8,7,'#8268ac');
 const engine=()=>r(-45,-41,88,49,11,'#ef8d8a')+r(-40,-63,47,56,16,'#e79990')+
   l('M17-29l14-31-3-14','#7b6ab8',13)+e(30,-71,9,10,'#f4cb70')+
   e(-22,-45,22,23,'#6bc6d8')+e(-29,-49,5,7,'#fff')+e(-14,-49,5,7,'#fff')+e(-27,-49,2,3,'#3f5965')+e(-12,-49,2,3,'#3f5965')+
   l('M-27-36q6 6 14 0','#3d797f',3)+e(-26,5,15,14,'#876ab7')+e(-26,5,8,7,'#f3d16b')+e(20,8,8,8,'#866ab1');
 function railScene(i,correct,end){
  const cars=engine()+n(end?4:i,j=>a(-78-66*j,0,1,trains(j)))+(!end&&correct?
   '<g transform="translate('+(-78-66*i)+' 0)" visibility="hidden"><set attributeName="visibility" to="visible" begin="1.03s" fill="freeze"/>'+trains(i)+'</g>':'');
  const rails=routeY.map((_,j)=>'<path d="'+rail(j)+'" fill="none" stroke="#dcaa79" stroke-width="31" stroke-dasharray="17 19"/>'+l(rail(j),'#8f72cf',31)+l(rail(j),'#caf098',21)+'<path d="'+rail(j)+'" fill="none" stroke="#ebba85" stroke-width="21" stroke-dasharray="17 19"/>').join('');
  return s('rail',r(0,0,1000,500,0,'#b9dbe5')+p('M0 147l78-66 87 46 78-59 104 70 122-53 83 32 59-42 96 63 139-87 134 50v357H0Z','#9ec5de')+
   p('M0 120q232 16 441-15 259-13 559-10v405H0Z','#c4e691')+
   p('M0 220h235q89-159 241-135 264-29 380 147h144v78H842q-89 126-253 115-201 38-361-153H0Z','#f7cca0')+
   rails+(end?'':n(4,j=>j<i?'':a(602,routeY[j]-3,1,trains(j)+(correct&&j===i?'<set attributeName="visibility" to="hidden" begin="1.03s" fill="freeze"/>':''))))+
   (end||correct?'<g><animateMotion dur="'+(end?'1.65':'2.08')+'s" path="'+(end?'M180 248H945':rail(i).replace('M-35 250H218','M180 250H218'))+'" fill="freeze"/>'+cars+'</g>':a(181,249,1,cars))+
   (end?r(829,108,170,152,8,'#eb897b')+p('M806 112l104-70 94 32v54H806Z','#f4bd52')+
     p('M862 258v-76q0-34 36-34t36 34v76Z','#7669b3')+p('M875 253v-67q0-29 23-29t23 29v67Z','#453972')+r(831,130,165,11,4,'#6abed4'):''));
 }
 return {learn,recognition,read,rail:railScene};
})();
