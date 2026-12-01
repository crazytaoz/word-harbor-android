/* Redrawn offline SVG; never displays an embedded recording or source frame. */
const PaintArt=(()=>{
 'use strict';
 const {p,r,e,a,l,rep}=TwoArt;
 const wrap=(inner,cls='',active=false)=>'<svg class="paint-art '+cls+'" viewBox="0 0 1000 500" preserveAspectRatio="none" '+(active?'role="group" aria-label="涂色画纸和蜡笔"':'aria-hidden="true"')+'>'+inner+'</svg>';
 const defs='<defs><linearGradient id="paint-brick" x2="0" y2="100%"><stop stop-color="#f8ccbd"/><stop offset="1" stop-color="#dc9da5"/></linearGradient>'+
  '<linearGradient id="paint-violet" x2="0" y2="100%"><stop stop-color="#bca8db"/><stop offset="1" stop-color="#9286c9"/></linearGradient>'+
  '<linearGradient id="paint-wood" x2="0" y2="100%"><stop stop-color="#f7d396"/><stop offset="1" stop-color="#edac71"/></linearGradient>'+
  '<radialGradient id="paint-mat"><stop stop-color="#dce8a9"/><stop offset="1" stop-color="#bccd95"/></radialGradient></defs>';
 const star=(color)=>p('M0-24 7-8 26-7 12 6 16 24 0 14-16 24-12 6-26-7-7-8Z',color);
 function intro(){
  return wrap(r(0,0,1000,500,0,'#8dcad8')+e(507,445,181,20,'#72b4bb')+
   rep(11,i=>a(75+i*86,95+i%3*104,.71,'<g class="paint-intro-star" style="animation-delay:-'+i*130+'ms">'+star(['#fff1c8','#f4bd9f','#e3b2cd'][i%3])+'</g>'))+
   r(404,186,225,230,25,'#d9b787')+r(385,167,229,226,25,'#f9dfa6')+
   '<rect x="407" y="185" width="184" height="184" rx="14" fill="none" stroke="#e9c88c" stroke-dasharray="7 7" stroke-width="4"/>'+
   '<text x="498" y="327" font-size="134" font-weight="800" text-anchor="middle" fill="#584c52">画</text>')+
   Art.mascot('dog','paint-entry-dog');
 }
 function wall(){
  const bricks=rep(9,row=>rep(9,i=>{
   const x=i*122-(row%2)*61;
   return r(x,row*42,120,40,4,[(row*7+i)%4===0?'#e7a9ac':'#f1bcba','#e6a8ad','#eab2ae'][((i+row)%3)])+
    l('M'+(x+3)+' '+(row*42+38)+'h114','#bf8596',2);
  }));
  return defs+r(0,0,1000,500,0,'url(#paint-brick)')+bricks+
   r(0,354,1000,146,0,'#91afe2')+e(465,444,448,116,'url(#paint-mat)')+
   a(105,406,.8,p('M-28 15q-16-29 1-41l19 32q-6-40 11-43L15 0q8-30 20-30l3 29Z','#90b287'));
 }
 function easel(purple){
  const frame=purple?'url(#paint-violet)':'url(#paint-wood)';
  return e(420,448,288,29,'#7c7da050')+
   r(139,269,64,126,17,frame)+r(667,265,54,130,17,frame)+
   r(174,414,518,47,19,frame)+p('M152 444l50-190 47 4-23 193q-43 22-74-7Z',frame)+
   p('M622 252q46-10 55 18l41 174q-43 30-73 4Z',frame)+
   p('M226 81h407l37 314q-230 11-464 0Z',purple?'#e9ad83':'#dfaa70')+
   p('M235 100h389l31 278H218Z','#f9d3a9')+p('M252 113h358l30 242H235Z','#fffaf3')+
   r(190,55,476,62,15,frame)+r(198,53,460,13,6,purple?'#c1addf':'#ffdd9b');
 }
 const shape=(d,fill)=>'<path d="'+d+'" fill="'+fill+'" stroke="#61535c" stroke-width="1.5" stroke-linejoin="round"/>';
 function part(s,id,d){
  const region=PaintColor.regions.find(x=>x.id===id);
  const control=s.phase==='paint'?' role="button" tabindex="0" aria-label="'+region.label+'"':'';
  return '<path data-paint-region="'+id+'"'+control+' d="'+d+'" fill="'+PaintColor.pigment(s,id)+
   '" stroke="#675760" stroke-width="1.25" stroke-linejoin="round"/>';
 }
 function scarecrow(s){
  const f=(id,d)=>part(s,id,d);
  return f('ribbon','M-33 10h13v22h-14l-13-4 3-17Zm64 0h12l7 17-11 6H29ZM-14 40h29l8 13-16 8-5 25h-6l-3-24-15-9Z')+
   f('shirt','M-29 6q14-9 24-11H8q18 5 26 15l-9 21-9-5-3 17h-27l-3-18-11 4Z')+
   f('face','M-20-20q23-19 41 0v15q-2 17-21 17-17-1-20-16Z')+
   e(-8,-9,2,3,'#63545d')+e(8,-9,2,3,'#63545d')+l('M-6 2q6 4 12 0','#685665',1.8)+
   f('hat','M-43-23q10-2 19-8 3-23 24-24 20-1 24 22l22 4q-3 9-41 13-44-1-48-7Z');
 }
 function bird(s){
  return part(s,'bird-feathers','M-11-18q-22-12-9-18 12 2 14 16q-5-19 3-17 8 7 3 22 17-1 20-10 4 0 4 9 15-3 12 5-7 8-22 8Z')+
   part(s,'bird-body','M-29-2q3-18 19-19 14-1 22 8l16 7q-6 17-18 20-23 6-39-5Z')+
   shape('M-30 1l-9 5 11 1Z','#d4a36f')+e(-19,-4,4,5,'#62535e')+
   l('M-4 13l-6 6m14-5-4 6','#7c636a',2);
 }
 function sprite(s){
  return part(s,'sprite-wings','M-10-10q-26-1-18-14 9 0 20 9m15 6q23-10 25-2 0 8-20 13m-11-12q-5-24 2-23 5 7 4 23Z')+
   part(s,'sprite-body','M-24 15q2-32 19-34 20-2 26 25 6 19-11 22h-23q-15-3-11-13Z')+
   e(-10,1,6,9,'#694f6c')+e(8,-1,6,9,'#694f6c')+e(-12,-1,2,3,'#fff6df')+e(6,-3,2,3,'#fff6df')+
   l('M-8 15q7 6 15 0m-16 13-4 6m23-6 3 5','#725570',2);
 }
 const boxes=[
  ['crop-nw',312,220],['crop-ne',443,216],['crop-sw',299,279],['crop-se',446,275]
 ];
 function paper(s,cast){
  const f=(id,d)=>part(s,id,d);
  return f('field','M243 198q172-25 375 1l21 155H236Z')+
   f('cloud','M244 177q0-26 13-25 12 1 11 16 12-8 17 4 13-8 21 5 13-4 17 5l100 5q0-21 19-21 11 0 17 10 8-13 25-11 15-1 23 10 5-32 28-29 22-2 26 22 16-9 30 3 21-8 36 16l2 20q-199-25-385 2Z')+
   f('ridges','M299 218q10-17 29-19l198-8q21 0 29 20l39 104q8 21-15 24l-278 1q-25-1-23-23Z')+
   boxes.map(([id,x,y])=>a(x,y,1,f(id,'M0 10q5-12 12-10 6-7 14 1 5-8 12-2 8-6 16-1 7-7 14 0 10-7 20 1 19-5 22 6v31q-9 9-18 5-8 6-16 0-5 5-15 0-10 8-17 2-10 6-18 0-9 3-16-3L0 41Z'))).join('')+
   (cast?a(350,235,.88,scarecrow(s))+a(471,157,.82,bird(s))+a(551,266,.91,sprite(s)):'');
 }
 function castAway(s){
   return a(774,346,1.05,'<g class="paint-scarecrow-out">'+scarecrow(s)+'</g>')+
    a(598,145,.76,'<g class="paint-bird-out">'+bird(s)+'</g>')+
    a(683,287,.74,'<g class="paint-sprite-out">'+sprite(s)+'</g>');
 }
 function crayon(row,index,selected){
   const yy=114+index*43;
   const body=p('M-48-13q-27 4-27 13 0 8 27 13Z',row.color)+
    r(-52,-16,88,32,12,row.color)+r(-45,-15,66,30,7,'#f6dda0')+
    l('M9-12q-6 4 0 8t0 8t0 8','#be9471',2)+e(-2,-6,9,3,'#fff4c0');
   return a(selected?806:837,yy,1,body,'data-paint-crayon="'+row.id+'" role="button" tabindex="0" aria-label="'+row.label+'" aria-pressed="'+selected+'"');
 }
 function coloring(s){
   const paint=s.phase==='paint';
   return wrap(wall()+easel(true)+paper(s,paint)+
    (paint?PaintColor.crayons.map((c,i)=>crayon(c,i,c.id===s.active)).join(''):castAway(s))+
    (s.phase==='reward'?a(480,240,1.6,star('#ffda75')):''),'paint-color-art',paint);
 }
 function wheat(){
  return p('M-100-61q4-7 11-7H91q9 0 12 11l31 119q3 10-12 13H-119q-13-1-12-11Z','#aa693e')+
   [[-96,-62,.86],[7,-62,.86],[-115,4,1.04],[9,4,1.04]].map(([x,y,k])=>
    a(x,y,k,r(0,0,96,59,9,'#f3c06b')+
      rep(18,i=>{const x=8+i%6*16,y=10+Math.floor(i/6)*19;
       return l('M'+x+' '+(y+11)+'V'+(y-3),'#dca257',1.8)+e(x-3,y-1,4,7,'#ffd680')+e(x+3,y-3,4,7,'#ffde8a');}))).join('');
 }
 function dragon(){
  return l('M-111 39Q-120-50-48-18L44 20q46 9 44-27-1-24-36-27','#78ab77',16)+
   l('M-110 41Q-84-41-30 3L44 28q45 13 47-24','#b1c67c',5)+
   l('M-66-25l-9-10m23 12-6-12m25 16-3-13m26 20-2-12m22 13 4-9','#e5b968',7)+
   p('M42-40q4-28 32-27 21 2 28 20l22 10-6 14-29 1-13 12-25-10Z','#88b178')+
   l('M59-64l-12-23m32 23 10-19m8 10 5-9','#70a7c7',7)+
   l('M57-32q-14 3-27 15m55-8 24 11m-54 32 19 14m-96-59-8 18','#8ab477',5)+
   e(82,-48,8,7,'#fff2c7')+e(84,-48,3,4,'#59647b')+
   p('M111 3q17-17 20-6 7 11 23-5-3 19-17 23-16 4-26-12Z','#df9c6e');
 }
 function brush(color){
   return '<g transform="rotate(-40)">'+r(-12,-34,24,122,10,'#987ecd')+
    r(-17,42,34,24,8,'#ad89d9')+r(-18,-45,35,27,9,'#7c83c0')+
    e(0,-57,20,25,'#d7c6de')+p('M-17-62q4-26 8-39 15 13 25 36-14-2-16 8Z',color)+
    l('M-6 79q-4 27 9 28 13 0 4-24','#ae85d2',6)+'</g>';
 }
 function painter(){
  return l('M-25 46l-6 38m52-38 2 39','#6ebbc8',10)+e(-32,84,11,4,'#6ebbc8')+e(24,84,11,4,'#6ebbc8')+
   e(0,5,47,63,'#7dcad4')+e(25,1,11,25,'#72bcca')+
   e(-15,-18,4,5,'#465571')+e(13,-18,4,5,'#465571')+l('M-5-9q5 7 11 0','#466882',2.5)+
   p('M-37-40q3-30 37-30 29-1 35 26-35-9-72 4Z','#d58879')+l('M-2-66l12-10','#d28e76',4)+
   l('M-32 19l-26-30m84 32 13 15','#6ab9c7',10)+a(-70,-39,.27,brush('#91ba80'))+
   a(36,31,.54,'<g transform="rotate(18)">'+e(0,0,43,22,'#f0d39a')+
    e(-30,-4,6,6,'#a5bf7d')+e(-13,10,7,5,'#ab92c9')+e(4,-5,7,7,'#7dacbf')+e(18,6,6,6,'#eabb82')+e(30,-3,6,7,'#fff2d6')+'</g>');
 }
 function recognize(n){
  const pale=r(0,0,1000,500,0,'#c6d1a1')+e(702,345,369,141,'#d5ddb7')+e(221,173,390,168,'#ced4a8');
  const boardX=n?332:143,boardY=n?78:35,scale=n?.77:.86;
  const frame=a(boardX,boardY,scale,easel(false)+rep(4,i=>e(i%2?614:258,i<2?125:343,7,6,'#df8e82')));
  const content=n>=3&&n<5?a(678,266,.77,'<g class="paint-reveal">'+dragon()+'</g>'):
    n<=1?a(n?677:509,n?263:233,n?.76:.93,wheat())+
    (n===0?'<text x="518" y="287" text-anchor="middle" fill="#627251" font-size="149" font-weight="800">画</text>':''):'';
  return wrap(defs+pale+frame+content+(n>=2?a(826,312,1.1,painter()):''));
 }
 function turtle(){
  return e(10,57,112,21,'#8dc183')+p('M-109 41q9-36-15-58 44 14 49 56m87 4q6-32 51-62-9 37-42 71m28-5q22-27 38-27-11 24-29 42Z','#e7c56e')+
   e(-43,-9,36,37,'#a4bf71')+e(-50,-18,13,16,'#a9cdcf')+e(-53,-18,8,11,'#4e7196')+e(-56,-23,3,4,'#fff6dc')+
   e(-30,43,17,16,'#8bad72')+e(44,40,16,16,'#8bad72')+
   e(12,13,58,43,'#658967')+e(11,10,44,32,'#7ca374')+
   l('M-28 15l37-9 7-24M9 6l12 28m-12-28 35 6','#5b8465',7);
 }
 function windowBox(){
   return r(-85,-85,170,155,8,'#df9f9e')+r(-97,-94,194,20,6,'#f0afaa')+
     r(-75,-70,150,127,3,'#fff3da')+
     rep(4,i=>r(-67+i%2*71,-62+Math.floor(i/2)*58,64,52,1,'#a4a4c9'))+
     p('M-67-19l44-43h15l-51 49Zm67 59 64-63v13L13 48Zm-65-57 26-26h7l-30 28Z','#c6c0dc')+
     r(-110,64,220,19,4,'#ad795f')+rep(12,i=>a(-99+i*18,64,1,p('M-8 0q1-18 10-21l9 21Z',i%3===0?'#dcca72':'#a0bd79')));
 }
 function forest(){
   return r(0,0,1000,500,0,'#b9dbe0')+p('M0 265q227-80 432 0 204-67 568-19v254H0Z','#adca91')+
    rep(7,i=>a(i<3?26+i*64:771+(i-3)*64,335+i%3*13,1,
       p('M-27 0-19-375h42L31 0Z',['#c09b7d','#9ebda3','#b8a382'][i%3])+
       l('M-8-300l-2 245m18-47 4-181','#ddc3a28c',4)))+
    p('M0 432q180-36 309-18 328-50 691 14v72H0Z','#c9d897')+
    e(49,271,39,14,'#e4b979')+p('M-1 273q39-65 90 0Z','#ebbd77')+
    e(912,221,24,11,'#dfa8aa')+l('M913 233v39m36-30-10 30','#d1a18a',6)+e(949,240,16,8,'#eab3ae')+
    rep(12,i=>a((i<6?22:831)+(i%6)*29,365+(i%3)*32,1,
       p('M0 0q-17-25-8-38 14 6 13 38 11-33 18-27 4 14-11 29Z','#7eae81')));
 }
 function reading(round,success){
  const drawings=[wheat,turtle,windowBox],b=['#efd16f','#a8c67d','#dc989e'];
  return wrap(defs+forest()+a(28,-11,1,easel(false)+rep(4,i=>e(i%2?616:264,i<2?128:338,7,7,'#e09084')))+
   (success?a(464,221,1,'<g class="paint-reveal" data-paint-drawing="'+PaintLesson.paintings[round]+'">'+drawings[round]()+'</g>'):'')+
   a(668,289,1.1,'<g class="'+(success?'paint-brush-move':'')+'">'+brush(b[round])+'</g>'));
 }
 function port(){
  return '<defs><linearGradient id="paint-dawn"><stop stop-color="#f0a2a3"/><stop offset="1" stop-color="#f8d685"/></linearGradient></defs>'+
    r(0,0,1000,500,0,'url(#paint-dawn)')+e(194,106,82,17,'#f3c5b2')+e(325,59,63,12,'#f9d5bd')+e(795,70,83,17,'#f9d3bb')+
    r(0,244,1000,186,0,'#80bcb8')+p('M0 329q126-14 223 0 140 18 287-5 168 17 490 0v103H0Z','#72adb1')+
    p('M0 260q74-34 165-24l8 20Z','#e3b67d')+
    rep(4,i=>a(28+i*29,236-i%3*15,.8,r(-15,-48,31,49,6,'#ead2bd')+p('M-24-47 0-89 23-47Z','#d99480')))+
    p('M763 282q55-55 117-6 11 10 19 10h-136Z','#7c8eaa')+e(855,272,4,4,'#ecdfc8')+
    r(0,369,1000,131,0,'#efa68c')+rep(8,i=>a(37+i*134,369,.91,
      r(-13,-19,26,34,5,'#9183a9')+e(0,-19,16,5,'#b9a2c0')+(i<7?l('M10-19q55 35 136 0','#7e789b',4):'')));
 }
 function crew(id){
  const colors=['#d8858a','#83b2cc','#e2a479','#8eaf91'],c=colors[id], tall=id===1;
  return e(0,42,34,7,'#9179724d')+e(-12,33,12,16,c)+e(13,33,12,16,c)+
   (id===0?p('M-24-18q1-55 28-63 25-2 25 24-7-17-19-1l6 28Z',c):id===3?l('M-18-28l-8-15m39 14 10-13','#ded3a6',7):'')+
   e(0,-9,tall?24:34,tall?60:43,c)+
   (id===1?e(0,-7,14,42,'#fff0cf'):id===0?e(2,-28,15,16,'#f9eaD4'):'')+
   (id===2?e(0,-23,12,13,'#fff0d6')+e(0,-24,5,7,'#5d5069'):
    id===3?e(-6,-24,4,5,'#e0d9b3')+e(7,-24,4,5,'#e0d9b3'):
    e(-5,-28,3,4,'#645a74')+e(6,-28,3,4,'#645a74'))+
    l('M-5-9q5 5 10 0','#7c626e',2.8);
 }
 function ship(round,correct,departing,spreadSails=false,walkUp=false){
  const count=departing?4:round+Number(correct);
  const aboard=PaintLesson.actors.slice(0,count).map((_,i)=>a([634,560,420,504][i],i===1?234:245,.63,walkUp&&correct&&!departing&&i===round?'<g class="sh-aboard-reveal" data-sh-aboard="'+i+'">'+crew(i)+'</g>':crew(i))).join('');
  const hull=p('M153 190q43 12 56 70h430q59-14 111-75-3 58-43 133-14 44-80 46H247q-39-5-52-54Z','#cd8e62')+
   l('M196 260h451q50-10 91-50M221 286h462m-454 24h438m-413 24h380','#dca073',4)+
   p('M363 269q85-70 199-38 25 8 7 23-78 14-126 76-61 1-51-19-22 8-37-5 20-13 56-23-32 8-48-14Z','#dfa076')+
   p('M438 359v-40q0-24 32-26 33 2 33 26v40Z','#dfa378')+
   p('M447 360v-41q0-18 23-18 22 0 24 18v41Z',correct?'#9c674d':'#bb804f')+
   (correct?l('M450 333h40m-41 10h43m-43 10h44','#d6996b',3):'');
  const mast=[[355,89],[508,45],[658,110]].map(([x,y])=>
   l('M'+x+' '+y+'v197','#b38766',5)+l('M'+(x-28)+' '+(y-8)+'l56 33','#fff2d8',10)+
   l('M'+(x-27)+' '+(y-7)+'l54 31','#dac2a0',2)+
   l('M'+x+' '+y+'l-108 170m108-170 99 170','#8c7696',1)).join('');
  const flag=p('M658 112V67q27-6 53-4-10 13-38 31Z','#f8e9ca')+
   e(674,76,8,7,'#94ad7d')+e(671,74,2,2,'#697c67')+e(677,74,2,2,'#697c67');
  const sails=spreadSails&&departing?[[355,89],[508,45],[658,110]].map(([x,y],i)=>a(x,y,i===1?1.12:.9,
   p('M-3 6q28 25 61 46 21 24-16 40 27 17 10 39-12 18-56 14 17-28 4-50-14-23-4-46Z','#f8edcc')+
   l('M1 51q18 17 40 23m-42 23q18 15 37 19','#d6bd99',3))).join(''):'';
  const pending=departing?'':PaintLesson.actors.slice(count).map((_,j)=>a(568+j*74,385,.87,crew(count+j))).join('');
  const boarding=walkUp&&correct&&!departing?a(568,385,.87,'<g class="sh-going-aboard" data-sh-boarding="'+round+'">'+crew(round)+'</g>'):'';
  return wrap(port()+'<g class="'+(departing?'paint-depart':'')+'">'+mast+sails+flag+aboard+hull+'</g>'+pending+boarding);
 }
 function writing(){
   return wrap(r(0,0,1000,500,0,'#efaa9d')+e(501,475,369,47,'#eda394')+
    a(160,414,1.1,p('M-45 18q-37-29-3-34 18-46 43-6 30-42 46 3 35 6 12 38Z','#d98f89')+e(-21,28,24,13,'#a9a0c9'))+
    a(819,423,1.2,p('M-43 11q6-38 43-37 33 0 34 37-29 14-77 0Z','#98bd99')+
     rep(6,i=>e(-27+i*10,-12+i%3*9,4,4,'#aba3c6'))));
 }
 return Object.freeze({wrap,defs,star,intro,easel,wall,scarecrow,bird,sprite,paper,coloring,recognize,reading,ship,writing});
})();
