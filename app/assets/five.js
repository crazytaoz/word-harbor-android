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
  const road=shapes.map((d,i)=>l(d,'#ab825d',43)+l(d,n>=3?colors[i===2?3:i]: '#dcb48a',37)).join('')+
   (n>=3?l('M384 215H666',colors[2],36):'');
  const dpos=[[458,107],[516,107],[569,212],[571,401],[639,401]];
  const ducks=n>=2?dpos.map(([x,y],i)=>a(x,y,.84,'<g class="'+(n>=4?'five-duck-walk five-duck-'+i:'')+'">'+duck(i)+'</g>')).join(''):'';
  const model=e(535,354,384,95,'#c1c491')+trees+road+ducks+
   a(732,137,1,r(-45,-37,90,51,12,'#ffe2a4')+p('M-60-35Q0-91 61-35Z','#e6aa73')+r(-9,-14,20,28,7,'#a8957a'))+
   a(373,157,.63,r(-45,-37,90,51,12,'#ffe2a4')+p('M-60-35Q0-91 61-35Z','#d8aa6e')+r(-9,-14,20,28,7,'#978773'))+
   rep(12,i=>r(274+i*18,333,11,28,4,'#eeebd8'));
  return svg('know',r(0,0,1000,500,0,'#dddcb2')+(n?a(240,41,.82,model):model));
 }
 return {svg,intro,crab,board,wheel,gift,smoke,know};
})();
