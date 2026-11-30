/* EP42 handmade stage, photographed costume, and the two offset strokes of 八. */
const EightArt=(()=>{
 'use strict';
 const {p,r,e,a,l,rep,star}=TwoArt;
 const wrap=(name,art)=>'<svg class="eight-art eight-art-'+name+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+art+'</svg>';
 const shirts=['#46364d','#e58ba4','#9a7874','#f3a63b'];
 const tones=['#6c3830','#68403f','#473244','#b64b65'];
 function dressPart(step,i){
   if(step===0)return p('M-8-31l-23 4-13 35 16 7 7-20-2 39H0l11-55Zm25 1 23 3 11 34-17 9-6-20 1 38H4Z',shirts[i]);
   if(step===1)return l(['M-4-3Q-20 14-31 6q-5-7 1-8M4-2Q19 13 31 6q5-7-1-8','M-4-4Q-20 15-32 7-43-2-31-7M4-4Q20 15 32 7 43-2 31-7','M-3-4l-15 12-21-7M3-4 18 8 39 1','M-3-3q-18 16-30 7M3-3q18 16 30 7'][i],tones[i],[6,10,8,12][i]);
   if(step===2)return l(['M-10-20Q-26-15-29 8m38-28Q28-14 29 8','M-13-20q-22 29-20 43m45-43q22 29 20 43','M-12-20q-17 28-32 24m54-24q17 28 32 24','M-11-22Q-35-1-27 17m40-39Q38-1 28 17'][i],'#372d45',10);
   return e(-23,3,12,14,'#fff1ed')+e(23,3,12,14,'#fff1ed')+
     l('M-30-2v-9m6 8v-14m7 16v-10m35 8v-10m6 10v-14m6 15v-9','#fff1ed',5);
 }
 function boy(s,wave){
   const [shirt,mustache,hair,hand]=s;
   return e(0,104,62,11,'#b05992')+
     l('M-20 63v36m40-36v36','#fff0df',20)+e(-23,101,18,9,'#ec9e4f')+e(23,101,18,9,'#ec9e4f')+
     r(-30,14,60,62,17,'#fff4e6')+
     (shirt===undefined?'':a(0,44,.88,dressPart(0,shirt)))+
     l(wave?'M-26 37l-35-18-7-39m94 57 29 11':'M-26 38l-31 19m83-19 31 19','#f4aa90',13)+
     (hand===undefined?'':wave?a(-67,-22,.82,'<g class="eight-wave">'+e(0,0,13,15,'#fff4ed')+l('M-7-6v-9m7 6v-12m7 15v-8','#fff4ed',5)+'</g>')+e(55,48,11,13,'#fff2e9'):a(0,56,.93,e(-56,0,11,13,'#fff2e9')+e(56,0,11,13,'#fff2e9')))+
     (hair===undefined?'':a(0,-39,1.28,dressPart(2,hair)))+
     e(0,-28,52,49,'#f1ad91')+e(-46,-23,11,13,'#f7b798')+e(46,-23,11,13,'#f7b798')+
     p('M-53-35q-5-50 51-48 53 0 51 43-18-3-28-21-7 12-25 17l4-14q-28 19-53 23Z','#40304a')+
     l('M-36-41q14-9 25-4m22 0q12-5 24 4','#53364b',6)+
     e(-22,-28,6,9,'#452b40')+e(22,-28,6,9,'#452b40')+e(0,-21,8,5,'#df8b80')+
     (mustache===undefined?'':a(0,-13,1.0,dressPart(1,mustache)))+
     l('M-8 5q8 7 16 0','#aa5f69',3);
 }
 const notes=(x,y)=>a(x,y,1,e(0,-54,31,31,'#d66cb1')+e(0,7,41,40,'#e27eb8')+
    e(0,-54,14,14,'#9b528f')+e(0,7,23,23,'#9b528f')+e(0,7,13,13,'#bf70ae'));
 function stage(){
   return r(0,0,1000,500,0,'#784fa4')+rep(13,i=>r(i*82,0,31,410,16,i%2?'#8963b5':'#69438f'))+
    p('M425 21h114l155 372H261Z','#b683c5')+p('M452 34h62l87 341H359Z','#d7a4d2')+
    r(429,0,106,30,12,'#452e6b')+rep(19,i=>e(i*54+12,37+Math.sin(i*.44)*15,8,8,'#ffe1a5'))+
    e(468,406,408,84,'#b873ad')+e(470,384,399,84,'#f1afc9')+e(470,373,354,68,'#ea96bd')+
    rep(13,i=>e(127+i*56,416+Math.sin(i*.25)*20,9,7,'#ffe2a5'))+
    rep(11,i=>p('M'+(146+i*64)+' 467l16-19 14 19Z','#a9c586'))+notes(122,321)+notes(742,318);
 }
 function intro(){
   return wrap('intro',r(0,0,1000,500,0,'#cdbee0')+a(498,253,1.08,TwoArt.blueDog())+
    r(381,193,236,161,22,'#f6db9e')+'<text x="499" y="315" text-anchor="middle" font-size="122" font-weight="bold" fill="#885e8c">八</text>');
 }
 function dress(s,items,name){
   const wave=s.phase==='pose'||s.phase==='photo',ready=s.phase==='shutter';
   const photo=s.phase==='photo'?
      '<g class="eight-photo" transform="rotate(-6 484 236)">'+r(351,89,283,327,17,'#f8f2e6')+
      r(368,108,250,268,7,'#dba1c8')+a(492,239,.91,boy(s.selected,true))+
      l('M581 109v-23q0-21 15-18t11 15v37q-2 11-12 8','#b68aa1',5)+'</g>':'';
   const fit=s.phase==='fit'?'<g class="eight-flying">'+a(822,161+s.selected[s.step]*67,.9,dressPart(s.step,s.selected[s.step]))+'</g>':'';
   return wrap('dress',stage()+a(470,260,1.64,boy(s.selected,wave))+fit+photo)+
     (ready?'<button class="eight-shutter" data-eight-shutter aria-label="拍照"><svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#fff3e7" d="M12 20h9l4-8h14l5 8h8q6 0 6 6v21q0 6-6 6H12q-6 0-6-6V26q0-6 6-6Z"/><circle cx="32" cy="35" r="11" fill="#9366bb"/><circle cx="32" cy="35" r="6" fill="#cda4de"/></svg></button>':'')+
     (wave||ready?'':'<div class="eight-rail" aria-label="'+name+'">'+items.map((item,i)=>
       '<button data-eight-item="'+i+'" '+(s.phase!=='pick'?'disabled':'')+' aria-label="'+item+'"><svg viewBox="-52 -46 104 92" aria-hidden="true">'+dressPart(s.step,i)+'</svg></button>').join('')+
       '<div class="eight-tabs" aria-hidden="true">'+[0,1,2,3].map(i=>'<span class="'+(i===s.step?'on':'')+'"><svg viewBox="-52 -46 104 92">'+dressPart(i,0)+'</svg></span>').join('')+'</div></div>')+
     '<p class="eight-tip" role="status">'+(s.phase==='photo'?'照片拍好啦！':ready?'点一下相机。':wave?'来摆个姿势！':'给小朋友选'+name+'。')+'</p>';
 }
 function pig(){
   return e(0,51,75,34,'#a6bf85')+e(0,9,51,58,'#f5e9dc')+
    p('M-54 0 0 23l54-23-16 45h-76Z','#9fbadf')+e(-28,46,34,13,'#f0b39b')+e(29,46,34,13,'#f0b39b')+
    p('M-41-60q-43-15-32 20t34 11m80-31q43-15 32 20t-34 11','#edaaa3')+
    e(0,-44,62,50,'#f3b19f')+l('M-31-58q9-6 18 0m24 0q10-7 19 0','#723e47',5)+
    e(-18,-48,5,8,'#674151')+e(19,-48,5,8,'#674151')+e(0,-36,21,14,'#e58f92')+
    e(-7,-37,3,4,'#b76778')+e(8,-37,3,4,'#b76778')+a(0,-19,.93,dressPart(1,1));
 }
 function bao(cx,cy,size){
   return a(cx,cy,size,e(0,0,15,11,'#fff0cf')+e(0,-3,11,8,'#fff8e5')+l('M-5-6q5-8 10 0','#e0bb9b',2));
 }
 function recognize(n){
   if(n<2)return wrap('know',r(0,0,1000,500,0,'#c1e0e7')+e(640,246,190,134,'#d9eef0')+
      a(681,232,n===0?3:1.8,'<g class="eight-mustache">'+dressPart(1,1)+'</g>')+
      (n?'<text x="676" y="371" text-anchor="middle" fill="#428887" font-size="94" font-weight="bold">八</text>':''));
   const plate=n>=3?a(669,337,1,e(0,19,92,20,'#c39879')+
      rep(n===4?5:8,i=>bao(-64+i%4*42,-Math.floor(i/4)*21,.95))+
      '<g class="eight-snack">'+bao(53,-27,1)+'</g>'):'';
   return wrap('know',r(0,0,1000,500,0,'#c1e0e7')+
     e(672,401,300,64,'#a4c98c')+e(670,383,268,48,'#b6d49a')+
     a(884,344,1,r(-28,-39,64,67,10,'#bd906b')+e(3,-40,32,13,'#e4be88')+e(3,-40,22,6,'#c89c76'))+
     rep(6,i=>a(454+(i<3?i*23:399+(i-3)*23),397-(i%3)*8,1,l('M0 0q0-22 14-29m-14 28q-18-20-18-24','#8dbb7c',6)))+
     a(680,298,1.62,'<g class="eight-pig">'+pig()+'</g>')+plate);
 }
 const fishColors=['#ecad66','#f3ca73','#83bad9','#9dc786','#efb57f','#e7d095','#90c2c8','#d199b9'];
 function fish(i){
   const c=fishColors[i],face=i===0?r(-30,-19,51,40,10,c):e(-6,0,i%2?30:26,i%2?20:16,c);
   return p('M13-2 41-21l-2 39Z',c)+face+e(-20,-4,10,11,'#fff2e2')+
     e(-23,-4,4,6,'#4e5e88')+l('M-35 7q9 7 15 1','#9d6b87',2.6)+e(1,5,9,5,'#edb17a');
 }
 function reading(n,ok){
   return wrap('read',r(0,0,1000,500,0,'#527fae')+
    p('M0 39q323 49 491 5t509 5v353H0Z','#628ebc')+
    p('M0 395q170-61 366-19 238 36 388 6t246 2v116H0Z','#e7b69c')+
    p('M0 109q97 19 91 136 90 45 31 164H0Zm1000-9q-94 42-81 147-114 22-70 147h151Z','#6d759a')+
    rep(9,i=>a((i<4?29:775)+i%5*47,439-(i%3)*12,1,l('M0 0q13-39 4-74m1 46q-24-24-22-39m25 48q14-9 17-27',['#a7c897','#e7a5b2','#f2d9c2'][i%3],9)))+
    rep(12,i=>'<circle class="eight-bubble" cx="'+(66+i*80)+'" cy="'+(80+i%4*85)+'" r="'+(3+i%4*2)+'" fill="none" stroke="#b8e6ea" stroke-width="2" style="animation-delay:-'+i*.33+'s"/>')+
    rep(8,i=>a(223+i%4*175,141+Math.floor(i/4)*131+i%3*22,.9,'<g class="eight-fish" style="animation-delay:-'+i*.56+'s">'+fish(i)+'</g>'))+
    (ok?'<text class="eight-good" x="508" y="243" text-anchor="middle" font-size="68" fill="#fff3dc">👍</text>':''));
 }
 function animal(i){
   if(i===1)return e(-7,8,32,20,'#fff0dd')+l('M9 3q-6-39 12-52','#fff0dd',14)+e(22,-44,12,9,'#fff0dd')+
    p('M30-48l18 6-17 6Z','#eaa64f')+e(22,-48,2.5,3.5,'#634f67')+l('M-15 23v13m18-13v13','#e4a059',4);
   const c=i===0?'#e9a9bd':i===2?'#eea59f':'#fff0dd';
   return e(-4,9,38,23,c)+e(0,-13,30,26,c)+
      (i===0?e(-12,-43,8,23,c)+e(12,-44,8,24,c)+e(-11,-47,4,13,'#d78bab')+e(12,-46,4,13,'#d78bab'):
      i===2?p('M-20-26l-15-14 4 24m54-12 15-12-4 22Z',c)+p('M-8-36l-9-9-2 12m12-3 9-10 3 12Z','#d55966'):
      p('M-22-31l-12-14-4 15m59-2 12-13 5 15Z','#d7b49b')+e(-13,-20,10,10,'#70607c')+e(13,18,12,10,'#70607c'))+
      e(-10,-14,4,5,'#61475f')+e(10,-14,4,5,'#61475f')+e(1,4,16,8,i===0?'#f6d0ca':'#dfa0ad')+
      e(-4,2,2,3,'#a56c86')+e(7,2,2,3,'#a56c86');
 }
 const wheel=q=>e(0,0,q,q,'#615672')+e(0,0,q*.69,q*.69,'#e8bd76')+e(0,0,q*.35,q*.35,'#9d8585');
 function quiz(i,ok,end){
   const count=end?4:i+(ok?1:0);
   const background=r(0,0,1000,500,0,'#b9dfe5')+a(184,116,.78,TwoArt.cloud('#f4eede'))+a(615,86,.67,TwoArt.cloud('#f4eede'))+
    p('M0 260q228-82 457-27 159-83 543 13v197H0Z','#a5c887')+
    p('M0 335q332-23 603 0 214 23 397-14v179H0Z','#e6bd82')+
    rep(7,j=>a(27+j*35,344,.86,l('M0 0v-62','#a9aa71',6)+e(-3,-47,6,13,'#f1cf77')+p('M-3-16q-20-8-24-22 26 3 24 22Z','#8faf74')))+
    (end?r(763,223,176,129,9,'#f2e5cd')+p('M736 231l64-86h99l67 86Z','#cd777b')+r(808,272,91,78,9,'#bd877b')+
      l('M810 274l87 72m0-72-87 72','#ebcba2',5)+e(738,345,29,18,'#dfb973'):
      a(825,259,.77,r(-17,-91,41,112,9,'#d7ac88')+'<g class="eight-mill">'+l('M-57-51L70-133M-32-141 44-42','#eee4ce',13)+e(6,-90,9,9,'#d89884')+'</g>'));
   const trailer=r(-243,-54,218,52,9,'#a67b60')+l('M-237-44h202m-196 15h191m-190 16h190','#d6a87e',4)+
    l('M-224-60h84m-64-11h91','#b98d6c',10)+a(-202,0,1,wheel(24))+a(-65,0,1,wheel(24))+
    rep(count,j=>a(-210+j*47,-62,.67,'<g class="'+(ok&&j===i?'eight-board':'')+'" data-eight-boarded="'+j+'">'+animal(j)+'</g>'));
   const tractor=r(-15,-75,146,72,12,'#d67170')+r(53,-81,81,45,9,'#df807c')+
    l('M121-69H89m32 9H89m32 9H89m-19-23v-39h16','#976779',5)+
    a(7,-2,1,wheel(35))+a(113,4,1,wheel(24))+
    a(10,-97,.9,e(0,0,24,23,'#e3ac8b')+p('M-28-8v-20h49l5 19Z','#7aa6d0')+
    e(-8,0,4,6,'#6a5366')+e(8,0,4,6,'#6a5366')+l('M-15 12q9 4 14-3 8 8 14 3','#8e5c61',5));
   return '<div class="eight-quiz-state" data-eight-riders="'+count+'">'+wrap('quiz',background+
    a(end?631:683,366,.95,'<g class="'+(end?'eight-leave':'')+'">'+trailer+tractor+'</g>')+
    (!ok&&!end?a(280,365,1.1,animal(i),'data-eight-waiting="'+i+'"'):'')+(end?TwoArt.confetti():''))+'</div>';
 }
 function writing(){
   return wrap('write',r(0,0,1000,500,0,'#b0d4a5')+e(119,500,149,89,'#92b981')+
      e(901,499,162,87,'#bba6cb')+rep(9,i=>e(790+i*24,464+i%3*14,8,7,'#dbc5dd')));
 }
 return Object.freeze({intro,dress,wrap,dressPart,recognize,reading,quiz,writing});
})();
