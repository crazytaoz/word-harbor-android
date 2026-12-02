'use strict';
const UmbrellaArt=(()=>{
 const e=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
 const p=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
 const l=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const r=(x,y,w,h,r,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
 const g=(x,y,s,html)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+html+'</g>';
 const world=(html,cls='')=>'<svg class="umbrella-world '+cls+'" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+html+'</svg>';
 const icon=(html,box='-76 -55 152 116')=>'<svg viewBox="'+box+'" aria-hidden="true">'+html+'</svg>';
 const colors={pink:['#ef9cce','#a66a9a','#f7bfd9'],red:['#e96365','#a63c63','#f27870'],double:['#df83ac','#9b648f','#f3abbd'],
  green:['#77b257','#438555','#9cce66'],blue:['#7eaedb','#566cac','#9cc9e5'],gold:['#ecc054','#b08445','#f9d775'],rainbow:['#f0aa98','#876ecd','#f1ace1']};
 function canopy(type,closed){
  const [col,dark,light]=colors[type]||colors.pink;
  const stem=l('M0-16v60q0 12-10 12-10 0-9-9','#a37d64',5);
  if(closed)return stem+p('M0-49 14 29Q0 37-14 29Z',col)+p('M0-49 4 31H-6Z',light)+e(0,-49,3,4,dark);
  if(type==='rainbow')return stem+['#f5cb6a','#efa577','#eb91be','#a188d7','#72c7e4'].map((c,i)=>{
    const a=65-8*i;return l('M'+(-a)+' 5A'+a+' '+(.73*a)+' 0 0 1 '+a+' 5',c,10);
  }).join('')+l('M-28 1 0 18 24 0m-24 0v18','#d79d83',2);
  return stem+e(0,8,66,8,dark)+p('M-67 8Q0-84 67 8Q0-4-67 8Z',col)+
   p('M-67 8Q-29-35 0-40-27-16-29 1Z',light)+p('M0-40Q30-25 34 3L6 0Z',light)+
   l('M-60 9 0 23 60 9M-25 4 0 23 24 4','#f2d5cb',1.8)+
   (type==='double'?p('M-23-33Q0-59 23-33Z',light)+l('M0-39v-7','#ad677d',2):'')+e(0,-41,3,4,dark);
 }
 function friend(type){
  const yellow=type==='yellow',pink=type==='pink',white=type==='white';
  const face=yellow?'#efba54':pink?'#e592c3':white?'#f7f2e9':'#8992d3';
  const edge=yellow?'#d9923f':pink?'#c86b9c':white?'#d7c8b7':'#6d78b2';
  return e(0,42,38,7,'#487e5834')+
   (yellow?l('M-21 25q-23 21-40 9-9-7 0-15',edge,8):'')+
   e(-13,31,11,15,edge)+e(13,31,11,15,edge)+e(-28,14,9,13,face)+e(26,12,10,14,face)+
   (yellow||type==='blue'?p('M-34-10-28-39-5-25 8-27 28-37 33-11Z',edge):'')+
   e(0,5,34,32,face)+(white?p('M-33-10q6-36 37-32 31 1 35 33l-8 15-8-19q-30-13-56 4Z','#f0c477'):'')+
   (pink?e(0,-4,12,13,'#fff6ee')+e(1,-4,6,8,'#414858'):
     e(-11,-4,8,10,'#fff6ee')+e(11,-4,8,10,'#fff6ee')+e(-10,-2,4,6,'#414858')+e(11,-2,4,6,'#414858'))+
   l('M-8 13q8 6 16-1','#965567',2)+e(-20,10,5,3,'#ec9692')+e(20,10,5,3,'#ec9692')+
   (yellow?p('M-29-12q-19-19 6-37 28 3 35 18Z','#df6c68'):'');
 }
 const sky='<defs><linearGradient id="u-sky" x2="0" y2="1"><stop stop-color="#8ce5ed"/><stop offset="1" stop-color="#c0f1eb"/></linearGradient>'+
   '<linearGradient id="u-rock" x1="0" x2=".8" y1="0" y2="1"><stop stop-color="#7eb8c9"/><stop offset="1" stop-color="#517ba5"/></linearGradient>'+
   '<linearGradient id="u-moss" x1="0" x2=".25" y1="0" y2="1"><stop stop-color="#b3eba2"/><stop offset=".62" stop-color="#73cc97"/><stop offset="1" stop-color="#4cae91"/></linearGradient>'+
   '<linearGradient id="u-pink-house" x1="0" x2="1" y1="0" y2=".11"><stop stop-color="#f6b8d5"/><stop offset="1" stop-color="#cf8aaf"/></linearGradient></defs>'+r(0,0,960,540,0,'url(#u-sky)')+
   e(458,192,178,65,'#d7f5ea90')+p('M0 464q60-169 141-117 21 24 43 118 18-189 89-216 78-49 121 201 36-147 111-151 84 1 142 175v66H0Z','#93c4c6')+
   p('M180 440q39-177 95-196 57-22 98 133-33-49-69-27-73 41-124 90Zm392 28q72-135 123-84 23 19 41 96Z','#93dfc1')+
   p('M357 463q52-114 96-85 20 17 10 101Z','url(#u-sky)')+
   p('M841 540q-5-146 61-238 40-47 20-124l40-29v391Z','#ba8d68')+
   e(916,280,92,27,'#70c6a9')+e(895,321,58,24,'#7bd2b0');
 function island(type){
  const house=type==='pink'?r(-41,-92,84,85,18,'url(#u-pink-house)')+p('M-50-74Q-12-139 48-84L52-67Z','#ecc377')+r(8,-48,32,46,16,'#9b6688'):
   r(-40,-83,81,78,15,'#96ccca')+p('M-50-77Q-17-130 50-85v12Z','#59bfbe')+r(-26,-55,19,23,9,'#689c9f');
  return p('M-129-2q105-33 252 5l-32 71q-46 5-84 62Q-4 153-24 83-100 89-129-2Z',type==='pink'?'url(#u-rock)':'#91ac89')+
   p('M-131-4q100-42 244-14 40 14 13 40-37 29-134 15-125 9-123-41Z','url(#u-moss)')+house+
   e(-88,-8,19,25,'#98d49d')+e(-79,5,21,9,'#6aba86')+e(63,5,20,11,'#6bc49d')+
   l('M-110 8q18 5 35 1m126 12q14 1 21-4','#c4f0a19d',4)+l('M-107 43q-8 26-4 38m224-39q-2 22-12 33','#7caeab',4)+
   e(-112,68,6,9,'#8dc1b2')+e(99,66,8,7,'#88bdaf');
 }
 function learning(){
  return '<section id="umbrella-flight" aria-label="拖伞飞向浮岛">'+world(sky+
   '<g class="umbrella-landscape">'+g(170,439,1.24,island('green'))+g(802,354,.83,island('green'))+
   g(512,202,1.3,island('pink'))+'</g>')+
   '<div class="umbrella-field" aria-hidden="true"></div>'+
   '<div class="umbrella-flyer" aria-hidden="true"></div>'+
   '<button class="umbrella-open" data-umbrella-open type="button" aria-label="打开粉伞">'+icon(canopy('pink',true))+'<span>点开雨伞</span></button>'+
   '<button type="button" class="umbrella-keyboard" data-umbrella-steer="-1" aria-label="向左飞">‹</button>'+
   '<button type="button" class="umbrella-keyboard right" data-umbrella-steer="1" aria-label="向右飞">›</button>'+
   '<p class="umbrella-hint" role="status">先点一下粉伞，把它打开。</p></section>';
 }
 const pilot=(type,withFriend)=>icon(canopy(type)+g(-15,78,.78,friend('yellow'))+
  (withFriend?g(52,80,.51,friend('pink')):''),'-95 -56 190 185');
 const token=type=>type==='spark'?icon(p('M10-40-18 4h15l-7 30 29-46H4Z','#e7b958')):icon(g(0,0,.84,canopy(type)));
 function know(n){
  return world(r(0,0,960,540,0,'#a9e3ea')+p('M0 389q480-39 960 0v151H0Z','#bce9e9')+
   g(605,247,n?1.43:1.55,canopy(n<3?'green':'red',!n))+
   (n>=2?g(580,352,1.04,friend('yellow')):'')+
   (n>=4?g(770,212,1.17,canopy('rainbow'))+g(758,340,.93,friend('pink')):''));
 }
 function read(i,ok){
  const casts=['yellow','blue','white'], umbrellas=['blue','pink','green'];
  const tree=(x,y,c)=>g(x,y,1,r(-9,-87,18,102,7,'#9e9c61')+e(0,-89,53,73,c)+e(-25,-75,29,44,c));
  return world(r(0,0,960,540,0,'#92deea')+e(462,148,114,58,'#d4f0e2')+
   p('M0 332q341-88 482 5 87 36 306-56 115-21 172 15v244H0Z','#a5d882')+
   p('M0 413q261-72 502-27 208 39 458-14v168H0Z','#c0e78c')+
   tree(116,341,'#74b9a2')+tree(49,328,'#88bd8a')+tree(860,347,'#edabc3')+tree(928,321,'#e799b4')+
   casts.map((type,j)=>{
     const x=248+231*j, y=373-(j===2?11:0),opened=j<i||j===i&&ok;
     return '<g data-umbrella-friend="'+type+'" data-open="'+opened+'">'+
       (opened?g(x,y-102,1.04,canopy(umbrellas[j])):g(x+15,y+9,.47,'<g transform="rotate(74)">'+canopy(umbrellas[j],true)+'</g>'))+
       g(x,y,j===1?.92:1.24,friend(type))+'</g>';
   }).join(''));
 }
 return Object.freeze({learning,pilot,token,know,read,paper:()=>MomArt.paper()});
})();
