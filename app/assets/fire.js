/* Redrawn fictional rescue artwork for Fire: no footage or ripped assets. */
const FireArt=(()=>{
 'use strict';
 const {p,r,e,a,l,rep}=TwoArt;
 const c=k=>'url(#fire-'+k+')';
 const grad=(k,f,t)=>'<radialGradient id="fire-'+k+'" cx=".31" cy=".28" r=".89"><stop stop-color="'+f+'"/><stop offset="1" stop-color="'+t+'"/></radialGradient>';
 const defs='<defs><linearGradient id="fire-sky" x2="0" y2="100%"><stop stop-color="#7ecffa"/><stop offset="1" stop-color="#e5f7ef"/></linearGradient>'+
  grad('pear','#dfee80','#9bca5a')+grad('leaf','#c6df71','#70a238')+grad('orange','#ffcf59','#ed944d')+
  grad('wood','#fed49e','#cc935d')+grad('deep','#c79972','#896048')+grad('red','#ffb18a','#e56a64')+
  grad('yellow','#fff39d','#eabb4e')+grad('blue','#9becfa','#539cdf')+grad('glass','#cef9fb','#48bfdc')+
  grad('rose','#fbccb7','#ec8ba1')+grad('lilac','#dfcbfd','#ad87d5')+grad('board','#f8f2ff','#d8c6f5')+
  grad('spark','#ffeb62','#f68839')+grad('mint','#c4f6b6','#81c9a0')+'</defs>';
 const wrap=(s,key='')=>'<svg class="fire-art '+key+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+defs+s+'</svg>';
 const eye=()=>e(0,0,6,8,'#fff7e2')+e(0,1,3.8,5.3,'#55444d')+e(-1,-1,1.3,1.6,'#fff');
 const cloud=()=>p('M-100 10q8-30 33-27 3-32 44-33 23-5 41 13 39-12 64 11 28 20 8 36-54 15-190 0Z','#f3faf1');
 const trees=(kind)=>{
  return p('M-29 124q14-91 4-163L24-49q-7 79 31 170-38 13-84 3Z',c('wood'))+
    l('M-9 66q47-40 58-92m-59 31q-34-4-48-27','#ddac74',14)+
    p('M-86-27q2-67 81-66 77 2 96 53 24 63-28 62-22-12-34 2-17 16-43 2-19-14-36-3-38 9-36-50Z',c(kind))+
    rep(13,i=>l('M'+(-58+(i*19)%120)+' '+(-63+(i*23)%74)+'l-2 5',kind==='leaf'?'#86ac45':'#e9a14d',1.8));
 };
 const forest=(n)=>r(0,0,1000,500,0,c('sky'))+a(708,224,1.72,cloud())+a(230,197,1.2,cloud())+
   p('M0 339q132-95 325-73 198 88 365 6 169-102 310-2v230H0Z','#c8e0a1')+
   p('M0 387q189-62 356-24 177 43 360 2 150-41 284-3v138H0Z',c('pear'))+
   p(n<2?'M533 500q114-66 192-90 53-19 178-32-115 30-191 75l-59 47Z':'M0 442q211 35 460-3 171-13 540-27v56q-324-14-516 17-201 32-484 9Z','#edbba6')+
   a(79,222,n===0?1.86:1.04,trees(n>=2?'orange':'leaf'))+a(306,285,.96,trees(n>=2?'yellow':'leaf'))+
   a(855,280,n>0?1.25:.89,trees(n>0?'orange':'leaf'))+a(978,223,1.4,trees(n>1?'yellow':'leaf'))+
   [155,338,792,922].map((x,i)=>a(x,446+(i%2)*18,.7,l('M1 8l3-24m8 25 10-13','#88b76b',5)+e(2,-16,10,5,'#fff0ab')+e(22,-6,9,5,'#ffd9a1'))).join('');
 const flame=()=>p('M0-57q11 18 2 31 10-10 19-17 8 13 0 25 19-8 22-26 13 28 0 49-6 28-37 32-46 6-48-23-8-26 14-50 0 18 10 24-2-29 18-45Z',c('spark'))+
  p('M4-21q17 19 8 31l13-10q11 13-4 23-13 16-30 0-7-11 0-22 8 7 11 4Z','#fff2a1');
 const smoke=()=>e(-11,0,24,17,'#80928b8a')+e(11,-12,21,15,'#a5a9a0a9')+e(7,-24,14,12,'#b1b8aca3')+e(-11,-37,10,8,'#bdc9b778');
 const bubble=()=>e(0,0,34,32,c('glass'))+l('M-22-3a24 24 0 0 1 21-19','#e5fbf7',4)+e(14,12,7,5,'#b1edf5')+e(11,-16,4,4,'#fff4d8');
 const helicopter=(kind)=>{
  const floats=kind==='blue',color=c(kind);
  return l('M-19 8l-50-14-22-17','#65829e',12)+e(-84,-23,14,14,color)+
   r(-54,-33,96,59,25,color)+p('M2-30q37-6 47 20 9 23-7 25H-4q-18-9 6-45Z',c('glass'))+
   l('M4-22q15-9 31-4','#daf9f6',4)+e(-29,4,10,12,'#fff3d4')+e(-29,5,4,7,'#66c7e4')+
   l('M-46 21l-8 16m63-14 3 12','#74829a',5)+
   (floats?r(-52,31,76,15,7,c('glass'))+l('M-34 32v12m28-12v12','#d38c89',2):e(-52,38,7,8,'#4c6877')+e(16,39,7,8,'#4c6877'))+
   l('M-17-35v-16','#8497ac',5)+
   '<g class="fire-rotor">'+r(-80,-54,124,8,4,'#8eacbb')+e(-17,-51,9,5,'#536c8b')+'</g>';
 };
 const stones=()=>e(0,38,90,28,'#9b956d6c')+
   [-64,-28,13,51].map((x,i)=>a(x,i%2?7:13,1,e(0,0,19,30,c(['rose','lilac','mint','board'][i]))+a(-5,-8,.42,eye())+a(6,-8,.42,eye()))).join('')+
   [-62,-32,-5,25,55].map((x,i)=>a(x,31+(i%2)*9,1,e(0,0,25,11,'#ebc491')+l('M-17-3l29 8','#cc9d76',1.6))).join('');
 const parasol=()=>e(0,42,103,10,'#dedf9b')+
   l('M-37-61l41 70','#9374b0',7)+p('M-108-31q12-69 84-71 30 5 35 28-17 8-29 12-10 21-39 17-28 19-51 14Z',c('lilac'))+
   e(44,23,39,25,c('lilac'))+l('M29 9l19 9m-19 3 25 8','#efacd3',4)+e(10,23,40,25,c('rose'))+
   a(2,13,.83,eye())+a(20,13,.82,eye())+e(2,13,11,11,'none')+l('M-10 13a11 11 0 1 0 22 0 11 11 0 0 0-22 0m20 1a11 11 0 1 0 22 0 11 11 0 0 0-22 0','#e7ba60',4);
 const truck=()=>e(0,46,124,12,'#b6897854')+r(-106,-8,118,45,12,c('rose'))+
   r(9,-41,79,71,26,c('rose'))+r(23,-34,40,35,13,'#ffd7bc')+a(43,-17,.77,eye())+
   r(-99,-63,106,58,14,c('blue'))+l('M-73-61v54m44-54v54m-68-22h103','#7899bf',4)+
   e(-76,31,17,17,'#826580')+e(57,31,17,17,'#826580')+e(-76,31,7,7,'#d7a68c')+e(57,31,7,7,'#d7a68c');
 const cabin=()=>e(0,53,102,18,'#8d7b6d59')+r(-73,-24,148,88,14,c('wood'))+
   p('M-98-14-33-97l82 2 52 79-31 13-57-52-53 53Z',c('deep'))+
   l('M-74-17l47-70m-23 89 48-84m-18 83 48-75m-18 77 40-57','#c68c68',8)+
   r(-29,15,62,47,19,'#785445')+e(1,45,20,7,'#ef9953')+e(15,48,13,5,'#ffd66e')+
   l('M18 45l16-4','#88a46b',5);
 const targets=[stones,parasol,truck,cabin];
 function flight(s){
   const f=FireFlight.stops[s.round],out=['smoke','travel','reward'].includes(s.phase),glow=s.phase==='aim';
   const shift=s.phase==='travel'?-Math.round(140*s.elapsed/FireFlight.seconds.travel):0;
   const scene='<g data-fire-parallax transform="translate('+(shift*.32)+' 0) scale(1.05 1)">'+forest(s.round)+'</g><g data-fire-target transform="translate('+shift+' 0)">'+a(f.flameX+5,407,1.03,targets[s.round]())+
    (out?a(f.flameX,f.flameY+6,.9,'<g class="fire-smoke">'+smoke()+'</g>'):a(f.flameX,f.flameY,1,'<g class="fire-flicker">'+flame()+'</g>'))+'</g>';
   const fx=s.phase==='drop'?'<g data-fire-drop>'+rep(9,i=>e(475,168,8-i*.50,9-i*.55,c('glass')))+'</g>':'';
   return wrap(scene+'<g transform="translate(472 107)"><g class="fire-hover">'+helicopter(f.color)+'</g></g>'+
    (s.phase==='collect'?a(f.bubbleX,f.bubbleY,1.07,bubble()):glow?a(520,151,.47,bubble()):'')+fx+
    (s.phase==='reward'?rep(27,i=>a(12+i*37,35+(i*67)%382,.76,e(0,0,10,4,['#ffd581','#f8a5ba','#bba4ef'][i%3]))):''));
 }
 function motion(root,s){
  if(s.phase==='drop'){
   const f=FireFlight.stops[s.round],t=s.elapsed/FireFlight.seconds.drop;
   const node=root.querySelector('[data-fire-drop]');
   if(!node)return;
   for(let i=0;i<node.children.length;i++){
    const q=Math.max(0,Math.min(1,t-(i*.073))),dot=node.children[i];
    dot.setAttribute('cx',String(475+(f.flameX-475)*q));
    dot.setAttribute('cy',String(168+(f.flameY-159)*q*q));
   }
  }else if(s.phase==='travel'){
   const shift=-Math.round(140*s.elapsed/FireFlight.seconds.travel);
   root.querySelector('[data-fire-parallax]').setAttribute('transform','translate('+(shift*.32)+' 0) scale(1.05 1)');
   root.querySelector('[data-fire-target]').setAttribute('transform','translate('+shift+' 0)');
  }
 }
 return Object.freeze({flight,motion,wrap,eye,cloud,trees,flame,color:c,forest,smoke});
})();
