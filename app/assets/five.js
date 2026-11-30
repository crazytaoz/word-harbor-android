/* EP34 hand-drawn art. Recognition words intentionally differ from fireworks words. */
const FiveArt=(()=>{
 'use strict';
 const {a,e,r,p,l,rep,star,svg:old,blueDog,cloud}=TwoArt;
 const svg=(key,inside)=>old('five-'+key,inside).replace('class="two-picture ','class="five-picture ');
 const colors=['#f4cfa1','#b8cc95','#7fbcc4','#aea5d4','#e89972'];
 const shapes=['M422 111H724','M569 118 493 230','M387 215H666L625 311','M282 405H782'];
 function intro(){
  return svg('intro',r(0,0,1000,500,0,'#81aada')+e(506,369,228,30,'#6e95c4')+a(507,204,1.1,'<g class="two-dog-peek">'+blueDog()+'</g>')+
   r(353,181,294,185,23,'#d7b579')+r(345,172,304,183,23,'#ffebae')+
   '<rect x="364" y="188" width="267" height="150" rx="13" fill="none" stroke="#d7b579" stroke-width="3" stroke-dasharray="7 6"/>'+
   '<text x="498" y="301" text-anchor="middle" font-size="116" fill="#32535e">五</text>');
 }
 function crab(gifted=false,bombed=false,hopping=false){
  const fill=bombed?'#b48073':'#e77651',dark=bombed?'#9c6b65':'#c95042';
  const side=(i)=>'<g transform="scale('+i+' 1)">'+l('M12 12q19 4 25 17m-27-10 16 15M22 6q10 4 18-9','#c85a48',5)+p('M36-8q-2-14 13-14l-1 11 13-8q8 15-6 21-17 8-19-10Z',fill)+'</g>';
  return '<g class="'+(hopping?'five-crab-hop':'')+'">'+side(1)+side(-1)+l('M17 11q24 8 26 29 3 16-8 12-7-3-2-12',dark,8)+e(0,8,29,21,dark)+e(0,3,28,20,fill)+l('M-12-2l2-19m22 19-2-19',dark,5)+
   e(-11,-22,9,10,'#fff3da')+e(11,-22,9,10,'#fff3da')+e(-10,-20,3.5,5,'#4f535a')+e(10,-20,3.5,5,'#4f535a')+
   l(bombed?'M-6 11q6-8 12 0':'M-7 8q7 11 15 0','#7b4b45',2.8)+(gifted?a(26,3,.48,star('#ffa9c8')):'')+'</g>';
 }
 function shell(x,y,s=1){
  return a(x,y,s,p('M-25 4Q-39-15-21-21Q0-34 21-21Q38-13 25 4L0 15Z','#829ace')+l('M0 10-21-15m21 25-7-31m7 31 9-28m-9 28 23-20','#c8c4ef',3)+e(0,7,18,7,'#afa2d7')+e(0,3,6,7,'#f6eee0'));
 }
 function board(route){
  const water=p('M0 0H332Q290 24 252 52T134 111Q65 125 0 234Z','#9fced0')+l('M0 226Q72 122 136 113T251 59 328 6','#f3edd6',16)+l('M0 208q71-93 137-103t112-62 73-42','#b6dce0',6);
  const mat='<g transform="rotate(13 832 113)">'+r(760,64,146,95,12,'#f2ecde')+rep(6,i=>r(764+i*23,67,10,89,4,'#bcb0d4'))+'</g>';
  const umbrella=a(851,122,1,l('M0-101-2 44','#a78880',8)+p('M-111-45Q0-151 112-45Q63-61 37-39Q0-56-42-39Q-69-54-111-45Z','#e998a7')+p('M-42-39Q-27-92 0-105Q15-91 37-39Q0-56-42-39Z','#f3bdc1'));
  const straw=p('M64 115Q89 56 103 7L158 0 120 124Z','#b38f5b')+l('M95 96q20-51 31-87','#c6a06e',12)+p('M115 44Q61 13 11 51Q49-10 126 22Q136 0 195 4Q206 19 184 28Q147 16 115 44Z','#8ca877');
  const cave=a(864,394,1,e(0,12,73,26,'#d9b77e')+p('M-68 16Q-63-49-18-50Q47-62 67-22L74 18Z','#7cb4ba')+e(16,7,28,30,'#537f92')+p('M-54-9Q-66-58-83-52Q-82-31-54-9m0 0Q-50-57-30-61Q-30-37-54-9Z','#a8bf75')+rep(8,i=>e(-42+(i%4)*24,-29+Math.floor(i/4)*13,5+i%3,3.4,'#b6d6ce')));
  const stones=route.map(([x,y],i)=>a(x,y,1,e(0,7,29,15,'#cba877')+e(0,0,29,15,'#e9c78f')+e(-5,-4,19,8,'#f3d29b'),'class="five-stone" data-five-stone="'+i+'"')).join('');
  return svg('beach',r(0,0,1000,500,0,'#f0d3a1')+water+straw+e(918,465,128,28,'#e5c595')+e(28,442,115,34,'#e5c595')+
   rep(40,i=>e((i*79+23)%1000,103+(i*31)%365,2+i%4,1.2,'#e6c390'))+mat+umbrella+shell(134,207,1.15)+
   a(77,367,1,e(0,0,54,23,'#adc9ce')+e(0,-5,54,23,'#e9ebd8')+e(0,-5,30,12,'#e4c392')+p('M-49-15q6-7 25-10l9 11-12 8Z','#78a5ba')+p('M29 0l23 3q-7 15-26 17l-11-11Z','#78a5ba'))+
   l('M184 446q-9-56-48-70m48 70q24-54 49-69','#a6b874',9)+a(164,406,.75,star('#f5d767'))+
   cave+stones+shell(420,382,.49)+'<g data-five-crab></g><g data-five-fx></g>');
 }
 function wheel(){
  const parts=['一','二','三','四','五','●'];
  const d='M 100 100 L 62 34 A 76 76 0 0 1 138 34 Z';
  return '<svg viewBox="0 0 200 200" aria-hidden="true">'+e(100,100,99,99,'#cc8050')+e(100,100,94,94,'#e4a04f')+
   parts.map((v,i)=>'<g transform="rotate('+i*60+' 100 100)">'+p(d,i%2?'#ffeab0':'#f7cd7b')+'<text x="100" y="54" text-anchor="middle" font-size="24" fill="#875637">'+v+'</text></g>').join('')+
   rep(24,i=>'<g transform="rotate('+i*15+' 100 100)">'+e(100,14,3.4,3.4,'#fff4c7')+'</g>')+e(100,100,20,20,'#ed915f')+'</svg>';
 }
 const gift=(x,y)=>a(x,y,.83,'<g class="five-gift">'+a(0,0,4,star('#fff0bb'))+r(-23,-19,46,41,8,'#c69ad7')+r(-23,-15,46,8,3,'#edb1d2')+r(-6,-19,12,41,2,'#edb1d2')+l('M-22-23q-4-14 12-9L0-23l13-11q15-4 10 11','#ebadc9',5)+'</g>');
 const smoke=(x,y)=>a(x,y,1,'<g class="five-smoke">'+e(0,0,20,13,'#74616c')+e(-17,2,9,11,'#7c6b75')+e(15,-9,10,10,'#8a757e')+e(-4,-16,10,9,'#8a757e')+'</g>');
 function duck(i){
  const col=i===2?'#9fc3b3':'#f5ce6f',feet='#eaa06d';
  return l('M-5 13l-4 7m15-7 4 7',feet,3)+e(-2,8,15,9,col)+e(10,-3,10,10,col)+p('M17-4l11 3-11 5Z',feet)+e(10,-5,1.8,2.3,'#65706a')+e(-7,8,7,4,i===2?'#86b4aa':'#f0bf62');
 }
 function know(n){
  const trees=rep(8,i=>a(229+i*78,153+(i%3)*92,.7,l('M0 1v34','#a68a6a',6)+e(0,0,22,19,i%2?'#9fbd84':'#b5c28a')));
  const road=shapes.map((d,i)=>l(d,'#ab825d',43)+l(d,n>=3?colors[[0,1,3,4][i]]: '#dcb48a',37)).join('')+
   (n>=3?l('M384 215H666',colors[2],36):'');
  const dpos=[[458,107],[516,107],[569,212],[571,401],[639,401]];
  const ducks=n>=2?dpos.map(([x,y],i)=>a(x,y,.84,'<g class="'+(n>=4?'five-duck-walk five-duck-'+i:'')+'">'+duck(i)+'</g>')).join(''):'';
  const model=e(535,354,384,95,'#c1c491')+trees+road+ducks+
   a(732,137,1,r(-45,-37,90,51,12,'#ffe2a4')+p('M-60-35Q0-91 61-35Z','#e6aa73')+r(-9,-14,20,28,7,'#a8957a'))+
   a(373,157,.63,r(-45,-37,90,51,12,'#ffe2a4')+p('M-60-35Q0-91 61-35Z','#d8aa6e')+r(-9,-14,20,28,7,'#978773'))+
   rep(12,i=>r(274+i*18,333,11,28,4,'#eeebd8'));
  return svg('know',r(0,0,1000,500,0,'#dddcb2')+(n?a(240,41,.82,model):model));
 }
 function burst(x,y,n,color,radius,shape){
  const profile=shape==='star'?j=>j%2?radius*.44:radius:j=>radius;
  return a(x,y,1,rep(n,j=>{const t=Math.PI*2*j/n;return e(Math.cos(t)*profile(j),Math.sin(t)*profile(j),2.7,2.7,color);}));
 }
 function reading(i,ok){
  const sky=r(0,0,1000,500,0,'#565a9a')+r(0,0,1000,238,0,'#414984')+
   rep(35,j=>e((j*91+10)%1000,48+(j*43)%270,1+j%2,1+j%2,'#bbaed4'))+
   p('M144 365V246h41v-48h25v44h50v-75h25v77h54v-45h22v57h105v-63h24v43h75v-67h26v62h59v-47h33v51h59v-42h28v40h76v120Z','#656ea6');
  const left=r(0,331,271,169,0,'#ad6975')+r(0,323,285,17,5,'#e49c86')+r(0,354,270,11,3,'#7e657f')+
   rep(9,j=>r(8+j*29,358,5,103,2,'#d69695'))+rep(9,j=>e(14+j*28,344,5,6,'#ffeab0'));
  const tower=r(843,143,157,357,0,'#8a7eb1')+r(825,144,175,19,6,'#727eaf')+
   r(830,255,170,15,5,'#7178ad')+r(832,364,168,19,5,'#6c76a9')+rep(3,j=>e(930,210+j*105,30,30,'#c7a1bf')+e(926,206+j*105,23,23,'#eed1ab'))+
   p('M0 500V463Q106 416 187 461Q240 435 303 492Q374 441 441 483Q529 456 594 484Q657 442 731 472Q854 421 1000 462V500Z','#709294');
  const fountains=rep(6,j=>l('M'+(295+j*84)+' 497q-29-120 13-182',j%2?'#af99d5':'#d4a4bf',2));
  const w=ok?'<g class="five-firework" data-five-firework="'+i+'">'+
   (i===0?'<text x="545" y="236" text-anchor="middle" font-size="150" font-weight="bold" fill="none" stroke="#ffd684" stroke-width="5" stroke-dasharray="1 7" stroke-linecap="round">五</text>':
    i===1?[[453,131],[600,131],[389,230],[526,230],[674,230]].map(([x,y])=>burst(x,y,10,'#ffe096',45,'star')).join(''):
    [[432,154,'#9ad6ef'],[545,154,'#d9bbf0'],[659,154,'#ef9aaf'],[488,207,'#f7db91'],[602,207,'#b2e0b7']].map(([x,y,c])=>burst(x,y,33,c,52)).join(''))+
    burst(338,133,27,'#a9bde8',39)+burst(731,223,27,'#e0afdd',35)+burst(751,129,25,'#a6c2ed',25)+'</g>':'';
  return svg('fireworks',sky+tower+left+fountains+w+rep(3,j=>'<text x="'+(832+j*36)+'" y="111" fill="#f1a6c4" font-size="25">♥</text>'));
 }
 function robot(i){
  const c=['#dcba67','#d88477','#9cbe8a','#dea9ca'][i], bg=['#fbdf95','#edab91','#c8dbb0','#f3c9df'][i];
  const torso=i===1||i===2?r(-39,-52,78,83,18,bg):e(0,-8,44,42,bg);
  const extras=i===0?p('M-39-34-56-71l37 17m36 21 35-31-13 37Z',c):i===1?p('M-34-44-26-70-12-47m28 0 14-24 8 28Z','#e6ded0'):
   i===2?l('M-16-45l-5-26m38 25 4-27',c,7):p('M2-50q-27-30-39-16-7 21 34 20 22-24 34-13 8 26-31 9Z','#d994bd');
  return extras+torso+l('M-31-2q-31-7-28-36M31-2q31-7 28-36',c,12)+e(-60,-37,8,7,bg)+e(60,-37,8,7,bg)+
   r(-30,-38,60,46,14,'#596984')+e(-12,-16,3.6,6,'#b9e4dc')+e(13,-16,3.6,6,'#b9e4dc')+l('M-7-3q7 7 14 0','#c2e8e1',2)+
   p('M-23 27h13l-5 20m22-20h13l-5 20Z','#9ad9eb');
 }
 function quiz(round,correct,leaving){
  const robots=[[749,334],[633,282],[514,341],[382,330]];
  const view=r(0,0,1000,500,0,'#809abd')+p('M344 89h398L714 307H280Z','#9bd2e6')+
   a(542,164,.63,cloud('#e6edf0'))+a(664,142,.55,cloud('#e9eef0'))+
   p('M329 286v-61h20v36h41v-33h17v30h31v-89h14v87h49v-45h26v42h57v-36h33v66Z','#90b6d2')+
   l('M343 88H748l-38 217H276Z','#667fa5',16);
  const base=p('M0 382 1000 353v147H0Z','#a0b5cc')+l('M0 451h1000M0 388l1000-37','#b4c7da',4);
  const door=correct?'#5b738c':'#98b2c8';
  const bay=a(177,277,1,e(0,55,87,28,'#6f85a3')+r(-72,-112,144,142,35,'#e6b769')+r(-55,-92,110,134,28,'#687f9d')+
   r(-40,-68,80,111,21,door)+l('M-39-46h79m-39-18V37','#b5c9d5',3)+
   p('M-42 42h86l91 69H35Z','#edd58c')+p('M7 57h42l30 31-48 0 11-14Z','#fff0ba'));
  const console=a(849,256,1,r(-92,-106,181,187,21,'#6785ab')+r(-78,-90,151,100,12,'#44658d')+
   '<text x="-3" y="-66" text-anchor="middle" font-size="16" fill="#bcdfec">帮帮空间站</text>'+
   a(-40,-20,.38,robot(Math.max(0,Math.min(round,3))))+rep(3,j=>l('M4 '+(-39+j*13)+'h'+(49-j*8),'#82dae0',4))+
   p('M-91 21H86l17 38H-112Z','#7a9abb')+rep(6,j=>r(-77+j*16,34,12,9,2,'#ade1e5'))+
   l('M69 37l5-29','#d09a8f',5)+e(75,7,7,7,'#e9998c'));
  const flora=x=>a(x,409,1,r(-30,-18,60,45,11,'#8eb1bb')+p('M-23-14q-9-30 13-47 14 18 11 47m-4 0q8-34 29-32 7 17-18 32Z','#a8cda3'));
  return svg('station',view+base+bay+console+flora(57)+flora(952)+robots.slice(0,Math.min(4,round+(correct?1:0))).map(([x,y],i)=>a(x,y,.78,'<g class="'+(leaving?'five-robot-away':correct&&i===round?'five-robot-in':'five-robot-float')+'">'+robot(i)+'</g>','data-five-robot="'+i+'"')).join(''));
 }
 function writing(){
  return svg('write',r(0,0,1000,500,0,'#efb9af')+p('M0 500V364q111-74 235 64 100-26 161 72Z','#b6aacb')+
   p('M1000 500V334q-133-51-258 105-104-10-163 61Z','#a7c8b7')+
   rep(19,i=>e(777+(i*41)%213,366+(i*33)%129,4,2.6,'#bfd7c3'))+
   a(149,392,1.19,l('M0 4q-6-49-46-65m46 65q-4-61 33-81m-29 83q14-38 49-30','#d18a76',10))+
   a(905,424,.55,l('M0 4q-6-49-46-65m46 65q-4-61 33-81','#7fae9e',11)));
 }
 return {svg,intro,crab,board,wheel,gift,smoke,know,reading,quiz,writing};
})();
