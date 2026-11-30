/* Offline vector redraws for Episode 50. None of the video frames are embedded. */
const FlyArt=(()=>{
 'use strict';
 const {p,r,e,a,l,rep}=TwoArt;
 const wrap=(s,key='')=>'<svg class="fly-art '+key+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+s+'</svg>';
 const lg=(id,c,d)=>'<linearGradient id="fly-'+id+'" x2="0" y2="100%"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient>';
 const rg=(id,c,d)=>'<radialGradient id="fly-'+id+'" cx="38%" cy="28%" r="74%"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></radialGradient>';
 const u=x=>'url(#fly-'+x+')';
 const defs='<defs>'+lg('sky','#3ab6ee','#b8ecfc')+lg('walls','#92d5e0','#c8f2f3')+lg('desert','#ffab5d','#ffcd81')+
   rg('cloud','#fcffff','#acd9ef')+rg('hill','#9ae3c1','#4da68b')+rg('cliff','#eaad67','#95603d')+
   rg('gold','#fff3a0','#eca844')+rg('white','#fff','#c8dcf3')+rg('brown','#88643d','#50341b')+
   rg('orange','#ffbd5b','#e87927')+rg('violet','#a4a0ff','#6257db')+rg('leaf','#adf169','#62b836')+
   rg('jade','#3ae6a3','#089d6a')+rg('bubble','#f4ffff','#57c8ef')+rg('bomb','#88868c','#2b262d')+lg('mat','#d8e6d6','#a5bba7')+'</defs>';
 const cloud=()=>p('M-80 22q-9-24 23-38 7-44 48-40 29 1 43 32 31-4 36 15 30 3 22 25-10 23-39 18-21 17-44 4-23 13-38 0-33 10-51-16Z',u('cloud'));
 const eye=(x,y,n=1)=>a(x,y,n,e(0,0,10,12,'#fff9e9')+e(-1,0,7.5,9,'#292632')+e(-3,-4,2.4,2.9,'#fff'));
 const tuft=()=>p('M-35 25q-23-20-15-26 13-3 27 16-12-29-3-31 10 2 17 26-2-36 8-38 9 2 12 35 14-26 25-21 8 8-13 34z','#83b745');
 const bird=(kind,fly=true,adult=false)=>{
   const eagle=kind==='eagle',purple=kind==='purple',body=eagle?u('brown'):purple?u('violet'):u('gold');
   const wing=eagle?u('brown'):purple?u('violet'):u('orange');
   const legs=adult?'M-14 27l0 40m25-41 0 42':'M-14 26l-5 15m30-13 2 12';
   return '<g class="fly-bird '+(fly?'fly-in-motion':'')+'">'+
     p('M14 4q34-9 49-6 7 6-16 15 20-5 19 1-3 11-43 18Z',wing)+
     l(legs,'#d9932f',5)+e(-17,adult?70:43,13,5,'#e6a543')+e(13,adult?70:43,13,5,'#f3ba4f')+
     p('M-37-23q-6-4-1-14 6-8 26-2l28 3v15Z',u('gold'))+
     p(eagle?'M-25-30q2-24 26-24 19 3 19 24L19 0q25-1 35 10 9 9-9 23-34 12-61-4-18-12-9-59Z':'M-37-16q2-29 26-32 19 0 26 21 5 17 16 24 24 10 18 23-10 29-51 17-36-14-35-53Z',body)+
     (eagle?p('M-26-27q0-30 20-27 21 0 22 18l1 39-7-6-7 11-8-9-7 8-10-10Z',u('white')):
       p('M-36-15q5-21 23-24 18 1 23 25l-5 21-7-6-6 10-10-8-8 3Z',u('gold'))+
       p('M-9-43q13-19 24-11 0 5-15 10 15-6 18-2-1 5-20 8Z','#e86b9c'))+
     (eagle?p('M-48-36q14-9 27-4l-2 14-31 3q-2-6 6-13Z',u('gold')):p('M-30-28q-21-5-27 1l24 17Z',u('orange')))+
     eye(-10,-31,eagle?.72:1.04)+(!eagle?e(-10,-17,6,3,'#f6a78b'):'')+
     '<g class="fly-wing">'+p('M8 1q-2-16 23-23 18-6 31-18 7 3-5 19-4 6-16 11 20-10 20-4-2 10-24 20 17-7 16 0-7 12-30 17Q6 21 8 1Z',wing)+
       l('M18 5q16-10 29-16m-23 23 17-8',eagle?'#a58050':purple?'#a6a0fa':'#ffce7e',2.4)+'</g></g>';
 };
 function mountain(x,y,k){
   return a(x,y,k,p('M-190 166q3-113 42-201 38-83 111-100 87-18 145 42 61 67 83 259Z',u('hill'))+
    p('M-156-22q16-63 68-93 82-44 146 5 31 24 49 67-10 23-37 16-23-11-34 7-22 35-49 14-19-20-40 1-34 23-52-7-13-24-51-10Z','#9ae5bc88'));
 }
 const shrub=(x,y,k,c)=>a(x,y,k,l('M0 5v75m0-14q-32-3-34-21m34 17q30-7 32-28','#955b34',5)+
   e(-25,38,26,18,c)+e(25,33,26,21,c)+e(1,21,27,25,c)+e(6,5,14,12,c));
 function flyBackdrop(){
   return defs+r(0,0,1000,500,0,u('sky'))+
    '<g data-fly-low>'+mountain(23,320,1.08)+mountain(222,368,.76)+mountain(467,325,1.40)+mountain(738,382,.86)+
      r(0,433,1000,67,0,'#c7df70')+
      [[150,360,.92,'#ffce52'],[281,366,.80,'#fca257'],[533,359,1,'#ffad63'],
      [305,453,1.62,'#ffc34d'],[633,462,1.55,'#ff9149'],[886,453,1.65,'#ffa047']]
      .map(row=>shrub(...row)).join('')+a(815,468,1.33,tuft())+'</g>'+
    '<g data-fly-clouds>'+[[93,125,.78],[648,183,.83],[211,315,.65],[724,404,1.03],[426,70,.61],[327,480,.70]]
    .map(([x,y,k])=>a(x,y,k,cloud())).join('')+'</g>'+
    '<g data-fly-cliff>'+p('M808 0q-17 72 22 150 25 61-20 118-50 47-49 105-22 22-12 127h251V0Z',u('cliff'))+
      p('M1000 82q-91-22-99 54-3 53 24 102 23 63-17 124-25 43-25 138h117Z','#b97748')+
      p('M1000 158q-63 19-50 76 16 52-19 81-40 43 1 185h68Z','#d58d58')+
      a(849,129,.70,tuft())+a(912,285,.58,tuft())+a(781,416,.66,tuft())+'</g>';
 }
 function platform(){
   return p('M670 346H1000V500H731l-27-50Z',u('cliff'))+
    p('M678 342h322v48q-18-10-29-3-24 18-39-2-18-13-29 4-19 21-40-1-10-12-24-1-26 18-43-3-11-10-24 4-11 19-30 4-13-15-29-3-29 24-34 2Z','#a5da50')+
    a(938,341,.66,tuft());
 }
 function learn(){
   return wrap(flyBackdrop()+
    '<g data-fly-ledge visibility="hidden">'+platform()+a(782,266,1.51,bird('eagle',false,true))+'</g>'+
    '<g data-fly-entities></g><g data-fly-eagle><g transform="scale(.97)">'+bird('eagle')+'</g></g>'+
    '<g data-fly-reunion visibility="hidden">'+a(593,186,1.58,bird('eagle',true,true))+
      '<text x="452" y="223" font-size="82" font-weight="800" text-anchor="middle" fill="#fff9ee" stroke="#f08c83" stroke-width="2">飞</text></g>');
 }
 const token=(bomb)=>e(0,0,bomb?37:35,bomb?37:35,u('bubble'))+
   (bomb?e(0,1,23,23,u('bomb'))+l('M10-15q4-11 14-13','#55515e',6)+e(-8,-7,4,3,'#e3dde2'):
    '<text x="0" y="16" text-anchor="middle" fill="#fff" font-weight="800" font-size="43">飞</text>');
 const airplane=()=>p('M-282 9q28-58 123-64h384l36-94q8-11 20-9 13 3 19 24l16 90q14 11 7 32-19 53-73 63h-462q-79 0-70-42Z',u('white'))+
  p('M-283 9q29-15 93-15h526q-14 40-94 56H-222q-65-5-61-41Z','#f4be39')+
  p('M265-52l28-90q13-34 25-2l19 94Z','#4baad1')+
  p('M-260-21q17-28 73-25h42q25 12 3 23Z','#67c5e1')+
  rep(6,i=>e(-75+i*56,-29,15,16,'#4ba9ce')+e(-75+i*56,-29,10,11,'#99deef'))+
  p('M25 14h115l-33 86H2Z','#67c6e7')+l('M-260 18H299','#ffe585',5);
 function know(n){
   const three=n>=2?a(594,267,.91,bird('orange',true))+a(742,257,.71,bird('orange',true))+a(842,258,.71,bird('orange',true)):'';
   return wrap(defs+r(0,0,1000,500,0,u('walls'))+r(0,370,1000,130,0,'#e7fbfc44')+
    (n===0?a(500,248,2.25,bird('orange',false)):
     n===1?a(582,233,1.14,bird('orange'))+
      '<text class="fly-reveal-glyph" x="540" y="284" fill="#326875" font-size="168" text-anchor="middle" opacity="0">飞</text>':
     three)+(n===3?a(760,394,.72,'<g class="fly-plane">'+airplane()+'</g>'):''));
 }
 function gift(x,y,color,ribbon,rot){
   return a(x,y,1,'<g transform="rotate('+rot+')">'+r(-26,-20,52,55,5,color)+
    r(-30,-25,59,15,4,color)+r(-4,-25,8,66,2,ribbon)+r(-27,-3,52,5,1,ribbon)+
    l('M1-22q-30-10-18-17 8-7 18 17 10-24 23-14 9 10-22 14',ribbon,6)+
    p('M38-19l3 5 5 2-5 2-3 6-2-6-5-2 5-2Z','#fff2a1')+'</g>');
 }
 function tree(x,y,decor){
   const green=u(decor?'jade':'leaf');
   return a(x,y,1,l('M-13 185q18-62 6-181m-2 85-65-48m65 66 66-66','#a96d3f',25)+
    e(0,144,26,70,'#b67e4a')+
    p('M-128 36q-39-21-19-58-9-33 23-53 4-42 54-45 21-40 61-28 36-21 75-1 35 3 51 35 55 15 44 59 32 30 3 70 0 42-49 57-20 27-66 16-32 19-62 5-37-2-53-27-47 4-64-30Z',green)+
    e(-106,115,41,34,green)+e(91,105,38,31,green)+
    (decor===1?gift(4,-78,'#efd363','#d880e7',24)+gift(-60,-9,'#41b7df','#ffdc5f',-24)+gift(65,-5,'#ee7369','#86e3d1',13):
     decor===2?l('M-143-92Q-15 70 147-117m-285 156q147 108 283-8','#f6bd58',3)+
      rep(9,i=>{const x=-138+i*33,y=-24+Math.sin(i/8*Math.PI)*39;return p('M'+x+' '+y+'l24 2-13 20Z',['#e68cc8','#ffe375','#7c9ae8'][i%3]);})+
      rep(9,i=>e(-137+i*34,33+Math.sin(i/8*Math.PI)*43,6,6,['#f6b6d2','#fae56e','#b6ddf1'][i%3])):''));
 }
 function house(x,y,roof){
   return a(x,y,1,p('M-84-5 0-90 72-20v92h-154Z','#ffdd8b')+
    p('M-12 71V19a28 28 0 0 1 56 0v52Z','#986043')+
    p('M-100-12l46-73H28l64 76q-8 12-19 11L26-61-28 0h-68Z',roof)+
    p('M-86-3l47-68h51l-50 67Z',roof));
 }
 function garden(n){
   const forest=defs+r(0,0,1000,500,0,u('sky'))+a(122,301,1.5,cloud())+a(618,106,1.1,cloud())+
    a(798,322,1.83,cloud())+p('M0 464q153-75 365-26 168-88 361-45 155 17 274 64v43H0Z','#93df82')+
    p('M0 451q169-35 412 0 353-83 588 38v11H0Z','#b6e686')+
    rep(12,i=>a(24+i*87,464+i%3*13,.29,tuft()+e(0,-39,12,10,['#ffd264','#eb8fbe','#76c5f3'][i%3])));
   const home=n<2,party=n>=3;
   return wrap(forest+(home?
    tree(n===0?363:444,315,0)+tree(885,302,0)+house(n===0?384:468,313,'#fb735a')+house(890,300,'#ffb34e')+
    a(n===0?368:439,335,1,bird('orange',false))+a(n===0?866:457,n===0?182:172,1.02,bird('purple',n>0)):
    tree(party?681:424,309,1)+tree(party?208:68,309,2)+
    (party?gift(284,303,'#eb7269','#88e0cc',-6)+gift(182,251,'#42b7e5','#ffe087',-20):
     house(922,315,'#fb735a'))+
    a(party?194:358,159,1.15,bird('orange',true))+a(party?287:474,234,1.12,bird('purple',true))));
 }
 const books=['#a882b0','#fa796e','#549ac1','#4aab86'];
 function bookpile(n){
   return rep(Math.min(n,4),i=>a(687-i*43,261-i*28,1,
    p('M-73-9H54l19 37H-53Z',books[i])+p('M-53 28H73v15H-53Z','#82624f44')+
    l('M34-3l13 25m-4-25 13 25','#fff4',3)));
 }
 function smallMonster(){
   return e(0,37,44,12,'#8e755951')+p('M-23-18l-17-48 21 9 7 31m25 0 14-38 8-5-3 49Z','#5d66bf')+
    e(0,0,40,47,'#27b0bf')+e(0,14,34,27,'#17a7b3')+
    p('M-37 16q32 18 73 0l-4 34q-34 16-65 0Z','#2e569d')+
    l('M-24 24v25m12-21v27M2 28v29m13-30v24m12-26v19','#8aaf51',7)+
    e(-19,57,15,9,'#30b1c6')+e(21,57,16,9,'#25a6bc')+
    p('M-32 4q-9-15-17-12-10 3-6 15 6 14 21 15m65-19q13-12 19-8 7 4 4 13-7 16-23 13Z','#23acc3')+
    eye(-15,-15,.99)+eye(16,-12,1)+p('M-12 5q16 4 27-1-2 19-17 17-11-3-10-16Z','#194262')+
    e(-3,7,6,3,'#fff5ee')+e(-25,0,6,4,'#e686ad')+e(26,3,7,4,'#e686ad');
 }
 function quiz(round,correct,done){
   return wrap(defs+r(0,0,1000,500,0,'#ffd289')+r(0,0,1000,74,0,'#df8a3c')+
     rep(5,i=>l('M0 '+(89+i*91)+'H1000','#eeb46b',4))+
     r(766,-6,248,163,12,'#f9dfb6')+e(872,10,56,60,'#fb745a')+e(975,3,53,60,'#ee7358')+
     e(484,320,286,161,u('mat'))+e(661,168,38,31,'#afc6af')+e(662,166,19,15,'#d7e7d4')+
     '<g transform="translate(78 214) rotate(-17)">'+e(0,10,52,77,'#ad83ba')+
     r(-34,-65,84,86,24,'#efcae4')+e(-14,-67,10,17,'#f6e1ef')+e(27,-64,10,17,'#f6e1ef')+
     e(-5,-28,3,6,'#533f5e')+e(24,-28,3,6,'#533f5e')+e(12,-10,15,11,'#f6b7cd')+'</g>'+
     e(190,146,36,37,'#ee7856')+r(244,175,25,156,10,'#edac71')+r(508,174,25,156,10,'#edac71')+
     e(468,285,94,37,'#ae774e')+a(440,259,.75,p('M-42-9l38-29 54 28-43 27Z','#cb6555')+r(-30,11,113,22,4,'#4397b7')+r(-25,15,105,13,3,'#fffae9'))+
     l('M315 271l46 17','#d8764c',9)+p('M361 284l12 9-16-3Z','#705047')+
     bookpile(done?4:round+(correct?1:0))+
     p('M229 180q-5-18 17-67h329l17 69q3 20-18 21H248q-23 0-19-23Z','#ffd29a')+
     r(226,177,367,28,12,'#ecaa74')+
     e(302,152,45,13,'#fff1f4')+r(274,109,57,41,11,'#ec777f')+
     p('M269 121q-11-23 10-29 25-12 48 0 20 9 11 28l-8 5-11-7-8 8-10-8-10 8-9-8Z','#fff1e9')+e(304,85,11,10,'#d94f52')+l('M305 84q4-12 16-12','#75452d',3)+
     p('M396 93h52l-5 56h-43Z','#b0c579aa')+e(422,145,22,6,'#ab9b68')+l('M420 135l25-55 14 7','#569f66',6)+
     e(398,89,13,12,'#d6db63')+e(398,89,9,8,'#efd966')+
     a(done?491:804,done?91:207,1.31,'<g class="'+(correct?'fly-monster-hop':'')+'">'+smallMonster()+'</g>')+
     e(978,434,95,58,'#fcf3d9')+
     [[930,417,.77],[987,355,1.02]].map(([x,y,k])=>a(x,y,k,r(-11,-18,22,53,12,'#e7e8d2')+e(0,-29,46,26,'#f37d53')+e(-18,-35,11,8,'#fff3dc')+e(18,-21,12,9,'#fff6df'))).join(''));
 }
 function desert(){
   const cactus=(x,y,n)=>a(x,y,n,l('M0 45q5-42-3-92m2 47q-37 6-41-34m43 23q39 5 39-39','#8fa752',15)+
    l('M-4-47q8 53 3 92m-37-76q5 30 31 30m46-29q1 23-30 30','#c2bd66',2)+
    e(-5,-49,7,6,'#fff7dd')+e(-5,-50,2,2,'#efb34e'));
   return wrap(defs+r(0,0,1000,500,0,u('desert'))+e(187,478,397,63,'#ffc976')+
    e(794,481,427,77,'#ffc879')+cactus(155,413,1.54)+cactus(272,324,.76)+cactus(803,359,1.19)+a(863,391,.5,tuft()));
 }
 return Object.freeze({learn,token,bird,wrap,defs,cloud,tuft,know,garden,quiz,desert,colors:Object.freeze(books)});
})();
