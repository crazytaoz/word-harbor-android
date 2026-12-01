'use strict';
const FieldLesson=(()=>{
 const w=(word,pinyin,id)=>({word,pinyin,sound:'field-'+id});
 const tian=w('田','tián','tian'),wet=w('水田','shuǐ tián','paddy'),rice=w('稻田','dào tián','rice');
 return {data:{id:10,han:'田',sound:tian.sound,guide:'field-guide',win:'field-win',activity:'播种、浇水，把番茄送上卡车',
  words:[tian,wet,rice],readWords:[tian,w('田地','tián dì','land'),w('种田','zhòng tián','farm')],
  sentence:'田地里长着水稻。',knowSounds:[tian.sound,wet.sound,rice.sound,'field-sentence'],
  quiz:[['♫',tian.sound,'口云雨田'],['♫',tian.sound,'火田水山'],['稻？',rice.sound,'口云田山'],['水？',wet.sound,'水田火云']].map(([prompt,sound,choices])=>({prompt,sound,choices:choices.split('')})),
  strokes:[[[101,91],[105,143],[109,192],[112,238]],[[102,94],[160,85],[216,77],[257,75],[261,90],[256,140],[247,190],[238,230]],[[131,158],[161,154],[183,152],[210,152]],[[176,96],[177,132],[177,170],[176,207]],[[114,218],[151,213],[193,209],[236,208]]],
  strokeNames:['竖','横折','横','竖','横']}};
})();
const FieldArt=(()=>{
 const s=(cls,body)=>'<div aria-hidden="true" class="field-art field-'+cls+'"><svg viewBox="0 0 1000 562.5" preserveAspectRatio="none">'+body+'</svg></div>';
 const r=(x,y,w,h,rx,f)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'"/>';
 const e=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
 const p=(d,f)=>'<path d="'+d+'" fill="'+f+'"/>';
 const l=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const a=(x,y,k,v)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+v+'</g>';
 const n=(v,f)=>Array.from({length:v},(_,i)=>f(i)).join('');
 const defs='<defs><linearGradient id="tian-grass" x2="0" y2="1"><stop stop-color="#eced9b"/><stop offset="1" stop-color="#c5df73"/></linearGradient><linearGradient id="tian-soil" x2=".8" y2="1"><stop stop-color="#b77945"/><stop offset="1" stop-color="#a46431"/></linearGradient></defs>';
 function hills(fence){
  return defs+r(0,0,1000,562.5,0,'#b8e3f4')+
   p('M0 112q124-100 225-34 126 78 252 8 133-113 335-24 112 69 188 38v117H0Z','#99c481')+
   p('M0 114q137-42 252 4 133 32 270-27 138-63 276 14 122-61 202-12v469H0Z','url(#tian-grass)')+
   (fence?l('M573 84l397 3','#ac773a',15)+n(7,i=>l('M'+(598+i*58)+' '+(54+(i%3)*7)+'l'+(i%2?7:-4)+' 59','#c99251',17)):
    n(7,i=>a(24+i*151,85+(i%2)*18,.7,p('M-29 6l12-24-11 0 23-22-9 0 22-24 24 24h-10l20 22H30l10 24H12v16H0V6Z','#619678'))))+
   [[102,318],[71,492],[901,430],[965,180]].map(([x,y])=>a(x,y,1,
    p('M-20 1l-20-17 24 7-7-17 26 19 18-21-3 17 20-8-16 20Z','#7fbc73')+e(0,5,21,5,'#8baa62'))).join('');
 }
 const plots=['M274 155Q283 145 300 145H480L480 295H248Z','M508 145H699q19 0 25 12l18 138H508Z','M247 312H480v176H222Z','M508 312h236l32 176H508Z'];
 function beds(kind,plow=0){
  return p('M210 499l48-350q4-27 31-27h416q28 0 33 26l55 352q-2 17-28 17H236q-29 0-26-18Z','#e5ac70')+
   p('M230 505l44-354h446l51 352Z','#f1be82')+
   plots.map((d,i)=>p(d,kind==='water'?'#78bdd8':kind==='light'?'#e4b174':kind==='reading'&&i>=plow*2?'#e9b879':'url(#tian-soil)')).join('');
 }
 function buddy(pink){
  const tone=pink?'#d57bb7':'#aa70ce',face=pink?'#ed9ed1':'#c486df';
  return e(0,53,39,9,'#92955648')+e(-16,43,15,12,tone)+e(15,43,15,12,tone)+e(0,20,30,31,face)+
   e(-31,-7,14,12,tone)+e(31,-7,15,12,tone)+p('M-25-24l4-16 13 12m21-1 13-11 3 21Z',tone)+
   e(0,-5,35,28,face)+e(-12,-8,8,10,'#fff5fb')+e(12,-8,8,10,'#fff5fb')+
   e(-11,-7,4.2,6,'#623a75')+e(11,-7,4.2,6,'#623a75')+e(-21,4,6,4,'#ed85a9')+e(21,4,6,4,'#ed85a9')+
   p('M-9 4q8 6 18 0-2 12-9 12-5-1-9-12Z','#6d395f');
 }
 const xs=[324,424,577,675],ys=[182,258,358,446];
 const seed=(color='#e89862')=>e(0,0,7,9,color);
 function greens(i){
  return l('M0 13q-2-29 8-54m-7 32-19-15m20 9 23-24','#438b51',3)+
   p('M-2-11q-33-4-26-17 4-10 26 17m3-12q14-25 34-13-1 16-34 13Z','#57a764')+
   (i>=2?l('M1 22q4-55 0-79q15-9 19-16M3-34q-3-14-19-27','#41874e',3)+
     p('M1-36q-35-5-25-14 3-12 25 14m6 0q25-14 36-8-5 16-36 8m-11 3q-25 4-28 13 13 4 28-13Z','#509e55'):'');
 }
 const tomato=(x,y,k)=>a(x,y,k,e(0,2,13,12,'#e95c43')+e(-5,-1,4,4,'#fb8b57')+l('M0-8l1-8m-1 8-7-2m7 2 7-3','#5a9655',2));
 const riceStem=()=>l('M0 19q-5-27 0-63m1 58 16-32m-16 24-14-17','#559461',2.4)+
  l('M0-19q3-17 8-33m-8 22-14-22m12 26 18-14','#b29849',2)+
  n(6,i=>e(-15+i*5,-43-(i%3)*6,2.4,6,'#e4b653'));
 function machine(kind,loaded=false){
  if(kind==='water')return '<g class="tian-tool">'+l('M-3-17c-5-31 34-29 32-4m-48 18-30-10-12-19','#3c96c6',8)+
    e(8,-1,25,24,'#55abdb')+e(10,-6,9,10,'#65b9e8')+e(-63,-35,7,11,'#3b83b9')+'</g>';
  const truck=kind==='harvest',red=kind==='read';
  return e(0,24,51,10,'#788d644d')+
   r(-48,-14,93,26,6,truck?'#3b9dd9':red?'#df5f43':'#e7a046')+
   r(-44,-43,37,42,6,truck?'#278fd0':red?'#e25b49':'#f6b95b')+
   p('M-42-34h24l10 16h-32Z','#98d5ef')+p('M-3-38h41l-4 30H4Z',truck?'#f7ad5c':red?'#c96343':'#d99b59')+
   ((truck&&loaded)?n(5,i=>tomato(2+i*8,-41+(i%2)*5,.42)):'')+
   e(-30,18,14,14,'#697c83')+e(-30,18,6,6,'#a8b8b8')+e(28,18,15,15,'#65797c')+e(28,18,6,6,'#aabcba');
 }
 function garden(step,busy){
  const phase=step<4?0:step<8?1:2,rows=step%4;
  const plotsOut=n(16,k=>{const i=Math.floor(k/4),j=k%4;
    const planted=phase>0||rows>i,wet=phase>1||phase===1&&rows>i,harvested=phase===2&&(rows>i||step>=12);
    const v=e(0,7,20,10,'#84552c5e')+
      (planted?greens(wet?2:1):'')+
      (wet&&!harvested?tomato(-9,-17,.95)+tomato(12,-29,.9):'');
    return a(xs[j],ys[i]+10,1,v);
  });
  const tool=phase===0?'plant':phase===1?'water':'harvest';
  const action=busy&&phase===2?n(10,j=>'<g class="tian-tomato-fly" style="animation-delay:'+j*.037+'s">'+tomato(xs[j%4],ys[rows]-15,.85)+'</g>'):'';
  const move=busy&&phase!==2?'<g class="tian-row-run '+(rows%2?'back':'')+'">'+a(rows%2?692:309,ys[rows]+(phase===1?-33:3),1,machine(tool))+'</g>':'';
  const drizzle=busy&&phase===1?n(22,j=>'<g class="tian-drip" style="animation-delay:'+j*.024+'s">'+l('M'+(297+j*17)+' '+(ys[rows]-22+j%3*12)+'l-6 10','#8fdbef',3)+'</g>'):'';
  return s('learn',hills(true)+beds('soil')+plotsOut+
    (step===4?'<text class="tian-morph" x="505" y="426" text-anchor="middle" fill="#fff5c28a" stroke="#fcce85" stroke-width="2" font-size="323" font-weight="800">田</text>':'')+
    a(907,187,1.08,buddy(false))+
    (move||a(phase===2?176:829,phase===2?211:365,phase===2?1.05:1,machine(tool,rows>0||step===12)))+drizzle+action+
    (busy&&phase===0?n(4,j=>a(xs[j],ys[rows],.76,seed())):''));
 }
 function know(i){
  const show=i!==0,w=i>=2;
  const tile=beds(w?'water':'light')+
     (i===1?p('M248 150h480l53 353H210Z','#f4bd8120'):'')+
     (i>=2?n(8,k=>a(306+(k%4)*120,253+Math.floor(k/4)*153,1,i>=3?riceStem():greens(1))):'');
  return s('know',defs+r(0,0,1000,562.5,0,'#f8def4')+
    (show?a(291,62,.68,tile):a(0,6,.94,tile))+
    (i===0?'<text x="466" y="426" text-anchor="middle" fill="#795371" font-size="310" font-weight="830" class="tian-morph">田</text>':'')+
    a(900,245,1.30,buddy(true)));
 }
 function reading(i,success){
  const amount=Math.min(3,i+Number(success));
  const browning=amount===1?p('M256 155H720L738 300H244Z','#a96d3c'):
      amount>=2?p('M256 155H720L762 '+(amount===2?410:480)+'H222Z','#a76b3d'):'';
  const mole=amount>=2?a(605,366,1,e(0,4,29,13,'#6a4b35')+
     (amount===2?e(0,-12,16,19,'#9b6b46')+e(-12,-20,6,6,'#a47950')+e(11,-20,6,6,'#a47950')+e(-5,-14,2,2,'#48382e')+e(5,-14,2,2,'#48382e'):'')+
     e(-32,9,7,3,'#96734b')):'';
  const carrot=x=>a(x,455,1.18,p('M-28-12Q22-10 45-1 35 13-27 13Z','#ef9f51')+
    l('M-27 0l-22-9m22 9-27 4m27-4-16 17','#6aa957',4));
  return s('read',hills(false)+beds('reading')+browning+
   (amount<3?'<g '+(success?'class="tian-row-run"':'')+'>'+a(172+(i%2)*650,230+i*109,1.18,machine('read'))+'</g>':'')+
   mole+(amount===3?'<g class="tian-carrot">'+carrot(348)+carrot(538)+'</g>':''));
 }
 function reward(i){
  if(i<2)return '<g fill="#846cac">'+r(-34,-13,68,61,11,'#aa8ace')+
    r(-37,-59,74,34,11,'#f1bd61')+r(-27,-51,54,18,8,'#465b66')+e(-13,-43,3.8,4.2,'#e1efd1')+e(11,-43,3.8,4.2,'#e1efd1')+
    r(-17,-2,34,10,3,'#796c9c')+l('M-33 0l-18 17m83-17 16 15m-61 30-7 12m32-12 9 12','#7867a0',7)+'</g>';
  const pink=i===2;
  return e(0,8,39,39,pink?'#ef9baf':'#f6d477')+e(-25,40,9,9,pink?'#e98ba3':'#ecbe63')+
    e(23,40,9,9,pink?'#e98ba3':'#ecbe63')+e(-30,-18,8,11,pink?'#df7fa6':'#f2b951')+e(31,-19,8,11,pink?'#df7fa6':'#f2b951')+
    e(-11,-1,3.5,4.9,'#694f68')+e(11,-1,3.5,4.9,'#694f68')+l('M-6 10q6 7 11 0','#8c6374',2.6);
 }
 return {garden,know,reading,reward};
})();
