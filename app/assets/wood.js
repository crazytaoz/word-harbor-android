/* EP41 handmade artwork: carousel, wooden figures, workshop and four orchard crops. */
const WoodArt=(()=>{
 'use strict';
 const {p,r,e,a,l,rep,star,cloud}=TwoArt;
 const svg=(name,s)=>'<svg class="wood-picture wood-'+name+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+s+'</svg>';
 const points=[[181,279],[400,279],[763,273],[600,340],[283,386],[515,393],[847,376],[709,394]];
 function eyes(nose='#995f64'){
  return e(-14,-5,6,8,'#f6e5cc')+e(14,-5,6,8,'#f6e5cc')+
    e(-14,-4,2.8,4.7,'#665264')+e(13,-4,2.8,4.7,'#665264')+e(0,6,4,3,nose);
 }
 function figure(i){
  const body=['#bc946e','#a77e65','#ba8864','#c79e77','#ba8e76','#af8267','#c49d7c','#ad856a'][i%8];
  return l('M0-34v84m-44-15h88M-3 41l-24 36m31-36 29 36','#916e61',17)+
   l('M0-40v84m-44-15h88M-3 37l-24 36m31-36 29 36',body,13)+
   r(-22,-46,44,53,9,body)+l('M-15-28q8 11 3 19m21-13q-5 14 0 25m-27 24q13-3 30 3','#d5a784',2)+
   a(0,-20,.84,eyes())+
   ([1,7].includes(i)?r(-22,-62,44,15,5,'#6e6370')+r(-31,-50,62,9,3,'#79717e')+
     p('M0 5q-20-9-20 0l2 13 19-8 18 8 3-16Z','#c78991'):
    [2,5].includes(i)?l('M-20 10q20 8 39-2m-7 3 9 26','#bf7885',8):
    i===0||i===6?p('M-20-46l-7-21 16 8 10-13 12 14 15-9-7 21Z',i===6?'#e2c07c':'#df9cb9'):
    e(-19,-14,5,4,'#dfa6a4')+e(19,-14,5,4,'#dfa6a4'));
 }
 function pony(c='#e8d7bd',mane='#d796a0'){
  return p('M-27-10q-11-27-7-40l12-16 13 1 14 13 4 16 32 3q14 8 14 23l-8 16H-32l-9-10Z',c)+
   p('M-30-49q7-34 23-16l17 26-10 8-16-30-8 13Z',mane)+
   p('M45-19q22-20 32 2 12 19-4 23l-11-19-20 2Z','#b2add4')+
   l('M-22 2l-16 23m33-25L4 25m27-26 14 24m-5-25 18 16','#dcc3ae',6)+e(-21,-43,4,4,'#766173')+
   r(1,-31,26,14,5,'#93b9c3');
 }
 function carousel(){
  return e(0,66,112,30,'#d0b39b')+r(-101,45,202,22,10,'#bd928a')+
   l('M-73 38v-93m73 101v-104m77 93v-92','#ae8d73',6)+
   a(-60,23,.67,pony())+a(7,33,.64,pony('#ecdcc6','#a8b4d1'))+a(72,19,.65,pony('#efe2c8','#d89ca4'))+
   p('M-119-54q55-63 119-75 65 14 119 75Z','#dc9d85')+p('M-84-54q37-56 83-75 35 16 71 75Z','#e8b17a')+
   rep(10,i=>e(-100+i*22,-51,5,5,'#f3d08e'));
 }
 function playground(){
  return r(0,0,1000,500,0,'#b9d9db')+rep(4,i=>a(107+i*241,117+(i%3)*15,.62,cloud('#edf0db')))+
    p('M0 235q220-110 460-15 230-54 540 16v199H0Z','#a9c5ab')+
    r(0,273,1000,227,0,'#e9c49e')+e(505,372,483,78,'#eac9aa')+
    a(208,203,.92,carousel())+l('M413 266l151-25m-84 14-17 40h52Z','#a0bd9a',8)+r(400,255,33,10,5,'#d29b9c')+r(546,233,32,10,5,'#d29b9c')+
    l('M687 271l29-122h96l39 121m-148-3 26-112m75-1 30 116','#85aac1',8)+
    l('M745 154v57m18-57v57m27-57v57m16-57v57','#b1a7a8',3)+r(736,209,35,9,4,'#a5bea3')+r(781,209,35,9,4,'#a5bea3')+
    [[78,293],[921,218]].map(([x,y],i)=>a(x,y,.9,l('M0 20v125','#c5aa8e',8)+e(0,0,33,33,i?'#dba2b8':'#e8bf85')+
      l('M-21 14q42 1 35-34M-23-8q18-15 28 7 5 16-12 15','#f5dbaf',6))).join('')+
    a(889,413,.87,e(0,22,33,13,'#d39d80')+'<g class="wood-balloon">'+
    l('M0 17v-96m0 31-23-31m23 23 26-35','#dfae72',17)+e(0,-101,19,24,'#e5bc80')+
    e(-5,-101,3,4,'#79697b')+e(6,-101,3,4,'#79697b')+p('M-17-118q10-27 23-12l13 18Z','#d78c91')+'</g>');
 }
 function freeze(s,row){
  let actors='',buttons='';
  for(let i=0;i<row.count;i++){
   const [x,y]=points[i],chosen=s.found.includes(i),moves=s.phase==='dance'&&row.targets.includes(i);
   const raised=chosen?'wood-exit':moves?'wood-dance':s.miss===i?'wood-shake':'';
   actors+=a(x,y,.88,'<g class="'+raised+'">'+figure(i)+(chosen?'<text x="0" y="-70" fill="#7db58e" text-anchor="middle" font-size="51" font-weight="bold">木</text>':'')+'</g>');
   buttons+='<button type="button" class="wood-pick" data-wood-pick="'+i+'" style="left:'+((x-48)/10)+'%;top:'+((y-65)/5)+'%" aria-label="选第'+(i+1)+'个木头人" '+(s.phase!=='choose'||chosen?'disabled':'')+'></button>';
  }
  const notes=s.phase==='dance'?rep(6,i=>'<text class="wood-note" x="'+(119+i*141)+'" y="'+(152+(i%3)*68)+'" fill="#7e6d83" font-size="29">♪</text>'):'';
  const badge=s.phase==='choose'?'<circle cx="929" cy="99" r="24" fill="#f4dba3"/><circle cx="929" cy="99" r="17" stroke="#fcf0c7" fill="none" stroke-width="4"/>':'';
  const hint=s.phase==='dance'?'仔细看，谁跟着音乐动起来了？':s.phase==='clear'?'找到了！':s.miss===null?'点一下刚才动过的木头人。':'再看看，刚才还有谁动了？';
  return svg('freeze',playground()+actors+notes+badge)+buttons+
    '<p class="wood-round">第 '+(s.round+1)+' 轮</p><p class="wood-hint" role="status">'+hint+'</p>';
 }
 function intro(){
  return svg('intro',r(0,0,1000,500,0,'#c3b9d9')+a(488,262,.85,TwoArt.blueDog())+
    r(349,177,300,190,26,'#f0d99f')+r(364,189,270,163,17,'#fae7b7')+
    '<text x="499" y="313" text-anchor="middle" font-size="130" font-weight="bold" fill="#746777">木</text>');
 }
 return Object.freeze({intro,freeze,svg,pony});
})();
