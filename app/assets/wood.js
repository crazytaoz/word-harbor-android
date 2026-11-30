/* EP41 handmade artwork: carousel, wooden figures, workshop and four orchard crops. */
const WoodArt=(()=>{
 'use strict';
 const {p,r,e,a,l,rep,star,cloud}=TwoArt;
 const svg=(name,s)=>'<svg class="wood-picture wood-'+name+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+s+'</svg>';
 const points=[[181,279],[400,279],[763,273],[600,340],[283,386],[515,393],[847,376],[709,394]];
 function eyes(nose='#995f64'){
  return e(-14,-5,6,8,'#f6e5cc')+e(14,-5,6,8,'#f6e5cc')+
    e(-14,-4,2.8,4.7,'#665264')+e(13,-4,2.8,4.7,'#665264')+e(0,6,4,3,nose);
 }
 function figure(i){
  const body=['#bc946e','#a77e65','#ba8864','#c79e77','#ba8e76','#af8267','#c49d7c','#ad856a'][i%8];
  return l('M0-34v84m-44-15h88M-3 41l-24 36m31-36 29 36','#916e61',17)+
   l('M0-40v84m-44-15h88M-3 37l-24 36m31-36 29 36',body,13)+
   r(-22,-46,44,53,9,body)+l('M-15-28q8 11 3 19m21-13q-5 14 0 25m-27 24q13-3 30 3','#d5a784',2)+
   a(0,-20,.84,eyes())+
   ([1,7].includes(i)?r(-22,-62,44,15,5,'#6e6370')+r(-31,-50,62,9,3,'#79717e')+
     p('M0 5q-20-9-20 0l2 13 19-8 18 8 3-16Z','#c78991'):
    [2,5].includes(i)?l('M-20 10q20 8 39-2m-7 3 9 26','#bf7885',8):
    i===0||i===6?p('M-20-46l-7-21 16 8 10-13 12 14 15-9-7 21Z',i===6?'#e2c07c':'#df9cb9'):
    e(-19,-14,5,4,'#dfa6a4')+e(19,-14,5,4,'#dfa6a4'));
 }
 function pony(c='#e8d7bd',mane='#d796a0'){
  return p('M-27-10q-11-27-7-40l12-16 13 1 14 13 4 16 32 3q14 8 14 23l-8 16H-32l-9-10Z',c)+
   p('M-30-49q7-34 23-16l17 26-10 8-16-30-8 13Z',mane)+
   p('M45-19q22-20 32 2 12 19-4 23l-11-19-20 2Z','#b2add4')+
   l('M-22 2l-16 23m33-25L4 25m27-26 14 24m-5-25 18 16','#dcc3ae',6)+e(-21,-43,4,4,'#766173')+
   r(1,-31,26,14,5,'#93b9c3');
 }
 function carousel(){
  return e(0,66,112,30,'#d0b39b')+r(-101,45,202,22,10,'#bd928a')+
   l('M-73 38v-93m73 101v-104m77 93v-92','#ae8d73',6)+
   a(-60,23,.67,pony())+a(7,33,.64,pony('#ecdcc6','#a8b4d1'))+a(72,19,.65,pony('#efe2c8','#d89ca4'))+
   p('M-119-54q55-63 119-75 65 14 119 75Z','#dc9d85')+p('M-84-54q37-56 83-75 35 16 71 75Z','#e8b17a')+
   rep(10,i=>e(-100+i*22,-51,5,5,'#f3d08e'));
 }
 function playground(){
  return r(0,0,1000,500,0,'#b9d9db')+rep(4,i=>a(107+i*241,117+(i%3)*15,.62,cloud('#edf0db')))+
    p('M0 235q220-110 460-15 230-54 540 16v199H0Z','#a9c5ab')+
    r(0,273,1000,227,0,'#e9c49e')+e(505,372,483,78,'#eac9aa')+
    a(208,203,.92,carousel())+l('M413 266l151-25m-84 14-17 40h52Z','#a0bd9a',8)+r(400,255,33,10,5,'#d29b9c')+r(546,233,32,10,5,'#d29b9c')+
    l('M687 271l29-122h96l39 121m-148-3 26-112m75-1 30 116','#85aac1',8)+
    l('M745 154v57m18-57v57m27-57v57m16-57v57','#b1a7a8',3)+r(736,209,35,9,4,'#a5bea3')+r(781,209,35,9,4,'#a5bea3')+
    [[78,293],[921,218]].map(([x,y],i)=>a(x,y,.9,l('M0 20v125','#c5aa8e',8)+e(0,0,33,33,i?'#dba2b8':'#e8bf85')+
      l('M-21 14q42 1 35-34M-23-8q18-15 28 7 5 16-12 15','#f5dbaf',6))).join('')+
    a(889,413,.87,e(0,22,33,13,'#d39d80')+'<g class="wood-balloon">'+
    l('M0 17v-96m0 31-23-31m23 23 26-35','#dfae72',17)+e(0,-101,19,24,'#e5bc80')+
    e(-5,-101,3,4,'#79697b')+e(6,-101,3,4,'#79697b')+p('M-17-118q10-27 23-12l13 18Z','#d78c91')+'</g>');
 }
 function freeze(s,row){
  let actors='',buttons='';
  for(let i=0;i<row.count;i++){
   const [x,y]=points[i],chosen=s.found.includes(i),moves=s.phase==='dance'&&row.targets.includes(i);
   const raised=chosen?'wood-exit':moves?'wood-dance':s.miss===i?'wood-shake':'';
   actors+=a(x,y,.88,'<g class="'+raised+'">'+figure(i)+(chosen?'<text x="0" y="-70" fill="#7db58e" text-anchor="middle" font-size="51" font-weight="bold">木</text>':'')+'</g>');
   buttons+='<button type="button" class="wood-pick" data-wood-pick="'+i+'" style="left:'+((x-48)/10)+'%;top:'+((y-65)/5)+'%" aria-label="选第'+(i+1)+'个木头人" '+(s.phase!=='choose'||chosen?'disabled':'')+'></button>';
  }
  const notes=s.phase==='dance'?rep(6,i=>'<text class="wood-note" x="'+(119+i*141)+'" y="'+(152+(i%3)*68)+'" fill="#7e6d83" font-size="29">♪</text>'):'';
  const badge=s.phase==='choose'?'<circle cx="929" cy="99" r="24" fill="#f4dba3"/><circle cx="929" cy="99" r="17" stroke="#fcf0c7" fill="none" stroke-width="4"/>':'';
  const hint=s.phase==='dance'?'仔细看，谁跟着音乐动起来了？':s.phase==='clear'?'找到了！':s.miss===null?'点一下刚才动过的木头人。':'再看看，刚才还有谁动了？';
  return svg('freeze',playground()+actors+notes+badge)+buttons+
    '<p class="wood-round">第 '+(s.round+1)+' 轮</p><p class="wood-hint" role="status">'+hint+'</p>';
 }
 function intro(){
  return svg('intro',r(0,0,1000,500,0,'#c3b9d9')+a(488,262,.85,TwoArt.blueDog())+
    r(349,177,300,190,26,'#f0d99f')+r(364,189,270,163,17,'#fae7b7')+
    '<text x="499" y="313" text-anchor="middle" font-size="130" font-weight="bold" fill="#746777">木</text>');
 }
 function monster(){
  return e(0,8,58,66,'#dba595')+e(0,27,42,44,'#f3d7c3')+e(0,-55,59,55,'#e1a79d')+
    l('M-30-92l-6-25m70 23 9-22','#d99aa4',6)+e(-36,-119,11,11,'#e4a2b7')+e(43,-113,11,11,'#e4a2b7')+
    a(0,-62,1.2,eyes())+l('M-10-38q11 11 20 0','#a77580',4)+e(-42,-39,7,4,'#efb2b5')+e(40,-42,7,4,'#efb1b5');
 }
 function recognize(n){
  const tree=l('M0-15v-194m0 45-74-43m75 46 80-42M0-35l-37 42m36-43 36 39m-34-40-79 27','#b78d66',34)+
   l('M-9-45l1-113m0 20-52-33m56 44 53-34','#d4aa80',8)+e(-76,-211,27,16,'#9ebc87')+e(80,-211,30,17,'#a5c695');
  const gathered=n>=2?a(759,393,.8,'<g transform="rotate(-18)">'+monster()+'</g>')+
   l('M733 321l45-50m-34 59 45-39m-39 44 52-31','#b99376',8):'';
  const bed=n>=3?r(640,349,283,48,13,'#c4a17f')+r(649,337,264,26,11,'#e0bf9e')+
    l('M645 385v32m265-32v32M646 393v-73m271 73v-55','#bf9b7a',9)+
    rep(8,i=>l('M'+(669+i*30)+' 352v32','#d1ac8a',4)):'';
  const asleep=n>=4?a(773,341,.73,'<g transform="rotate(82)">'+monster()+'</g>')+
    '<text class="wood-sleep" x="805" y="283" fill="#9389a5" font-size="37" font-weight="bold">Z</text>':'';
  return svg('know',r(0,0,1000,500,0,'#c6d7ad')+e(673,414,305,49,'#b4caa3')+
    a(n?574:633,418,n?.78:1.09,tree)+
    (n>=1?'<text x="579" y="281" text-anchor="middle" font-size="109" font-weight="850" fill="#87926c">木</text>':'')+
    (n===2?gathered:n>=3?bed+(asleep||a(773,349,.64,monster())):''));
 }
 function carpenter(){
  return e(61,37,38,27,'#c69b80')+r(-37,-1,78,77,20,'#8eb3c5')+
   p('M-28 46-23 15h50l7 47-9 24h-53Z','#e2c48a')+
   l('M-17 2v32m36-34v31','#efd29a',7)+e(1,-43,54,55,'#d8a680')+
   e(-45,-61,16,20,'#d5a17f')+e(48,-60,16,19,'#d5a17f')+e(-24,-45,22,25,'#f5dfc3')+e(25,-44,22,25,'#f5dfc3')+
   e(-23,-44,7,9,'#6c5d69')+e(25,-44,7,9,'#6c5d69')+
   '<g fill="none" stroke="#9e7d70" stroke-width="4"><circle cx="-24" cy="-44" r="24"/><circle cx="25" cy="-44" r="24"/><path d="M0-44h4"/></g>'+
   e(-2,-23,11,7,'#c58d75')+r(-8,-5,15,10,3,'#fff3d5');
 }
 function log(){
  return r(-75,-43,120,82,12,'#b58e74')+l('M-57-31h68m-58 21h69m-56 23h68','#a78b70',4)+
    e(35,-4,45,41,'#e3b98a')+e(38,-4,33,30,'#cb9f71')+e(38,-4,24,21,'#e9c498')+e(38,-4,16,13,'#d6ae88')+e(38,-4,6,6,'#c39c74');
 }
 function reading(n,success){
  const count=n+(success?1:0);
  const saw=l('M-48 45 0-48m1 0 55 93','#bf8391',9)+p('M-33 4 50-13 60-3l-4 8-6-3-6 6-7-2-6 6-6-3-6 6-6-3-6 6-6-3-6 6-6-3-8 5Z','#a3a7b9');
  const project=count===0?'':count===1?a(488,406,1.09,log()):count===2?
   a(480,405,.78,log())+a(509,375,1.03,'<g class="wood-saw">'+saw+'</g>'):
   a(490,410,1.38,e(0,18,72,23,'#9cbda7')+r(-63,4,124,23,9,'#b4b2ca')+
    rep(8,i=>e(-55+i*16,14,4.5,4.5,['#e6c093','#d8adc3','#acc4d0'][i%3]))+'<g class="wood-ride">'+pony()+'</g>');
  return '<div data-wood-project="'+count+'">'+svg('reading',r(0,0,1000,309,0,'#b9cdb6')+
    rep(14,i=>r(i*74,0,37,310,0,'#b0c6af'))+r(0,309,1000,191,0,'#ddbc9d')+
    rep(5,i=>l('M0 '+(337+i*37)+'h1000','#d0af96',3))+
    a(192,136,1,e(0,0,37,34,'#e4ad82')+e(0,0,24,23,'#efcca0')+l('M0-14v14l13 5','#a8887a',4))+
    r(83,225,83,113,13,'#bd9a7f')+l('M97 322v-74m18 84v-86m18 83v-75','#d7b397',6)+
    r(799,186,139,158,10,'#c3a083')+rep(3,i=>r(807,206+i*53,122,11,5,'#e2bf99'))+
    rep(6,i=>r(820+i%3*42,188+Math.floor(i/3)*56,16,15,5,i%2?'#90b0b8':'#c58e8e'))+
    a(715,373,1.1,'<g class="wood-ride">'+carpenter()+'</g>')+project)+'</div>';
 }
 function quiz(n,ok,end){
  const barn=end?svg('orchard-close',r(771,139,159,162,8,'#d69a9b')+p('M741 156 850 83 964 156Z','#e1ae8c')+
     r(812,203,77,91,14,'#ae8288')+l('M816 209l65 79m2-79-67 79','#e7bbb0',6)):'';
  return '<div class="wood-quiz-state" data-wood-crops="'+(end?4:n+(ok?1:0))+'">'+HorseArt.quiz(n,ok,end)+barn+'</div>';
 }
 return Object.freeze({intro,freeze,svg,pony,recognize,reading,quiz});
})();
