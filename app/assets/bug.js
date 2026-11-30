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
  function fruit(){
    return e(0,4,17,18,'#e99562')+e(-4,1,13,12,'#f7b66f')+p('M1-13q10-13 21-4-7 11-21 4Z','#6ca96c')+l('M1-13q-4-8-11-8','#94705d',3);
  }
  function ladybird(){
    return e(-2,2,28,20,'#da7465')+e(-6,-2,23,17,'#e98a72')+e(-25,2,11,12,'#665160')+
      l('M7-16q-6 18 10 33m-38-20-11-8m11 14-9 9','#69495b',3)+
      [[-8,-9],[-12,8],[13,-10],[12,7],[23,1]].map(([x,y])=>e(x,y,4,3.4,'#67505e')).join('');
  }
  function tree(){
    return e(0,124,187,52,'#87c58c')+e(-34,118,133,32,'#a3d79c')+
      p('M-77 128q28-32 36-122l-6-58 52-19 23 29-4 63q1 59 66 111l-45 1q-41-11-61-17-19-6-35 13Z','#a67860')+
      p('M-32 127q17-33 23-38 11-7 24 9l21 29Z','#755a58')+
      e(-85,-61,83,63,'#76b984')+e(8,-106,99,68,'#81c58d')+e(111,-66,70,51,'#6eac7b')+
      e(31,-30,80,53,'#91c88a')+e(-72,-64,64,49,'#9dd38c')+e(0,-114,78,48,'#97d08b')+
      [[-113,-57],[-49,-91],[32,-116],[76,-88],[120,-37],[-18,-23],[46,-15]].map(([x,y],i)=>a(x,y,i%3===0?.74:1,fruit())).join('')+
      a(-118,120,.22,leaf(1,'#b7db85','#85b877'))+a(99,138,.26,leaf(1,'#becc78','#86b371'));
  }
  function know(n){
    const backdrop=r(0,0,1000,500,0,'#b3e4e8')+e(728,250,285,243,'#c9ede1');
    const cover='<g class="bug-leaf-door left">'+a(390,260,1.78,leaf(1,'#88bf7b','#72a965'))+'</g>'+
      '<g class="bug-leaf-door right">'+a(670,230,1.77,leaf(1,'#9ac981','#70a970'))+'</g>';
    if(n===0)return svg('know',backdrop+cover);
    const lady=n===3?a(808,184,.82,ladybird(),'class="bug-lady-jump"'):a(633,351,.82,ladybird());
    const hue=n>=5?5:3;
    const small=a(745,382,.67,'<g class="bug-active">'+ring(hue,false)+body(hue)+upper(hue)+ring(hue,true)+'</g>');
    return svg('know',backdrop+a(721,273,1.04,tree())+lady+small+
      (n>=5?rep(19,i=>a(430+(i*94)%536,127+(i*57)%326,.45,star(['#ef97bb','#ffeb93','#bdcfed'][i%3]),'class="bug-sparkle"')):''));
  }
  function garden(){
    const wall=r(0,0,1000,500,0,'#ebc1d3')+p('M0 305q154-122 280-61 135 85 285 8 213-95 435 27v221H0Z','#c2aad1')+
      p('M0 366q127-40 250 5 147 53 286 14 170-67 464 10v105H0Z','#f4becb');
    const trunks=rep(6,i=>a(76+i*175,278,.72+i%2*.22,
      r(-20,-236,40,255,17,'#ce9bb0')+l('M-8-193q21 8 17 23m-12 68q12 4 15 10m-25 30q19-4 25 8','#e7b8c6',4)+
      e(-15,24,44,26,['#ffdb97','#ebaabd','#e1b2b3'][i%3])));
    return wall+trunks+a(509,404,1,e(0,22,212,39,'#b9839c')+e(0,8,202,71,'#86b97b')+
      a(-63,-11,.96,leaf(1,'#b1d794','#80b67f'))+a(62,-13,.92,leaf(1,'#a5d392','#77a96f'))+
      a(1,-46,.92,leaf(1,'#bce09b','#8eb878')))+
      rep(10,i=>a(25+i*109,457+(i*11)%43,.57,leaf(1,'#a9c88c','#86b47c')));
  }
  function reading(idx,success,final){
    const hue=final?2:[3,4,5][idx],col=pal[hue];
    const loop=p('M-84 15q-1-61 79-68 55-5 92 18L56-8l31 17Q44 67-41 49Z',col[0])+
      l('M-54 29q55-39 97-46m-43 26 34 16m-9-30-5-23',col[1],4);
    const long=rep(7,i=>a((i-5)*13,5-i*1.47,.54+i*.073,
      e(0,0,25,20,col[0])+e(-4,-8,17,12,col[1])+e(2,8,15,7,col[2])));
    const actor=a(529,327,1.62,'<g class="bug-reader '+(success?'bug-reader-delight':'bug-active')+(final?' bug-reader-final':'')+'">'+
      a(0,3,1,loop,'class="bug-big-loop behind"')+long+upper(hue)+a(0,3,1,loop,'class="bug-big-loop near"')+
      a(-94,13,.22,leaf(1,col[1],col[2]))+'</g>');
    return svg('reading',garden()+actor+(success?rep(16,i=>a(240+(i*81)%620,94+(i*131)%341,.55,
      star(['#ffea97','#a5d7c6','#eec0c9'][i%3]),'class="bug-sparkle"')):''));
  }
  function prize(i){
    if(i===1||i===2)return a(50,56,.75,p('M-40 7q-4-16 16-20l15-19h34l16 24q7 3 7 15Z','#db7269')+
      p('M-19-13-6-28h28l13 15Z','#91c8dc')+e(-24,8,11,11,'#6b5666')+e(27,8,11,11,'#6b5666')+
      e(-24,8,4,4,'#c8bfd0')+e(27,8,4,4,'#c8bfd0')+l('M20-29l6-15','#a86665',3));
    if(i===3)return e(31,26,12,12,'#b38673')+e(70,26,12,12,'#b38673')+e(51,66,27,22,'#cb9a7f')+
      e(51,70,19,14,'#efd0a9')+e(51,44,30,24,'#d6a17e')+e(38,41,4.6,5,'#68535b')+
      e(65,41,4.6,5,'#68535b')+e(53,50,9,6,'#7a5a5a')+e(32,80,11,8,'#dbae8f')+e(70,80,11,8,'#dbae8f');
    return e(34,70,15,11,'#f5c977')+e(69,71,14,11,'#f5c977')+
      p('M25 42 30 17l14 13 18-1 12-11 6 22Z','#e8ad66')+e(50,53,31,25,'#f6d47b')+
      e(38,47,4.6,6,'#6e5761')+e(62,47,4.6,6,'#6e5761')+e(31,57,7,4,'#efa59a')+e(68,57,7,4,'#efa59a')+
      l('M45 56q5 8 11 0','#a77a6e',2.8);
  }
  function cactus(c,h,flowered){
    return stumps()+ (flowered?a(-1,-82,.72,e(0,-4,9,11,'#f9ede9')+e(-7,1,9,8,'#f9ede9')+e(8,1,9,8,'#f9ede9')+e(0,3,5,5,'#e6b264')):'');
    function stumps(){return r(-13,-84,25,96,12,c)+r(-39,-57,19,52,9,c)+r(22,-48,19,54,8,c)+
      l('M-31-17q0 9 28 10m34-8q-4 10-28 15',c,12)+l('M-4-71v65m-23-41v22m58-16v23',h,2);}
  }
  function writing(){
    return svg('writing',r(0,0,1000,500,0,'#f3bb90')+p('M0 361q163-31 306 24 139 53 361-6 139-60 333-10v131H0Z','#efaa82')+
      p('M0 436q178-59 330-16 221 81 426-16 125-25 244-4v100H0Z','#eca27f')+
      a(170,416,.78,cactus('#e7ce8d','#f4dda8',false))+a(130,445,1.45,cactus('#74a982','#a1c489',true))+
      a(858,435,1.42,cactus('#80ae81','#b8cd92',false))+a(940,456,.69,cactus('#679e78','#83b68a',false))+
      rep(6,i=>a(47+i*186,470-i%2*19,.78,e(0,0,24,8,'#de937a')+e(-5,-3,14,5,'#efa993'))));
  }
  return Object.freeze({pal,spots,e,r,p,l,a,svg,rep,leaf,ring,face,body,upper,crown,star,learn,know,reading,prize,writing});
})();
