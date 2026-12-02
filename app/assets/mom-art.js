'use strict';
const MomArt=(()=>{
 const svg=(inside,klass='')=>'<svg class="mom-art '+klass+'" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+inside+'</svg>';
 const e=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
 const rect=(x,y,w,h,r,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
 const p=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
 const line=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const at=(x,y,s,body)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+body+'</g>';
 const shadow=e(0,97,46,9,'#354e4a27');
 const palette={
  girl:['#f9c797','#744c3c','#f58da6'],human:['#f6c39c','#69483e','#ed7297'],
  boy:['#f5c99d','#775134','#70a9de'],rabbit:['#eee6e0','#c8c0bd','#eaa145'],
  cat:['#ffdfaa','#e6974e','#51a7cb'],squirrel:['#ffe0af','#d57746','#946bc0']
 };
 function actor(kind,adult=false,options={}){
  const [face,hair,defaultDress]=palette[kind];
  const cloth=options.cloth||defaultDress,large=adult?1.13:1;
  const animal=['rabbit','cat','squirrel'].includes(kind), eye='#364356';
  const ears=kind==='rabbit'?e(-20,-63,12,30,hair)+e(20,-64,12,32,hair)+e(-20,-65,5,21,'#e6a1a1')+e(20,-66,5,23,'#e6a1a1'):
   kind==='cat'?p('M-34-18-29-65-5-42 7-42 32-64 38-16Z',hair)+p('M-28-51-25-24-11-34Zm55 0-17 19 18 7Z','#f1b6a8'):
   kind==='squirrel'?p('M-36-14-26-56-6-35 21-55 33-16Z',hair):'';
  const tail=kind==='squirrel'?p('M24 50C53 58 79 42 73 18 69-2 42-7 37 10 34 23 48 30 55 21 47 42 27 33 23 27Z',hair):
   kind==='cat'?line('M30 48q36-7 32-37',hair,13):'';
  const hairTop=animal?'':kind==='girl'?e(-27,-41,12,14,hair)+e(20,-39,12,14,hair)+e(-24,-34,6,6,'#ed92ac'):
   kind==='human'?e(-31,-14,18,30,hair)+e(31,-13,17,29,hair)+e(2,-40,35,18,hair):'';
  return at(0,0,large,shadow+tail+line('M-14 60l-3 26m31-26 3 26',animal?hair:face,13)+e(-18,91,13,7,cloth)+e(18,91,13,7,cloth)+
    line(options.wave?'M-22 25l-26-23m69 24 24 14':'M-20 24l-18 25m60-25 16 25',face,12)+
    p('M-24 19Q-19 9 0 12q18-3 25 7l12 51q-35 18-74 0Z',cloth)+
    (adult?p('M-17 34H17L22 62q-20 12-44 0Z','#fff2c966'):'')+ears+hairTop+e(0,-16,38,38,hair)+
    (options.back?'':e(0,-9,32,28,face)+(!animal?p('M-38-25Q-31-59 8-53q32 4 30 25Q18-27 4-41-7-25-18-27l-1-8q-8 9-19 10Z',hair):'')+
     e(-12,-11,8,11,'#fffaf3')+e(12,-11,8,11,'#fffaf3')+e(-11,-9,4,7,eye)+e(11,-9,4,7,eye)+
     e(-12,-13,2,2,'white')+e(10,-13,2,2,'white')+e(-21,2,6,3,'#ec9aa1')+e(21,2,6,3,'#ec9aa1')+
     (animal?e(0,0,4,3,'#955f52'):'')+line('M-6 7q6 6 12 0','#aa545c',2.4)));
 }
 const slots=['cat','squirrel','human','rabbit'];
 const patterns=[slots,['rabbit','human','squirrel','cat'],['squirrel','rabbit','human','cat'],['rabbit','squirrel','cat','human']];
 const names={girl:'小女孩',rabbit:'小兔',cat:'小猫',squirrel:'小松鼠'};
 const dressing=svg('<defs><pattern id="mom-wall" width="80" height="48" patternUnits="userSpaceOnUse"><rect width="80" height="48" fill="#a2d8e2"/><rect width="38" height="48" fill="#c6e7ea"/></pattern></defs>'+
  rect(0,0,960,356,0,'url(#mom-wall)')+rect(0,156,960,252,0,'#83cbd5')+rect(0,355,960,185,0,'#f9c9ad')+
  line('M0 400h960M0 450h960M0 503h960M88 450v53m222-103v50m238 0v53m209-103v50','#cc917c',2)+
  e(60,297,73,30,'#f1a4a8')+p('M-8 295h137l-17 85H4Z','#efb3b0')+line('M23 375 14 441m80-66 15 64','#b57653',9)+
  e(899,185,76,88,'#f6ac67')+e(899,185,64,76,'#b5e3ec')+rect(843,287,145,129,25,'#eba063')+e(913,285,87,20,'#ffc471')+
  rect(866,369,68,70,19,'#ec9d59')+e(901,370,38,20,'#ffb36b')+at(852,422,.32,actor('cat')));
 function curtainActor(which,adult){return '<svg viewBox="-81 -106 162 215" aria-hidden="true">'+actor(which,adult)+'</svg>';}
 function learn(round,opened){
  const f=MomData.families[Math.min(round,3)],persons=patterns[Math.min(round,3)];
  const doors=persons.map((type,i)=>'<button type="button" class="mom-door '+(opened===i?'open':'')+'" data-mom-door="'+i+
   '" aria-label="第'+(i+1)+'扇帘：'+({cat:'猫的影子',rabbit:'兔子的影子',squirrel:'松鼠的影子',human:'大人的影子'}[type])+'"><b aria-hidden="true">'+['✦','☀','☾','★'][i]+'</b>'+
   '<i class="mom-curtain-face">'+curtainActor(type,true)+'</i>'+
   (opened===i?'<span class="mom-reunion">'+curtainActor(type,true)+curtainActor(f.child,false)+'<strong>妈</strong></span>':'')+'</button>').join('');
  return dressing+'<div class="mom-doors" aria-label="四扇试衣帘">'+doors+'</div>'+
    '<div class="mom-child '+(opened===null?'':'found')+'" data-child="'+f.child+'">'+curtainActor(f.child,false)+'</div>'+
    '<p class="mom-hint" id="mom-hint" role="status">'+(opened===null?'看看影子，帮'+names[f.child]+'找妈妈。':'找到妈妈啦！')+'</p>';
 }
 function know(n){
  return svg('<defs><linearGradient id="mom-know-bg" x2="0" y2="1"><stop stop-color="#93dce9"/><stop offset="1" stop-color="#ceeff0"/></linearGradient></defs>'+
   rect(0,0,960,540,0,'url(#mom-know-bg)')+p('M0 404q482-30 960 0v136H0Z','#b7e5e9')+
   at(n?674:613,363,.86,actor('girl',false,{cloth:'#eab849',wave:n>=3}))+
   (n?at(773,320,1.15,actor('human',true,{cloth:'#ea965d',wave:n>=3})):'' )+
   (n>=3?at(565,364,.83,actor('boy')):''));
 }
 const gift=rect(-20,-18,40,33,4,'#ffb464')+rect(-4,-18,8,33,1,'#fbedd1')+line('M0-15q-16-30-13-7L0-16q15-29 15-7Z','#ec705f',4);
 const flowers=line('M0 17-11-22m11 39 5-41M0 17l16-36','#73a176',4)+e(-12,-25,9,7,'#ffcb64')+e(5,-26,9,7,'#ffdb68')+e(17,-22,8,7,'#ffcb63');
 const cabinetry=Array.from({length:6},(_,i)=>rect(i*121-29,305,114,128,4,i%2?'#84c4b1':'#92ccba')+e(i*121+64,336,9,9,'#d7a779')).join('');
 function read(index,ok){
  return svg(rect(0,0,960,540,0,'#f8de90')+rect(0,423,960,117,0,'#eedfc4')+
   rect(0,0,960,52,1,'#a5cfbb')+line('M143 0v49m163-49v49m167-49v49m159-49v49m172-49v49','#69a897',2)+
   rect(0,288,960,149,0,'#619c89')+cabinetry+rect(0,250,960,41,3,'#fbf2da')+
   rect(51,155,167,90,12,'#e4a06a')+rect(69,174,113,53,4,'#647786')+e(196,180,8,8,'#eae2c6')+e(196,213,8,8,'#eae2c6')+
   [0,1,2,3].map(i=>rect(248+i*38,225,24,24,5,'#efaa64')+e(260+i*38,225,13,5,'#f38954')).join('')+
   p('M387 251h274l22 24H369Z','#788387')+p('M432 211h108l-14 43h-83Z','#65a999')+e(486,208,55,14,'#438a78')+
   p('M559 246q11-7 14-29 21-25 43 2l9 23q-26 13-66 4Z','#becbc6')+line('M618 226q27-17 28 11l-20 6m-61-11-15-12','#83989a',6)+
   p('M784 261h144l-19 24H804Z','#9aaea8')+line('M873 258v-40q0-24 26-24 20 0 20 21','#91a3a0',9)+
   rect(733,224,29,39,7,'#6298bd')+e(747,226,14,5,'#456d99')+
   at(496,328,1.38,actor('human',true,{back:index===0&&!ok,wave:index>0&&ok}))+
   (ok&&index>0?at(357,400,.82,actor('girl',false,{wave:true}))+at(649,400,.82,actor('boy',false,{wave:true}))+at(440,358,.9,gift)+at(565,351,.96,flowers):''));
 }
 const fruitColor=['#ee684b','#ef9bac','#ebbc55','#e88d4c'];
 const fruit=i=>i===2?p('M-8 2q-3-7 3-13 0-10 5-10t5 10q8 6 6 15-3 9-19 3Z',fruitColor[i])+line('M0-19l7-7','#729b59',3):
   e(0,0,12,11,fruitColor[i])+e(-4,-3,4,3,'#ffe4ae7d')+line('M0-10q4-9 10-7','#759c51',3);
 const orchardFruits=['apple','peach','pear','persimmon'];
 function quiz(i,ok,end,order=orchardFruits){
  const fruitAt=j=>Math.max(0,orchardFruits.indexOf(order[j]));
  const fruitNow=fruitAt(i);
  const branch=p('M463 312q24-72 10-183h34q-3 112 22 183Z','#946c55')+
    line('M489 222L401 171m88 46 92-58','#946c55',16);
  const canopy=['#90c667','#ffd2ad','#f4ac7d','#a9cd75'][fruitNow];
  const groups=[[-85,12],[-52,-23],[-11,22],[38,-14],[73,18]];
  const tree=branch+at(496,155,1,
    e(-74,0,59,46,canopy)+e(0,-16,91,62,canopy)+e(79,0,65,41,canopy)+
    groups.map(([x,y])=>at(x,y,1,fruit(fruitNow))).join(''));
  const wheel=x=>e(x,84,38,38,'#454558')+e(x,84,20,20,'#6795bf')+e(x,84,8,8,'#adbdc2');
  const cart=p('M-170 24H-34l-12 55h-108Z','#f6bb57')+rect(-174,22,148,19,4,'#ffd56d')+
    Array.from({length:Math.min(i+(ok?1:0),order.length)},(_,j)=>'<g data-mom-picked="'+j+'"'+(ok&&!end&&j===i?' class="mom-picked-new"':'')+'>'+at(-147+29*j,22,.86,fruit(fruitAt(j)))+'</g>').join('')+
    p('M-49 57h35l27-43h107l16 33-12 30H-49Z','#f4b83a')+
    rect(33,14,98,29,8,'#ffcf55')+rect(66,42,44,31,4,'#aaac9e')+line('M70 49h32m-32 7h32m-32 7h32','#838f96',3)+
    line('M112 17v-44q0-18 15-21','#8d9198',8)+
    at(0,18,.61,e(-29,-21,14,15,'#cd865a')+e(29,-21,14,15,'#cd865a')+e(0,-22,36,37,'#c6865a')+
    e(0,-15,28,26,'#ffdcac')+p('M-37-37q8-30 34-28 25 1 36 23Z','#f3a342')+e(-8,-20,5,7,'#384a58')+e(10,-20,5,7,'#384a58')+
    line('M-8 0q8 9 17-1','#aa6255',3)+p('M-21 10q18 5 41 0l11 39h-63Z','#77a9d8')+
    (end?line('M-15 17-42-10m54 28 31-31','#77a9d8',12):''))+wheel(-112)+wheel(-8)+at(98,18,.8,wheel(0));
  const barn=p('M672 286l124-124 123 124v155H672Z','#d96e5c')+p('M653 288l144-147 137 142-18 13-119-122-128 124Z','#f2d2b7')+
    rect(758,342,80,99,4,'#99574e')+line('M674 286h244m-120-114v111','#f5dac1',8);
  return svg(rect(0,0,960,540,0,'#83bae8')+p('M0 268 202 103 405 263 771 119 960 207v192H0Z','#9bcde8')+
    p('M0 292q160-135 382-2t578-25v235H0Z','#9ac96c')+p('M0 350q461-43 960 4v186H0Z','#f9be70')+
    (end?barn:tree)+
    [0,1].map(j=>at(245+48*j,289-15*j,.87,e(0,0,23,14,'#f9f4e8')+e(17,2,9,9,'#424554')+
     line('M-12 7v12m20-11v11','#424554',3))).join('')+
    '<g class="'+(end?'mom-cart-final':ok?'':'mom-cart-drive')+'">'+at(end?478:535,320,1.23,cart)+'</g>'+
    (ok&&!end?'<g class="mom-fruit-fall">'+at(489,220,1,fruit(fruitNow))+'</g>':''),'mom-orchard');
 }
 function paper(){
  return svg(rect(0,0,960,540,0,'#f7a8b8')+e(500,477,562,143,'#fbb7c0')+
   e(165,426,52,22,'#dd8e9e')+e(161,406,31,35,'#e893aa')+e(809,441,55,32,'#aad9a9')+
   e(820,425,5,5,'#7db7cd')+e(792,432,5,5,'#79bbcd')+e(834,446,4,5,'#7caacf'));
 }
 return Object.freeze({learn,know,read,quiz,paper});
})();
