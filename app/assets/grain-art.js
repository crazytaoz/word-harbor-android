'use strict';
const GrainArt=(()=>{
 const svg=(cls,content)=>'<svg class="grain-art '+cls+'" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+content+'</svg>';
 const r=(x,y,w,h,rx,f)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'"/>';
 const e=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
 const p=(d,f,s='none',w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const a=(x,y,s,body)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+body+'</g>';
 const grad=(id,c,d)=>'<linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient>';
 const sky=(id,c,d)=>'<defs>'+grad(id,c,d)+'</defs>'+r(0,0,960,540,0,'url(#'+id+')');
 const wheat=(x,y,s,rainbow=false)=>a(x,y,s,p('M1 0Q15-76 6-102','none','#779b34',5)+
  p('M7-39Q37-67 57-45Q27-44 7-35Q-18-28-43-48Q-18-47 7-39','#83b641')+
  p('M7-29Q21-33 42-9Q13-13 7-24Q-2-22-29-12Q-15-30 7-29','#57a34b')+
  '<g transform="rotate(-23 -10 -105)">'+e(-14,-106,30,11,rainbow?'#f3a849':'#e7b738')+
  Array.from({length:5},(_,i)=>e(-36+i*11,-109,6,9,rainbow?['#ee7252','#ffcf53','#7cd74f','#55c4ef','#9a7ce3'][i]:'#ffe174')+e(-36+i*11,-101,5,7,rainbow?['#eb6685','#f7a93e','#8fc755','#48abd2','#7a83d7'][i]:'#ffd65d')).join('')+'</g>');
 const eye=(x,y,s=1)=>a(x,y,s,e(0,0,10,12,'#fff5dc')+e(2,1,6,8,'#514431')+e(3,-2,2,2,'white'));
 const hoe=()=>p('M-28 1L26-33','none','#8f6847',7)+p('M21-36Q34-45 42-32L38-19L32-29Z','#778e9d');
 const farmer=(x,y,s,cut)=>a(x,y,s,'<g class="grain-farmer">'+e(0,1,44,13,'#6e7638')+
  r(-20,-20,17,20,7,'#6e5bb6')+r(8,-20,19,20,7,'#6854ae')+
  p('M-59-58L-48-30Q-39-22-25-30L-22-58Z','#bc8b63')+e(-40,-59,19,7,'#e1b992')+e(-40,-59,13,4,'#896849')+
  (cut?wheat(-40,-61,.27):'')+e(0,-45,31,34,'#a591e6')+
  p('M-29-46Q0-60 29-46L23-19Q0-2-23-20Z','#e7a446')+
  p('M-23-65Q-45-49-33-36M25-65Q49-48 35-37','none','#8e7bd3',13)+
  e(1,-91,30,27,'#a790e7')+e(27,-84,14,9,'#a890e7')+eye(-1,-93,.56)+eye(16,-93,.5)+p('M3-80Q10-74 17-80','none','#513d6b',2)+
  e(1,-111,48,13,'#eab15f')+p('M-27-110Q-21-146 13-135Q31-132 31-111Z','#efbd6c')+
  p('M-25-113Q0-104 28-113','none','#a47347',5)+a(33,-39,.8,hoe())+'</g>');
 const lawn=()=>r(0,0,960,540,0,'#e0eca0')+p('M0 5H960V102C786 133 765 88 630 110C428 129 417 98 0 143Z','#bddc7c')+
  p('M0 161Q99 176 115 289Q67 384 84 540H0ZM960 106Q842 126 816 211Q866 261 960 258Z','#99c75b')+
  r(0,0,242,123,17,'#eec576')+p('M0 0H265L230 34H0Z','#d58e4a')+r(44,40,58,51,10,'#81bacc')+r(138,36,55,87,9,'#c38958')+
  p('M255 73L487 37M254 101L491 63','none','#aa833e',14)+[247,302,361,431,496].map((x,i)=>r(x,46-i*5,12,63,5,'#c99c52')).join('')+
  p('M845 0Q877 79 855 167Q928 177 955 147L962-1Z','#99763c')+e(897,5,140,67,'#8ebc4d')+
  [[54,301,'#ffa358'],[851,323,'#f3a459'],[55,465,'#dca1dd'],[879,220,'#e5a1d6']].map(([x,y,c])=>p('M'+x+' '+(y+32)+'l-8-27','none','#6b9f4f',5)+e(x-8,y,13,13,c)+e(x-8,y,4,4,'#ffd978')).join('')+
  [[168,355,'#68bded'],[910,351,'#e890ac'],[862,138,'#fff7d1']].map(([x,y,c])=>a(x,y,1,e(0,0,18,14,c)+e(7,-8,12,12,c)+e(12,-10,2,3,'#4e4934')+p('M17-5l12 4-12 5Z','#f3ab53'))).join('');
 function boxes(round){
  const w=GrainField.fields[round][0].length;
  return Array.from({length:w*4},(_,i)=>{const j=Math.floor(i/w),c=i%w,g=68+9*j;
   return {i,x:533+(c-(w-1)/2)*(g+13)-(3*j),y:183+24*j+37*j,w:g,h:37+6*j,scale:.58+j*.1};});
 }
 function learn(st){
  let b=boxes(st.round), crops=GrainField.cells(st.round), sel=st.picked;
  let board='';
  for(const z of b){
   const {i,x,y,w,h}=z,active=sel.includes(i),fill=active?'#a7c74d':'#ba763e',top=active?'#bdde67':'#d18b48';
   board+=p('M'+(x-w/2)+' '+(y+h)+'q-6-4-1-12l'+Math.round(w*.16)+' -26q1-5 8-5h'+Math.round(w*.75)+'q6 0 6 5l8 24q3 10-7 12Z',fill)+
    r(x-w*.33,y+2,w*.68,12,6,top);
  }
  for(const z of b){if(crops.includes(z.i)&&!st.picked.slice(0,st.cut).includes(z.i))board+=wheat(z.x,z.y+17,z.scale,st.round===2&&z.i===22);}
  const z=st.cut?b[sel[st.cut-1]]:null;
  return svg('grain-field-art',lawn()+board+(z?farmer(z.x,z.y+31,z.scale,st.cut):farmer(304,177,.79,0)));
 }
 function know(step){
  const x=step?630:484;
  let field=a(x,321,1,e(0,47,208,19,'#9ccdc2')+p('M-208 20L-170-77Q-166-84-153-83H156Q168-83 173-70L208 23Q215 53 187 55H-180Q-213 53-208 20Z','#cd985b')+
   p('M-191 26Q-109 7-27 21T190 26','none','#e1ab6c',22)+wheat(0,14,1.08)+
   (step===2?a(-67,-10,1.35,hoe()):'')+(step>=3?[[-132,-23],[124,-23],[-135,47],[119,45]].map(([x,y])=>wheat(x,y,step===3?.65:.94)).join(''):'')+
   (step===4?a(131,-175,.65,e(0,0,17,10,'#ec9455')+p('M-8 1l14-17 2 16Z','#d56d4a')+e(11,-5,2,2,'#483624')):''));
  return svg('grain-know-art',sky('grainSky','#a4e7e9','#d1f6ef')+field);
 }
 function reading(ok){
  const backdrop=sky('grainReadSky','#a1e5f1','#e3f2aa')+p('M0 130Q180-69 369 124Q654 132 960-19V540H0Z','#87cfc0')+
   p('M0 178Q462 43 960 185V540H0Z','#b9dd73')+
   r(308,49,184,100,6,'#ffd9cf')+p('M275 52l127-74L525 52Z','#e67678')+r(351,76,94,67,6,'#b85b56')+
   p('M384 76v67M418 76v67M354 100h87','none','#f8b49f',8)+
   Array.from({length:5},(_,i)=>a(61+i*186,150+10*Math.abs(i-2),1,r(-8,-44,17,72,5,'#a87142')+r(67,-45,17,70,5,'#ad7747')+r(-26,-27,126,22,6,'#cc9a5c')+e(0,-16,4,4,'#efe5d2')+e(75,-16,4,4,'#efe5d2'))).join('')+
   r(115,243,746,277,49,'#e7b079')+r(127,249,718,259,44,'#efbf81')+
   [[210,470],[472,294],[667,473],[805,418]].map(([x,y])=>e(x,y,17,7,'#b79c72')+e(x+15,y+4,10,4,'#d6c3a0')).join('')+wheat(741,424,1.55);
  const c=a(ok?436:322,398,1.15,'<g class="grain-bug">'+e(-17,11,45,11,'#cc9d65')+
   e(-43,-9,21,15,'#9ccb46')+e(-26,-16,20,19,'#8bbd41')+e(-12,-27,18,21,'#a9c947')+e(0,-45,22,22,'#95c751')+
   e(10,-43,16,16,'#f4e3ba')+p('M-7-65q-23-30-13-34M-1-66q4-32 19-33','none','#87a343',4)+
   (ok?p('M0-45q5-10 10 0M16-46q4-9 10 0','none','#594432',2):eye(4,-46,.51)+eye(17,-48,.42))+
   p('M9-34q5 5 10 0','none','#6e5640',2)+'</g>');
  return svg('grain-read-art',backdrop+c);
 }
 function prize(i,x,y){
  const toy=[
   r(-36,-12,71,22,10,'#5fc4cb')+r(-29,4,51,10,5,'#fccd48')+r(-42,-9,16,17,4,'#4a70aa')+p('M6 9h15l14 19-12 6Z','#f8bf5c')+r(-16,-23,34,10,5,'#425c91'),
   r(-42,6,84,20,10,'#596452')+Array.from({length:5},(_,j)=>e(-29+j*14,16,5,6,'#808872')).join('')+p('M-39 6l12-21h52L42 6Z','#8d9f59')+r(-21,-26,45,19,8,'#80974e')+r(-45,-26,39,7,3,'#77924f'),
   e(-21,-23,11,11,'#edb251')+e(21,-23,11,11,'#edb251')+e(0,14,25,26,'#edb251')+e(0,16,16,14,'#f8d47e')+e(0,-9,28,23,'#f3bf66')+eye(-9,-12,.33)+eye(10,-12,.33)+e(1,-3,8,4,'#7f573c')+p('M-7 4q6 9 14 0','none','#7f573c',2)
  ][i];
  return a(x,y,1,toy);
 }
 function writing(win){
  return svg('grain-trace-art',sky('grainTrace','#de8ea5','#f2aebc')+e(187,405,69,32,'#d985a3')+e(191,379,51,42,'#e4a0b0')+
   e(757,447,52,36,'#a9cfac')+e(741,432,8,8,'#8aa5ce')+e(777,445,8,8,'#8aa5ce')+
   (win?[[147,468,'#eb867d'],[312,443,'#91bf5f'],[678,448,'#76b5e3'],[825,470,'#eac762']].map(([x,y,c])=>a(x,y,1,e(0,0,32,31,c)+eye(-7,-6,.43)+eye(8,-6,.43)+p('M-7 6q8 8 15 0','none','#695650',3))).join(''):''));
 }
 return Object.freeze({boxes,learn,know,reading,prize,writing,intro:()=>svg('grain-intro-art',lawn()+farmer(354,389,1.4,1)+wheat(627,363,1.8))});
})();
