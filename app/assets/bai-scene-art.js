/* Redrawn recognition and reading scenery, distinct from all other courses. */
(function(host){
 'use strict';
 var r=function(x,y,w,h,rx,col){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+col+'"/>';};
 var e=function(x,y,a,b,col){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+col+'"/>';};
 var p=function(d,col,stroke,width){return '<path d="'+d+'" fill="'+col+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"':'')+'/>';};
 var g=function(x,y,s,code,extra){return '<g '+(extra||'')+' transform="translate('+x+' '+y+') scale('+s+')">'+code+'</g>';};
 var svg=function(words,defs){return '<svg viewBox="0 0 1000 455" preserveAspectRatio="none" focusable="false"><defs>'+defs+'</defs>'+words+'</svg>';};
 var small=function(body){return '<svg viewBox="-112 -144 224 254" focusable="false" aria-hidden="true">'+body+'</svg>';};
 var grad=function(id,tone1,tone2){return '<linearGradient id="'+id+'" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="'+tone1+'"/><stop offset="1" stop-color="'+tone2+'"/></linearGradient>';};
 function rabbit(){
   return e(0,83,44,8,'#33878b33')+
   p('M-28 1q-17 1-15 29l8 24-7 11 15 9 10-10h31l11 10 15-10-9-10 8-24q3-28-14-29Z','#d4edf1')+
   p('M-30 6h60l-3 16q-25 21-54 1Z','#61bacb')+r(-14,18,28,18,6,'#a8e1de')+
   p('M0 22l9 5-9 12-9-12Z','#f3d37e')+
   '<g transform="rotate(-16 -21 -52)">'+e(-21,-80,12,35,'#f8f6e8')+e(-21,-82,6,26,'#eca0a7')+'</g>'+
   '<g transform="rotate(19 22 -52)">'+e(22,-80,12,35,'#fff5ed')+e(22,-82,6,26,'#efa4a8')+'</g>'+
   e(0,-29,41,38,'#fdfaf1')+e(-16,-28,11,13,'#6a4441')+e(17,-28,11,13,'#6a4441')+
   e(-18,-31,3,3,'#fff8e6')+e(15,-31,3,3,'#fff8e6')+
   e(-25,-15,6,4,'#edada7')+e(26,-15,6,4,'#edada7')+
   p('M-6-16q6-5 12 0l-6 6Z','#d08583')+p('M-8-7q4 6 8 0 4 6 8 0','none','#876655',1.8);
 }
 function cabin(){
   return '<svg viewBox="-112 -144 224 254" focusable="false" aria-hidden="true"><defs>'+grad('bai-tin','#fff9e2','#b3bab5')+grad('bai-jet','#ffdf61','#f29237')+'</defs>'+
    p('M-48-76q-16-19 8-42 17-17 25-5 9 12-17 41Z','url(#bai-tin)')+
    p('M-69 45q0 52 13 54 12 0 7-54M42 45q3 52 15 54 14 0 10-54','url(#bai-jet)')+
    r(-84,-80,169,137,28,'url(#bai-tin)')+r(-68,-62,136,104,22,'#95dce0')+
    g(1,0,.62,rabbit())+r(-73,-4,144,13,6,'#eee8d8')+r(50,-64,7,103,4,'#ffefe59a')+
    p('M-65-57h92l-93 54Z','#fffbe650')+'</svg>';
 }
 function cabbage(){
  return e(0,63,38,7,'#7faf9170')+
   p('M-33 33l-9-46 9-30 18-21 17 10 21-9 18 22 5 31-17 51Z','#70ba4c')+
   p('M-24 47q-30-29-30-68-8-18 2-38 17-18 31 1 4-28 22-23 13 2 17 24 17-11 30 5 4 26-8 39 5 48-16 65Z','#4e9e46')+
   p('M-20 45q-9-39-22-57-14-26 5-37 14-7 24 9-4-26 13-27 21 3 19 24 20-15 30-2 8 17-8 36L25 46Z','#77be50')+
   p('M-25 43q12-43-5-69 21 12 27 36l8-40q23 10 17 53l17-26-8 49q-5 19-30 16-21 2-26-19Z','#b3db7d')+
   p('M-24 45q10-21 13-42 10 4 16 24l9-38q4 27 8 51 9-19 11-27l-1 35q-7 19-29 17-23 1-27-20Z','#e7f1cf')+
   p('M1 53L8 4 M-13 48l-8-34 M17 49l16-30','none','#c4e796',3)+e(1,64,28,5,'#c7a767');
 }
 function recognition(){
  return svg(r(0,0,1000,455,0,'url(#seafoam)')+p('M0 343Q285 261 489 355T1000 342V455H0Z','#c7f5eb73')+
    p('M0 389Q377 338 639 427T1000 382V455H0Z','#d9f9ee58')+
    e(668,343,236,48,'#81cfcd1e')+e(663,341,132,32,'#7dc1b81d'),
    '<linearGradient id="seafoam" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#81d4df"/><stop offset=".45" stop-color="#98e3e3"/><stop offset="1" stop-color="#d0f9ee"/></linearGradient>');
 }
 function kitchen(){
   var defs=grad('k-wall','#79b6a8','#a2cbb5')+grad('k-cab','#eed897','#d1b478')+
      grad('k-cook','#ff9165','#db5f49')+grad('k-oven','#ffe088','#d89d39')+grad('k-wood','#f4bd81','#da9061')+
      grad('k-glass','#ffffff','#b4c8b7');
   var sink=p('M96 143h155','none','#9c9880',8)+p('M126 136q-4-54 11-67 13-9 32 6','none','#809d92',8)+
      p('M211 137v-50q0-24 12-24 16 1 16 22v13','none','#73978d',7)+
      p('M137 70l36 5 18 14-27 14Z','#82988d');
   var shelves=p('M678 0v59m60-59v60m54-60v57','none','#9f8570',8)+r(659,-2,42,37,8,'#eee6cc')+
       e(739,72,29,25,'#d7dbc5')+e(739,74,20,17,'#9bafa3')+
       p('M792 49q-24 32 0 34 24-2 0-34Zm0 0q-10 31 0 34 10-4 0-34Z','none','#7f9b9a',2);
   var base=r(0,0,1000,455,0,'url(#k-wall)')+sink+shelves+r(822,-8,147,235,13,'#a2ad8b')+
       r(832,0,127,116,8,'#c4cba3')+r(833,124,127,91,8,'#b7bda0')+r(850,34,8,50,4,'#dce1bf')+
       r(849,145,8,44,4,'#dbe1bf')+r(0,145,1000,158,5,'url(#k-cab)')+
       p('M0 159h1000v10H0Z','#aa8360')+
       p('M0 248h1000v207H0Z','#f5e1b4')+
       p('M0 363h1000m-855-115L0 436m305-188-53 207m347-207 39 207m107-207 188 207','none','#ddc79e',2);
   for(var j=0;j<7;j++){base+=r(j*144+20,185,77,8,4,'#a98b69');}
   var body=p('M391 278q-12-47 10-113 16-37 55-49 57-17 89 19 27 33 25 139Z','url(#k-cook)')+
     g(460,118,1,e(23,-17,41,10,'#ed7758')+e(34,-1,48,13,'#ee7a5b')+
     '<g transform="rotate(-44 -8 -9)">'+e(-8,-9,25,11,'#ff9369')+'</g>')+
     e(440,168,22,22,'#fff6dd')+e(506,167,23,22,'#fff7dd')+e(443,171,13,14,'#75443d')+
     e(502,169,13,14,'#75443d')+e(438,164,4,4,'#fff8e1')+e(497,163,4,4,'#fff8e1')+
     p('M438 212q29 8 63-2','none','#963e30',3)+
     p('M416 201q-6 36 34 66m101-63q3 38-42 65','none','#eb7c5e',17)+
     e(450,265,14,9,'#eb7c5e')+e(509,268,16,10,'#eb7c5e');
   var board=p('M372 266h216l51 92H315Z','url(#k-wood)')+p('M315 358h324v11H315Z','#be8b67')+
     p('M381 272h196l43 75H335Z','none','#e7a36c',2);
   var bag=p('M188 191l16 9 9-11 12 12 12-8 10 9 15-8 17 100-31 16-57-2-14-18Z','#e4c798')+
     p('M188 201q21 35 14 103l-22-13-5-82Z','#d0b183')+
     p('M256 284l-10-60m9 39 11-18m-14-4-10-15','none','#ae9a65',3);
   var jar=r(139,236,59,81,18,'url(#k-glass)')+r(143,248,50,62,11,'#f3ebd7')+
     r(142,222,53,22,11,'#ced4c4')+p('M146 229h45','none','#e9eddf',2);
   var oven=p('M677 243q-2-64 44-81l76-15q71 1 93 47l3 107-73 28-139-20Z','url(#k-oven)')+
     p('M696 239q-3-60 39-66 26-4 48 46v42l-86-3Z','#796452','#fff0ad',5)+
     p('M699 218l81 39m33 15 69-22m-69 38 68-20m-68 37 66-20','none','#b67e3e',4)+
     p('M700 273l51 12m-48 1 47 12m-43 1 43 12','none','#ac7b41',3)+e(770,284,7,7,'#fff1c8');
   return svg(base+body+board+bag+jar+oven,defs);
 }
 function mic(){return '<svg viewBox="0 0 110 110" focusable="false" aria-hidden="true"><path d="M37 70Q3 45 4 67q-5 10 16 15 10 3 18-2m34-10q34-25 33-3 5 10-16 15-10 3-18-2" fill="#ffffe9" stroke="#90d5d4" stroke-width="1.5"/><path d="M37 57h35L66 91H43Z" fill="#f3c35f"/><path d="M38 61h33l-2 6H40ZM42 86h25l-2 6H44Z" fill="#ab80bf"/><circle cx="55" cy="48" r="20" fill="#f8c64d"/><path d="M37 50h36m-35-5h34m-31-5h27m-24-5h22" stroke="#f8e689" stroke-dasharray="2 2" stroke-width="2"/></svg>';}
 host.BaiSceneArt={recognition:recognition,kitchen:kitchen,rabbit:function(){return small(rabbit());},
   cabbage:function(){return small(cabbage());},cabin:cabin,mic:mic};
})(this);
