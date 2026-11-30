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
 return {svg,intro,bigGlyph,tool,bug,clinic,mascot,toothbrush,paste,recognize};
})();
