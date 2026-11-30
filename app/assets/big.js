/* Episode 20: hand-drawn vector characters and props, no recorded assets. */
const BigArt=(()=>{
  'use strict';
  const e=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
  const p=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
  const r=(x,y,w,h,rad,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rad+'" fill="'+c+'"/>';
  const line=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
  const at=(x,y,s,body,attr='')=>'<g transform="translate('+x+' '+y+') scale('+s+')" '+attr+'>'+body+'</g>';
  const frame=(type,body)=>'<svg class="big-picture big-'+type+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+body+'</svg>';
  const title=(x,y,size,label,c)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-family="serif" font-size="'+size+'" font-weight="900">'+label+'</text>';
  const sky=(color)=>p('M0 0H1000V500H0Z',color);
  const cloud=()=>p('M-66 19q-25-14-5-33 9-19 32-13 10-32 41-28 24 1 39 33 23-24 42-6 17 13 12 35-6 14-29 12Z','#f6ffff');
  function hero(look='joy'){
    const arms=look==='strong'?32:26;
    return '<g class="big-hero-body">'+e(0,1,98,14,'#ba8b73')+
      line('M-19-63 -48-15m67-48 30 48','#2a66a5',arms)+
      e(-55,-12,24,15,'#cc545b')+e(57,-12,24,15,'#bd495b')+
      line('M-27-111q-16 10-68-6m119 6q29 0 72-19','#367dbe',arms)+
      e(-102,-117,20,17,'#e76263')+e(105,-129,20,17,'#e76263')+
      (look==='strong'?e(-72,-119,22,16,'#5096cd')+e(78,-124,23,16,'#4f92cb'):'')+
      p('M-37-118q5-18 28-18h20q25 2 28 18l-1 63h-76Z','#4188c9')+
      p('M-38-76h77v19l-27 2-11-7-17 7-23-4Z','#c74b5f')+
      title(1,-82,39,'大','#ffe87a')+
      r(-33,-226,67,114,30,'#d05b61')+r(-32,-230,59,108,28,'#ed7770')+
      e(-20,-180,18,22,'#fff9e8')+e(18,-180,18,22,'#fff9e8')+e(-16,-181,6,11,'#60344d')+e(22,-181,6,11,'#60344d')+
      e(-26,-150,7,6,'#f5a27d')+e(27,-151,7,6,'#f5a07d')+
      p('M-17-148q18 8 36 0-3 18-18 19-12 0-18-19Z','#9c3f55')+p('M-13-147q14 5 27 1l-3 5H-10Z','#fff4d8')+'</g>';
  }
  function friend(type){
    const palette=['#ffe8a0','#f5af64','#ed9ebe'], c=palette[type];
    return (type===2?e(-18,-62,9,32,c)+e(18,-64,9,34,c)+e(-18,-66,4,24,'#f8c7d0')+e(18,-68,4,22,'#f8c7d0'):'')+
      e(0,33,33,31,c)+e(0,0,type===0?28:39,type===0?48:34,c)+
      (type===0?[[-17,-23],[17,-32],[19,11],[-16,23]].map(([x,y])=>e(x,y,7,7,'#7d5147')).join(''):'')+
      line('M-18-7q6-9 12 0m11 0q7-9 13 0','#755061',4)+
      e(-21,10,7,4,'#f59d91')+e(22,10,7,4,'#f59d91')+
      p('M-14 10q13 5 28-1-2 17-13 17-12 0-15-16Z','#ad576e');
  }
  const rockChunks=[
    ['M16 384 36 237l63-46 57 27 11 72-34 47 13 71-73 19Z',-1],
    ['M156 218l50-27 76 52 12 100-46 69-102-4-13-71 34-47Z',1]
  ];
  function quarry(){
    const hill=p('M632 420q-10-138 96-183 149-69 272 46v217H639Z','#eda896')+
      [[811,266],[752,306],[883,303],[954,288],[793,362],[915,364],[956,410],[691,361]].map(([x,y])=>e(x,y,16,11,'#f5cba7')).join('');
    const coral=at(913,415,.85,line('M0 10q12-49-25-110m28 76q31-35 45-48m-55 24q-34-10-49-33m37 12q4-18-8-46m19 87q31 7 56-20','#e88560',12));
    const mushroom=(x,y,s,c)=>at(x,y,s,r(-5,0,10,25,2,'#f2d59a')+p('M-23 4q2-28 24-28 23 1 25 28Z',c)+e(2,-12,4,4,'#fff4c5'));
    return frame('quarry',sky('#a5e1ea')+at(135,95,.67,cloud())+at(420,91,1,cloud())+at(706,142,.82,cloud())+at(910,58,.65,cloud())+
      p('M0 351q140-70 343-21 119 40 342 11 177-24 315 27v132H0Z','#f4da9c')+hill+
      p('M0 398q200-48 384 4 173 29 333 1 145-36 283 7v90H0Z','#ffe0a5')+
      p('M0 430V204l38-23 63-88 110-10 87 73 63 118-10 142-70 25Z','#ad8d82')+
      p('M0 227l60-51 55-76 108 13 46 58-91-17-85 47-44 74L0 295Z','#c2a096')+
      p('M25 436V299Q46 182 143 165q106-4 146 95l17 151Z','#785b66')+
      p('M34 413V301q19-66 63-101 47-27 98-17 67 29 91 122v109Z','#654d57')+
      '<g data-big-friends opacity="0">'+[[79,333,0],[152,338,1],[228,321,2]].map(([x,y,t])=>at(x,y,.95,friend(t),'class="big-friend"')).join('')+'</g>'+
      mushroom(410,414,1,'#f2b0aa')+mushroom(442,426,.7,'#f6bd77')+mushroom(860,416,.8,'#e9aff0')+coral+
      at(869,424,.7,e(0,0,24,17,'#d65e5b')+e(-18,-5,10,10,'#744850')+line('M-15-13l-6-7m11 3 5-8','#744850',2)+e(4,-5,4,5,'#744850')+e(15,2,4,5,'#744850'))+
      '<g data-big-rock>'+rockChunks.map(([d,side])=>'<g data-rock-side="'+side+'">'+p(d,side<0?'#a79a96':'#b6a69a')+
        line(side<0?'M43 286 91 259l26 12m-38 89 34-15':'M188 234l50 25 17 32m-57 58 45-20','#8d7e7e',7)+'</g>').join('')+
      '<path data-big-crack d="M157 218l10 72-34 47 13 71" fill="none" stroke="#6b5259" stroke-width="7" opacity="0"/></g>'+
      '<g data-big-balls></g><g data-big-hero>'+hero()+'</g>'+
      '<ellipse data-big-flash cx="0" cy="320" rx="80" ry="144" fill="#fff3bc" opacity="0"/>');
  }
  function ball(label){
    return e(0,0,27,28,label?'#e5fafb':'#6b6281')+e(-6,-8,20,18,label?'#fbffff':'#857893')+
      (label?title(0,12,37,'大','#de635f'):p('M6-22l2 7 7 2-7 2-2 7-2-7-7-2 7-2Z','#fff5d5'));
  }
  function warmup(han='大'){
    const board=r(-159,-151,318,282,16,'#c8e0db')+r(-151,-144,302,266,12,'#fffdf1')+
      line('M0-137V115M-143-11H142','#e3dacc',3)+title(0,72,164,han,'#514754');
    const car=e(0,47,84,10,'#7ab08b')+r(-74,-19,146,57,17,'#5daced')+p('M-56-16 -33-48h63l23 31Z','#6ab8ed')+
      p('M-44-19 -28-42h22v23Zm44-23h25l17 23H0Z','#e6feff')+
      e(-42,34,18,18,'#4f5f78')+e(46,34,18,18,'#4f5f78')+e(-42,34,8,8,'#d5e4e3')+e(46,34,8,8,'#d5e4e3');
    return frame('intro',sky('#b5edf0')+at(210,154,.8,cloud())+at(821,111,.9,cloud())+
      p('M0 373q192-97 415-25 252 92 585-27v179H0Z','#9fd29b')+
      p('M0 422q242-65 455 12 207 61 545-37v103H0Z','#b7dc93')+
      at(505,265,1.1,board)+'<g class="big-lil-car">'+at(806,431,1.04,car)+'</g>');
  }
  function tree(){
    return p('M-37 0q-5-89-18-176l90-1Q30-82 45 0Z','#ad8467')+
      line('M-13-12q8-65-10-139m29 77q-7-61 10-74','#956d5c',5)+
      [[-59,-166,54],[-13,-203,66],[44,-179,59],[0,-150,70],[78,-149,42]]
        .map(([x,y,d],i)=>e(x,y,d,d*.73,['#86c881','#9dd27e','#7bc3ac'][i%3])).join('');
  }
  function recognize(phase){
    const ground=p('M0 410q267-53 497-17 213 31 503-39v146H0Z','#bce6d2');
    const player=(x,s)=>at(x,422,s,hero(phase===3?'strong':'joy'));
    const body=phase===0?player(590,1.46)+title(578,310,162,'大','#356783'):
      phase===1?player(683,1.08)+at(686,420,1.07,tree())+
        at(686,264,1.03,r(-32,-31,64,67,22,'#e67167')+e(-16,-7,12,16,'#fff5d9')+e(16,-7,12,16,'#fff5d9')+
        e(-14,-7,4,7,'#5f3b52')+e(18,-7,4,7,'#5f3b52')+line('M-8 11q8 7 17-1','#92495d',4)):
      at(575,430,.84,tree())+(phase===3?
        '<g class="big-giant-glow">'+e(752,426,151,37,'#fff3a7')+p('M676 441 701 85 790 84 828 441Z','#fcf5cd')+'</g>'+
        '<g class="big-giant-rise">'+player(751,1.53)+'</g>':player(770,1.03));
    return frame('recognize',sky('#b7ebed')+ground+body);
  }
  const fluff=(c)=>[[0,0,37],[-24,-7,18],[-10,-22,21],[13,-18,23],[30,-6,17],[22,10,17],[-18,8,18]]
    .map(([x,y,n])=>e(x,y,n,n*.82,c)).join('');
  function toy(){
    return e(0,14,59,12,'#896250')+e(0,-32,54,65,'#be8a69')+
      p('M-42-119l-4-46 38 24 22-2 32-22-4 48Z','#a8725e')+
      p('M-40-135l-1-21 18 14Zm66-7 14-13-2 22Z','#e2aaa0')+
      e(0,-112,57,47,'#ce9b78')+e(-22,-118,8,9,'#624d57')+e(23,-118,8,9,'#624d57')+
      e(-24,-120,2,2,'#efd7aa')+e(21,-120,2,2,'#efd7aa')+e(0,-101,10,6,'#a85c62')+
      line('M-8-89q8 7 16 0m-23-8q-17 0-24-9m22 17q-14 5-23 0m55-8q17 0 22-9m-20 17q14 4 23-1','#91695a',3)+
      line('M-36-79q34 17 72 1','#a65965',7)+e(0,-73,11,11,'#f1ca64')+
      e(-35,2,22,14,'#d7a07f')+e(35,2,22,14,'#d7a07f')+
      e(-35,5,11,7,'#e6b0a4')+e(35,5,11,7,'#e6b0a4')+
      '<path d="M-23-36q16 13 9 31m42-36q-6 14 0 24" fill="none" stroke="#8f695e" stroke-width="3" stroke-dasharray="3 4"/>';
  }
  function factory(turn,worked){
    const colors=['#efb4d4','#afe1aa','#b6bdef'];
    const lines=Array.from({length:9},(_,i)=>line('M0 '+(i*54)+'H1000','#7cbed8',1.8)).join('')+
      Array.from({length:14},(_,i)=>line('M'+(i*77)+' 0V500','#7cbed8',1.8)).join('');
    const bolts=Array.from({length:19},(_,i)=>e(12+i*54,80,4.5,4.5,'#c38572')+e(12+i*54,431,4.5,4.5,'#c38572')).join('');
    const belt=(y)=>r(-15,y,500,48,22,'#c5998b')+r(-15,y-5,500,39,23,'#f4e7d3')+
      Array.from({length:9},(_,i)=>e(16+i*54,y+20,11,10,'#dac6af')).join('');
    const claw='<g class="big-claw '+(worked?'delivering':'')+'">'+at(263,153,1,
      line('M0-160V-26','#718eaf',18)+r(-38,-32,75,23,9,'#91a9ca')+
      line('M-31-17 -49 19-22 44m52-61 15 36-23 25','#6c7c9c',11)+
      (worked?at(0,40,.56,fluff(colors[turn])):''))+'</g>';
    return frame('factory',sky('#a5d7e9')+lines+ r(0,62,1000,31,4,'#efb573')+r(0,419,1000,30,4,'#f8bd73')+bolts+
      belt(184)+belt(330)+'<g class="big-factory-fluffs">'+[0,1,2,3].map(i=>at(42+i*116,182,.72,fluff(colors[i%3]))).join('')+'</g>'+
      at(159,323,.94,fluff(colors[(turn+1)%3]))+
      at(748,413,1.05,r(-85,-42,170,86,20,'#edaa65')+p('M-67 40 -39-42h17l-26 83Zm48 0 26-82h17L0 40Zm49 0 26-82h18l-27 82Z','#82aacb')+
        e(0,-42,134,36,'#6499cb')+e(0,-50,115,25,'#f7b37f')+
        [-94,-62,-26,14,55,89].map((x,i)=>e(x,-43+Math.sin(i)*7,10,9,['#ffcfce','#b6d7f1','#fff8e8'][i%3])).join(''))+
      (worked?'<g class="big-fluff-delivered">'+at(666,360,.48,fluff(colors[turn]))+'</g>':'')+
      '<g class="'+(worked?'big-toy-growing':'')+'">'+at(749,353,.59+turn*.29+(worked?.23:0),toy())+'</g>'+claw);
  }
  return Object.freeze({quarry,ball,warmup,recognize,factory});
})();
