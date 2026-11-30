/* Redrawn local bamboo-grove art for EP47. No source frames are embedded. */
const BambooArt=(()=>{
 'use strict';
 const {p,r,e,a,l,rep}=TwoArt;
 const wrap=(s)=>'<svg class="bamboo-art" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+s+'</svg>';
 const palette='<defs><linearGradient id="bam-sky" x2="0" y2="1"><stop stop-color="#86cbe4"/><stop offset="1" stop-color="#e0eac0"/></linearGradient><linearGradient id="bam-stem"><stop stop-color="#468a64"/><stop offset=".48" stop-color="#99b872"/><stop offset="1" stop-color="#518961"/></linearGradient><radialGradient id="bam-panda" cx=".35" cy=".29" r=".8"><stop stop-color="#fff5e3"/><stop offset="1" stop-color="#dbd0c7"/></radialGradient></defs>';
 const leaf=(x,y,n=1)=>a(x,y,n,p('M-25 12q14-27 53-25-15 26-53 25Z','#7da974')+l('M-19 9 23-10','#b3c588',2));
 function trunk(w,h){
   return r(-w/2,-h,w,h,7,'url(#bam-stem)')+
    rep(4,i=>r(-w/2-3,-(i+1)*h/4,w+6,7,3,'#a9be77'))+
    l('M'+(-w*.26)+' -'+(h-10)+'v'+(h-20),'#c4ce8d',3);
 }
 function rail(){
   return trunk(33,230)+r(-28,-241,140,26,12,'url(#bam-stem)')+
    e(109,-228,9,10,'#b1c982')+e(110,-228,5,7,'#568566')+
    l('M-70-171Q-19-210 35-270','#82a567',6)+leaf(-62,-184,.67)+leaf(-33,-215,.76)+leaf(1,-240,.69);
 }
 function shoot(){
   return p('M-20 21q-2-29 10-42l4 10Q1-22 8-29l4 15 8-8q10 18 2 43Z','#ba855d')+
     l('M-18 17 20 5m-38 0 33-10M-13-7 9-16','#e6ac66',4)+e(1,21,21,6,'#a1a46b');
 }
 function panda(bow,carrying){
   return e(0,63,45,9,'#667b6b')+e(-23,52,15,20,'#514f52')+e(20,52,15,20,'#514f52')+
    (carrying?a(38,22,.58,r(-8,-28,59,68,17,'#d09962')+a(25,-24,.64,shoot())+a(43,-31,.58,shoot())):'')+
    e(0,27,42,38,'url(#bam-panda)')+e(-35,14,13,22,'#53535c')+e(35,14,13,22,'#53535c')+
    e(-32,-61,16,19,'#4d4d55')+e(31,-61,16,19,'#4d4d55')+e(0,-29,51,43,'url(#bam-panda)')+
    e(-22,-29,15,19,'#58535c')+e(24,-29,15,19,'#58535c')+
    e(-20,-31,6,9,'#fff6df')+e(22,-31,6,9,'#fff6df')+e(-20,-30,3,5,'#534960')+e(22,-30,3,5,'#534960')+
    e(1,-15,6,4,'#615363')+l('M-9-6q10 9 20 0','#746674',3)+
    (bow?p('M13-64q-10-19 2-17l14 7 12-4q12 2-2 17l-13-8-13 5Z','#d58d8d'):'')+
    (carrying?a(-21,31,.64,shoot()):'');
 }
 function grove(){
   return palette+r(0,0,1000,500,0,'url(#bam-sky)')+e(245,60,103,23,'#f6ead7')+e(743,78,111,21,'#fcf2dc')+
     p('M0 333q140-104 289-31 202-75 412 0 145-49 299-1v200H0Z','#adbf8a')+
     p('M0 405q144-33 213-41 246-38 380-5 161 36 407 26v115H0Z','#f1d49b')+
     p('M0 438q99-104 171-51 64 19-28 55-39 26 33 58H0Z','#8db582')+
     p('M1000 371q-80-9-218 34-71 40 56 48l-8 47h170Z','#8fb57c')+
     rep(5,i=>a(14+i*38,350+i*6,1.04,'<g transform="rotate('+(18-i*11)+')">'+trunk(27+i%2*13,420)+leaf(29,-293,.88)+leaf(-25,-175,.67)+'</g>'))+
     rep(4,i=>a(866+i*41,356,1,'<g transform="rotate('+(-13+i*12)+')">'+trunk(36,427)+leaf(-31,-244,.83)+leaf(24,-153,.66)+'</g>'))+
     rep(8,i=>a(i<4?47+i*24:818+(i-4)*29,404+i%3*13,.72,l('M0 21V-14','#7f9f76',4)+e(0,-17,9,8,'#9296b5')+e(0,-24,8,7,'#b79fc0')));
 }
 function bug(kind){
   const worm=rep(3,i=>e(-18+i*14,10-i*7,12,10,['#9db9ca','#8dabbc','#c78eaa'][i]))+e(15,-7,14,14,'#dc9cad')+
    e(17,-9,3,4,'#65556f')+l('M13-19l-5-7m14 7 7-6','#ce94a8',3);
   if(kind==='climb')return worm;
   if(kind==='wing')return e(-14,-9,15,19,'#ddad81')+e(11,-8,15,19,'#d89f79')+a(3,8,.95,worm);
   const cords=l('M0 0l-3-38m6 39 15-37','#c09793',3);
   return a(0,12,.85,worm)+cords+
    (kind==='cluster'?e(-20,-48,19,24,'#80b3cc')+e(20,-58,17,27,'#edc784'):'')+e(1,-49,19,27,'#d994aa');
 }
 function learn(state){
   const glow=!!state.last&&state.time-state.last.at<630;
   const hit=glow?state.last:null;
   return wrap(grove()+a(410,485,1,rail())+a(588,485,1,rail())+
     [0,1].map(i=>a(i?610:432,188-(hit&&(hit.spark||hit.side===i)?17:0),.81,panda(Boolean(i),true))).join('')+
     (hit?a(hit.side?592:413,264+.21*(state.time-hit.at),1,'<g class="bamboo-thrown">'+shoot()+'</g>'):'')+
     (hit&&hit.spark?'<text x="498" y="338" text-anchor="middle" fill="#f3c477" font-size="144">竹</text>':'')+
     BambooGuard.visible(state).map(o=>{
       const k=(state.time-o.at)/BambooGuard.travel;
       const x=(o.side?623:381)+(o.kind==='wing'?105*(2*k-1):o.kind==='climb'?0:38*Math.sin(k*4));
       return a(x,467-k*208,.82,bug(o.kind));
     }).join(''));
 }
 return Object.freeze({wrap,palette,grove,rail,panda,shoot,bug,learn});
})();
