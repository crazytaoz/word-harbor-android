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
 return Object.freeze({learn,token,bird,wrap,defs,cloud,tuft});
})();
