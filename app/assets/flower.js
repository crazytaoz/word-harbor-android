/* Episode 21 greenhouse, island and potted flowers; independent local vector artwork. */
const FlowerArt=(()=>{
 'use strict';
 const e=(x,y,rx,ry,c,extra='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" '+extra+'/>';
 const p=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
 const r=(x,y,w,h,cr,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+cr+'" fill="'+c+'"/>';
 const l=(d,c,w,ex='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+ex+'/>';
 const a=(x,y,s,body,ex='')=>'<g transform="translate('+x+' '+y+') scale('+s+')" '+ex+'>'+body+'</g>';
 const page=(cl,s)=>'<svg class="flower-picture flower-'+cl+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+s+'</svg>';
 const word=(x,y,z,c,ex='')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-family="serif" font-size="'+z+'" font-weight="900" text-anchor="middle" '+ex+'>花</text>';
 const stem='M290 148l382-3m-292-51 0 111m193-107-4 101m-134 12q-42 63-97 108m62-67-15 134m156-166-13 144q0 27 35 29h55q32-5 38-45m-13-108-99 65';
 const swatch=['#f27d77','#f6aece','#f8e1e4','#bca1e7','#ffd076'];
 function blossom(c,n=5,bud=false){
   if(bud)return p('M-15 5q-8-16-1-24 7 2 11 9 4-14 12-13 6 5 5 12 7-8 12-8 5 22-10 27-17 5-29-3Z',c)+e(2,5,14,4,'#76ac7c');
   return Array.from({length:n},(_,i)=>'<g transform="rotate('+i*360/n+')">'+e(0,-14,n===5?11:6,n===5?14:17,c)+'</g>').join('')+e(0,0,8,8,'#e9a953')+e(-2,-2,3,3,'#ffe195');
 }
 const sprig=(x,y,s,c,rot)=>a(x,y,s,'<g transform="rotate('+rot+')">'+p('M0 28q-39-18-28-56 35 3 36 32 12-23 35-20 3 37-43 44Z',c)+l('M2 25q-6-16-21-37m24 39q22-16 30-20','#67a76a',2)+'</g>');
 const pots=(x,y,s,c,plant)=>a(x,y,s,p('M-29-22h58l-8 51h-42Z',c)+e(0,-22,31,9,'#7c6064')+plant+r(-32,-25,64,10,3,c));
 const shelves=()=>[[103,166],[105,258],[890,174],[892,269]].map(([x,y],g)=>
   a(x,y,1,r(-86,18,172,16,4,'#c79877')+[-57,0,56].map((q,i)=>pots(q,0,.52,['#e3a689','#f4d7ae','#bc9cbb'][(i+g)%3],
     sprig(0,-30,.78,['#a0c985','#74b995','#8ac7b3'][i],i*18-18))).join(''))).join('');
 function trellis(s){
   const base=l(stem,'#9d704e',16)+l(stem,'#c39161',9)+
    l('M381 0v97M573 0v100m-270 52 9 9m50-17 18 17m183-22 18 17m55-23 10 12','#9b7464',4)+
    l('M307 157q46-34 107-3 48 23 94-10 23-18 71 3 40 20 90-6M376 91q-9 39 7 109m195-102q-19 58-1 102M429 215q-49 48-76 84m47-49-16 130m151-153-10 118q1 32 24 39h70q22-9 30-37m-13-96-86 53','#699766',5);
   const points=[[309,150],[357,146],[406,147],[458,149],[504,144],[547,148],[597,148],[646,147],[380,116],[382,190],[571,116],[570,191],[424,236],[389,268],[358,300],[393,310],[383,365],[537,265],[534,312],[529,352],[563,384],[608,383],[648,359],[611,268],[581,291],[642,251]];
   const amount=Math.min(3,s.round+(s.mask?1:0)), active=(s.phase==='water'||s.phase==='between')?s.mask:63;
   const flora=points.map(([x,y],i)=>{
      const patch=(x<475?0:1)+2*(y<205?0:y<310?1:2), next=Boolean(active&(1<<patch));
      const maturity=s.round+(next?1:0);
      if(!maturity)return '';
      const cluster=maturity>1;
      return sprig(x,y,cluster?.59:.4,['#93c481','#79b879','#61a57e'][i%3],(i%6)*24-68)+
       (cluster?e(x+8,y+4,14,10,['#69ae72','#7eb974','#93be6a'][i%3]):'')+
       (maturity>2&&i%2===0?a(x,y,.51,blossom(swatch[i%5],5,true)):'');
   }).join('');
   const marked=FlowerGrow.blooms.map((b,i)=>{
      const x=b.x*1000,y=b.y*500;
      return amount<3?'':a(x,y,(s.opened&(1<<i))?1.12:.77,blossom(swatch[i],i===4?7:5,!(s.opened&(1<<i))),
        (s.opened&(1<<i))?'class="flower-opened"':'');
   }).join('');
   return base+flora+marked;
 }
 const bugs=()=>'<g class="flower-butterfly">'+a(683,127,.75,e(-13,-8,17,10,'#83bef3')+e(13,-8,17,10,'#8fb8ec')+e(-12,9,12,8,'#b8bee1')+e(12,9,12,8,'#a2cce9')+l('M0 13V-14m0 0 7-8m-7 8-6-8','#745a81',3))+'</g>'+
   '<g class="flower-bee">'+a(287,173,.71,e(-5,-11,11,7,'#f5fbff')+e(8,-12,11,7,'#f5fbff')+e(0,0,22,12,'#edb857')+l('M-9-10v20m10-20v22','#785962',6)+e(15,-3,2,2,'#624e5b'))+'</g>';
 function greenhouse(s){
   const beams=l('M0 0 221 79H779L1000 0M221 79V403m558-324v324M0 404H1000M220 217H780M356 79v302m285-302v302','#bc927c',12)+
     l('M0 6l218 80h564L999 6M226 83v316m547-318v317','#f0d1a7',4);
   const garden=p('M0 334q154-88 357-34 195 33 360-44 140-24 283 17v227H0Z','#a4ce9b')+
     [[248,189],[719,160],[810,210]].map(([x,y],i)=>a(x,y,1,l('M0 0v132','#a2876c',14)+e(0,5,65,58,['#a0cb9c','#89bf98','#97caa4'][i]))).join('')+
     l('M222 308h548m-542 41h547','#f9f5d9',9)+Array.from({length:24},(_,i)=>l('M'+(230+i*24)+' 288v78','#f9f5d9',4)).join('');
   const pond=p('M251 410 704 410 742 453H212Z','#9e735a')+p('M278 415H679l27 26H250Z',s.round?'#a8d6d9':'#bda48f')+
     p('M212 451h532l-40 26H253Z','#d8a781')+l('M276 457h402','#ecbe94',4);
   const shade=p('M0 401H1000V500H0Z','#ecd1a1')+
     l('M0 452H1000M124 500l158-97m-2 97 68-97m363 97-63-97m229 97-175-97','#d4aa82',2);
   const sx=s.x*1000,sy=s.y*500, head=FlowerGrow.tint[s.round]==='rose';
   const nozzle=s.phase==='water'||s.phase==='between'||s.phase==='blossom-ready'?
       l('M800 8q-41 60 '+(sx-800)+' '+(sy-63),'#89a9ae',7)+a(sx,sy,.91,
         e(0,-4,24,14,head?'#9acbb5':'#acd9e6')+e(0,8,37,12,head?'#e6a1b1':'#77b9db')+
         e(0,4,32,7,head?'#fadbe0':'#c1eaf0')):'';
   const drops=s.spray?'<g class="flower-water">'+a(sx,sy,1,[-29,-16,-4,8,20,30].map((x,i)=>l('M'+x+' 16l'+x*.35+' '+(34+i%3*11),'#91dff2',3,'opacity=".85"')).join(''))+'</g>':'';
   const insects=s.phase==='finish'||s.phase==='done'?bugs()+word(499,331,214,'#f9ffe1','class="flower-final-mark"'):'';
   return page('greenhouse',r(0,0,1000,500,0,'#b8e9ee')+garden+shade+beams+shelves()+pond+trellis(s)+
     pots(100,423,1.2,'#d29fa2',[-16,0,16].map((x,i)=>a(x,-24,1,l('M0 9 '+(i*13-10)+'-96','#78ac75',6)+sprig(i*12-9,-61,.41,'#7db485',-24))).join(''))+
     pots(903,414,.96,'#f1d5b2',sprig(0,-49,.81,'#85be95',25))+nozzle+drops+insects);
 }
 function mole(wreath,peanut,celebrate){
   const band=wreath?'<g class="flower-wreath">'+l('M-56-75q50-44 111 0','#7eac5e',10)+
     [-50,-25,0,25,50].map((x,i)=>a(x,-100+Math.abs(x)*.45,.53,blossom(swatch[i]))).join('')+'</g>':'';
   return e(0,24,72,38,'#c68a71')+e(0,-21,64,62,'#ba8267')+e(0,-16,41,43,'#f6dbb8')+
     e(-53,-52,12,12,'#b37763')+e(51,-51,12,12,'#b37763')+
     p('M-37-75q2-26 17-27-1 11 12 13 12-17 27-15 7 9-3 18 13-5 24 7Z','#a76752')+
     e(-21,-23,6,10,'#684b55')+e(20,-24,6,10,'#684b55')+e(0,-9,10,7,'#aa6c65')+
     p('M-16 6q16 9 33-1-4 15-16 15T-16 6Z','#905465')+r(-6,12,12,8,2,'#fff5d8')+
     e(-29,-6,9,5,'#e7a39a')+e(31,-6,9,5,'#e7a39a')+
     e(-57,celebrate?-4:31,20,11,'#e1ae88')+e(59,celebrate?-5:32,20,11,'#e1ae88')+
     (peanut?a(-1,39,.62,p('M-21-14q-20-26 9-32 18-2 27 19 14 9 11 24-6 30-29 18-7-3-7-16Z','#e5b977')+
       l('M-16-28 16 4m-15-34-4 31m12-23-14 13','#b78a61',2)):'')+band;
 }
 function know(phase){
   const island=e(658,317,294,129,'#aece83')+e(667,351,281,80,'#9cc381')+
     sprig(903,254,.79,'#7cad7a',-30)+sprig(830,241,.56,'#87af79',17)+
     e(413,345,15,6,'#c0bba3')+e(838,378,24,7,'#c9bea7');
   const form=phase===0?a(661,128,.41,l(stem,'#71a876',27)+
     [[311,142],[359,164],[412,144],[501,149],[557,151],[617,146],[663,145],[386,96],[575,100],[383,201],[568,197],[431,221],[408,254],[370,291],[381,345],[529,282],[534,349],[570,374],[627,367],[642,280]].map(([x,y],i)=>a(x,y,1.03,blossom(swatch[i%5]))).join(''))+word(675,327,149,'#46647b'):
     a(693,322,phase===3?1.44:1.21,'<g class="flower-mole">'+mole(phase>=2,phase===1,phase>=3)+'</g>');
   return page('know',r(0,0,1000,500,0,'#f9dbb7')+island+form);
 }
 function practice(turn,done){
   const shades=[['#f29a9c','#edab73','#f7ca79','#f597ae','#efbdce'],['#fff8ef','#fffef0','#fdf8ed','#fff9e5','#fbfff3'],['#f9a4d0','#f6ce75','#fbf1db','#edb357','#ffd875']];
   const potsBy=[['#df8a62',125,100],['#ce8e66',107,76],['#9981c7',75,122]];
   const [c,w,h]=potsBy[turn];
   const data=[[[-70,-121],[-43,-155],[0,-167],[39,-146],[72,-117]],[[-77,-137],[-47,-162],[-10,-137],[29,-167],[67,-138]],[[-77,-130],[-41,-166],[0,-203],[36,-154],[77,-182]]][turn];
   const plants= data.map(([x,y],i)=>l('M'+((i-2)*21)+' -54Q'+(x*.54)+' -110 '+x+' '+(y+11),'#6d9e73',5)+
     sprig(x*.66,y*.71,.55,turn===2?'#7fbb76':'#9bc681',i*34-57)+a(x,y,done?1.07:.66,blossom(shades[turn][i],turn===0?5:turn===1?9:12,!done))).join('');
   const pot=p('M'+(-w*.52)+' -83H'+(w*.52)+'L'+(w*.39)+' '+(h-83)+'H'+(-w*.39)+'Z',c)+
     e(0,-83,w*.54,13,'#ad7f76')+r(-w*.57,-89,w*1.14,14,5,turn===2?'#afa0dd':'#f0aa77')+
     (turn===1?l('M-37-59l12 12 12-12 12 12 12-12 12 12 12-12','#eed1a0',3):'');
   const bricks=Array.from({length:11},(_,i)=>l('M0 '+(36*i)+'h1000','#a2c9d7',2)+
     Array.from({length:11},(_,j)=>l('M'+(j*100+(i%2?50:0))+' '+(36*i)+'v36','#a2c9d7',1.5)).join('')).join('');
   const bench=p('M0 347H1000V500H0Z','#eed2a4')+l('M0 392h1000m-902 27h293m129-41h379m-276 71h307','#d5b48e',3);
   const tools=r(53,98,241,100,9,'#c7a183')+l('M117 117v48m102-51v45','#895e64',8)+
     p('M98 146q10-5 18 2l8-6 14 10-5 32q-17 16-34 1Z','#e6a468')+p('M194 151h44v25l-23 15-21-17Z','#90a9b1');
   const left=pots(114,402,.82,'#ac917f',r(-24,-75,21,57,10,'#76ad80')+r(5,-97,24,84,11,'#92b779')+
     l('M-25-61l-5-5m17-5 3-5m13-10-4-6m30 19 7-6','#659879',3));
   const can=a(857,386,1.04,p('M-55-57H53v59H-55Z','#edc269')+e(0,-56,55,10,'#ffdc78')+
     l('M48-44q55-29 43 15-13 19-39 19M-53-31-96-57l-20 3','#dba859',10)+a(5,-30,.47,blossom('#fff6d3'))+
     r(-11,-77,23,18,5,'#dabb6c'));
   const seed=a(920,437,.75,p('M-38 37q-8-47 6-85l-2-14 69-2-4 16q13 44 10 85Z','#c99865')+
     r(-24,-41,49,62,9,'#edd6a9')+l('M0 14v-22','#7aaa75',3)+e(-7,-7,7,5,'#a8bb74')+e(8,-13,9,6,'#93ae69'));
   const trolley=a(509,394,1.0,r(-124,-14,248,22,6,'#ad8466')+r(-124,-17,248,7,4,'#c49e75')+
     e(-83,12,20,20,'#776b71')+e(84,12,20,20,'#776b71')+e(-83,12,8,8,'#cfab92')+e(84,12,8,8,'#cfab92'));
   return page('read',r(0,0,1000,500,0,'#bbdfe7')+bricks+bench+tools+left+sprig(867,260,1.2,'#77af80',6)+can+seed+
     (done&&turn<2?'<g class="flower-trolley leaving">':'<g class="flower-trolley">')+
     trolley+a(510,363,1,plants+pot,done?'class="flower-pot-open"':'')+'</g>');
 }
 function paper(){
   const turf=p('M0 410q137-86 261-28 98 43 215 29 169-18 306-12 117 5 218-26v127H0Z','#98baa0');
   const coral=l('M138 450q-9-86-56-128m57 91q35-70 80-79m-71 72q-41-33-80-29m75 25q-11-44 10-90','#68a49a',14);
   const little=a(123,457,.82,p('M-35 15a35 39 0 0 1 70 0Z','#eeca71')+e(-10,-2,3,6,'#795b68')+e(10,-2,3,6,'#795b68')+l('M-4 6q4 4 9-1','#b57f67',2));
   const hill=e(849,454,154,66,'#b9a8cd')+e(897,488,139,37,'#ab9bbf')+
     [[787,436],[852,411],[883,447],[933,451],[824,478]].map(([x,y],i)=>e(x,y,8+i%3*3,6,'#eccd95')).join('');
   return page('paper',r(0,0,1000,500,0,'#b5d6b5')+turf+coral+little+hill+
     sprig(763,468,.67,'#82ac8b',-14)+sprig(973,467,.72,'#8ab594',16));
 }
 return Object.freeze({greenhouse,know,practice,paper});
})();
