/* EP39: seven drawn tangram pieces assemble the same silhouette twice. */
const SevenArt=(()=>{
 'use strict';
 const {a,e,r,p,l,rep,star,svg:old,blueDog,cloud}=TwoArt;
 const svg=(name,inside)=>old('seven-'+name,inside).replace('class="two-picture ','class="seven-picture ');
 const sx=1000/875,sy=500/422;
 const patterns=[
  ['绿方块','#abc78f',[[322,167],[387,167],[387,235],[322,235]]],
  ['黄大三角','#ead18c',[[386,98],[386,236],[522,236]]],
  ['青小三角','#a4cfca',[[455,167],[523,167],[523,234]]],
  ['蓝小三角','#9cb7d8',[[523,167],[585,167],[523,231]]],
  ['粉红大三角','#e0a8bd',[[387,234],[520,234],[388,364]]],
  ['紫平行四边形','#b1a2ce',[[396,365],[445,321],[522,321],[473,365]]],
  ['橙色三角','#e6b292',[[487,365],[575,283],[575,365]]]
 ];
 const fit=Object.freeze(patterns.map(([label,color,pts],i)=>{
  const cx=pts.reduce((sum,v)=>sum+v[0],0)/pts.length,cy=pts.reduce((sum,v)=>sum+v[1],0)/pts.length;
  const coords=pts.map(([x,y])=>[(x-cx)*sx,(y-cy)*sy]);
  return Object.freeze({label,color,coords,tx:cx*sx,ty:cy*sy,snap:i===1||i===4?62:46,hitW:i===1||i===4?117:78,hitH:i===1||i===4?105:75});
 }));
 const frames=Object.freeze([
  [[690,137,12],[667,351,0],[710,260,-13],[232,200,-10],[286,295,3],[299,111,-15],[555,117,9]],
  [[692,204,-12],[214,359,22],[486,124,-9],[243,180,10],[701,348,-6],[642,116,13],[262,270,-14]]
 ].map(row=>Object.freeze(row.map(([x,y,z])=>Object.freeze([x*sx,y*sy,z])))));
 function piece(q,ghost=false){
  const coords=q.coords.map(pt=>pt.join(',')).join(' ');
  const area='<polygon points="'+coords+'" stroke-linejoin="round" stroke-width="'+(ghost?4:6)+'" stroke="'+(ghost?'#e8c8a4':q.color)+'" fill="'+(ghost?'#d3ad8e':q.color)+'"/>';
  if(ghost)return area;
  return area+'<polygon transform="scale(.8)" points="'+coords+'" fill="#fff6df" fill-opacity=".12"/>';
 }
 function intro(){
  return svg('intro',r(0,0,1000,500,0,'#9ccbd2')+e(501,366,225,29,'#85b4c0')+a(502,196,1.1,'<g class="two-dog-peek">'+blueDog()+'</g>')+
   r(351,177,303,187,24,'#d6b58c')+r(344,169,306,184,24,'#ffe1ac')+
   '<rect x="362" y="188" width="269" height="147" rx="12" fill="none" stroke="#d8b08b" stroke-width="3" stroke-dasharray="8 6"/>'+
   '<text x="500" y="302" text-anchor="middle" font-size="116" fill="#55626d">七</text>');
 }
 function board(ps){
  const paper='<g transform="translate(147 142) rotate(-13)">'+r(-127,-73,254,156,10,'#f0e7d6')+
   rep(9,i=>l('M-105 '+(-55+i*14)+'h211','#c7d2bb',1.2))+rep(15,i=>l('M'+(-102+i*14)+'-56v114','#c7d2bb',1.2))+'</g>';
  const rubber='<g transform="translate(889 116) rotate(13)">'+r(-50,-30,102,70,15,'#f6eee0')+r(-30,-31,58,70,5,'#a8c4d5')+
   e(0,1,15,8,'#ebca86')+e(9,-8,7,6,'#eccc85')+e(15,-7,4,2.5,'#dfaa84')+'</g>';
  const creature=a(124,282,1,'<g class="seven-peek">'+e(0,8,39,43,'#b69ec7')+e(-13,-1,14,18,'#f1e7da')+e(11,-4,14,18,'#f1e7da')+
   e(-10,-1,4,8,'#7a7790')+e(14,-4,4,8,'#7a7790')+e(44,-4,12,11,'#bb9fc5')+e(53,-5,8,7,'#ddb2a9')+'</g>');
  const pen='<g transform="translate(80 423) rotate(28)">'+r(-118,-11,151,22,8,'#db9eae')+p('M31-10 61 0 31 11Z','#e7bb96')+a(10,0,.46,star('#efd9a0'))+'</g>';
  return svg('board',r(0,0,1000,500,0,'#e7c7a7')+rep(9,j=>l('M0 '+(25+j*57)+'h1000','#dfb995',3))+creature+paper+rubber+pen+
   ps.map((q,i)=>a(q.tx,q.ty,1, piece(q,true),'data-seven-outline="'+i+'"')).join('')+
   ps.map((q,i)=>a(0,0,1,piece(q),'data-seven-piece="'+i+'"')).join('')+'<g data-seven-puzzle-fx></g>');
 }
 const completeOnce=()=>a(520,191,3,'<g class="seven-star-pop">'+star('#ffebbb')+'</g>');
 function group(ps,at,eyes=false){
  return ps.map((q,i)=>a(at[i][0],at[i][1],at[i][3]||1,
    '<g transform="rotate('+(at[i][2]||0)+')">'+piece(q)+(eyes?e(-12,-2,5,7,'#eee8da')+e(10,-3,5,7,'#eee8da')+
    e(-11,-1,2.5,4,'#766f82')+e(10,-2,2.5,4,'#766f82')+l('M-4 8q4 5 9 0','#867681',2):'')+'</g>')).join('');
 }
 const shape=()=>fit.map(q=>[q.tx,q.ty,0]);
 const bands=['#dfaba9','#e6b489','#e7d198','#b7ca98','#a5cbd1','#a4b4d7','#c0afd6'];
 function rainbow(cx=666,cy=385){
  return rep(7,i=>{
   const radius=207-i*18;
   return '<path d="M'+(cx-radius)+' '+cy+'a'+radius+' '+(radius*.83)+' 0 0 1 '+(radius*2)+' 0" fill="none" stroke="'+bands[i]+'" stroke-width="15"/>';
  })+a(cx-199,cy,1,cloud('#f2eee1'))+a(cx+196,cy,.89,cloud('#f2ede3'));
 }
 function recognize(n){
  const scattered=[[547,264,7,.55],[665,267,14,.55],[809,286,-9,.58],[591,365,-6,.56],[752,365,0,.57],[653,358,5,.55],[839,355,-14,.57]];
  const initial=a(n?299:39,n?50:-4,n?.72:1,group(fit,shape()));
  const character=a(506,348,.66,e(0,9,39,35,'#e6cf94')+e(-12,-1,4,6,'#827982')+e(10,-1,4,6,'#827982')+
   l('M-6 8q6 6 12 0','#9e827b',2)+p('M-45-15Q2-55 46-20L4-25Z','#dea9b4')+p('M-27 13q29 13 54-1v13h-54Z','#a8c8c2'));
  return svg('rainbow',r(0,0,1000,500,0,'#c2e1e9')+e(656,410,335,61,'#b1d5d7')+
   (n<2?initial:n===2?'<g class="seven-pieces-dance">'+group(fit,scattered,true)+'</g>':
     '<g class="seven-rainbow-in">'+rainbow()+(n===4?character:'')+'</g>'));
 }
 function rabbit(){
  return e(0,2,30,26,'#e4bbc7')+e(-13,-37,10,25,'#e8c1ce')+e(12,-36,10,26,'#e5bbc9')+
   e(-13,-42,4,17,'#d8a6bf')+e(12,-41,4,17,'#d8a6bf')+e(-9,-1,3,5,'#80748c')+e(10,-1,3,5,'#80748c')+
   e(0,8,8,6,'#efd6ce')+l('M-3 8q4 5 8 0','#a5879a',2);
 }
 function reading(i,ok){
  const forms=[
   [[-127,-27,0,.53],[-37,4,-69,.66],[-151,-47,-4,.57],[-61,63,70,.57],[22,5,101,.64],[50,27,-12,.61],[86,-9,70,.58]],
   [[-119,15,-5,.51],[-17,7,-48,.66],[16,-87,134,.52],[63,-81,14,.51],[52,14,-47,.66],[-111,38,-19,.59],[106,-33,8,.55]],
   [[-140,-1,0,.61],[-21,4,-41,.64],[-52,65,-38,.61],[48,65,133,.56],[22,8,52,.64],[-103,6,14,.6],[106,36,-3,.57]]
  ];
  const fixed=a(365,175,.45,group(fit,shape()));
  const form=ok?a(515,324,1.28,'<g class="seven-shape-change" data-seven-change="'+i+'">'+group(fit,forms[i],i!==1)+'</g>'):fixed;
  const rainbowWall=rep(3,j=>'<path d="M'+(73+j*21)+' 267a'+(128-j*21)+' '+(94-j*13)+' 0 0 1 '+(256-j*42)+' 0" fill="none" stroke="'+bands[j+2]+'" stroke-width="17"/>');
  const spring=a(846,316,.88,e(0,84,46,15,'#b79d91')+l('M0 78q-27-10 0-20 25-11 0-20-25-10 0-20 24-10 0-20','#8cafb3',8)+
   '<g class="seven-rabbit-spring">'+rabbit()+'</g>');
  return svg('playroom',r(0,0,1000,500,0,'#bad0d6')+e(515,178,164,108,'#c7d5d7')+e(459,103,28,53,'#c7d5d7')+e(559,100,26,55,'#c7d5d7')+
   rainbowWall+a(191,119,.68,cloud('#e9ebe1'))+a(703,116,.60,cloud('#e9eadd'))+l('M734 0v105','#a8b5ce',3)+a(734,104,.81,star('#a5b8d5'))+
   p('M0 347q25-56 74-17 32-52 72-16 51-41 111 20 37-33 74 4 79-25 117 1 102-44 139 2 95-41 147-4 140-47 266 13v150H0Z','#a9c2a2')+
   e(502,410,483,85,'#dfba9f')+e(520,394,197,25,'#ccaa94')+spring+form+
   rep(3,j=>'<text x="'+(828+j*36)+'" y="107" fill="#e4a0b8" font-size="24">♥</text>'));
 }
 function friend(i,hasGift=false){
  const face=['#e5c5d1','#d89b88','#e0b67e','#e4b784'][i],cloth=['#d9a4b9','#a5bcd7','#a8c297','#c5a9d5'][i];
  const legs=l('M-17 25v43m32-40v40','#bda3ab',9)+e(-18,67,13,7,'#b09fb6')+e(17,67,13,7,'#b09fb6');
  const torso=r(-27,-8,56,52,16,cloth)+l('M-19 0-39 19m57-19 22 18',face,11);
  const head=i===0?a(0,-42,.98,rabbit()):
    i===1?p('M-31-41-46-81-16-61m36 0 18-23-1 48Z',face)+e(0,-40,37,30,face)+p('M-36-48Q0-33 36-49 20-11 0-5-25-15-36-48Z','#e8d4c3')+
      e(-10,-42,4,5,'#7f7587')+e(10,-42,4,5,'#7f7587')+e(0,-32,5,4,'#9e788b')+
      l('M-28 33q-52 11-64-18','#d7998a',14)+l('M-86 21l-10-6','#f1e2d2',13):
     i===2?e(-25,-66,13,15,face)+e(24,-66,14,15,face)+e(0,-44,38,32,face)+e(0,-33,18,13,'#edcf9c')+
      e(-10,-47,4,5,'#877888')+e(10,-47,4,5,'#877888')+e(0,-36,5,3,'#a48a84')+l('M-26-13q26 12 51-3','#d8a5b4',11):
      l('M0 5v-66',face,35)+e(8,-66,34,25,face)+e(37,-59,22,15,'#ebc596')+
      l('M-13-83-18-103m25 19 5-22','#b78e82',6)+e(-19,-104,7,6,'#bb9180')+e(12,-106,7,6,'#bb9180')+
      e(-6,-68,4,5,'#877488')+e(13,-69,4,5,'#877488')+rep(4,j=>e(j%2?8:-7,-38+j*11,6,5,'#cda085'));
  const box=hasGift?a(4,20,.75,r(-26,-20,52,40,7,'#9ebed5')+r(-27,-20,55,11,4,'#bad1d9')+
   r(-4,-15,8,35,2,'#e8c99e')+l('M1-16q-27-18-26-9-3 12 25 9 17-22 24-10 2 10-25 10Z','#d9ba98',3)):'';
  return legs+torso+head+box;
 }
 function quiz(round,ok,leaving){
  const street=r(0,0,1000,500,0,'#bcdce7')+a(670,115,.69,cloud('#eef3e9'))+
    r(0,350,1000,150,0,'#dcc7b4')+p('M0 446q295-90 599-12l401 56v10H0Z','#d1c2b7')+
    r(56,212,217,143,14,'#e3bf9b')+r(69,217,196,48,10,'#abc8b2')+
    rep(8,j=>r(70+j*24,219,12,44,4,'#ebead4'))+a(155,192,.83,r(-26,-21,53,49,9,'#a6bfbe')+
     l('M17-17l7-36','#acb08f',5)+e(1,-19,26,7,'#e1d3b7'))+
    r(293,218,122,138,14,'#c3b1cc')+e(336,252,16,20,'#dcd3d6')+r(436,193,152,164,17,'#e4c193')+
    r(662,197,243,162,23,'#dfbf99')+rep(12,j=>a(682+(j%5)*47,219+Math.floor(j/5)*32,1,e(0,0,15+(j%3)*3,10,'#c49f8b')))+
    r(742,260,96,100,38,'#c3abc1')+l('M547 295v81','#a59381',12)+
    a(546,238,1,e(0,-3,71,57,'#acc6a0')+e(-36,-11,32,34,'#b9cda7')+e(34,-21,43,39,'#b5caa3'));
  const count=Math.min(4,round+Number(ok));
  return svg('gift-street',street+rep(4,j=>a(265+j*176,365,.97,'<g class="'+(ok&&j===round?'seven-gift-arrive':'')+'" data-seven-friend="'+j+'" data-seven-gift="'+String(j<count)+'">'+friend(j,j<count)+'</g>'))+
   (leaving?TwoArt.confetti():''));
 }
 return {svg,intro,fit,frames,piece,board,group,shape,recognize,rainbow,completeOnce,reading,quiz};
})();
