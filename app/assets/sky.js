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
  return Object.freeze({palette,deeper,pale,chunks,svg,p,e,r,a,st,repeat,cloud,learn,gem,skyParts,atWheel,star});
})();
