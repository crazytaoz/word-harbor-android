'use strict';
const SoilRailArt=(()=>{
  const {c,r,p,l,oval,g,n}=SoilWorksiteArt;
  const rails=[
    'M-25 279H190C281 279 325 80 546 80S852 80 950 279H1030',
    'M-25 279H190C281 279 362 186 546 186S827 182 950 279H1030',
    'M-25 279H190C281 279 362 361 546 361S827 364 950 279H1030',
    'M-25 279H190C281 279 325 468 546 468S852 468 950 279H1030'
  ];
  const beds=[80,186,361,468];
  const colors=['#ed7e92','#62b99c','#7d82c9','#eea34f'];
  const engine=()=>oval(0,4,56,9,'#6674554d')+r(-54,-50,112,39,12,'#dc6670')+
    r(-56,-22,118,11,4,'#f8c963')+r(-54,-43,73,28,11,'#fa9b93')+
    r(32,-80,17,40,9,'#635baf')+oval(41,-80,13,9,'#fac349')+
    c(-34,-8,17,'#665aaa')+c(-34,-8,9,'#ffd966')+c(22,-6,11,'#6861ae')+c(22,-6,6,'#f8ae60')+
    oval(-38,-54,20,22,'#60bed0')+c(-45,-60,5,'#fff')+c(-32,-60,5,'#fff')+
    c(-45,-59,2,'#345169')+c(-32,-59,2,'#345169')+
    p('M-46-49q8 6 16-1-2 12-9 12-6-1-7-11Z','#365e76')+
    l('M-54-67l-5-14Q-58-88 -50-84m18 11 4-11q5-7 11 0','#6dd1d5',5)+p('M52-23l24 7-6 10H51Z','#70aacd');
  function cargo(i){
    if(i===0)return n(5,j=>g(-18+j*8,-66+(j%2)*4,.78,l('M-11 0Q7 6 16-11','#f5c64c',8)+l('M14-10l2-4','#b48d37',3)));
    if(i===1)return g(-13,-58,.92,r(-15,-33,17,42,6,'#e58b50')+r(8,-38,11,44,4,'#8dc584')+r(21,-26,18,40,5,'#efab52')+oval(27,-25,8,4,'#ffc980'));
    if(i===2)return l('M-5-54l-1-35','#f4be5c',14)+oval(3,-83,21,12,'#f3bf5b')+
      oval(14,-80,12,8,'#ffe19d')+c(0,-86,2.7,'#483b54')+l('M-12-93l-2-9m12 7 3-10','#b7804a',6)+c(-12,-79,3,'#da9a4c');
    return g(0,-60,1,p('M-23 8q-8-18 8-30 20 1 24 23l24-12-8 13 6 9-24-4q-3 15-30 1Z','#f47d59')+c(-13,-8,4,'#fbd158')+p('M13 8l5-25 9 10 5 17 10-13 6 15Z','#63bed1'));
  }
  function car(i){
    return oval(0,5,39,8,'#585e7e42')+cargo(i)+p('M-36-50h72l-6 35q-2 6-10 6h-40q-7 0-10-6Z',colors[i])+
      r(-39,-58,78,11,6,'#7188ba')+r(-33,-17,66,9,5,'#7384b5')+
      n(3,j=>c(-14+j*14,-30,4,i===2?'#fff5b5':'#ffd072'))+
      c(-20,-8,8,'#6d5aa9')+c(20,-8,8,'#6d5aa9')+c(-20,-8,3,'#f6a577')+c(20,-8,3,'#f6a577');
  }
  function board(order,round,correct,departing){
    const attached=order.slice(0,round+Number(correct));
    const active=order[round];
    const motion=correct&&!departing&&!(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches);
    const line=motion?rails[active]:'';
    const convoy=engine()+attached.map((i,j)=>g(-101-j*61,0,j?0.76:0.87,car(i))).join('');
    return SoilLessonArt.frame('soil-rail',r(0,0,1000,562,0,'#d0eafa')+
      p('M0 113q92-74 158-28 109-100 212-10 103-45 166 4 120-57 173 2 179-66 291 13v468H0Z','#b4d57c')+
      p('M0 241q126-2 207-51C337 49 446 22 588 38Q896 21 1000 223v125Q921 526 767 548q-207 30-350-12Q287 487 181 366 97 336 0 343Z','#f0c693')+
      n(30,i=>oval((i*179+129)%997,88+i*29%459,9+i%3,4,'#a8b972'))+
      rails.map(d=>'<path d="'+d+'" stroke="#b48164" stroke-width="46" stroke-dasharray="17 31" fill="none"/>'+
        '<path d="'+d+'" stroke="#8c75b7" stroke-width="43" fill="none"/><path d="'+d+'" stroke="#e7b786" stroke-width="25" stroke-dasharray="13 28" fill="none"/>'+
        '<path d="'+d+'" stroke="#f3cf96" stroke-width="23" fill="none"/>').join('')+
      beds.map((y,i)=>attached.includes(i)?'':g(644-(i%3)*26,y-3,.98,car(i))).join('')+
      (motion?'<g data-soil-track="'+active+'">'+convoy+'<animateMotion dur="1.75s" path="'+line+'" rotate="auto" fill="freeze"/></g>':
        '<g class="'+(departing?'soil-train-leaves':'')+'">'+g(145,279,1,convoy)+'</g>'));
  }
  return {board};
})();
