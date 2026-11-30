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
 return Object.freeze({wrap,defs,star,intro,easel,wall,scarecrow,bird,sprite,paper,coloring});
})();
