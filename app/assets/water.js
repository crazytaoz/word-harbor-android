/* Redrawn EP4 vector garden. Its plants are real swipe/touch targets. */
const WaterArt=(()=>{
 'use strict';
 const {p,r,e,a,l,rep}=TwoArt;
 const c=(k)=>'url(#w-'+k+')';
 const g=(k,s,t)=>'<radialGradient id="w-'+k+'" cx=".35" cy=".29" r=".83"><stop stop-color="'+s+'"/><stop offset="1" stop-color="'+t+'"/></radialGradient>';
 const defs='<defs><linearGradient id="w-sky" x2="0" y2="100%"><stop stop-color="#75d9f7"/><stop offset="1" stop-color="#d9f7ef"/></linearGradient>'+
  '<linearGradient id="w-water" x2="0" y2="100%"><stop stop-color="#d6fafc"/><stop offset=".54" stop-color="#71deff"/><stop offset="1" stop-color="#38b3ef"/></linearGradient>'+
  g('leaf','#c3df86','#77ac58')+g('bank','#dfe999','#a2c46a')+g('wood','#fff9ec','#e4cbb9')+g('peach','#fef1d8','#f4ac81')+
  g('blue','#a8f4ff','#4ca7dc')+g('lilac','#e9c2ff','#a87fd1')+g('rose','#ffa8a6','#ec6786')+g('white','#fffefe','#f9dafa')+
  g('gold','#fff69c','#e4ac45')+g('steel','#b3c9f2','#5a71ba')+g('marine','#586cb5','#2a4588')+g('teal','#a6efe3','#32aeb6')+'</defs>';
 const wrap=(s,key='')=>'<svg class="water-art '+key+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+defs+s+'</svg>';
 const eye=()=>e(0,0,6,7,'#fffefa')+e(0,0,4,5,'#4e4b54')+e(-1,-1,1.3,1.6,'#fff');
 const plant=(color,n)=>{
  const left=(y)=>p('M-3 '+y+'q-22-29-39-5-17 23 37 15Z',c('leaf'))+l('M-7 '+(y+11)+'l-24-11','#76a466',1.8);
  const right=(y)=>p('M3 '+y+'q20-27 36-9 12 16 6 22-24 3-42 2Z',c('leaf'))+l('M7 '+(y+11)+'l23-12','#76a466',1.7);
  const petal=i=>'<g transform="rotate('+(72*i)+')">'+e(0,-19,16,24,c(color))+'</g>';
  return e(0,10,26,10,'#c5814b48')+
   (n===0?l('M0 10v-24','#79a554',6)+a(0,-26,.65,left(0)+right(0)):
   l('M0 11q-5-21 1-59','#729959',7)+a(0,-14,.85,left(0)+right(-5))+
   (n===1?a(0,-54,.7,p('M-10 15q-16-40 31-37 5 35-31 37Z',c('leaf'))+l('M-9 12L9-13','#83a85e',2)):
    n===2?e(0,-48,13,16,c(color)):
    a(0,-52,.82,rep(5,petal)+e(0,0,14,14,c(color==='white'?'lilac':'gold')))));
 };
 const mushroom=(h,m)=>l('M0 -2v-'+h,'#db9470',9)+e(0,-h,21,13,m);
 const bee=()=>e(-8,-11,11,6,'#ecfbff')+e(5,-11,10,6,'#ebfdff')+e(0,0,17,11,c('gold'))+
  l('M-8-8q5 8 1 16m6-17q5 8 1 17','#48383b',3)+a(11,-1,.45,eye());
 const butterfly=()=>e(-12,-7,15,12,c('blue'))+e(12,-7,15,12,c('blue'))+e(-8,9,10,8,c('steel'))+e(8,9,10,8,c('steel'))+e(0,2,4,13,'#5063a3');
 const flowerPrize=()=>rep(5,i=>'<g transform="rotate('+(72*i)+')">'+e(0,-22,27,34,c('blue'))+'</g>').join('')+e(0,0,27,25,c('gold'));
 function garden(){
  const gate=a(696,94,1.1,r(-64,-56,123,75,27,c('rose'))+
   p('M-77-52q10-53 93-57 47 5 66 44 2 45-52 36-11 0-23-8-35 22-54 1-35 16-30-16Z',c('steel'))+
   l('M-57-57q43 5 57-29m-27 51q42 0 62-43m-15 51q31-3 39-21','#ada3e3',9)+
   r(-9,-25,27,49,10,c('wood'))+r(-4,-15,15,41,7,c('rose'))+e(-36,-21,12,10,c('gold'))+e(-36,-21,7,6,'#a86669'));
  const soil=p('M0 150Q141 90 358 98q110 11 220-17 212-13 422 65v283q-198 19-412 26Q252 452 0 410Z','#efb879')+
   p('M0 149q175-63 302-35 146 12 292-23 167-15 406 53v73Q843 197 692 199 344 214 0 251Z','#efbb80')+
   p('M0 286q107-84 424-48 257 48 576-24v88q-183 19-450 6Q275 268 0 334Z','#f4c38b')+
   rep(31,i=>e((i*149)%880+69,123+(i*61)%290,3+i%5,1.9+i%3,'#da9a6473'));
  const edges=p('M0 136q86-17 168-17-1 75-58 154-14 40-3 99L0 430Z',c('bank'))+
   p('M1000 138q-39-20-128-19 0 61 39 114 38 60-7 171l96 28Z',c('bank'))+
   p('M0 404q162-10 267 26 235 58 432 15 193-54 301-31v86H0Z','#aecc77');
  const totem=a(150,372,1.12,r(-20,25,48,119,9,c('wood'))+e(3,27,24,7,'#fff3dc')+
   e(0,-12,13,28,c('leaf'))+a(0,-23,.35,eye())+l('M-6-4q6 4 11-2','#638852',2)+
   l('M-16-11q-13 13 14 15 21-1 19-12','#fff6e3',8)+l('M-12 0l8 3m10-1 6-4','#ee8882',7));
  const barrel=p('M-20 1v-46q12-15 40 0V1q-15 21-40 0Z',c('marine'))+
   e(0,-48,18,8,c('gold'))+e(0,-48,13,5,'#3f5b9c')+e(0,1,29,12,c('steel'))+
   l('M-20-14q-1-12 9-16m22 13q2 10 5 13','#71bee5',4);
  return wrap(r(0,0,1000,500,0,c('sky'))+a(579,101,1.45,mushroom(34,c('rose')))+a(552,93,1.17,mushroom(60,c('rose')))+gate+soil+edges+
   [70,127,444,849,925,968].map((x,i)=>a(x,149+(i%2)*18,.72+i%3*.15,mushroom(22+i%3*13,c('peach')))).join('')+
   '<g data-water-plants>'+WaterGarden.flowers.map(f=>'<g transform="translate('+f.x+' '+f.y+')" data-water-flower="'+f.id+'">'+plant(f.color,0)+'</g>').join('')+'</g>'+
   p('M0 353q51-4 60 41 35-49 61-28 33 32-19 79 15 28 76 41v14H0Z',c('rose'))+
   p('M1000 369q-61-18-57 53-34-49-54-29-18 25 6 67-28 12-55 40h160Z',c('gold'))+
   totem+e(500,500,222,70,'#648d96')+e(500,499,217,58,c('teal'))+
   a(343,440,.81,l('M1 0v34','#7e9655',4)+e(0,-5,18,17,c('gold'))+e(0,-5,12,12,'#eef5ef')+l('M0-12v8l4 4','#709dbb',2))+
   '<g data-water-cannon transform="translate(508 461)">'+barrel+'</g><path data-water-stream fill="none" stroke="#50bded" stroke-linecap="round" stroke-width="16" opacity="0"/><path data-water-foam fill="none" stroke="#c6f5ff" stroke-linecap="round" stroke-width="7" stroke-dasharray="3 8" opacity="0"/>'+
   '<g data-water-fx visibility="hidden">'+a(559,224,1.6,flowerPrize())+a(345,231,1.05,bee())+a(760,116,.85,bee())+a(196,267,1,butterfly())+
   '<text x="482" y="313" fill="#fffae5" font-weight="900" font-size="94" text-anchor="middle" stroke="#bce9ae" stroke-width="2">水</text></g>');
 }
 return Object.freeze({garden,plant,wrap,eye,color:c,bee,butterfly});
})();
