/* Redrawn levels for the watched EP8; no original footage or models. */
const RainLesson=(()=>{
 const w=(word,pinyin,id)=>({word,pinyin,sound:'rain-'+id});
 const rain=w('雨','yǔ','yu'),big=w('大雨','dà yǔ','dayu'),umbrella=w('雨伞','yǔ sǎn','umbrella');
 const words=[rain,big,umbrella],readWords=[rain,big,w('暴雨','bào yǔ','downpour')];
 const quiz=[['♫',rain.sound,'口月雨田'],['♫',rain.sound,'水雨田山'],['？伞',umbrella.sound,'雨风口火'],['大？',big.sound,'月雨风口']].map(([prompt,sound,choices])=>({prompt,sound,choices:Array.from(choices)}));
 const strokes=[[[108,65],[145,64],[185,61],[224,57]],[[69,117],[76,150],[80,192],[83,235]],[[74,124],[120,115],[166,107],[217,101],[250,104],[252,123],[248,171],[243,214],[234,248],[224,248],[205,232]],[[163,70],[165,108],[163,162],[160,218]],[[107,148],[120,154],[134,161]],[[103,187],[116,195],[128,203]],[[188,139],[200,144],[213,151]],[[187,179],[200,188],[211,197]]];
 return {data:{id:8,han:'雨',sound:rain.sound,guide:'rain-guide',win:'rain-win',activity:'帮小河马推浴盆，接住雨水',words,readWords,quiz,strokes,strokeNames:['横','竖','横折钩','竖','点','点','点','点'],sentence:'我有一把雨伞。',knowSounds:words.map(x=>x.sound).concat('rain-sentence')}};
})();
const RainCatch=(()=>{
 const clouds=[[276,131,'dark'],[419,109,'light'],[518,63,'dark'],[635,86,'dark'],[730,148,'dark'],[834,93,'white']];
 const total=clouds.filter(c=>c[2]==='dark').length;
 const near=x=>clouds.reduce((best,c,i)=>Math.abs(c[0]-x)<Math.abs(clouds[best][0]-x)?i:best,0);
 const fresh=()=>({x:199,used:[],active:-1,done:false});
 function select(s,i){
  if(s.active>=0||s.done||!clouds[i]||clouds[i][2]!=='dark'||s.used.indexOf(i)>=0)return s;
  return {x:clouds[i][0],used:s.used,active:i,done:false};
 }
 function fill(s){
  if(s.active<0)return s;
  const used=s.used.concat(s.active);return {x:s.x,used,active:-1,done:used.length===total};
 }
 return {clouds,total,near,fresh,select,fill};
})();
const RainArt=(()=>{
 const {p,r,e,a,l,rep}=TwoArt,{wrap,eye,cloud}=FireArt;
 const c=(k)=>'url(#fire-'+k+')';
 const g=(kind,s)=>'<g class="rain-'+kind+'">'+s+'</g>';
 const sx=(t,s)=>'<g transform="'+t+'">'+s+'</g>';
 function clouds(kind,simple){
  const color={white:'#fff6e9',light:'#abb9c5',dark:'#607b94'}[kind],d=kind==='dark';
  return e(-34,13,28,21,color)+e(-4,1,39,32,color)+e(32,12,30,22,color)+
   (simple?'':kind==='white'?e(-10,1,3,4,'#a15e63')+e(7,1,3,4,'#a15e63')+l('M-7 9q6 8 12 0','#a15e63',2.4):
   l('M-19 1l9 5-9 4m34-9-9 5 9 4m-20 1q5-6 10 0',d?'#31465e':'#64768b',3.3)+(d?l('M-9-19q3 10 13 8 8-2 2-7','#415971',2.6):''));
 }
 function down(x,y,h,intensity,diagonal){
  return g('drops',rep(intensity,i=>{const y0=y+(i*53)%h,x0=x+(i*23)%(h>330?1030:102)-51;return l('M'+x0+' '+y0+'l'+(diagonal?-16-i%6:-2)+' '+(10+i%6*5),i%3===0?'#e1faffb8':'#81c7ef93',1+i%3*.45);}));
 }
 const hipp=(jump)=>g(jump?'hip-hop':'hip',e(0,51,43,9,'#b17f5466')+e(-12,33,23,24,c('rose'))+
  l('M-13 39l-10 15m30-13 12 16','#e39aab',11)+l('M-29 54h12m28 4h13','#7991d4',9)+
  e(-20,-47,13,14,'#dc87a1')+e(17,-48,13,15,c('rose'))+e(-1,-18,47,37,c('rose'))+
  e(29,-14,40,29,c('rose'))+l('M-41-44q30-30 65-10','#69afe1',11)+l('M-37-46q32-17 55-9','#b6ddf1',4)+
  a(-10,-29,.76,eye())+a(12,-34,.7,eye())+e(31,-19,2.4,3.8,'#a95d76')+e(46,-17,2.4,3.8,'#a95d76')+l('M32 1q12 11 22 0','#b65377',4));
 const rimToy=()=>e(0,-10,17,17,c('orange'))+e(1,-12,9,10,'#e5f6ea')+e(1,-12,4,5,'#57a7ce')+l('M-9 0q-17 18-21 7m20 1q-3 15-12 15M8 3q8 11 19 6m-20 1 11 13','#e78665',5);
 function bath(level){
  return e(0,58,79,10,'#89695244')+e(-41,48,13,12,'#8da1aa')+e(38,48,13,12,'#8da1aa')+
   p('M-86 10q5 37 31 43 50 12 102-1 35-6 47-58Z','#e7eaf1')+
   p('M-81 19q53 36 162-4-10 21-45 24-83 13-117-20Z','#c6d6e0')+
   e(3,5,85,27,'#f8faff')+e(3,5,73,18,level?'#86daf5':'#e5f1fb')+
   (level?e(0,8,Math.min(69,14+level*14),7+level*1.6,'#54c5ed'):'')+
   e(45,28,16,16,c('blue'))+e(45,28,9,9,'#e8faf6')+a(67,-37,.83,rimToy());
 }
 const hills=()=>p('M0 113q92-70 170-9 66 44 66 136 89-66 141 17l-3 105H0Z','#b7d9a5')+
  p('M1000 9q-156 0-160 188-78-63-157 73l51 92h266Z','#c7e4c4');
 const tree=()=>l('M0 52q3-36 1-103m-2 66q17-13 22-34','#aa7855',10)+e(-6,-51,38,31,c('orange'))+e(-33,-23,18,14,c('orange'))+e(24,-23,23,19,c('orange'));
 function valley(s){
  const n=s.used.length+(s.active>=0?1:0);
  return wrap(r(0,0,1000,500,0,c('sky'))+hills()+p('M0 303q236-32 413 1 344-49 587-8v204H0Z','#fbd091')+
    a(137,321,1.52,tree())+a(940,305,1.12,tree())+
    a(888,257,1.07,p('M-36 56v-83q2-63 40-57 32 7 34 83v56Z','#deeff2')+p('M-25 55V-15q5-55 27-48 21 5 24 48v71Z','#72bfd7')+l('M0-57v61m-24-21h48','#c2eef1',5)+r(-17,11,38,46,16,'#4e9ec3'))+
    l('M706 306l-13-77m108 70 14-74m-118 15q52 23 111-5','#bd8876',4)+p('M727 238l15-3 8 5 9-5 17 2 4 15-13 5v18h-29v-18l-12-3Z','#82bce7')+
    rep(13,i=>a((i*179)%990,482+(i%2)*18,.7,e(0,5,22,17,'#e7a572')+l('M0 6v-36','#ca8b69',3)+e(0,-28,9,8,'#dc8d73')))+
    RainCatch.clouds.map((v,i)=>{const [x,y,t]=v,kind=s.done||s.used.indexOf(i)>=0?'white':t; return a(x,y,s.active===i?.69:.96,clouds(kind,false));}).join('')+
    (s.active>=0?down(s.x,RainCatch.clouds[s.active][1]+34,260,32,false):'')+
    '<g data-rain-cart transform="translate('+s.x+' 0)">'+(s.done?a(-9,344,.93,hipp(false)):'')+a(0,365,1.12,bath(n))+(s.done?'':a(-100,366,1.05,hipp(s.active>=0)))+'</g>'+
    (s.active>=0?'<text class="rain-flash" x="'+s.x+'" y="238" text-anchor="middle" fill="#6ba6f5" stroke="#eafcdb" stroke-width="1.5" font-size="115" font-weight="850">雨</text>':'')+
    (s.done?rep(16,i=>a(30+i*59,63+(i*89)%360,1,p('M0-13 5-4 15-3 7 4 9 13 0 9-9 13-7 4-15-3-5-4Z',['#fff29a','#f7a481','#ffc6d9'][i%3]))):''));
 }
 const umbrella=(color,open,torn)=>{
  const top=torn?'M-86 21q31-70 75-68 57 2 95 59-33-19-40-8l-11 14-16-30-13 22-22-25-23 27-16-15Z':'M-90 13Q-56-50 0-56q47-2 90 69-49-25-90-12-42-10-90 12Z';
  return l('M-1-51V65q-2 18 13 13','#718b96',6)+(open?p(top,color)+l('M-51 8q18-53 50-64Q31-44 53 5','#9cdcf267',4)+(torn?l('M9-42l26 57m-44-54-23 51','#3e76a4',5):''):p('M-19-54q5-15 17-11l16 19-9 89-11 14Z',color));
 };
 const mouse=()=>e(-21,-37,17,18,'#ffecdb')+e(14,-46,17,18,'#ffecdb')+e(-3,-26,25,24,'#f9d5bd')+
  r(-20,-10,38,40,11,'#72a2d4')+a(4,-29,.6,eye())+e(19,-17,6,5,'#b58a80')+e(-14,28,9,5,'#edc3ac')+e(9,28,9,5,'#edc3ac');
 function know(n){
  const x=n?681:505;return wrap(r(0,0,1000,500,0,'#f5b5b2')+p('M0 375h1000v125H0Z','#f7c4c0')+
   a(x,153,n?1.45:1.9,clouds('dark',true))+a(x-123,198,.99,clouds('dark',true))+a(x+134,219,.93,clouds('dark',true))+
   (n?down(x,177,216,n>=2?32:17,n>=3)+down(x-115,201,180,17,false)+down(x+116,226,165,14,false):'')+
   (n>=3?a(n===4?699:665,365,.8,mouse())+sx('translate(676 332) rotate('+(n===4?27:-22)+') scale(.70)',umbrella('#f8ce6b',true,false)):'')+
   (n===0?'<text x="505" y="350" text-anchor="middle" fill="#9e615f" font-size="148" font-weight="800">雨</text>':''));
 }
 const pine=()=>l('M0 10v-49','#a78667',12)+p('M-43-24-29-50-37-50-20-79-25-79 0-120 26-79 21-79 38-50 30-50 44-24Z','#74b792')+
  p('M-41-25q38 15 84 1l-6-13q-38 10-73-1Z','#508e79');
 const bear=()=>e(0,52,55,12,'#5e865050')+r(-34,-3,75,60,24,'#f0c35b')+r(-22,43,19,21,5,'#5f7387')+r(8,43,19,21,5,'#5f7387')+
  e(-26,-52,17,18,'#b88359')+e(29,-54,15,16,'#c28f64')+e(-1,-29,46,44,'#cba379')+e(24,-9,24,16,'#edd3a9')+e(44,-10,6,6,'#755243')+
  a(8,-38,1.03,eye())+a(29,-39,.8,eye())+l('M3 19q21 13 38 3','#dfb24c',10)+e(39,23,11,9,'#e9cc9d');
 function read(n,shown){
  const k=n+Number(shown);return wrap(r(0,0,1000,500,0,c('sky'))+a(252,86,1.12,cloud())+a(730,74,1.18,cloud())+
   p('M0 300q214-125 466-24 161 51 388-39l146 46v217H0Z','#90c981')+p('M0 371q258-110 538-13 259-64 462-30v172H0Z','#a9ce75')+
   [101,172,239,798,845,948].map((x,i)=>a(x,299+(i%3)*15,i<3?1.3:1,pine())).join('')+
   a(766,246,1,r(-74,-52,142,123,12,'#ffead2')+l('M-81-39q42-94 124-96 42 21 50 103','#de989a',22)+r(-24,17,34,54,14,'#bb8e78')+r(-50,-18,22,21,6,'#9ccdd3')+r(24,-18,22,21,6,'#9ccdd3'))+
   rep(17,i=>a((i*63)%970,403+(i*19)%72,.8,e(0,3,14,7,'#8fb768')+e(-4,-7,7,5,'#fff0bf')+e(2,-7,4,4,'#efca72')))+
   a(476,349,1.3,bear())+sx('translate('+(k?516:444)+' '+(k?293:379)+') rotate('+(k===0?79:k===1?-9:16)+')',umbrella('#58b8ec',k>0,k===3))+
   (k?down(0,36,450,k===1?98:k===2?140:182,k>1):''));
 }
 function prize(n){
  if(n===0)return l('M-42-10h78m-40 23 66-13 24-12M-24 16l-9 12m35-10 4 10m-48 0h60','#8d816d',5)+r(-42,-13,70,37,16,'#477dc7')+e(-11,1,20,10,'#9bdaeb');
  if(n===1)return sx('scale(.6)',bear());
  if(n===2)return e(0,0,31,30,'#f9b9be')+e(-2,15,24,18,'#ef969f')+a(-9,-7,.6,eye())+a(9,-7,.6,eye())+l('M-8 9q9 7 15 0','#b96177',3);
  return r(-37,5,77,18,8,'#65705a')+p('M-44 8l13-27H23L41 6Z','#a8b26b')+r(-13,-31,39,15,6,'#959e59')+l('M4-24l-27-4','#6e7c56',7);
 }
 return {valley,know,read,prize};
})();
