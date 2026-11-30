/* EP24 original layered vector scenery. Coordinates are in a normalized 1000 × 500 stage. */
const SkyArt=(()=>{
  'use strict';
  const palette=['#ffce5e','#f58662','#63bcef','#76d3b3','#d6f7f4'];
  const deeper=['#de9d4f','#d56b58','#508bc3','#53ae9f','#a8cddc'];
  const pale=['#fff09c','#ffb391','#bcefff','#bbf1d2','#f5fffd'];
  const chunks=[
    [281,155,'M222 158 233 143 276 140 293 151 282 171 227 174Z'],
    [321,154,'M278 141 349 136 355 152 342 168 282 171 293 151Z'],
    [380,151,'M349 136 418 134 434 144 422 165 342 168 355 152Z'],
    [248,212,'M179 216 197 203 291 196 309 205 297 230 194 234Z'],
    [324,214,'M291 196 324 193 388 190 386 205 366 218 340 223 332 244 297 235 297 230 309 205Z'],
    [420,206,'M388 190 469 184 489 192 490 206 469 216 366 218 386 205Z'],
    [312,239,'M297 235 332 244 331 258 306 287 280 270 308 236 324 153 348 154 341 194 331 201Z'],
    [242,301,'M280 270 306 287 268 313 200 337 170 329 220 301Z'],
    [373,258,'M337 233 367 218 385 249 416 268 394 286 368 276 348 257Z'],
    [434,306,'M416 268 448 286 495 309 511 326 497 337 472 333 416 300 394 286Z']
  ];
  const r=(x,y,w,h,d,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${d}" fill="${f}"/>`;
  const e=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
  const p=(d,c)=>`<path d="${d}" fill="${c}"/>`;
  const st=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const a=(x,y,k,inside,attrs='')=>`<g transform="translate(${x} ${y}) scale(${k})" ${attrs}>${inside}</g>`;
  const svg=(cls,body)=>`<svg class="sky-picture ${cls}" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">${body}</svg>`;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const star=(f)=>p('M0-14 3-3 14 0 3 3 0 14-3 3-14 0-3-3Z',f);
  function cloud(t){return p('M-78 19q-29-3-20-27 15-20 39-15 4-30 33-34 31-4 48 20 28-22 53-4 13 7 14 27 21 0 28 17 5 18-17 19Z',t);}
  function mountains(){
    return p('M0 273 99 151 167 226 192 206 287 291 408 500H0Z','#8c9ba9')+
      p('M0 329 92 199 126 216 201 295 257 500H0Z','#b2a9a3')+
      p('M0 352q158-51 277-5 139 50 243 27 102-22 222-38 126-16 258-3v167H0Z','#aab7a4')+
      p('M0 371q119-34 287 22 98 32 252 16 168-69 461-29v120H0Z','#70ad9e')+
      p('M0 407q171-36 358 44 109 35 314-13 176-42 328-18v80H0Z','#86bda9')+
      a(104,291,.74,cloud('#bfd0cd'))+a(855,159,1.25,cloud('#f8e6b5'))+a(957,214,.84,cloud('#f8e3a5'))+
      a(661,89,.73,cloud('#ffdfa2'))+a(692,349,1.2,cloud('#b3d2cc'));
  }
  function girl(){
    return '<g class="sky-girl-body">'+
      '<g class="sky-ribbons">'+p('M43-21Q114-78 150-36t57-12q-13 55-44 38t-68-7l-46 54Z','#e58fb9')+
      p('M53 0Q105-25 160 20t62 16q-43 28-78 6t-94 22Z','#f9acc4')+'</g>'+
      p('M-18-76Q20-116 58-84 82-65 69-32l28 46q-39 11-70-8-14-8-51-9l-27-37Z','#57414d')+
      p('M-22 28q-31 34-55 52-31 25-69 30 63 24 109 5 29-8 83-58L21 17Z','#d66859')+
      p('M-11 37q-42 54-101 76 38 9 74-8L36 60 13 40Z','#f38965')+p('M-57 92q-21 22-64 32 40 6 66-5l40-34Z','#ffab70')+
      p('M-20-34q26-16 49-2l14 40-18 48-55-18 13-35Z','#699ccb')+
      p('M-20 30q29 15 59 8l-12 15-49-10Z','#f0c57e')+
      e(-29,-50,32,27,'#fac69d')+p('M-54-60q2-26 27-32 26-6 38 11l16 23-28-14-12 7-18-5Z','#664852')+
      e(-45,-49,4,6,'#59404b')+e(-53,-42,6,4,'#eb9290')+st('M-54-34q8 3 13-1','#a46b6f',2.2)+
      '<g class="sky-girl-arm">'+st('M-16-18Q-50-16-69-39l-16-21','#fac69d',12)+e(-86,-62,9,7,'#ffd5a7')+
      st('M-7 1q-28-1-49-21l-15-21','#f6b893',10)+e(-71,-42,7,6,'#fbd0a1')+'</g>'+
      e(-11,-44,7,9,'#f8d899')+'</g>';
  }
  const shapes=[
    'M-30-3-19-16 1-11 16-19 30-8 24 9 9 16-18 13Z',
    'M-30-7-14-16 29-11 35 5 21 12-26 11Z',
    'M-8-22q10-4 18 9l9 17-6 16-19 5-10-8-4-19Z',
    'M-29 5q11-24 34-24 18 0 27 18L24 13-15 17Z',
    'M-22-12-9-23 13-21 25-4 20 15 1 22-19 13-27-5Z'
  ];
  function gem(slot,color){
    const i=slot-1;
    return p(shapes[i],palette[color])+p('M-14-3 0-11 14-5 4 6Z',pale[color])+
      p('M0 5 16-4 12 7 4 12-11 7Z',deeper[color]);
  }
  const atWheel=(j,x=128,y=444)=>{
    const angle=(72*j-7)*Math.PI/180;
    return [x+94*Math.cos(angle),y+94*Math.sin(angle)];
  };
  function wheel(){
    const segments=repeat(5,j=>{
      const b=(72*j-43)*Math.PI/180,c=(72*j+29)*Math.PI/180;
      const loc=q=>`${128+103*Math.cos(q)} ${454+103*Math.sin(q)}`;
      return p('M128 454 L'+loc(b)+' A103 103 0 0 1 '+loc(c)+' Z',palette[j]);
    });
    return e(128,454,112,112,'#845f9a')+`<g data-sky-wheel>${segments}</g>`+
      e(128,454,37,37,'#9bd5ee')+e(128,453,25,25,'#5caddb')+
      st('M270 440 241 452 268 466','#8a649c',11);
  }
  function skyParts(piece=0,all=false){
    return chunks.map((chunk,index)=>{
      const color=SkyRepair.route[index][0];
      const found=all||index<piece;
      return p(chunk[2],found?palette[color]:'#58424c')+
        (found?a(chunk[0],chunk[1],.6,star(pale[color]),'class="sky-tile-star"'):'');
    }).join('');
  }
  function learn(){
    const crack=st('M203 216 183 206 173 190 151 189m84-32-23-5-12-17-22 4-12-15m224 29 31-16 30 11 21-15m-1 100 20-11 30 19 24-11m-365 86-18-2-17 19m333 12 20 3 14 21','#806064',4);
    const tray=r(262,403,469,76,22,'#a083b5')+r(268,399,456,68,21,'#d9c8df')+
      repeat(5,i=>e(321+i*88,440,37,24,'#c7b0d2'));
    return svg('sky-learning',r(0,0,1000,500,0,'#f3b274')+e(574,86,401,121,'#f8cd83')+
      '<rect data-sky-blue width="1000" height="500" fill="#a5e4df" opacity="0"/>'+mountains()+
      '<g data-sky-cracks>'+crack+'</g><g data-sky-word>'+skyParts()+'</g>'+
      a(741,306,1.12,girl(),'data-sky-girl')+
      '<g data-sky-tray>'+tray+'<g data-sky-gems></g>'+wheel()+'</g>'+
      '<g data-sky-flying></g>');
  }
  function sun(){
    return e(0,0,48,48,'#f6cb62')+e(-8,-8,37,37,'#ffe891')+repeat(12,i=>'<g transform="rotate('+(30*i)+')">'+st('M56 0h14','#f8d46c',7)+'</g>');
  }
  function ant(leaf){
    const legs=st('M6 20-19 50-29 44m43-19 24 24 13-3M32 17l20 22 17-8M-11 13-36 1-43-15m32 30 20 7 2 17','#664658',4);
    return legs+e(22,7,29,16,'#cd765d')+e(-15,0,20,21,'#d58866')+
      st('M-21-15q-2-18-19-28-16-7-9 4m22 24q9-22-8-31','#6b4956',3)+e(-25,-4,5,8,'#57434e')+
      e(-9,-5,5,8,'#57434e')+st('M-21 9q7 6 12 0','#7a4f58',2.5)+e(26,1,17,3,'#eead83')+
      (leaf?st('M-34 6-20-36 13-69','#538d6c',4)+p('M-45-36q8-41 66-50-7 41-66 50Z','#7cbd72')+st('M-37-43 13-77','#bfdf93',3):'');
  }
  function weather(n,front=false){
    const grays=['#fbfcf4','#aeb2d0','#a7bad2','#d6e2e7'];
    const color=grays[n];
    const clouds=a(584,183,.86,cloud(color),'class="sky-weather-cloud"')+
      a(760,160,1.13,cloud(color),'class="sky-weather-cloud"')+
      a(932,224,.85,cloud(color),'class="sky-weather-cloud"');
    const wet=n===2?repeat(30,j=>{
      const x=(front?400:520)+(j*41)%565,y=178+(j*31)%241;
      return '<g class="sky-rain-drop" style="animation-delay:'+(-.031*j)+'s">'+st(`M${x} ${y}l-10 31`,'#d9f5ff',3)+'</g>';
    }):n===3?repeat(37,j=>{
      const x=347+(j*53)%643,y=120+(j*61)%348;
      return '<g class="sky-flake" style="animation-delay:'+(-.17*j)+'s">'+e(x,y,2.7+j%4*.66,2.6+j%4*.66,'#fffdf7')+'</g>';
    }):'';
    return (n===0?a(748,162,.93,sun(),'class="sky-sun"'):'')+clouds+wet;
  }
  function recognize(n){
    const crystal=a(n===0?378:468,n===0?79:155,n===0?1.04:.75,skyParts(10,true),'class="sky-crystal"');
    return svg('sky-recognize',r(0,0,1000,500,0,'#b7e4f1')+e(771,248,329,254,'#d3edf1')+
      (n<=1?crystal:weather(n===2?0:n===3?1:2)+a(779,366,.95,ant(n>=5),'class="'+(n>=5?'sky-ant-walk':'sky-ant')+'"'))+
      (n>=5?repeat(18,j=>a(316+(j*71)%680,126+(j*97)%278,.43,
        star(['#f1d381','#efa9bc','#8dd0ad','#a5cbea'][j%4]),'class="sky-flake"')):''));
  }
  function bot(boost){
    const arms='<g class="sky-bot-arm left">'+st('M-37-15h-57','#d97569',21)+e(-103,-15,16,17,'#e69173')+e(-108,-16,7,9,'#87d9d3')+'</g>'+
      '<g class="sky-bot-arm right">'+st('M32-15h57','#d97569',21)+e(101,-15,16,17,'#e69173')+e(107,-16,7,9,'#87d9d3')+'</g>';
    return arms+r(-40,-41,80,69,22,'#e78a6c')+r(-30,-34,61,52,18,'#e79b78')+
      e(0,-9,17,16,'#80bcbd')+e(1,-9,10,9,'#629eb0')+
      r(-71,-111,142,59,28,'#d87571')+r(-56,-102,111,41,19,'#5c596f')+
      e(-20,-81,8,10,'#8addd5')+e(20,-81,8,10,'#8addd5')+e(-58,-82,12,18,'#e59080')+e(61,-82,10,17,'#e58f7e')+
      st('M-10-68q10 5 19-1','#a8ebe4',3)+r(-29,20,23,30,9,'#cf766e')+
      r(7,20,23,30,9,'#cf766e')+
      '<g class="sky-exhaust">'+p('M-28 49h21l-11 34Zm36 0h21L18 82Z','#8ce4ed')+
      p('M-23 49h11l-5 22Zm35 0h11l-6 21Z','#e1fff1')+'</g>'+
      (boost?a(-111,-38,.7,star('#fff7b4'))+a(106,-45,.95,star('#fff7b4'))+a(78,-105,1.1,star('#ffefad')):'');
  }
  function town(){
    const hill=p('M0 331q88-34 218 7 96 26 201-21 186-73 332 12 92 25 249-11v182H0Z','#8bc79e')+
      p('M0 423q160-97 382 6 147 71 379-55 89-48 239 6v120H0Z','#a9d697')+
      p('M418 500q30-53 84-71 119-32 28-89-40-23 11-47l26 3q-61 23 5 52 128 51-8 104-43 15-50 48Z','#f1c8c2');
    const cones=repeat(6,j=>a(84+j*87,343+(j*29)%93,.73,
      p('M0-56-31 20h62Z','#6cab8c')+p('M0-56 5 20h26Z','#76b895')+r(-4,17,8,16,2,'#85a58b')));
    const bg=repeat(7,j=>a(336+j*54,327-(j%3)*15,.55,
      r(-26,-48,52,54,8,['#baa7ce','#94c5d0','#edb5ad','#dbce94'][j%4])+
      r(-20,-36,40,16,7,'#f0e9df')+e(0,-50,20,9,'#ceeaf2')));
    const dome=a(817,365,1.05,e(0,30,121,32,'#8dbcda')+e(2,19,118,24,'#b0dee7')+
      p('M-88 19a88 82 0 1 1 177 0Z','#9690c6')+p('M-74 17a72 69 0 1 1 146 0Z','#afa8d7')+
      e(0,-29,79,20,'#77bdd899')+st('M-80-28q79 34 163 0','#9fe3e6',5)+e(2,-67,32,23,'#6aaed4')+
      a(3,-26,.85,star('#fce696'))+e(0,14,19,8,'#795fa1'));
    return hill+bg+cones+dome;
  }
  function reading(i,turnEnded){
    const n=turnEnded?Math.min(3,i+1):i;
    return svg('sky-reading',r(0,0,1000,500,0,['#a5e0ed','#bbcadf','#adcce2','#c9e1ec'][n])+town()+
      a(169,142,.86,cloud(n?'#c3cadc':'#f6f8f0'))+weather(n,true)+
      a(579,301,1.05,'<g class="sky-robot '+(turnEnded?'sky-robot-jump':'')+'">'+bot(turnEnded)+'</g>')+
      (turnEnded?a(709,246,.8,star('#fff0a6'),'class="sky-flake"')+a(465,160,.77,star('#ffdca1'),'class="sky-flake"'):''));
  }
  return Object.freeze({palette,deeper,pale,chunks,svg,p,e,r,a,st,repeat,cloud,learn,gem,skyParts,atWheel,star,recognize,reading});
})();
