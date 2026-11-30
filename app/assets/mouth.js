/* EP1 scenery, rebuilt from the original recorded character designs. */
const MouthArt=(()=>{
 'use strict';
 const {p,e,r,l,a,rep,star}=TwoArt;
 const svg=(name,x)=>'<svg class="mouth-picture mouth-'+name+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+x+'</svg>';
 const people=[
  {x:245,base:'#9c73bd',edge:'#775396',mouth:'#ec90b6',body:'#e28fb7',cheek:'#c18ac7'},
  {x:505,base:'#efc76d',edge:'#cd9a47',mouth:'#dc807c',body:'#f5dfb3',cheek:'#efa18f'},
  {x:760,base:'#80bfb5',edge:'#549895',mouth:'#edcb83',body:'#81a8c9',cheek:'#9ecbc0'}
 ];
 const y=230;
 function room(){
  return r(0,0,1000,291,0,'#f7ddbd')+rep(16,i=>r(i*65,0,25,285,0,'#f2cdac'))+
   r(0,272,1000,22,0,'#e9ac9d')+r(0,294,1000,206,0,'#eeafac')+
   rep(13,i=>l('M'+(i*105-100)+' 500 '+(i*76-65)+' 286','#e1979c',2))+
   rep(13,i=>l('M'+(i*112-200)+' 500 '+(i*77+36)+' 286','#e1979c',2))+
   r(69,95,20,49,8,'#c0846a')+p('M61 87h36l10 34H51Z','#efb66d')+e(79,125,15,6,'#f9dea8')+
   r(861,163,111,121,12,'#cf846f')+r(854,157,126,15,7,'#e7a17c')+
   r(869,177,94,39,7,'#d8917a')+r(869,221,94,41,7,'#d8917a')+l('M906 197h24m-24 43h24','#f6d9a6',5);
 }
 const colors={mouth:'#713e4d',tongue:'#ec9ea7',cream:'#fff1d6',ivory:'#fff9f2'};
 function eyes(busy,i){
  if(busy)return l('M-56-31q10-13 22 0m67 0q12-13 22 0','#564355',5);
  const inner=e(-40,-35,17,21,colors.ivory)+e(38,-35,17,21,colors.ivory)+e(-36,-32,7,12,'#534959')+e(34,-32,7,12,'#534959');
  return i===2?inner+'<g fill="none" stroke="#4d515f" stroke-width="7">'+
   '<rect x="-62" y="-61" width="45" height="49" rx="8"/><rect x="17" y="-61" width="45" height="49" rx="8"/><path d="M-17-42h34M-71-43h9m124 0h9"/></g>':inner;
 }
 function face(i,busy=false){
  const s=people[i],baby=i===1;
  return (baby?e(0,-20,72,73,s.base):r(-80,-90,160,154,29,s.base))+
   (i===0?p('M-80-58Q-80-110-32-105q28-16 66 1 41-4 48 32-44-4-66-18-64 23-96 32Z',s.edge)+r(-55,-90,23,15,7,'#e5a76b'):
    i===2?l('M-52-79q11-11 25-8m54 0q13-3 25 8',s.edge,10):l('M-7-93q-5-16 13-19m0 24q6-14 22-8',s.edge,6))+
   eyes(busy,i)+e(-62,1,11,6,s.cheek)+e(60,1,11,6,s.cheek)+
   r(-43,0,86,busy?52:49,18,s.mouth)+r(-33,8,66,busy?34:32,11,colors.mouth)+
   e(0,busy?34:32,23,6,colors.tongue);
 }
 function diner(i,s){
  const x=people[i].x; const busy=s.recipient===i;
  const torso=i===0?p('M-46 56q-17 15-35 89h162q-15-67-39-89Z',people[i].body)+
   rep(9,j=>e(-50+j%3*48+(j%2)*3,85+Math.floor(j/3)*21,7,6,'#f5bbd3'))+rep(7,j=>e(-42+j*14,64+Math.sin(j*Math.PI/6)*17,5,5,'#fff3df')):
   i===1?r(-53,47,106,65,22,'#f7e6c4')+r(-69,99,138,22,8,'#f0dfb8')+l('M-52 118l-13 35m116-35 13 35','#ba8263',8):
   r(-59,58,118,69,18,people[i].body)+r(-56,95,112,15,4,'#a47761')+r(-13,93,26,20,4,'#ebd6b3')+l('M0 121v25m-38-20v17m76-17v17','#6793b0',8);
  const fire=busy&&s.food.includes('chili')?'<g class="mouth-fire">'+
   p('M-15 9Q-38-17-22-30q6 14 14 6-6-18 3-34 10 23 23 26 18 20-7 41Z','#ef9865')+
   p('M-11 9q-12-13-2-25 7 0 9 6 2-15 10-18 17 21 2 37Z','#f8d187')+'</g>':'';
  return a(x,y,1,'<g class="'+(busy?'mouth-chew':'mouth-breathe')+'">'+torso+face(i,busy)+fire+'</g>');
 }
 const foods={
  'green-chili': ['青辣椒',p('M-28 15q37 12 48-30 13 12 0 26-19 25-48 4Z','#8ebf6c')+l('M16-14q5-10 15-9','#699c65',5)+l('M-19 19q23-1 33-17','#b0d481',3)],
  'red-chili': ['红辣椒',p('M-28 15q37 12 48-30 13 12 0 26-19 25-48 4Z','#dc776c')+l('M16-14q5-10 15-9','#699c65',5)+l('M-19 19q23-1 33-17','#eea088',3)],
  'pizza':['披萨',p('M-28-18q31-20 58 0L4 27Z','#f2c87f')+l('M-29-20q31-20 59 0','#d4936e',8)+rep(4,i=>e(-14+i*10,-14+(i%2)*13,5,4,'#d8796d'))],
  'grapes':['青葡萄',l('M-6-15q6-16 19-13','#779d6b',4)+rep(6,i=>e((-15+(i%3)*14)*(i===5?.4:1),-9+Math.floor(i/3)*12+(i===5?10:0),9,9,i%2?'#a4c980':'#8bb673'))],
  'cake':['樱桃奶油彩虹蛋糕',p('M-26-9h52v27q0 7-9 7h-34q-9 0-9-7Z','#eaa9ae')+r(-25,1,50,6,1,'#eab784')+r(-25,9,50,6,1,'#fff0b4')+r(-25,17,50,6,1,'#8ec2ad')+e(0,-11,28,9,'#fff0df')+e(0,-21,7,7,'#e78086')+l('M1-25q2-7 10-8','#7a9e76',2)],
  'drumstick':['鸡腿',l('M4 2l22 19','#f8e7cd',10)+e(27,21,7,6,'#fff5df')+e(23,26,6,6,'#fff5df')+e(-7,-5,22,17,'#cca06d')+e(-15,-12,10,5,'#deb17d')]
 };
 function mouse(tray){
  const hat=tray===0?r(-25,-85,49,22,7,'#fff3e6')+e(-13,-89,17,12,'#fff3e6')+e(9,-89,18,14,'#fff9ee'):
   tray===1?r(-19,-99,38,35,6,'#7f9cc3')+r(-33,-70,69,10,5,'#6794bc'):p('M-26-66q8-32 30-25 27 5 23 25Z','#e7a275')+e(6,-67,27,6,'#e6b17f');
  return e(-22,25,20,21,'#b28f70')+e(36,25,20,21,'#b28f70')+e(-22,25,11,11,'#f9d089')+e(36,25,11,11,'#f9d089')+
   l('M-24 25 12 12 36 25 24 0','#edc16f',8)+e(-4,-13,27,31,'#e29cb1')+
   e(-19,-56,19,17,'#d98fa7')+e(18,-55,19,17,'#d98fa7')+e(0,-43,33,24,'#ebb1c0')+hat+e(9,-45,5,6,'#64515e')+e(31,-35,6,5,'#bf718e');
 }
 function feeding(s){
  const x=[418,505,592], contents=MouthFeed.trays[s.tray];
  const backdrop=svg('feeding',room()+rep(3,i=>diner(i,s))+a(341,415,.85,mouse(s.tray))+
   r(377,387,253,43,14,'#fff4e4')+r(382,414,244,9,4,'#e8c4ae')+e(398,437,10,11,'#e2b361')+e(614,437,10,11,'#e2b361'));
  const targets=people.map((z,i)=>'<button type="button" tabindex="-1" class="mouth-target" style="left:'+((z.x-43)/10)+'%" data-mouth-target="'+i+'" aria-label="'+['紫怪的大嘴','黄色宝宝的大嘴','绿怪的大嘴'][i]+'"></button>').join('');
  const parts=s.remaining.map(i=>{
   const item=foods[contents[i]];
   return '<button type="button" class="mouth-food" style="left:'+((x[i]-37)/10)+'%" data-mouth-food="'+i+'" aria-label="'+item[0]+'"><svg viewBox="-38 -37 76 74" aria-hidden="true">'+item[1]+'</svg></button>';
  }).join('');
  return backdrop+targets+parts+'<p class="mouth-hint" role="status">'+(s.phase==='react'?'小怪兽吃到啦！':'把食物拖到小怪兽的方嘴里。')+'</p>';
 }
 return Object.freeze({svg,face,feeding});
})();
