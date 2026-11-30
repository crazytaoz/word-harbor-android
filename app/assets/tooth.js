/* EP38 original soft-colour dental clinic and story drawings. */
const ToothArt=(()=>{
 'use strict';
 const {a,e,r,p,l,rep,star,svg:old,blueDog,cloud}=TwoArt;
 const svg=(name,inside)=>old('tooth-'+name,inside).replace('class="two-picture ','class="tooth-picture ');
 function intro(){
  return svg('intro',r(0,0,1000,500,0,'#9ac9d1')+e(502,365,222,29,'#83b0c4')+a(503,196,1.1,'<g class="two-dog-peek">'+blueDog()+'</g>')+
   r(351,176,310,187,24,'#d2b38a')+r(342,169,309,185,24,'#ffdfad')+
   '<rect x="362" y="187" width="269" height="146" rx="12" fill="none" stroke="#d6b188" stroke-width="3" stroke-dasharray="8 6"/>'+
   '<text x="502" y="301" text-anchor="middle" font-size="116" fill="#5e6265">牙</text>');
 }
 const bigGlyph=()=>'<text class="tooth-big-glyph" x="500" y="292" text-anchor="middle" font-weight="bold" font-size="133" fill="#b9d992" stroke="#f4ebbb" stroke-width="5" paint-order="stroke">牙</text>';
 function tool(stage){
  const palette=['#a3c6bc','#dbaec5','#d99dab'];
  const body='<g transform="rotate(23)">'+r(-24,-24,50,68,14,palette[stage])+r(-23,26,50,14,6,stage===2?'#a190a8':'#ad96b1')+
    r(-25,-26,49,13,5,stage===0?'#a3b6bb':'#dcaba8')+e(3,-9,7,8,stage===0?'#d58d99':'#9a839d')+
    l('M-7-24v-17q0-9-14-13h-18',stage===0?'#99bdc6':stage===1?'#9ea4c5':'#a69cae',10)+'</g>';
  const flecks=stage===0?rep(8,j=>e(-28-(j*11)%33,-35+(j*11)%29,4-j%3,3,'#c5e0e5')):
   stage===1?rep(5,j=>e(-27-j*5,-34+(j%2)*8,7,6,'#f8f4e5')):l('M-38-29l-14-13m9 24-14 0','#efd2df',3)+a(-50,-34,.4,star('#eee9b9'));
  return body+'<g class="tooth-tool-fx">'+flecks+'</g>';
 }
 function bug(i){
  const fill=['#c0a8cf','#9fcbd3','#a9bf91','#dec08f'][i], dark=['#a687bd','#82b1c2','#95ae7a','#c8ad7e'][i];
  const spikes=rep(8,j=>a(Math.cos(j*Math.PI/4)*25,Math.sin(j*Math.PI/4)*25,1,e(0,0,8,8,dark)));
  return spikes+e(0,0,24,24,fill)+e(-7,-3,4.5,6,'#7b718b')+e(7,-3,4.5,6,'#7b718b')+
   l('M-6 10q6-7 12 0','#957b85',2)+l('M13 17l20-21','#9b8b9d',5)+r(25,-7,16,11,4,'#ae9caf');
 }
 function clinic(bugs,teeth){
  const backdrop=r(0,0,1000,500,0,'#becedb')+r(0,331,1000,169,0,'#acc5cc')+
   a(112,207,1,l('M-126-142 34-147 93-77','#89afb7',23)+e(105,-72,49,23,'#94b9bf')+e(105,-67,39,17,'#cfe4df'))+
   a(125,362,1,p('M-74-84 69-100 90 17-56 30Z','#aaa4c7')+p('M-64-77 60-89 76 6-49 19Z','#bfbbd6')+p('M-11-39q-20-14-27 6-3 18 16 36 4 5 11-19 10 22 16 16 11-18 11-29-8-24-27-13Z','#eae3d5'))+
   a(861,214,1,e(0,0,78,24,'#dde5df')+e(0,-4,60,14,'#bdd4da')+l('M-3-11v-37q11-20 28-1','#a4b9c8',7))+
   a(857,419,1,e(0,8,114,26,'#8caeb3')+r(-105,-24,212,53,21,'#a7c6a9')+r(-94,-16,190,34,17,'#c8d6ba'));
  const horns=p('M301 167Q220 116 229 68Q232 48 255 82L347 137Zm361-24q69-46 87-65 22-22 15 14-21 56-76 78Z','#b18cb7')+
   l('M253 93l32 31m-5-49 35 35m395 20 28-29m-38 17 27-34','#d0a7c5',11);
  const head=e(500,304,259,198,'#e3be84')+p('M329 143q-14-28 43-17-10-39 38-18 4-25 51-9 13-37 60-11 26-24 58-3 38-23 62 19 38-7 44 20l-65 35Z','#e9c68b')+
   e(391,173,28,34,'#f5dfae')+e(607,169,29,34,'#f5dfae')+e(393,175,13,19,'#a48578')+e(606,173,13,19,'#a48578')+e(399,166,4,7,'#ece4d7')+e(610,163,4,7,'#ece4d7')+
   e(499,176,31,16,'#af8978')+e(301,206,31,17,'#e3a9a5')+e(694,209,33,17,'#e3a9a5');
  const mouth=e(500,282,229,114,'#ca929c')+e(499,283,211,104,'#ad7486')+e(500,332,146,53,'#ce919e');
  const teethSvg=teeth.map(([x,y],i)=>a(x,y,1,r(-29,-19,59,39,13,'#f2ebd7')+
    '<g data-tooth-stain="'+i+'">'+e(-9,0,15,9,'#bab2ab')+e(11,4,11,7,'#c8bcb0')+'</g>'+
    '<g data-tooth-foam="'+i+'" style="opacity:0">'+e(-13,0,20,15,'#faf8e9')+e(9,-5,20,16,'#fcf9ed')+e(24,4,13,12,'#f3f2e7')+'</g>')).join('');
  return svg('clinic',backdrop+e(501,365,311,124,'#9bbbc9')+horns+head+mouth+teethSvg+
   bugs.map(([x,y],i)=>a(x,y,1,bug(i),'data-tooth-bug="'+i+'" class="tooth-bug"')).join('')+
   '<g data-tooth-tool-art></g><g data-tooth-care-fx></g>');
 }
 function mascot(clean=false){
  return p('M-74-31q-1-47 44-48L0-70q59-23 74 31 8 35-18 68L39 83q-5 16-17 5L1 51l-20 36q-17 12-22-4l-16-54q-19-31-17-60Z','#f2edda')+
   (clean?'':e(-37,-26,18,12,'#cbb29a')+e(38,14,12,11,'#cbb29a'))+
   l('M-56 7q-18 16-32 10m141-18q20 18 35 8','#bdacac',8)+
   e(-19,-12,5,8,'#7b758a')+e(18,-12,5,8,'#7b758a')+e(-30,9,10,7,'#e7b6bb')+e(29,9,10,7,'#e7b6bb')+
   l('M-7 9q8 11 17 0','#a68594',3);
 }
 const toothbrush=()=>r(-59,-6,124,12,6,'#a0becf')+r(-63,-17,40,18,7,'#8ea8c9')+rep(6,j=>l('M'+(-59+j*6)+'-19v-10','#829bbd',3));
 function paste(){
  return p('M-23-65h52l19 99h-93Z','#eae6d6')+r(-25,-73,56,13,4,'#d8adac')+r(-45,10,94,11,4,'#d3a5ac')+
   r(-36,30,76,20,7,'#b6b0b3')+e(-11,-15,4,5,'#887d8d')+e(16,-15,4,5,'#887d8d')+
   l('M-5-2q7 8 15 0','#aa828b',2)+l('M-15 14v22m32-22v22','#a2848a',3);
 }
 function recognize(n){
  const main=a(n?667:508,291,n?1.31:1.60,mascot(n>=4)+a(-64,12,.91,'<g class="'+(n===3?'tooth-brush-sway':'')+'">'+toothbrush()+'</g>'));
  const bubbles=n===3?rep(14,j=>e(605+(j*33)%143,198+(j*23)%69,9+j%5,8+j%6,'#faf6e4')):n===4?a(758,209,1,star('#f2e2ad')):'';
  return svg('recognize',r(0,0,1000,500,0,'#e9c7ae')+e(670,384,298,56,'#dcb6a4')+main+
   (n>=2?a(833,295,1.13,paste()):'')+bubbles);
 }
 function hero(i,ok){
  const body=p('M-50-42q-8-46 23-51l27 10 27-9q31 10 22 50l-6 7h-87Z','#f5eddb')+
   p('M-34 5-85 56l39 5 24-20 47 17 8-61Z','#dd9eac')+r(-33,-13,66,68,18,'#f5eee0')+
   p('M-32 36h64v10h-64Z','#dca6ae')+e(0,-34,30,29,'#e8baa6')+
   p('M-28-50q10-20 31-16 12 3 13 14-14 13-29 2Z','#8da9c7')+
   e(-9,-36,4,6,'#7c718a')+e(9,-36,4,6,'#7c718a')+
   (ok?e(1,-20,9,7,'#ac778e'):l('M-6-22q6 6 12 0','#a67c8d',2))+
   l('M-19 47l-6 26m49-26 9 26','#e9e5dc',13)+a(0,13,.47,star('#9eb9d0'));
  const held=i===1?a(-75,27,1.2,'<g transform="rotate(-44)">'+toothbrush()+'</g>'):
   i===2?a(-57,13,.8,r(-45,-16,52,38,12,'#a3bed3')+p('M-40-15-70-22-70 16-41 22Z','#90aeca')+e(-69,-2,8,12,'#b8d5e1')):'';
  return body+held;
 }
 function reading(i,ok){
  const bubble=rep(8,j=>'<circle cx="'+(55+j*132)+'" cy="'+(132+j%3*61)+'" r="'+(29+j%3*14)+'" fill="none" stroke="#bbdadd" stroke-width="8" opacity=".66"/>');
  const cute=[0,1,2].slice(0,i+Number(ok)).map((v)=>a(806+v%2*77,334+v*36,.48,'<g class="tooth-survivor">'+mascot(true)+'</g>')).join('');
  const monster=a(262,325,1.34,'<g class="'+(ok?'tooth-foe-away':'')+'">'+bug([3,0,2][i])+
    (i===2&&ok?e(0,-6,66,57,'#b8d8e38c')+e(-26,-28,16,9,'#eff4e4'):'')+
    (i<2&&ok?a(31,-30,.75,star('#f8e0a1')):'')+'</g>');
  return svg('hero',r(0,0,1000,500,0,'#e5d8ee')+bubble+
   p('M0 311q154-102 321-17 155-101 316-14 206-92 363 28v192H0Z','#b4d5d3')+
   a(93,360,.95,r(-34,-26,68,59,16,'#abb0d2')+e(0,-23,38,14,'#ded7e3')+r(-14,-88,26,64,9,'#9fc1c4'))+
   a(930,365,.96,r(-30,-55,60,93,16,'#e9b396')+e(0,-58,31,13,'#e5c2a7'))+
   monster+a(ok&&i===1?511:602,326,1.46,hero(i,ok))+cute+
   rep(3,j=>'<text x="'+(831+j*36)+'" y="111" fill="#e4a0bd" font-size="24">♥</text>'));
 }
 function passenger(i){
  const col=['#dba0bc','#a6c4d9','#dda88d','#a5be98'][i];
  const shape=i===0?p('M-31 21q-12-23 1-49 12-31 50-43-12 20-2 37 20 23 15 52Z',col):
   i===1?r(-19,-61,38,87,19,col)+e(0,-70,8,8,'#91b3d1'):
   i===2?e(0,0,34,30,col)+l('M-26 13-39 28m59-15 17 16','#cb9c8b',7):
   e(0,0,36,32,col)+p('M-28-15-35-42-19-27m38 0 15-15-4 27Z','#eddfc6');
  return shape+e(0,-6,i===2?13:20,17,'#eee6dc')+(i===2?e(0,-8,4,6,'#8a7c8b'):e(-6,-7,3,5,'#7b788e')+e(9,-7,3,5,'#7b788e'))+
   l('M-4 4q6 6 12 0','#9b8291',2);
 }
 function quiz(round,ok,leaving){
  const dock=r(0,0,1000,500,0,'#edccc2')+p('M0 269h1000v231H0Z','#aacdd3')+p('M0 410h1000v90H0Z','#dcb2a6')+
   a(258,148,.71,cloud('#edc7cc'))+a(723,119,.84,cloud('#efd2ce'))+
   rep(8,j=>r(25+j*33,213-j%3*5,24,45,5,'#dca99f')+p('M'+(22+j*33)+' '+(214-j%3*5)+'l16-24 16 24Z','#d29899'))+
   a(895,309,.78,p('M-68 37q-41-38-64-30 28-38 51 2l21-7q60-48 107 0 25 20 27 30Z','#9bb8d4')+e(42,6,4,5,'#747e9c'))+
   rep(8,j=>r(21+j*146,393,12,56,6,'#ac92af'))+l('M25 408q66 36 144 0 66 38 148 0 65 38 147 0 65 38 147 0 66 38 148 0 65 38 147 0','#877e98',3);
  let hull=p('M225 337q-48-31-74-105 42 36 83 49l475 6 134-52q-21 101-150 137H351Z','#bd897e')+
   p('M253 322q203 37 528-34-25 54-101 75H349Z','#d2a288')+
   l('M223 308q163 71 525 4','#e3b599',6)+r(462,292,63,63,23,'#a47685')+
   rep(3,j=>l('M'+(323+j*151)+' 291V'+(113+j%2*18),'#ac8491',8)+l('M'+(324+j*151)+' 130l-58 161m58-162 51 155','#caa4a8',3));
  if(leaving)hull+=rep(3,j=>p('M'+(326+j*151)+' 139q57 32 70 99-31 10-71 1Z','#f7eddc'));
  const boarded=Math.min(4,round+Number(ok)),positions=[[685,267],[591,266],[450,262],[367,264]];
  const aboard=positions.slice(0,boarded).map(([x,y],i)=>a(x,y-.2,.79,passenger(i),'data-tooth-boarded="'+i+'"')).join('');
  const waiting=positions.slice(boarded).map((q,k)=>a(685+(boarded+k)*59,385,.56,passenger(boarded+k))).join('');
  return svg('ship',dock+'<g class="'+(leaving?'tooth-ship-away':'')+'">'+hull+aboard+'</g>'+waiting);
 }
 function writing(){
  const cactus=(x,s)=>a(x,430,s,l('M0 19V-100m-3 69q-44 14-45-45m48 62q40-3 43-51','#a0bd9b',17)+
   l('M-4 15V-94m-46 22q1 42 43 39m12 15q29-4 36-48','#b9cb9f',3)+a(-4,-110,.76,star('#f1e4ca')));
  return svg('write',r(0,0,1000,500,0,'#e9b99a')+p('M0 353q125-47 274 57 154-46 312 5 170-85 414-74v159H0Z','#e3ab91')+
   cactus(117,1.21)+cactus(878,.91)+e(204,445,31,14,'#b5c29b')+e(793,457,37,15,'#bac49e'));
 }
 return {svg,intro,bigGlyph,tool,bug,clinic,mascot,toothbrush,paste,recognize,reading,quiz,writing};
})();
