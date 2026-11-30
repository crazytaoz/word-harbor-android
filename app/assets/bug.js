/* EP25 original vector redraws of the four hoop caterpillars. */
const BugArt=(()=>{
  'use strict';
  const pal=[
    ['#e98ca8','#f9bfd0','#b7678c','#837fc2','#c5b8ed'],
    ['#ad87cb','#d6b4e5','#8866ac','#64b6cd','#a9dde7'],
    ['#72b7e9','#b8ddf1','#5593c2','#e7a857','#ffe294'],
    ['#eeae61','#ffe1a0','#cc8950','#df85aa','#febbd3'],
    ['#89bd6f','#c6df9d','#6f9e5e','#6bad7d','#b7df9f'],
    ['#e97d67','#f6b099','#bf655b','#d97a6d','#f5af99']
  ];
  const spots=[[421,370,1.08],[579,224,.90],[741,365,1.12],[199,226,.93]];
  const e=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
  const r=(x,y,w,h,rad,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${f}"/>`;
  const p=(d,f)=>`<path d="${d}" fill="${f}"/>`;
  const l=(d,f,w)=>`<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const a=(x,y,s,body,attrs='')=>`<g transform="translate(${x} ${y}) scale(${s})" ${attrs}>${body}</g>`;
  const svg=(name,body)=>`<svg class="bug-picture bug-${name}" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">${body}</svg>`;
  const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const star=(f)=>p('M0-11 3-3 11 0 3 3 0 11-3 3-11 0-3-3Z',f);
  function leaf(size,fill,veins){
    return a(0,0,size,p('M-132 43q53-108 130-107 84-2 134 22l-13 22 18 15q-28 102-132 98-63-1-137-50Z',fill)+
      l('M-98 59 104-32M-64 42l-9-30m51 7 3-57m42 33 16-55m-41 69 41 37m16-62 50 3m-73 23 47 20',veins,3));
  }
  function ring(n,front){
    return l(front?'M-59 4Q-47 36 5 34t57-32':'M-59 4q5-25 59-28 54-2 62 26',pal[n][3],10)+
      l(front?'M-52 10Q-39 31 0 31t48-17':'M-47-5q44-21 87-7',pal[n][4],3);
  }
  function face(n){
    const [c,h,d]=pal[n];
    return l('M-13-31-25-50m43 17 15-14',d,5)+e(-26,-53,7,7,c)+e(34,-49,7,7,c)+
      e(0,0,38,33,c)+e(-4,-11,27,18,h)+
      '<g class="bug-eye-open">'+e(-13,-4,10,13,'#fff9e5')+e(13,-6,10,13,'#fff7e6')+e(-10,-4,4.9,7,'#51465b')+e(16,-6,4.9,7,'#51465b')+'</g>'+
      '<g class="bug-eye-shut">'+l('M-21-3q9-11 17-1m10-2q10-10 17 1',d,4)+'</g>'+
      e(-24,8,7,4,'#e99a9a')+e(23,8,8,4,'#e99a9a')+l('M-7 12q10 11 19-1',d,3);
  }
  function upper(n){
    const [c,h,d]=pal[n];
    return '<g class="bug-upper">'+
      rep(3,i=>a(3-i*2,-28-i*21,.94-i*.08,e(0,0,28,21,c)+e(-3,-7,21,12,h)+e(9,10,14,5,d)))+
      a(0,-105,1,face(n))+'</g>';
  }
  function body(n){
    const [c,h,d]=pal[n];
    return rep(5,i=>a((i-4)*17,4-i*1.65,.65+i*.085,e(0,0,24,19,c)+e(-4,-4,18,9,h)+e(0,9,17,5,d)));
  }
  function crown(){
    return p('M-21 7-27-14-10-4 0-23 11-4 25-13 21 8Z','#da975d')+
      p('M-19 3-23-12-9-3 0-19 10-3 22-11 17 4Z','#fbd574')+e(0,0,3,3,'#fff1a9');
  }
  function caterpillar(n){
    const [x,y,s]=spots[n],id=' data-bug="'+n+'"';
    return a(x,y,s,e(-15,19,77,16,'#4e925e75')+
      '<g data-bug-light visibility="hidden">'+e(-7,10,83,22,'#f6e78897')+e(-10,9,74,15,'#fff0a288')+
      a(-56,-59,.54,star('#fff5bd'))+a(60,-73,.8,star('#fff0a4'))+a(43,-18,.48,star('#fff5bd'))+'</g>'+
      '<g data-bug-ring-back>'+ring(n,false)+'</g>'+body(n)+upper(n)+'<g data-bug-ring-front>'+ring(n,true)+'</g>'+
      a(1,-150,1,crown(),'data-bug-crown visibility="hidden"')+
      a(-52,-145,1,r(0,0,104,13,6,'#dce9ae')+r(3,3,0,7,3,'#ecc76c').replace(' width="0"',' data-bug-fill width="0"')+
        a(-5,4,.21,e(0,0,38,33,pal[n][0])+e(-11,-4,5,7,'#544862')+e(11,-4,5,7,'#544862')),
        'data-bug-progress visibility="hidden"'),id);
  }
  function meadow(){
    const back=r(0,0,1000,500,0,'#bce7ee')+p('M0 190q143-126 318-35 106 55 284 7 196-54 398 24v314H0Z','#f5d387')+
      p('M0 348q153-90 332-50 139 33 284 4 177-44 384 16v182H0Z','#eec686');
    const shrubs=rep(11,i=>e(29+95*i,149+(i*37)%59,54+i%3*12,44+i%4*7,['#c5d585','#f5d37d','#eeb579','#b9cf86','#e6ce80'][i%5]));
    const mushrooms=a(951,104,1.09,r(-16,-66,32,143,15,'#f0d3b0')+
      p('M-119-59q20-84 116-85 91 3 112 74-43 21-228 11Z','#ca7798')+e(-43,-97,20,14,'#f0abc0')+e(19,-108,15,9,'#f0a9c1'))+
      a(38,109,.78,r(-16,-74,32,151,15,'#e5ccad')+p('M-55-57q7-60 66-66 53 1 74 60-62 29-140 6Z','#f3a28d'));
    return back+shrubs+mushrooms+a(485,307,3.18,leaf(1,'#8ec478','#6fab67'))+
      a(93,444,.38,leaf(1,'#a9ce83','#82b17e'))+a(920,437,.4,leaf(1,'#b9dc92','#80a76d'));
  }
  function learn(){
    return svg('learning',meadow()+[3,1,0,2].map(caterpillar).join('')+
      '<g data-bug-confetti visibility="hidden">'+rep(33,i=>a(35+i*29,119+(i*97)%324,.74,
        r(-4,-7,8,15,2,['#efabb9','#fbd26d','#a0cfb3','#a8bee5','#c2a3d3'][i%5]),'class="bug-paper" style="animation-delay:'+((i%12)*.044)+'s"'))+'</g>');
  }
  return Object.freeze({pal,spots,e,r,p,l,a,svg,rep,leaf,ring,face,body,upper,crown,star,learn});
})();
