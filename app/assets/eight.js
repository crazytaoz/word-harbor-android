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
   const wave=s.phase==='pose'||s.phase==='photo';
   const photo=s.phase==='photo'?
      '<g class="eight-photo" transform="rotate(-6 484 236)">'+r(351,89,283,327,17,'#f8f2e6')+
      r(368,108,250,268,7,'#dba1c8')+a(492,239,.91,boy(s.selected,true))+
      l('M581 109v-23q0-21 15-18t11 15v37q-2 11-12 8','#b68aa1',5)+'</g>':'';
   const fit=s.phase==='fit'?'<g class="eight-flying">'+a(822,161+s.selected[s.step]*67,.9,dressPart(s.step,s.selected[s.step]))+'</g>':'';
   return wrap('dress',stage()+a(470,260,1.64,boy(s.selected,wave))+fit+photo)+
     (wave?'':'<div class="eight-rail" aria-label="'+name+'">'+items.map((item,i)=>
       '<button data-eight-item="'+i+'" '+(s.phase!=='pick'?'disabled':'')+' aria-label="'+item+'"><svg viewBox="-52 -46 104 92" aria-hidden="true">'+dressPart(s.step,i)+'</svg></button>').join('')+
       '<div class="eight-tabs" aria-hidden="true">'+[0,1,2,3].map(i=>'<span class="'+(i===s.step?'on':'')+'"><svg viewBox="-52 -46 104 92">'+dressPart(i,0)+'</svg></span>').join('')+'</div></div>')+
     '<p class="eight-tip" role="status">'+(s.phase==='photo'?'照片拍好啦！':wave?'来摆个姿势！':'给小朋友选'+name+'。')+'</p>';
 }
 return Object.freeze({intro,dress,wrap,dressPart});
})();
