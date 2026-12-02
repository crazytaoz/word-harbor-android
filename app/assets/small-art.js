'use strict';
const SmallArt=(()=>{
 const {r,p,e,l,a,rep}=TwoArt;
 const wrap=(cls,body)=>'<div aria-hidden="true" class="small-art"><svg class="small-'+cls+'" viewBox="0 0 1000 562" preserveAspectRatio="xMidYMid slice">'+body+'</svg></div>';
 const gradients='<defs><linearGradient id="small-pepper" x2="1" y2=".6"><stop stop-color="#f46750"/><stop offset="1" stop-color="#c93130"/></linearGradient><linearGradient id="small-wall" x2="0" y2="1"><stop stop-color="#f9de8e"/><stop offset="1" stop-color="#edc578"/></linearGradient></defs>';
 function pepper(mood=false,arms=true){
  return p('M-28-63Q-37-28-11 38-4 64-33 63-5 88 16 70 33 48 28-17 26-72 0-77Z','url(#small-pepper)')+
    p('M-32-66q13-19 29-8l-1-16 9-1 3 19 24 3-16 8-17-1-23 6Z','#56874c')+
    e(-8,-44,3.8,4.4,'#653441')+e(10,-46,3.5,4.2,'#633141')+
    (mood?p('M-13-31q12-9 24-1-7 11-17 8Z','#793f45'):l('M-7-32q8 6 15-2','#703d43',2.4))+
    (arms?p('M-27-23q-26-10-33 3-3 17 10 18 11-4 23-21m52-3q32-8 43 2 3 18-12 17-11-3-31-19Z','#de4c3b'):'');
 }
 const shapeLeaf=(x,y,n)=>a(x,y,n,p('M-27-4q21-29 54 3-15 13-27 12-15 0-27-15Z','#82bc5b')+l('M-19-3q15-2 34 3','#64aa56',2));
 function truck(chillis){
  return r(-74,14,146,37,8,'#458ac7')+r(23,-72,64,100,24,'#529cd0')+r(30,-58,51,46,15,'#a4dbe8')+
   p('M-87-26h104l-11 44h-78Z','#5ca9d6')+l('M-73-14h76m-74 10h69m-69 11h64','#89c2df',4)+
   [-45,1,69].map((x,i)=>e(x,47,i===2?18:13,i===2?18:13,'#506c86')+e(x,47,7,7,'#85bcd4')).join('')+
   (chillis?rep(3,i=>a(-58+i*23,-28,.24,pepper(false,false))):'');
 }
 const obstacle=type=>{
  if(type==='hose')return l('M0 0q-39 60 8 98t-20 87','#8b9b8e',18)+
   rep(11,i=>l('M'+(-11+15*Math.sin(i/2))+' '+(16+i*13)+'l14 3','#b2b9a2',2))+e(-17,186,23,17,'#918b63');
  if(type==='sticks')return l('M-15 112l-8-79m33 78 13-82','#c9a76e',9)+r(-37,81,75,88,21,'#eee8c9')+r(-42,79,84,12,5,'#fff0cf');
  if(type==='pan')return l('M-8 14l17 108','#aa9878',18)+e(15,159,47,46,'#91a39a')+e(15,159,35,34,'#c8d0b1');
  if(type==='whisk')return l('M15 22l-5 61-20 44','#ab9b68',15)+
   '<path d="M-9 121q-68 50-16 83 43 12 41-24t-25-59Zm0 0q-36 66-13 80m13-80q16 62-7 83" fill="none" stroke="#aeac7a" stroke-width="3"/>';
  return p('M-60-29q-20 80 38 116 34 21 107 0l16-40-62-76Z','#65a6d0')+
   '<ellipse cx="-33" cy="24" rx="38" ry="55" transform="rotate(22 -33 24)" fill="#488bb7"/>'+
   '<path d="M45-22q47-40 66 2 8 27-27 41" fill="none" stroke="#68aed3" stroke-width="13"/>';
 };
 function kitchen(k){
   const gate=SmallRun.stages[k.stage], p0=k.phase==='run'?Math.min(1,k.elapsed/(SmallRun.approachMs+SmallRun.gateMs)):k.phase==='passed'?1:0;
   const shift=+(p0*328).toFixed(1), small=SmallRun.small(k),finish=k.phase==='done';
   const cabinets=rep(7,i=>a(i*228-shift%228,0,1,r(0,12,210,47,7,'#84bfa7')+r(0,414,218,148,5,'#75bba4')+
     l('M7 419h199v133H10Z','#66a78c',2)+r(74,444,91,9,5,'#bcac7d')));
   const flour=rep(47,i=>e((i*121+phaseOffset()-shift)%1040,380+i*13%27,2+i%4,2+i%3,['#80a693','#d5ab7d','#e3c18f'][i%3]));
   function phaseOffset(){return 337+k.stage*23;}
   const cx=finish?662:486, bottom=finish?367:363, size=small?.34:.88;
   const group=k.phase==='retry'?rep(8,i=>a(312+i*46,365+(i%2)*8,.24,pepper(true,true))):a(cx,bottom-61*size,size,
     '<g class="small-pepper-bob">'+pepper(false,true)+'</g>','data-small-size="'+(small?'tiny':'normal')+'"');
   return wrap('kitchen',gradients+r(0,0,1000,562,0,'url(#small-wall)')+
      r(0,373,1000,43,0,'#e7e1bc')+flour+cabinets+
      (gate==='cup'?a(819-shift,290,.84,obstacle(gate))+r(830,108,170,267,14,'#e9ad6c'):
        a(819-shift,63,1,obstacle(gate)))+
      (finish?a(714,326,.52,truck(false)):'')+group+
      '<g data-small-gate="'+gate+'" data-small-phase="'+k.phase+'"></g>');
 }
 function dog(x,y){
  return a(x,y,1,e(26,27,42,26,'#edb75c')+e(57,-1,16,19,'#ecb96d')+e(-1,-5,42,42,'#e8ae52')+
       e(-43,-9,15,37,'#a17555')+e(41,-6,14,36,'#aa7854')+e(-11,11,30,22,'#f8d180')+
       e(-22,-7,7,10,'#64505a')+e(5,-8,7,10,'#64505a')+e(-9,6,6,5,'#84564d')+
       l('M-19 17q11 8 24-1','#965846',3));
 }
 function know(i){
   return wrap('know',gradients+r(0,0,1000,562,0,'#a7e4ea')+r(0,422,1000,140,0,'#bcebf0')+
     (i<2?a(i===0?507:667,386,1.05,l('M0 43q22-149-23-234m9 98q-28-21-76-10m76-31q33-27 93-46','#6ab360',12)+
        rep(6,j=>shapeLeaf(-56+j*20,-141+(j*33)%114,.59))+
        [[-51,-61],[-5,-29],[46,-99],[71,-147]].map(([x,y])=>a(x,y,.37,pepper(false,false))).join('')):'')+
     (i===2?a(717,379,1.43,truck(true)):'')+
     (i>=2?rep(8,j=>a(521+j*17,424+(j%3)*8,.23,'<g transform="rotate('+(j*21-46)+')">'+pepper(false,false)+'</g>')):'')+
     (i===3?dog(805,395):i>=4?dog(642,393):''));
 }
 function reading(t){
   const racket=(x,y,k)=>a(x,y,k,l('M0 43l-57 105','#c6bdba',10)+e(0,0,61,51,'#daa8b4')+
     e(0,0,57,47,'#eccdad')+rep(7,i=>l('M'+(-34+11*i)+' -35v70','#fff3e1',1.8))+
     rep(6,i=>l('M-42 '+(-29+12*i)+'h84','#fff3e1',1.8)));
   return wrap('read',r(0,0,1000,562,0,'#e7a2bb')+r(0,171,1000,391,0,'#efb1c8')+
     e(536,464,376,146,'#d7c3e4')+p('M260 424l132-14 102-89 56 93 178-12-98 80 32 73-155-53-153 53 24-61Z','#eddbad')+
     e(34,405,69,69,'#8dc6c7')+e(954,423,85,87,'#d288be')+r(503,124,111,85,14,'#d493af')+
     racket(224,98,.64)+racket(413,101,-.66)+r(627,132,205,116,24,'#d4a36f')+
     rep(5,i=>l('M632 '+(150+i*16)+'h190','#efc08b',3))+
     r(674,99,42,60,8,'#92bf89')+r(733,104,51,54,9,'#a087c7')+(t?e(488,470,40,9,'#f0d7b0'):''));
 }
 function buddy(){
   return e(0,19,33,45,'#70c6cb')+e(0,-21,34,32,'#7dd1d3')+p('M-22-44l6-24 13 21m21 0 9-22 6 26Z','#7878b7')+
     e(-12,-27,8,9,'#eaf6ed')+e(13,-27,8,9,'#eff7eb')+e(-11,-28,3.8,5.4,'#4e4b75')+e(13,-28,3.8,5.4,'#4e4b75')+
     l('M-6-13q5 7 11-1','#497485',2.5)+rep(5,i=>l('M'+(-24+i*12)+' 35v23','#7775af',5))+
     e(-18,60,13,9,'#63b2b6')+e(18,60,13,9,'#6ebcbf')+l('M-28 1l-20 10m76-8 11 19','#6bbdc2',11);
 }
 const bookColors=['#a685b8','#e88b8a','#69aaca','#73bd93'];
 function quiz(i,ok,done){
   const n=i+1+Number(ok);
   const books=bookColors.slice(0,n).map((col,j)=>a(691-j*42,367-j*17,1,
     p('M-56-20h91l22 21h-95Z',col)+p('M-38 1h95v12h-95Z',col)+
     l('M-32-13h56m-51 8h56','#ffffff40',3),'data-small-book="'+j+'"')).join('');
   return wrap('quiz',r(0,0,1000,562,0,'#edbc7d')+r(0,138,1000,423,0,'#f7d58d')+
      rep(6,j=>l('M0 '+(195+j*64)+'h1000','#dfb373',3))+e(513,394,284,136,'#b3cfb1')+
      r(761,11,225,172,18,'#e4b78e')+r(780,33,181,54,12,'#e78a88')+
      r(261,259,22,157,8,'#d8a775')+r(537,260,22,146,8,'#d8a775')+r(240,189,339,95,13,'#eab989')+
      e(314,248,48,13,'#dd9e9d')+r(284,197,58,50,16,'#e88ca6')+e(315,198,30,16,'#fff0df')+e(311,182,12,10,'#d96f75')+
      r(400,199,46,55,14,'#abd09a')+l('M416 230l21-57 14 8','#7abe85',6)+
      e(114,256,57,62,'#ae88b6')+e(118,241,38,34,'#e7bfd9')+e(203,249,30,29,'#e98e7e')+books+
      a(done?513:817,done?170:354,1,'<g class="'+(done?'small-climb':'')+'" data-small-buddy="'+(done?'table':'floor')+'">'+buddy()+'</g>'));
 }
 function writing(done,board){
   return WaterScenes.write()+(board?wrap('finished',r(329,102,342,350,28,'#effbf0')+
      l('M500 112v323m-156-156h312','#b9d8cd',2)+SmallLesson.data.strokes.map(line=>
        l(line.map(([x,y],j)=>(j?'L':'M')+(330+x*.97)+' '+(107+y*1.08)).join(' '),'#f39c6c',14)).join('')):'')+
      (done?BambooArt.celebrate():'');
 }
 return {intro:()=>BigArt.warmup('小')+Art.mascot('dog','big-intro-dog'),kitchen,know,reading,quiz,writing};
})();
