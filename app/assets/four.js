/* EP30 original artwork, layered so the train, prizes and cage can move independently. */
const FourArt=(()=>{
 'use strict';
 const {p,e,r,l,a,svg:old,rep,star,cloud,blueDog}=TwoArt;
 const svg=(n,b)=>old('four-'+n,b).replace('class="two-picture ','class="four-picture ');
 function intro(){
   return svg('intro',r(0,0,1000,500,0,'#c5b5df')+e(517,390,245,29,'#a393c7')+
     a(501,193,1.06,'<g class="two-dog-peek">'+blueDog()+'</g>')+
     r(326,186,337,199,25,'#d3b58a')+r(318,184,331,189,25,'#f2d9a4')+
     r(345,205,275,144,16,'#fce9b7')+
     '<rect x="356" y="212" width="251" height="128" rx="12" fill="none" stroke="#c8a98c" stroke-width="3" stroke-dasharray="8 6"/>'+
     l('M437 244l10 72m-10-72 125-8-14 79m-65-72q1 29-18 46m55-51q-6 38 9 43l18-1m-100 33 101-2','#64516b',7)+e(450,190,17,11,'#fff3dc')+e(554,190,17,11,'#fff3dc'));
 }
 function routes(){
   const paths=FourRail.tracks.map(row=>row.map((i,j)=>(j?'L':'M')+FourRail.pts[i].join(' ')).join(''));
   const ties=FourRail.tracks.map(row=>row.slice(1).map((b,i)=>{
     const [x,y]=FourRail.pts[row[i]],[u,v]=FourRail.pts[b],h=Math.hypot(u-x,v-y),z=h/Math.ceil(h/21);
     return rep(Math.ceil(h/21),j=>{const f=(j+.48)*z/h,px=x+(u-x)*f,py=y+(v-y)*f;
       return l(`M${px-(v-y)/h*13} ${py+(u-x)/h*13}L${px+(v-y)/h*13} ${py-(u-x)/h*13}`,'#ac8d75',5);});
   }).join('')).join('');
   return ties+paths.map(d=>l(d,'#6f98bb',15)+l(d,'#c6dbe1',7)+l(d,'#789ebc',2.5)).join('');
 }
 function crate(){return r(-19,-17,38,34,5,'#bb8c63')+r(-15,-14,30,28,3,'#dfb479')+l('M-12-10 12 10m-23 0 23-20','#ad7c62',3)+e(12,10,2,2,'#eccea0');}
 function engine(yellow=false,cargo=0){
   return e(0,7,52,13,'#8b7b7655')+r(-41,-13,82,27,10,yellow?'#e9ba69':'#d88791')+
     r(-17,-15,35,30,5,'#eeb1b7')+e(-38,0,11,10,'#ede7d5')+e(37,0,11,10,'#ede7d5')+
     e(-39,-1,5,5,'#787680')+e(39,-1,5,5,'#787680')+
     rep(cargo,j=>a(-13+(j%3)*10,j<3?2:-6,.25,crate()));
 }
 function ground(){
   return r(0,0,1000,500,0,'#efd59b')+e(536,270,391,201,'#c6d493')+e(530,266,319,163,'#b6cd88')+
     rep(14,i=>a(37+(i*113)%956,175+(i*131)%303,.65,e(0,0,12,7,'#d6bd9e')+l('M-15-2q-6-12 4-12m15 6q12-13 16-5','#b6bd81',3)))+
     rep(5,i=>a(48+i*221,i%2===0?431:119,1,e(0,4,44,25,'#8fb383')+e(-18,-13,36,25,'#a5c487')+e(17,-15,33,25,'#b4cc91')));
 }
 function station(){
   return r(-45,-18,90,43,8,'#6e9fcb')+r(-36,-14,72,36,7,'#b0cde6')+l('M-40-10h80m-64 29h48','#f3cd7b',6)+a(0,-2,.58,crate());
 }
 function learn(){
   return svg('learn',ground()+routes()+FourRail.boxes.map((v,i)=>a(v.x,v.y,1,crate(),'data-four-box="'+i+'"')).join('')+
     a(676,402,1,station(),'data-four-pad visibility="hidden"')+
     '<g data-four-smoke></g><g data-four-train></g><g data-four-lift></g><g data-four-win></g>');
 }
 function puff(){return e(0,0,12,9,'#f9f5dd')+e(7,-6,9,7,'#fff9e2');}
 function know(n){
   let core=routes();
   if(n===0)core+=l('M267 147l2 206 489 7 17-198-22-35-460-2-26 22m175-9q12 77-39 117m182-121q-13 84 32 114h57','#557e8f',7);
   if(n>0)core+=a(442,127,1,'<g class="four-know-train">'+engine(true)+
     (n===3?rep(4,j=>a(-51-27*j,0,.58,r(-19,-17,38,34,4,'#e5b37b')+l('M-13-9h27m-28 13h27','#f1d69c',4)+e(-11,13,5,4,'#856b7d')+e(11,13,5,4,'#856b7d'))):'')+'</g>');
   if(n===2)core+=[2,6,10,13].map((i,k)=>{const [x,y]=FourRail.pts[i];return a(x,y,1,r(-19,-17,38,34,5,'#eaceae')+r(-12,-10,23,20,4,'#f5d897')+e(-13,15,5,5,'#926f8a')+e(13,15,5,5,'#926f8a'),'class="four-know-car" style="--delay:'+k*.24+'s"');}).join('');
   return svg('know',r(0,0,1000,500,0,'#b7dce8')+e(702,303,302,176,'#cbeaf0')+
     a(389,104,.61,core)+(n>=3?TwoArt.confetti():''));
 }
 function monster(i,big=false){
   const c=['#de8a95','#82b799','#efc574','#ad94c7','#83b5db'][i],f=big?'#b1d7e6':'#fbf2e7';
   return e(0,14,27,8,'#8e758155')+e(0,-22,big?47:25,big?52:32,c)+
     e(-13,16,12,8,c)+e(15,16,12,8,c)+l('M-20-24-33-9m54-15 13 14',c,big?13:9)+
     (big?p('M-19-64-16-88l29 9v15Z','#729fc9')+e(0,-15,28,26,f)+e(-15,-43,7,9,'#6c6283')+e(16,-43,7,9,'#6c6283'):
      p('M-12-43-13-59l19 11 13-7-4 16Z',c)+e(0,-26,12,14,f)+e(0,-26,6,8,'#6f6184'))+
     l('M-7-8q7 7 15 0','#8f6f88',3);
 }
 function read(i,ok){
   const room=r(0,0,1000,500,0,'#eebdcc')+rep(13,j=>r(j*80,0,36,357,0,'#f6cfda'))+
    p('M0 0H147L91 343H0Zm1000 0H865l40 343h95Z','#8fb2d8')+
    r(0,365,1000,135,0,'#e4ab9b')+rep(7,j=>l(`M${j*192} 365l-78 135`,'#cf968f',4))+
    r(286,128,428,248,48,'#f6d6ac')+r(312,148,376,205,41,'#ffedbd')+
    a(618,319,.83,r(-40,-28,77,29,9,'#d6818b')+r(-16,-45,42,17,4,'#e89b92')+e(-22,4,8,8,'#82718a')+e(20,4,8,8,'#82718a'))+
    a(169,361,.92,e(0,6,56,12,'#c4889d')+l('M0 0v-81','#c98ea3',9)+p('M-54-80q11-66 53-65 50 3 51 62Z','#c592b9')+e(-16,-113,10,9,'#e8bed8'));
   let dolls='';
   if(i===0)dolls=a(486,327,1.1,'<g class="'+(ok?'four-out':'')+'">'+monster(4,true)+'</g>','data-four-dolls="big"');
   else dolls='<g class="'+(i===2&&ok?'four-carry':i===1&&ok?'four-out':'')+'" data-four-dolls="little">'+rep(4,j=>a((i===2?291:405)+j*51,334-(j%2)*13,.9,monster(j)))+'</g>';
   const changed=i>0||ok,off=i===2&&ok;
   let bars=l('M337 181h326v178h-326Z','#637fac',12);
   bars+=changed?l('M443 184q6 108-42 143m143-143v131q5 13 43 12','#6883ab',10):
     l('M442 184v162m103-162v162','#6883ab',10);
   if(!off)bars+=[[337,181],[663,181],[337,359],[663,359]].map(([x,y])=>a(x,y,1,p('M0-12 10-7 11 6 0 12-10 6-10-7Z','#c0c8cf')+e(0,0,4,4,'#8899ae'),'data-four-bolt')).join('');
   const wrench=i===2?a(698,241,1,'<g class="'+(ok?'four-wrench-turn':'')+'">'+l('M-64-21 89 20','#a6a3af',13)+
     p('M-68-37-91-31-106-13-95 9-69 9-54-7-75-6-86-17-73-25Z','#b0acb7')+a(92,20,1,star('#f5c783'))+'</g>'):'';
   return svg('read',room+dolls+'<g data-four-cage="'+(off?'moving':changed?'shaped':'straight')+'" class="'+(off?'four-carry':'')+'">'+bars+'</g>'+wrench+(off?TwoArt.confetti():''));
 }
 function streetActor(i,Gifted,live){
   const skins=['#f5e8dd','#e09b7d','#b68d7f','#e5bd84'],clothes=['#dc96b6','#8eaede','#93bd99','#d699b5'];
   const head=e(0,-68,32,30,skins[i]),c=clothes[i];
   const details=i===0?e(-13,-100,10,26,skins[i])+e(14,-103,10,28,skins[i])+e(-14,-103,5,17,'#df9fb8')+e(14,-106,6,18,'#df9fb8')+a(26,-91,.5,star('#f0bb9c')):
     i===1?p('M-23-81-40-118-8-98m34 23 6-43-27 23Z',skins[i])+p('M-29-58q30-20 57 0-19 20-28 19-17 0-29-19Z','#f8e6d1'):
     i===2?e(-25,-94,13,14,skins[i])+e(26,-93,14,14,skins[i])+l('M-29-36h59m-14 2 19 23','#df9da8',8):
     e(-25,-84,16,10,skins[i])+e(28,-84,17,11,skins[i])+l('M-12-90v-21m22 21v-23','#b08f7f',6)+e(-14,-72,5,5,'#b28772')+e(21,-61,6,5,'#b28772');
   return '<g class="'+(live?'four-gift-arrival':'')+'">'+e(0,13,43,13,'#877a8155')+r(-28,-51,56,57,19,c)+
     e(-15,9,14,8,c)+e(15,9,14,8,c)+head+details+e(-11,-67,4,6,'#776579')+e(13,-67,4,6,'#776579')+
     l('M-7-55q9 8 18-1','#9d7886',3)+l('M-25-27-42-13m65-14 17 10',c,9)+
     (Gifted?a(13,-17,.7,r(-22,-12,44,29,4,i===0?'#e8b68c':'#84aad3')+l('M-19-3h38M0-13v30','#d2d5e5',4)+'<path d="M0-10q-19-9-15-15 14-2 15 15 5-14 13-14 7 9-13 14" fill="none" stroke="#a18daf" stroke-width="4"/>','data-four-received'):'')+'</g>';
 }
 function quiz(i,ok,end){
   const n=ok?i+1:i;
   return svg('quiz',r(0,0,1000,500,0,'#ace0ea')+a(157,154,.86,cloud('#f3f5e4'))+a(745,114,.9,cloud('#f6f7ec'))+
     rep(5,j=>a(104+j*201,275,1,r(-66,-112,132,133,12,['#dbacae','#bfd7bc','#e8cb9c','#a4c9db','#edb7a0'][j])+
       rep(4,k=>r(-43+k%2*53,-81+Math.floor(k/2)*48,27,26,6,'#f5e8cc'))))+
     p('M0 342h1000v158H0Z','#b8b7ba')+l('M0 449h1000','#ded3bd',6)+
     r(46,266,174,17,7,'#8fbaae')+rep(8,j=>r(53+j*20,267,10,16,3,'#dbede2'))+
     [235,405,598,801].map((x,j)=>a(x,400,1.13,streetActor(j,j<n,ok&&i===j))).join('')+(end?TwoArt.confetti():''));
 }
 return Object.freeze({a,intro,crate,engine,puff,learn,know,read,quiz});
})();
