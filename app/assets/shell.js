/* EP46: the rock stage and all six striped, animated sea shells are local SVG. */
const ShellArt=(()=>{
 'use strict';
 const {p,r,e,a,l,rep,star}=TwoArt;
 const wrap=(name,art)=>'<svg class="shell-art shell-'+name+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+art+'</svg>';
 const name=['粉色爱心贝','橙红贝','绿贝','亮紫贝','黄色爱心贝','蓝贝'];
 const heart=(x,y)=>a(x,y,.78,p('M0 7C-5 1-11-3-6-8q4-3 6 2 2-5 6-2C11-3 5 1 0 7Z','#77a88c'));
 function little(o){
   return e(0,36,41,11,'#655e8a')+l('M-14 23l-3 16-13 4m41-20 4 16 12 3','#eecc83',5)+
      p('M-44 17Q-49-13-34-24q8-12 20-9 13-16 25-7 13-5 25 9 16 8 12 47-12 17-48 16-36-1-44-15Z',o.palette)+
      l('M-38-11Q-31-28-15-28M-21-11q5-19 17-25M-2-13q5-20 16-20m2 24q10-15 19-14','#fbddda',3)+
      e(-14,4,12,12,'#fff0de')+e(14,4,12,12,'#fff0de')+
      (o.heart?heart(-14,4)+heart(14,4):e(-13,5,4,6,'#674d73')+e(13,5,4,6,'#674d73'))+
      l('M-6 17q6 8 13 0','#9b6380',3)+e(-29,12,6,4,'#f1b7c8')+e(29,12,6,4,'#f1b7c8');
 }
 function bubbles(){
   return rep(14,i=>'<circle class="shell-bubble" cx="'+((88+i*131)%1000)+'" cy="'+(95+i%4*92)+'" r="'+(4+i%5*2)+'" style="animation-delay:-'+i*.33+'s" fill="none" stroke="#b6dfe7" stroke-width="2"/>');
 }
 function ocean(){
   return r(0,0,1000,500,0,'#596b9e')+
      p('M0 0H1000V81Q787 118 607 92 272 89 0 121Z','#7288b6')+
      p('M0 311q172-62 355 19 254-75 645-19v189H0Z','#7e78a7')+
      e(493,409,410,56,'#6c739c')+e(498,393,366,50,'#959db3')+e(503,371,343,43,'#acb8c5')+
      l('M266 386q210 28 473-8m-502 22q254 32 523 0','#859cae',3)+bubbles();
 }
 function coral(){
  const stems='M906 435q-12-153-74-277m71 237q-39-67-88-84m91 98q40-53 44-127m-29 44q-1-58 57-89m-81 39q-55-60-97-52m59-16q-13-46-6-83';
  return l(stems,'#b76882',26)+l(stems,'#db8b91',14)+
     rep(13,i=>l('M'+(799+i*15)+' '+(260+(i*17)%138)+'l12-4','#efb0a3',4))+
     e(823,425,55,28,'#8792ae')+e(925,439,79,27,'#7582a2');
 }
 function leaves(){
   return p('M126 438Q14 327 105 193q12 96 51 133 21 23 27 75Z','#67aeb0')+
     p('M100 416Q45 370 38 277 106 287 142 416Z','#72b9b5')+
     l('M137 371Q88 298 105 208','#a8cccc',3)+
     rep(5,i=>a(35+i*35,480-(i%3)*7,.77,l('M0 17v-61m0 40-18-30m18 21 20-33',['#75a4bd','#a0c19d','#a3abc9'][i%3],7)))+
     p('M216 490q-12-52 18-61 14 27 1 49 28-23 44-13l-9 25Z','#7daab5');
 }
 function dancer(){
   return l('M-21 30l-30 83m72-83 30 83','#e9c478',23)+
    e(-59,114,20,9,'#d997b9')+e(59,114,20,9,'#d997b9')+
    p('M-32 15-26-43h55l5 61-8 30h-52Z','#e3bc81')+
    r(-33,18,67,14,7,'#83abc9')+
    '<g class="shell-dance-arms">'+l('M-26-10q-33 12-49-25m102 24q37 11 49-29','#edb0a8',12)+e(-78,-37,8,8,'#f4b8aa')+e(78,-42,8,8,'#f4b8aa')+'</g>'+
    e(0,-55,35,36,'#edafa5')+
    p('M-39-51Q-62-90-26-102-8-129 8-105 38-112 46-78q-4 19-20 25-19-24-26-34-10 18-39 36Z','#cf8cb7')+
    l('M-36-75q23-22 30-29m13 11q14 0 27 15','#e7afcb',4)+
    e(-13,-52,4,6,'#6a587d')+e(11,-52,4,6,'#6a587d')+l('M-6-41q5 7 12 0','#9a6982',3);
 }
 function intro(){
   return wrap('intro',r(0,0,1000,500,0,'#babbde')+e(503,245,193,151,'#d2c4df')+
      a(502,255,1,TwoArt.blueDog())+r(382,187,236,157,21,'#f2d9a8')+
      '<text x="499" y="314" text-anchor="middle" fill="#88719b" font-weight="bold" font-size="130">贝</text>');
 }
 function underwater(s,rows){
   const dancing=s.phase!=='search';
   const rear=rows.map((o,i)=>s.collected.includes(o.id)?'':a(o.x,o.y,.67,'<g class="shell-peek" style="animation-delay:-'+o.offset/1000+'s">'+little(o)+'</g>')).join('');
   const stage=rows.map(o=>s.collected.includes(o.id)?a(o.sx,o.sy,.75,'<g class="'+(dancing?'shell-step':s.newest===o.id?'shell-jump':'')+'">'+little(o)+'</g>'):'').join('');
   const lights=dancing?p('M381 26h36l68 348-183 8Z','#cd9ac055')+p('M627 26h36l83 346-198 5Z','#e6adc653'):'';
   const reward=s.phase==='reward'?'<p class="eight-reward" data-stage-star="learn" role="status">★ +1</p>':'';
   return wrap('ocean',ocean()+lights+rear+coral()+leaves()+stage+
      (dancing?a(512,278,.88,'<g class="shell-dancer">'+dancer()+'</g>'):'')+
      (s.phase==='reward'?a(498,170,.77,star('#ffdd94')):''))+
      rows.map((o,i)=>s.collected.includes(o.id)||dancing?'':'<button type="button" class="shell-pick" data-shell-pick="'+o.id+
       '" style="left:'+((o.x-29)/10)+'%;top:'+((o.y-35)/5)+'%" aria-label="找'+name[i]+'"></button>').join('')+
      '<p class="shell-hint" role="status">'+(dancing?'找到六只贝啦，跟它们一起跳舞。':'点四周露头的贝壳。 '+s.collected.length+' / 6')+'</p>'+reward;
 }
 return Object.freeze({intro,underwater,wrap,little});
})();
