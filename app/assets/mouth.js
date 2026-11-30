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
 const phaseWord=(w)=>'<text x="500" y="250" text-anchor="middle" fill="#85646c" font-size="158" font-weight="bold">'+w+'</text>';
 function intro(){return svg('intro',room()+r(352,92,296,231,27,'#ffefcd')+phaseWord('口'));}
 function orange(n){
  return e(0,71,104,17,'#bd827e')+p('M-15-102q-17-42 6-36 23 3 20 32 29-32 32-13 4 18-20 26 54 8 75 48 31 48 1 92-33 46-121 38-90 1-109-65-23-86 64-124Z','#e7a369')+
   e(99,64,29,15,'#ca8466')+l('M-59-46q22-14 40 0m35 0q20-16 40-2','#755750',7)+
   (n>0?r(-82,-21,164,96,29,'#f1c782')+r(-66,-9,132,70,19,'#854951')+e(0,45,42,11,'#e5a1a1'):
     e(0,11,59,25,'#f2c884')+l('M-27 10q28 16 55 0','#8c5c50',4))+
   l('M-80 25l10 8m-17 1l8 8m-12 2l6 7','#bd805f',3);
 }
 function know(n){
  const bird=n===2?a(487,337,1,e(0,0,31,25,'#8bbed7')+e(17,-19,21,21,'#a3d0e2')+
   p('M27-20l27 3-24 14Z','#efcc8d')+p('M-16 5-57-8-35 17-11 17Z','#74adc9')+e(21,-23,4,4,'#4f6068')+l('M-8 18v13m18-10v10','#db9c61',4)):'';
  return svg('know',r(0,0,1000,500,0,'#edb2ab')+e(665,397,239,41,'#e2a39c')+a(n?702:618,284,n?1.08:1.38,'<g class="mouth-breathe">'+orange(n)+'</g>')+bird);
 }
 function elephant(){
  return e(-50,-45,45,60,'#e7a1b8')+e(52,-41,42,62,'#e7a1b8')+e(-47,-46,32,45,'#f1bdc9')+e(48,-39,33,44,'#f1bdc9')+
   r(-39,7,81,62,21,'#fff0da')+e(0,-42,43,51,'#eeb0c6')+e(-15,-47,6,7,'#6d515f')+e(18,-44,6,7,'#6d515f')+
   l('M8-20q-5 26 11 34 12 7 18-12','#eeb0c6',15)+l('M-26 43q-3 18-24 11m76-11q1 15 20 12','#e6a1ba',14)+
   e(-15,-88,11,7,'#f0ca81')+e(-2,-87,9,6,'#fae1a0');
 }
 function robot(){
  return l('M-51-95v-23m50 14v-29m53 38v-23','#749cb8',9)+rep(3,i=>e(-51+i*51,i===1?-134:-120,12,10,'#eab182'))+
   e(0,17,67,74,'#80b5ce')+e(0,27,52,48,'#c8e5e2')+rep(9,i=>e(-34+i*10,40+(i*13)%21,8,8,['#e7adad','#f4cb81','#afa8d1'][i%3]))+
   r(-64,-101,128,70,22,'#86bad5')+e(-30,-75,14,16,'#fff0df')+e(31,-75,14,16,'#fff0df')+
   e(-28,-73,5,7,'#4f6d81')+e(29,-74,5,7,'#4f6d81')+r(-18,-62,36,20,5,'#57798b')+
   l('M-53 3q-48 23-36 48m142-48q48 22 34 47','#9fadb8',15)+a(0,-13,.8,star('#f1cd86'))+e(-39,86,37,16,'#78a9cb')+e(40,86,37,16,'#78a9cb');
 }
 function toy(i){
  if(i===0)return p('M-52 4q26-19 80-11l18 7q7 6-4 12h-91Z','#d7c77a')+p('M-10 2l-27-33h18L16 2m-9 9-19 30h23l18-31Z','#a7bd81')+e(44,5,11,11,'#83af85')+l('M56-17v45','#d7c78e',4);
  if(i===1)return p('M-48 5l17-10 13-16h38L36-4l15 6v21h-99Z','#e49f75')+r(-20,-13,39,12,4,'#88b5cb')+e(-25,23,12,11,'#697c9b')+e(28,23,12,11,'#697c9b');
  return e(0,-20,18,19,'#f6daba')+p('M-23-21q1-31 24-28 24 4 22 31-17-1-22-11-5 9-24 8Z','#e8bd78')+
   p('M-10-3h21l17 36h-55Z','#d29ab8')+l('M-12 28v16m22-16v16M-10 5-25 16m34-10 16 11','#e8c99f',7);
 }
 function read(n,success){
  const count=n+(success?1:0);
  return '<div class="mouth-reading-state" data-toys="'+count+'">'+svg('reading',r(0,0,1000,307,0,'#acd0b5')+
   rep(17,i=>r(i*64,0,31,310,0,'#9dc6b1'))+rep(16,i=>a(i*66,69+(i*55)%183,.28,star('#c8dcba')))+
   r(0,307,1000,193,0,'#8fbeb5')+e(483,412,329,53,'#9e9ebe')+e(483,412,283,44,'#b3afca')+
   l('M75 376q18-92 71-57 29 11 40 53','#799fc0',23)+e(182,365,20,23,'#e5ca80')+
   a(286,401,1.1,'<g class="mouth-breathe">'+elephant()+'</g>')+
   a(698,333,1.15,'<g class="'+(success?'mouth-chew':'mouth-breathe')+'">'+robot()+'</g>')+
   rep(Math.min(3,count),i=>a(228+i*81,442-i*28,.74,toy(i))))+'</div>';
 }
 const railY=[143,207,271,334];
 const rail=i=>'M-40 241H202Q271 241 356 '+railY[i]+'H670Q749 '+railY[i]+' 829 241H1080';
 function cart(i){
  const boxes=[p('M-20-25q12 14 31-10 5 18-12 24-8 4-19-14Z','#efc475'),r(-21,-28,34,19,4,'#b48965')+e(15,-19,10,13,'#e4a875'),
   e(3,-23,17,14,'#f4d184')+e(-4,-37,6,17,'#edcb84')+e(9,-38,6,17,'#edcb84'),
   e(-12,-21,13,12,'#e7aabb')+r(0,-33,20,23,6,'#a3c9c4')];
  return boxes[i]+r(-27,-16,56,21,5,['#dc96aa','#8eb9aa','#a5a7cf','#eac489'][i])+e(-17,8,7,7,'#8e6ca5')+e(19,8,7,7,'#8e6ca5');
 }
 function car(){
  return r(-42,-31,84,35,8,'#e4a77f')+r(-44,-62,45,66,10,'#df9cac')+r(-35,-54,28,25,8,'#c9e2d4')+
   e(-21,-42,9,10,'#90b9c8')+e(-19,-45,2,2,'#fff6dd')+r(19,-58,19,32,5,'#8ab3d1')+
   rep(3,i=>e(-29+i*30,7,11,11,'#9675a7')+a(-29+i*30,7,.44,star('#eed282')));
 }
 function train(round,correct,end,cloud=false){
  const tracks=railY.map((_,i)=>'<path d="'+rail(i)+'" fill="none" stroke="#c8a286" stroke-width="18" stroke-dasharray="8 13"/>'+l(rail(i),cloud?'#885bb4':'#9a80b5',6)).join('');
  const kept=end?4:round;
  const chosen=end?'M190 241H975':rail(round).replace('M-40 241H202','M190 241H202');
  const moving=(end||correct)?'<animateMotion dur="'+(end?'1.65':'2.04')+'s" path="'+chosen+'" fill="freeze"/>':'';
  const cars=car()+rep(kept,i=>a(-67-61*i,0,1,cart(i)))+
   (!end&&correct?'<g transform="translate('+(-67-61*kept)+' 0)" visibility="hidden"><set attributeName="visibility" to="visible" begin=".95s" fill="freeze"/>'+cart(kept)+'</g>':'');
  const ordered=end?'':rep(4,i=>i<round?'':a(564,railY[i]-6,1,cart(i)+
   (correct&&i===round?'<set attributeName="visibility" to="hidden" begin=".95s" fill="freeze"/>':'')));
  const depot=end?r(806,77,173,181,7,cloud?'#e98a58':'#dfa3a1')+p('M790 99 891 30 995 99Z',cloud?'#f7bd4d':'#f3c68c')+
   p('M847 259v-62q0-39 46-39t46 39v62Z','#977bb4')+r(806,116,173,13,4,'#8ab9c5')+
   rep(6,i=>a(833+i*25,123,.26,star('#f8e0a7'))):'';
  const field=r(0,0,1000,500,0,'#aed9e6')+p('M0 219 129 115l129 115 154-105 139 105 201-109 146 106 102-78v244H0Z','#96b8ca')+
   p('M0 257q245-66 451-9 309 71 549-27v282H0Z','#c5d6a2')+r(0,116,1000,251,27,cloud?'#ccb7e7':'#e1b8aa')+
   a(87,365,.87,e(0,-19,27,16,'#f1d9a9')+r(-5,-18,10,27,6,'#d0ad93'))+a(894,352,1,p('M0-51-30 4H30Z','#8eb49b'));
  return '<div class="mouth-train-state" data-route="'+(end?'depot':correct?round+1:0)+'" data-cars="'+(end?4:round+(correct?1:0))+'">'+
   svg('train',field+tracks+ordered+((correct||end)?'<g>'+moving+cars+'</g>':a(190,241,1,cars))+depot)+'</div>';
 }
 function jar(color){return e(0,35,38,8,'#8c84b1')+p('M-25-32h50q-4 13 7 25 24 33-7 48h-50q-31-15-7-48 11-12 7-25Z',color)+e(0,-32,28,6,'#a6b6d8');}
 function writing(){
  return svg('writing',r(0,0,1000,500,0,'#b6aed5')+r(0,374,1000,126,0,'#a39ac9')+
   e(138,428,100,20,'#948bb9')+a(136,375,1.14,jar('#86a6ce'))+a(212,397,.55,jar('#9fc8c9'))+
   l('M210 381q-2-37 7-57','#89b39c',5)+e(219,318,14,11,'#efd492')+
   e(886,421,65,14,'#978cbb')+a(881,380,.88,jar('#8aa8cb'))+rep(5,i=>a(69+i*225,461,.88,p('M-15 8q-2-22 16-9-2-17 17-20-3 21-18 30Z','#91bcb5'))));
 }
 function win(){
  const cyclops=e(0,84,83,21,'#a76976')+p('M-94 25q-7-77 38-102 44-36 104-18 57 8 49 110 0 52-82 59-90 4-109-49Z','#de8c96')+
   e(-4,-30,43,39,'#fff3dc')+e(-3,-26,21,20,'#745764')+e(4,-32,7,7,'#fff5e1')+l('M-25 28q23 27 50-1','#984e64',8)+
   e(-51,7,14,8,'#efacac')+e(55,7,14,8,'#efacac')+p('M-56-91q-33-27-15-35 27 6 36 24m80 5q18-35 46-21-4 21-32 34Z','#c1778d');
  return svg('win',r(0,0,1000,500,0,'#6c668e')+e(500,239,285,174,'#d8b89c88')+
    rep(14,i=>l('M500 215 '+(500+235*Math.cos(i*Math.PI/7))+' '+(230+162*Math.sin(i*Math.PI/7)),'#eac990',6))+
    rep(15,i=>{const x=268+i*34;return a(x,320+(i%3)*18,.64,rep(5,j=>e(Math.cos(j*1.2566)*11,Math.sin(j*1.2566)*11,8,8,i%2?'#dda1bc':'#f0ce89'))+e(0,0,8,8,'#fbdfaa'));})+
    a(500,209,1.25,'<g class="mouth-breathe">'+cyclops+'</g>'));
 }
 return Object.freeze({feeding,intro,know,read,train,writing,win});
})();
