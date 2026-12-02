'use strict';
const MiddleArt=(()=>{
 const sky='<svg class="middle-world" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';
 const cloud='<path d="M-61 8q-8-20 16-28 3-32 40-30 27 1 36 23 25-16 44 6Q97 5 66 18h-105Q-54 18-61 8z" fill="#fffbed"/>';
 const useCloud=(x,y,s)=>'<g opacity=".95" transform="translate('+x+' '+y+') scale('+s+')">'+cloud+'</g>';
 const candy=(x,y,s,color,swirl)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0 10v104" stroke="#f8e6bf" stroke-width="11" stroke-linecap="round"/><circle r="42" fill="'+color+'" stroke="#fff1bc" stroke-width="4"/><path d="M25 21C51-4 9-37-22-21C-52 2-17 37 10 18C36-6-2-29-17-12C-36 8-2 23 10 8C16 1 8-8 0-5" fill="none" stroke="'+swirl+'" stroke-width="5" stroke-linecap="round"/><path d="M-37-19q13-19 25-17 15-7 30 1L36-25l-4 10-13 3-13-7-10 5-11-6-12 8z" fill="#fff3cd"/></g>';
 const bread=(type,face=false)=>{
  if(type==='green')return '<svg viewBox="0 0 112 72" aria-hidden="true"><path d="M13 46q-9-3-7-13 2-7 9-7 14 2 37 0l38-9q14-3 15 9 2 25-30 29-20 5-43 1z" fill="#58944d" stroke="#3b7537" stroke-width="3"/><path d="M17 33q26 0 67-10" fill="none" stroke="#a3d175" stroke-width="4" stroke-linecap="round"/></svg>';
  const jam=type==='purple'?'#9c75cd':type==='orange'?'#f8aa4f':'';
  return '<svg viewBox="0 0 112 72" aria-hidden="true"><path d="M13 18q-8-9 5-11 38-7 75 0 13 3 6 13l-2 34q-1 9-11 9H24q-11 0-11-10z" fill="#e5a450" stroke="#c4823e" stroke-width="3"/><rect x="21" y="13" width="69" height="43" rx="8" fill="#ffe5a0"/><path d="M26 50q27 3 59-4" stroke="#fff0b5" stroke-width="5" fill="none"/>'+
    (jam?'<path d="M13 19q-6-9 5-12 35-8 75 0 12 4 7 11l-7 7-6-4-10 7-11-7-13 5-12-5-13 7-8-5-7 4z" fill="'+jam+'"/>':'')+
    (face?'<circle cx="45" cy="35" r="6" fill="#fffae7"/><circle cx="68" cy="35" r="6" fill="#fffae7"/><circle cx="46" cy="36" r="2.7" fill="#274254"/><circle cx="67" cy="36" r="2.7" fill="#274254"/><path d="M51 46q6 5 12-1" fill="none" stroke="#98614f" stroke-width="2.5"/>':'')+'</svg>';
 };
 const chef='<g class="middle-chef" transform="translate(254 371)"><ellipse cy="114" rx="60" ry="12" fill="#b77c50" opacity=".22"/><path d="M-44 66q-12 9-10 33l23 10 22-4 7-25 7 23 24 6 22-8q-3-25-15-35" fill="#4585a2" stroke="#356787" stroke-width="4"/><path d="M-39 95l-13 8 24 10 19-4m20-5 18 10 23-8-10-12" fill="none" stroke="#fff3d4" stroke-width="5"/><path d="M-42 31Q0 15 42 32l-7 52h-70z" fill="#38999b"/><path d="M-38 41q-27 4-23 27m102-27q25 4 21 24" fill="none" stroke="#8ab858" stroke-width="13" stroke-linecap="round"/><circle cx="-43" cy="-32" r="14" fill="#a2c469"/><circle cx="43" cy="-32" r="14" fill="#a2c469"/><ellipse cy="-5" rx="56" ry="53" fill="#a9cf72"/><path d="M-49-43v-28q-24-18-8-37 14-14 34-4 20-30 46-6 28-4 42 16 11 19-11 38v21q-56-14-103 0z" fill="#fff8e4"/><path d="M-47-51q54-16 99-2" stroke="#e1e9d8" stroke-width="7" stroke-linecap="round" fill="none"/><ellipse cx="-18" cy="-8" rx="13" ry="16" fill="#fffce9"/><ellipse cx="22" cy="-9" rx="13" ry="16" fill="#fffce9"/><circle cx="-18" cy="-6" r="8" fill="#236fa0"/><circle cx="23" cy="-7" r="8" fill="#236fa0"/><circle cx="-21" cy="-9" r="2" fill="#fff"/><circle cx="21" cy="-9" r="2" fill="#fff"/><ellipse cx="-31" cy="13" rx="9" ry="5" fill="#f3a899"/><ellipse cx="36" cy="12" rx="9" ry="5" fill="#f3a899"/><path d="M-21 22q19 30 44-1-24 9-44 1z" fill="#924c58"/><path d="M-17 25q17 8 35-1" fill="none" stroke="#fff3dd" stroke-width="4"/></g>';
 function bakeScene(){
  const oven='<g transform="translate(434 378)"><ellipse cy="91" rx="114" ry="20" fill="#c99353" opacity=".25"/><rect x="-104" y="-58" width="208" height="148" rx="24" fill="#3ba5a2"/><rect x="-99" y="-81" width="199" height="128" rx="31" fill="#ffb5a2" stroke="#ffd398" stroke-width="6"/><rect x="-86" y="-69" width="80" height="100" rx="15" fill="#d26d65"/><rect x="6" y="-69" width="80" height="100" rx="15" fill="#d26d65"/>'+
   [-76,-64,-52,-40,-28,-16,16,28,40,52,64,76].map(x=>'<path d="M'+x+'-60v83" stroke="#fab768" opacity=".9" stroke-width="3" stroke-linecap="round"/>').join('')+'<path d="M-90 64h148" stroke="#35888f" stroke-width="10" stroke-linecap="round" stroke-dasharray="14 8"/><circle cx="71" cy="65" r="11" fill="#d0e7ce" stroke="#537f91" stroke-width="4"/></g>';
  return sky+'<defs><linearGradient id="middle-sky" x2="0" y2="1"><stop stop-color="#6faee3"/><stop offset="1" stop-color="#d8f6f5"/></linearGradient><linearGradient id="middle-dough" x2=".12" y2="1"><stop stop-color="#eab277"/><stop offset="1" stop-color="#ffd898"/></linearGradient></defs>'+
   '<rect width="960" height="540" fill="url(#middle-sky)"/>'+useCloud(207,122,.77)+useCloud(382,87,1.14)+useCloud(606,122,.64)+useCloud(800,71,1.12)+
   '<path d="M-30 293q98-162 177-71 48-84 143-112l58 88 122-55 126 86 103-65 61-87 134 126 66-63v171z" fill="#d2e8f4"/><path d="M-20 262q95-69 171-47l81 29 99-13q87-82 162-4 60-72 137-34 91-25 202 63l153-8v63H-20z" fill="#f7bad9"/><path d="M-20 262q95-69 171-47l81 29 99-13q87-82 162-4 60-72 137-34 91-25 202 63" fill="none" stroke="#fff2d6" stroke-width="16"/>'+
   '<path d="M-10 304q220-43 397-26 240 19 593-18v300H-10z" fill="url(#middle-dough)"/><path d="M-20 465q186-56 239-101m60 182q98-81 167-89m167 69q53-80 95-114m-18 126q108-70 171-72" fill="none" stroke="#e1a367" stroke-width="13" stroke-linecap="round" opacity=".34"/>'+
   '<g fill="#e8aa5e" stroke="#dda15b" stroke-width="2"><path d="M-1 283q27-75 63-65 38-29 86 24l0 51z"/><path d="M379 246q27-56 51-52 16-44 65-10 37-1 82 56z"/><path d="M470 264q49-68 86-47 34-2 78 46z"/></g><path d="M22 273l18-36m30 43 14-51m361 3 12-40m20 43 13-38m43 52 16-26m28 27 14-17" stroke="#f5c27b" stroke-width="7" opacity=".7" stroke-linecap="round"/>'+
   candy(785,241,.83,'#78ca9a','#e9f4b7')+candy(880,211,1.31,'#e97770','#ffb49a')+chef+oven+'</svg>';
 }
 function bake(){
  return '<section id="middle-bake" aria-label="在吐司中间穿木签">'+bakeScene()+
   '<output class="middle-bake-clock" aria-label="剩余时间"></output><output class="middle-bake-score" aria-label="串好的吐司"></output>'+
   '<div class="middle-toast-field" aria-hidden="true"></div><div class="middle-toast-caught" aria-hidden="true"></div>'+
   '<button class="middle-skewer" data-middle-skewer aria-label="点木签，穿过吐司中间"><i></i><span>☝</span></button>'+
   '<div class="middle-bake-result" hidden></div><p class="middle-bake-hint" role="status">吐司经过木签正上方时，点木签。</p></section>';
 }
 const eyes=(x,y)=>'<g transform="translate('+x+' '+y+')"><circle cx="-8" r="6" fill="#fffbed"/><circle cx="8" r="6" fill="#fffbed"/><circle cx="-7" cy="1" r="2.4" fill="#24334d"/><circle cx="9" cy="1" r="2.4" fill="#24334d"/><path d="M-5 9q6 5 10 0" fill="none" stroke="#674a5f" stroke-width="2"/></g>';
 const doughnut='<circle r="31" fill="#fcb7b3"/><circle r="11" fill="#e1f7e9"/><path d="M-20 1q-10-19 6-24 19-9 30 3m-31 31 4 5m23-1 6-7" stroke="#f08e9f" stroke-width="6" fill="none" stroke-linecap="round"/>'+eyes(1,-12);
 const cake='<path d="M-24-2h49l-6 39h-38z" fill="#83bad8"/><path d="M-15 3l3 28M0 4v26m15-27-3 27" stroke="#e1f8f2" stroke-width="3"/><path d="M-30-4q-3-18 17-22 15-22 29-8 15 1 17 20 9 23-63 10z" fill="#ecaa60"/>'+eyes(1,-18);
 const croissant='<path d="M-42 9q1-19 19-22 16-18 42-8 27 4 27 25-18 18-56 17z" fill="#efaa55"/><path d="M-20-10l11 22m15-30 9 30m11-25 8 19" fill="none" stroke="#f8d180" stroke-width="5"/>'+eyes(1,-5);
 const g=(asset,x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+asset+'</g>';
 function know(step){
  const gathered=step===2, side=step===3, jam=step>=4;
  const wire=gathered?'<path d="M608 148v195" stroke="#d69455" stroke-width="8" stroke-linecap="round"/>':'';
  return sky+'<rect width="960" height="540" fill="#b4eaf0"/><ellipse cx="695" cy="461" rx="440" ry="116" fill="#d0f1eb"/><g opacity=".8" fill="#fff6d8"><ellipse cx="584" cy="426" rx="161" ry="13"/><ellipse cx="742" cy="421" rx="129" ry="10"/></g>'+wire+
   g(doughnut,gathered?608:side?599:536,gathered?173:side?356:194,.95)+
   g(cake,gathered?608:779,gathered?360:361,.88)+g(croissant,gathered?658:663,gathered?350:side?358:282,1.08)+
   (gathered||side?'<g transform="translate(816 310)"><rect x="-55" y="-62" width="104" height="129" rx="26" fill="#b598da"/><rect x="-37" y="-99" width="68" height="60" rx="16" fill="#acdfdf"/><path d="M-58-34h111" stroke="#e8add5" stroke-width="17"/><path d="M-33 10h63v27h-63z" fill="#f8d17d"/>'+eyes(-4,-15)+'</g>':'')+
   (jam?'<g fill="#e592a2"><circle cx="650" cy="260" r="5"/><circle cx="668" cy="279" r="6"/><circle cx="681" cy="263" r="5"/></g>':'')+
   '</svg><div class="middle-know-toast" aria-hidden="true">'+bread(jam?'orange':'plain',true)+'</div>';
 }
 const tree='<path d="M-5 14h10v45H-5z" fill="#b8835a"/><path d="M-28 15q-4-38 15-47 4-23 20-21 17 9 17 31 19 39-2 53-32 19-50-16z" fill="#69bd83"/><path d="M-13 12q-13-20 2-36" fill="none" stroke="#91d394" stroke-width="6" stroke-linecap="round"/>';
 function read(which,success){
  const idx=Math.max(0,Math.min(2,which)), done=idx===2&&success;
  const top=done?'#ffed9c':['#d0e69f','#ffc1d9','#f6a0c4'][idx], edge=['#df8a69','#eaa169','#a782c2'][idx];
  const camp='<ellipse cx="387" cy="327" rx="67" ry="48" fill="#9bdce5" stroke="#c6f4ea" stroke-width="6"/><ellipse cx="375" cy="341" rx="18" ry="8" fill="#6ec7a3"/><path d="M590 317l52-74 47 74z" fill="#ffb169"/><path d="M610 317l32-74 13 74z" fill="#ffda91"/>'+g(tree,338,254,1.1)+g(tree,654,350,1.28);
  const tea='<path d="M355 230q-33-14-35 11t35 16m93-23 25-11" fill="none" stroke="#e8b968" stroke-width="14" stroke-linecap="round"/><ellipse cx="404" cy="245" rx="56" ry="40" fill="#fbe39a"/><path d="M355 249q48 27 97-1m-76-43h54" stroke="#98c284" stroke-width="8" fill="none" stroke-dasharray="7 5"/>'+g(doughnut,371,315,1.02)+g(croissant,618,315,1.08)+'<ellipse cx="624" cy="229" rx="42" ry="21" fill="#fff8d8"/><ellipse cx="624" cy="222" rx="31" ry="11" fill="#e5a56d"/>';
  const treasure='<g transform="translate(621 274)"><path d="M-54-12q0-34 34-34h41q34 0 34 35v51H-54z" fill="#bd714f" stroke="#f4cb70" stroke-width="9"/><path d="M-54-7H55" stroke="#ffd679" stroke-width="10"/><path d="M0-23 9-9 26-7 14 6 16 24 0 15-16 24-14 6-26-7-9-9z" fill="#ffe392"/><circle r="7" fill="#704a54"/></g>'+
   [349,387,429,653,677].map((x,i)=>'<g transform="translate('+x+' '+(251+((i*37)%77))+')"><ellipse rx="23" ry="8" fill="#d8944d"/><ellipse cy="-6" rx="23" ry="8" fill="#ffdf72" stroke="#f2bc62" stroke-width="2"/><path d="m0-12 3 4 5 1-4 3v3L0-3l-4 2v-3l-4-3 5-1z" fill="#ecaa58"/></g>').join('');
  const end='<ellipse cx="487" cy="251" rx="108" ry="65" fill="#b4d663"/><path d="M460 247q3-26 27-26t27 26q0 26-27 26t-27-26zm4-29-12-19 19 7m34 12 12-19-19 7" fill="#68d5e0"/>'+eyes(487,239)+'<path d="M487 289l11 20 22 3-16 16 4 22-21-10-20 10 4-22-17-16 22-3z" fill="#ffda71" stroke="#fff1ae" stroke-width="3"/>';
  return sky+'<rect width="960" height="540" fill="#349fd3"/>'+useCloud(115,151,1.44)+useCloud(829,210,1.68)+useCloud(193,430,1.02)+
   '<path d="M299 277h367v99q0 28-23 39H323q-24-11-24-39z" fill="'+edge+'"/><rect x="299" y="188" width="367" height="203" rx="27" fill="'+top+'"/><path d="M448 0h73v540h-73z" fill="#e5e9d8"/><path d="M449 0v540m72 0V0" fill="none" stroke="#a9c2ba" stroke-width="3"/><path d="M474 14l15 3m-9 27-13 7m18 54 15 4m-22 39-15 8m25 267 10 5m-19 30-12 8" stroke="#fafff0" stroke-width="8" stroke-linecap="round"/>'+
   (done?end:[camp,tea,treasure][idx])+'<g transform="translate(484 337)"><ellipse cy="28" rx="26" ry="7" fill="#5c6e71" opacity=".23"/><path d="M-21-24l8-21 11 14 16-14 9 21 5 37-11 13-13-8-7 8-14-4-10-18z" fill="#f9cb72"/><ellipse cy="-14" rx="24" ry="19" fill="#ffe0a2"/>'+eyes(0,-17)+
   '<path d="M-20-4q21 13 44 0M-16 3l-10 23" stroke="#eaa9b4" stroke-width="10" stroke-linecap="round"/><path d="M-17 1l8 3m8 2 7 0m8-1 7-2m-43 12 7 4" stroke="#fff1d2" stroke-width="5"/></g></svg>';
 }
 function robot(kind,x,y){
  const body=['<path d="M-32-37h64l9 52H-41z" fill="#da7476"/><path d="M-36 4q-21 10-35-36m107 35q21 11 35-36" fill="none" stroke="#eb8081" stroke-width="16" stroke-linecap="round"/><path d="M-17-40l9-15 8 15 8-15 10 15" fill="#ffe19c"/>',
   '<rect x="-36" y="-45" width="72" height="65" rx="13" fill="#c4eee5"/><path d="M-7-34v48" stroke="#81cc9b" stroke-width="12"/><path d="M-39-5l-20 15m98-15 20 15" stroke="#a4d6c3" stroke-width="12" stroke-linecap="round"/>',
   '<ellipse cy="-15" rx="37" ry="36" fill="#f1b1cf"/><path d="M0-47l-28-15-6 17 34 5 31-4-5-16z" fill="#e983ad"/><path d="M-32-5l-17 17m81-17 17 17" stroke="#e58eb5" stroke-width="12" stroke-linecap="round"/>'][kind];
  return '<g transform="translate('+x+' '+y+')"><g class="middle-hover">'+body+'<rect x="-21" y="-30" width="42" height="24" rx="7" fill="#31516c"/><circle cx="-8" cy="-19" r="3" fill="#b6f3eb"/><circle cx="8" cy="-19" r="3" fill="#b6f3eb"/><path d="M-13 20l-5 14m31-14 4 14" stroke="#79dcea" stroke-width="7" stroke-linecap="round"/></g></g>';
 }
 function quiz(i,correct,done){
  const robots=[0,1,2].slice(0,Math.min(3,i+(correct?1:0)));
  const panel='<rect x="622" y="105" width="282" height="194" rx="24" fill="#31527d" stroke="#83a6da" stroke-width="10"/><rect x="645" y="127" width="236" height="121" rx="8" fill="#294567"/><path d="M656 157h211m-211 29h211m-211 30h211" stroke="#5785a7" stroke-width="4"/><g fill="#f1c97a"><circle cx="664" cy="269" r="8"/><circle cx="692" cy="269" r="8"/><rect x="754" y="260" width="84" height="18" rx="6"/></g>';
  return sky+'<rect width="960" height="540" fill="#344b72"/><rect x="-22" y="50" width="587" height="283" rx="52" fill="#71cbe6" stroke="#9bb6d7" stroke-width="17"/>'+useCloud(335,184,1.1)+useCloud(180,237,1.25)+
   '<path d="M-40 463 960 301v239H-40z" fill="#587db2"/><path d="M0 462 960 335m-770 205 770-152" stroke="#a8c9ea" stroke-width="5" opacity=".45"/>'+
   '<ellipse cx="186" cy="429" rx="156" ry="45" fill="#324d78"/><path d="M64 159h240v214H64z" fill="#e6ab60"/><rect x="128" y="158" width="135" height="209" rx="24" fill="'+(correct?'#454e7b':'#ffce84')+'" stroke="#5374a3" stroke-width="9"/><path d="M51 166q23-40 260-23l21 54H37z" fill="#edb86a"/><path d="M67 350h237l-8 58H74z" fill="#e8ad61"/><path d="M141 249h111" stroke="#7195c4" stroke-width="7"/>'+
   panel+robots.map((k)=>robot(k,done?354+80*k:386+114*k,done?215:350-(k%2)*18)).join('')+'</svg>';
 }
 function write(){
  return sky+'<rect width="960" height="540" fill="#b4a1ea"/><ellipse cx="484" cy="458" rx="432" ry="99" fill="#bba9e9"/><path d="M150 360q15 42 0 70h-45q-15-21 0-48v-22zM823 367q15 31 0 63h-48q-7-22 5-63z" fill="#7fa7d7"/><path d="M140 429q1-44-13-53m679 54q-7-45 19-66" stroke="#f2eb9b" stroke-width="5" fill="none"/><circle cx="129" cy="375" r="16" fill="#fff2b1"/><circle cx="129" cy="375" r="7" fill="#e79d94"/></svg>';
 }
 return Object.freeze({bread,bake,bakeScene,know,read,quiz,write});
})();
if(typeof module==='object')module.exports={MiddleArt};
