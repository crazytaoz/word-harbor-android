'use strict';
const NineArt=(()=>{
 const {p,r,l,e,a,rep}=TwoArt;
 const grid={x:347,y:139,cell:111};
 const frame=(cls,body)=>'<div aria-hidden="true" class="nine-frame"><svg class="'+cls+'" viewBox="0 0 1000 562">'+body+'</svg></div>';
 const outlines=(d,lit)=>l(d,lit?'#4c929a':'#77acb4',54)+l(d,lit?'#f4e3d2':'#dfeddb',42)+
   '<path d="'+d+'" stroke="'+(lit?'#e98a79':'#d5a28d')+'" stroke-width="42" stroke-dasharray="8 8" fill="none"/>'+
   l(d,lit?'#676968':'#979d96',32);
 function car(color){
  return e(0,0,19,10,'#4c5d6035')+r(-14,-9,29,18,6,color)+
   r(-5,-6,9,12,3,'#b7e5ea')+r(-10,-10,5,4,1,'#515362')+r(-10,6,5,4,1,'#515362')+
   r(9,-10,5,4,1,'#515362')+r(9,6,5,4,1,'#515362')+l('M-16 0h8M15-8v16','#f5e1bb',2.4);
 }
 function paths(rot,run){
  const cell=100;
  const shapes=Object.values(NineTrack.shapes);
  const defs='<defs>'+rot.map((_,i)=>'<clipPath id="nine-tile-'+i+'"><rect x="'+(i%3)*cell+'" y="'+Math.floor(i/3)*cell+'" width="100" height="100"/></clipPath>').join('')+'</defs>';
  const all=rot.map((q,i)=>{
   const x=(i%3)*cell,y=Math.floor(i/3)*cell,lit=NineTrack.connected(rot,i);
   return '<g clip-path="url(#nine-tile-'+i+')">'+r(x,y,100,100,0,lit?'#a6e2d3':'#d0eee6')+
     '<g transform="rotate('+(q*90)+' '+(x+50)+' '+(y+50)+')"><g clip-path="url(#nine-tile-'+i+')">'+
     shapes.map(d=>outlines(d,lit)).join('')+'</g></g><rect x="'+x+'" y="'+y+'" width="100" height="100" fill="none" stroke="#688c8555"/></g>';
  }).join('');
  const red='#e97166',violet='#ad69cb';
  const flag=(x,y)=>a(x,y,1,rep(14,i=>r((i%2)*5,Math.floor(i/2)*5,5,5,0,(i+Math.floor(i/2))%2?'#f26b6b':'#fcf3dc')));
  const motion=run===true&&!(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  return defs+r(-9,-9,318,319,11,'#94a958')+all+(rot[8]===0?outlines('M299 268H311Q343 266 348 221L352 197',true):'')+
     flag(-16,247)+a(348,212,1,'<g transform="rotate(90)">'+flag(0,0)+'</g>')+
     (motion?'<g data-racer="purple">'+car(violet)+'<animateMotion dur="2.35s" path="'+NineTrack.shapes.purple+'" rotate="auto" fill="freeze"/></g>'+
     '<g data-racer="red">'+car(red)+'<animateMotion begin=".22s" dur="2.7s" path="'+NineTrack.shapes.red+'" rotate="auto" fill="freeze"/></g>':
     a(run?-32:111,run?265:-42,1,'<g transform="rotate('+(run?'0':'90')+')">'+car(violet)+'</g>','data-racer="purple"')+
     a(run?355:-43,run?203:65,1,car(red),'data-racer="red"'));
 }
 function spectator(x,y,color){
   return a(x,y,.75,e(0,18,23,11,'#f3d16f')+e(0,-2,25,24,color)+e(-8,-5,5,7,'#40556f')+
     e(10,-5,5,7,'#40556f')+l('M-7 6q6 5 14 0','#623e5c',2.6)+l('M23 18l19-43','#d49673',3)+
     p('M42-26l23 10-25 7Z','#f29380'));
 }
 function learn(rot,run){
  const turf=rep(45,i=>r((i%9)*112,Math.floor(i/9)*113,112,113,0,(Math.floor(i/9)+i%9)%2?'#bacf7f':'#a7c77b'));
  const trees=[[136,160],[929,124],[534,30]].map(([x,y])=>a(x,y,1,r(-17,-44,34,94,15,'#926d50')+
    e(-13,-46,58,51,'#73bc69')+e(37,-60,43,43,'#8bd478'))).join('');
  const building=r(681,185,304,94,9,'#73bbad')+r(675,166,315,38,10,'#fff6d2')+
    rep(3,i=>r(780+i*67,223,40,36,3,'#58777c'));
  const stands=r(574,2,272,91,5,'#c28670')+rep(6,i=>e(601+i*44,59,17,14,['#7db3c7','#91cdb7','#daad86'][Math.floor(i/2)]))+
    l('M574 78h272','#ffe3ba',7);
  const barriers=rep(9,i=>a(i<4?17+i*61:744+(i-4)*55,i<4?423:386,1,
    r(-17,-14,34,32,5,'#f2eee0')+r(-17,5,34,13,2,'#de7f65')+l('M-12 0l7 6 6-7 7 6 5-7','#64566b',3)));
  return frame('nine-learn',turf+trees+building+stands+barriers+spectator(259,405,'#eeb94f')+
    a(grid.x,grid.y,1.11,paths(rot,run)));
 }
 function know(step){
  const board='M0 64H221Q273 64 246 123l-51 119q-10 27 17 26h106q30-2 37-68M111 0v73c-1 67-15 107-33 143Q42 262 0 266';
  const dots=[[111,65],[176,65],[238,69],[82,205],[62,242],[228,150],[207,223],[251,268],[319,262]];
  return frame('nine-know',r(0,0,1000,562,0,'#efb8b7')+r(0,417,1000,145,0,'#f2c0bc')+
    a(step?540:305,step?157:100,step?.91:1.07,r(-6,-7,310,297,13,'#ace3cf')+outlines(board,true)+
    (step>=2?dots.map(([x,y])=>a(x,y,1,e(0,0,11,11,'#75e4ef')+e(0,0,6,6,'#acf7ed'))).join(''):'')+
    (step>=3?'<g data-nine-recognition-car>'+car('#e97166')+'<animateMotion dur="2.8s" path="'+NineTrack.shapes.red+'" rotate="auto" fill="freeze"/></g>':''))+
    spectator(step?520:290,step?159:100,'#77c3d6')+spectator(step?870:714,step?365:315,'#b58acf'));
 }
 function readBackdrop(){
  return frame('nine-read',r(0,0,1000,562,0,'#c9dd92')+r(0,128,1000,66,2,'#a4a69e')+r(0,418,1000,71,2,'#aaaca2')+
    r(302,34,405,513,31,'#91bf6f')+r(403,33,58,66,9,'#bba789')+a(432,55,1.15,car('#ecb95c'))+
    r(785,114,65,112,8,'#e99e65')+r(794,128,47,37,2,'#a8cbd3')+
    r(38,290,206,113,20,'#9ccfba')+r(12,252,239,43,10,'#fff5d5')+
    r(782,482,133,19,8,'#8dc9b0')+spectator(835,461,'#f5c377'));
 }
 // The source shows no prompts here. These track and car responses are an adaptation.
 function readScene(index,done){
  const paths=['M431 83v103q0 54-41 86','M390 272h124q46 0 42 45l-4 40',
   'M552 357l-4 34q-3 29 30 29h68q35-1 35-39v-28'];
  const count=index+Number(done);
  const road=paths.slice(0,count).map((d,j)=>'<g data-nine-read-segment="'+j+'">'+l(d,'#f8e8ad',34)+l(d,'#57756d',23)+l(d,'#f5e3a8',3)+'</g>').join('');
  const ride=done?'<g>'+car('#edb958')+'<animateMotion dur="1.25s" path="'+paths[index]+'" rotate="auto" fill="freeze"/></g>':'';
  return readBackdrop()+frame('nine-read-reward',road+ride);
 }
 function animal(type){
  if(type==='goose')return e(0,9,23,17,'#f8f2d9')+l('M10 1l4-45','#f9f4dc',16)+e(15,-46,10,9,'#f6efd7')+
    e(17,-48,2.4,3,'#635059')+p('M23-47l13 3-13 6Z','#e5af54')+l('M-3 21v8m9-8v8','#dbad59',3);
  const pig=type==='pig',f=pig?'#efaaaf':'#e9ecdf';
  return e(0,8,pig?20:27,pig?20:24,f)+e(0,-18,pig?21:28,pig?19:22,f)+
    e(-19,-29,9,7,pig?'#dc8e9f':'#63637a')+e(20,-29,9,7,pig?'#dc8e9f':'#63637a')+
    (!pig?e(-13,-12,8,12,'#575971')+e(15,10,10,12,'#575971'):'')+
    e(-8,-20,3.8,5,'#625065')+e(9,-20,3.8,5,'#625065')+e(0,-7,pig?12:19,9,pig?'#e98e9d':'#dca99a')+
    e(-4,-7,1.8,3,'#ab707b')+e(5,-7,1.8,3,'#ab707b');
 }
 function quiz(i,correct,leave){
  const n=i+Number(correct),roster=NineData.quiz.map(q=>q.pet);
  const wheel=k=>a(0,0,k,e(0,0,35,35,'#53586b')+e(0,0,23,23,'#d7a85a')+e(0,0,13,13,'#6f6574'));
  const cart=r(334,307,216,58,8,'#9b6951')+l('M344 317h198m-186 18h177','#b98868',4)+
    a(376,377,.77,wheel(1))+a(505,377,.77,wheel(1))+
    rep(3,k=>r(376+k*19,280-k*14,183,16,8,'#cc9d68'));
  const wheels=a(589,377,1.36,wheel(1))+a(718,382,.8,wheel(1));
  const tractor=r(539,312,202,52,16,'#de6a59')+r(655,293,89,61,9,'#dc644e')+
    l('M655 303l-31-80h-70l-20 90','#e86b60',14)+l('M704 294v-40l-8-12','#b2b5ae',10)+
    e(591,251,19,19,'#e5af91')+r(572,231,34,10,5,'#69adba')+wheels;
  const passengers=roster.slice(0,n).map((tag,j)=>a(407+j*44,297,j===2?.75:.63,
    '<g class="'+(correct&&j===i?'nine-hop':'')+'" data-nine-passenger="'+tag+'">'+animal(tag)+'</g>')).join('');
  return frame('nine-farm',r(0,0,1000,562,0,'#a8e8ec')+e(341,81,46,46,'#ffdb79')+
    p('M0 245q109-148 232-44 172-82 293 7 125-63 260 40 127-145 215-51v171H0Z','#b7d282')+
    r(0,349,1000,120,0,'#f0d788')+r(0,468,1000,94,0,'#79bbbe')+
    r(245,437,237,30,7,'#c79864')+
    rep(14,k=>a(70+k*64,321,.8,l('M0 11v-68m0 32-19-14m19 7 17-17','#79a969',6)+e(0,-62,9,15,'#e5c773')))+
    a(809,132,1,p('M-43 110 0-19 43 112Z','#b7895f')+l('M-39 97 25 25m-56 2 62 70','#946c55',5)+
       '<g class="nine-sail">'+l('M-57 0H57M0-57V57','#f4e3ba',15)+'</g>'+e(0,0,12,12,'#c2a079'))+
    '<g class="'+(leave?'nine-tractor-leaves':'')+'">'+cart+tractor+passengers+'</g>'+
    (n<roster.length?a(231,376,.92,animal(roster[n]),'data-nine-waiting="'+roster[n]+'"'):''));
 }
 function writing(count,drawBoard=true){
   const completed=Math.max(0,Math.min(count,2));
   return SoilLessonArt.writing(false)+(drawBoard?frame('nine-write-board',r(329,102,342,350,28,'#fff6f2')+
     l('M500 112v323m-156-156h312','#e9c2c3',2)+
     NineData.strokes.map((line,i)=>l(line.map(([x,y],j)=>(j?'L':'M')+(330+x*.97)+' '+(107+y*1.08)).join(' '),
       i<completed?'#ffd36d':'#9e9a98',17)).join('')):'')+(completed===2?BambooArt.celebrate():'');
 }
 return {grid,frame,car,learn,know,readBackdrop,readScene,quiz,writing};
})();
