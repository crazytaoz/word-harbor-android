/* Original vector redraws of the visible settings and actors in EP16. */
const DownArt=(()=>{
  'use strict';
  const frame=(body,cls='down-picture')=>'<svg class="'+cls+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+body+'</svg>';
  const bean=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
  const eyes=(x,y)=>bean(x-9,y,8,10,'#fff')+bean(x+8,y,8,10,'#fff')+bean(x-6,y,3.5,4,'#443431')+bean(x+10,y,3.5,4,'#443431');
  const at=(x,y,s,body,extra='')=>'<g transform="translate('+x+' '+y+') scale('+s+')" '+extra+'>'+body+'</g>';
  const leaf=(x,y,r=0)=>'<path d="M0 0Q-23 4-21-23Q-1-25 4-9Q-3-7 0 0Z" transform="translate('+x+' '+y+') rotate('+r+')" fill="#73a83c"/>';
  const bug=(pink=false)=>bean(-9,6,21,15,pink?'#ef81b3':'#4399c8')+bean(3,12,17,14,pink?'#f95a91':'#ff9250')+
    '<path d="M2 21l-2 8m12-9 1 8M8-12l-4-7m14 7 3-7" fill="none" stroke="#8c4a34" stroke-width="3" stroke-linecap="round"/>'+
    bean(8,-4,19,16,pink?'#f96e9c':'#ff8a4e')+eyes(10,-6)+bean(12,6,5,3,'#923a31');
  const treat=(type)=>type===0?'<path d="M-15 11 10-12 18 11Z" fill="#ffe9ab" stroke="#c98651" stroke-width="3"/><circle cx="7" cy="3" r="3" fill="#e06151"/><circle cx="2" cy="8" r="2.3" fill="#e06151"/>':type===1?
    '<path d="M-12 0h24l-4 13H-8Z" fill="#b86ce0"/><path d="M-14 0q2-7 7-7q-3-5 3-7q9 0 8 5q9 1 10 9Z" fill="#6bd8f2"/><circle cy="-14" r="4" fill="#fbc856"/>':type===2?
    '<circle r="12" fill="#f38dbe" stroke="#ffe3be" stroke-width="3"/><path d="M-9 3q-3-13 8-12q9 0 7 9q-2 7-7 4q-4-4 1-5" fill="none" stroke="#fff3db" stroke-width="2"/>':
    '<path d="M-12 7q-3-12 4-13q2-7 8-4q6-3 9 5q9 2 5 12Z" fill="#ffd185"/><path d="M-10 8H11" stroke="#e88f53" stroke-width="3"/>';
  const greenVine=(decor=true)=>'<defs><linearGradient id="vineFill" x2="0" y2="1"><stop stop-color="#a7ce46"/><stop offset="1" stop-color="#427d32"/></linearGradient><linearGradient id="vineStem"><stop stop-color="#5c9437"/><stop offset=".55" stop-color="#b5d052"/><stop offset="1" stop-color="#639735"/></linearGradient></defs>'+
    '<path d="M239 105C265 146 320 178 390 130H650" fill="none" stroke="url(#vineFill)" stroke-width="24" stroke-linecap="round"/><path d="M512 140C472 193 545 221 516 264S510 332 521 389" fill="none" stroke="#177f93" stroke-width="23"/><path d="M528 110C550 153 482 155 526 191S493 245 525 278S496 326 521 360L518 405C546 352 534 340 533 314S551 263 534 239S548 200 536 179S562 135 528 110Z" fill="url(#vineStem)"/><path d="M539 238C586 226 578 279 622 265" fill="none" stroke="#238caa" stroke-width="16" stroke-linecap="round"/><path d="M555 235q22-12 29 34m12-11q21-15 20 13" fill="none" stroke="#88ad3c" stroke-width="13" stroke-linecap="round"/>'+
    (decor?[leaf(353,160),leaf(655,124,45),leaf(523,333,95),leaf(507,232,-55),leaf(603,267,140),leaf(458,142,155),leaf(305,148)].join(''):'');
  const cloud=(x,y,s)=>at(x,y,s,'<path d="M-115 10q-8-43 30-51 8-30 42-29 26-29 62-10 44 1 53 41 48 5 49 48Z" fill="#fff" opacity=".88"/>');
  const hill=(x,y,s,c,grass)=>at(x,y,s,'<path d="M-147 20Q-111-92 0-100Q117-88 149 20L160 145H-160Z" fill="'+c+'"/><path d="M-146 22Q-120-83 0-100Q103-93 143 8Q67-22 48-7Q8 28-18 1Q-50-28-72 2Q-105 27-146 22Z" fill="'+grass+'"/>');
  const orangeLeaf=(x,y,s)=>at(x,y,s,'<path d="M0 81Q-49 62-39 42l21 5-17-30q-9-14 7-12 15 6 20 13L-3-4q4-22 12 0l6 23q22-27 29-10 7 14-15 42l23-4q8 17-52 34Z" fill="#f8944b"/><path d="M0 81 9 10M4 60l-27-20m29 6 24-20" fill="none" stroke="#ffc779" stroke-width="3"/>');
  const bird=at(187,276,1,'<path d="M-36 12Q-10-4-7-25q8-16 26-7 12 5 8 16L43-9 25-6Q20 18-30 21Z" fill="#4c82c6"/><path d="M2-5q-20 7-28 18Q0 15 10 2Z" fill="#30599e"/><path d="M24-15l18 5-17 5Z" fill="#eaae4e"/><circle cx="16" cy="-27" r="4" fill="#fff"/><circle cx="17" cy="-27" r="2" fill="#243047"/>');
  const house=at(715,432,1,'<path d="M-49 36q-16-42 12-70 38-32 65 1 23 23 19 69Z" fill="#4a778d"/><path d="M-48-18q-14-15 1-24l4-11q14-9 49-6 31 4 34 18l12 12q-10 15-29 9-18-14-23-1-13 16-27 2-8-8-21 1Z" fill="#83ae43"/><path d="M-9 35v-27q0-13 11-13 12 0 12 13v27Z" fill="#ee9e49"/><circle cx="9" cy="16" r="2" fill="#98582d"/>');
  function hills(){
    return frame(cloud(202,342,1.15)+cloud(440,389,1.05)+cloud(780,321,1.18)+cloud(917,199,.7)+cloud(750,99,.48)+
      hill(151,405,1.06,'#ab9679','#60965b')+hill(837,397,1.2,'#a19783','#62a064')+hill(361,473,.74,'#9abca9','#abc976')+
      bean(520,503,365,81,'#92bb42')+hill(-42,505,1.12,'#597d98','#b2ce73')+hill(925,515,1.2,'#7595ae','#b2ca67')+
      '<path d="M-3 155Q101 118 120-15M707-30q118 154 294 145" fill="none" stroke="#5c9438" stroke-width="32"/>'+
      greenVine()+orangeLeaf(106,298,1)+orangeLeaf(199,358,.85)+orangeLeaf(271,409,.84)+orangeLeaf(899,286,.94)+bird+house+at(674,454,.72,bug()));
  }
  const squirrel=(m)=>'<g class="down-squirrel sq-'+m+'"><path d="M-15 17Q-56 32-60 0Q-61-33-29-38Q-15-38-25-20Q-44 0-16 4Z" fill="#ffc45a"/>'+bean(0,8,18,28,'#ef993d')+bean(5,13,10,19,'#ffd372')+bean(2,-20,20,19,'#ffc05c')+bean(-11,-37,6,9,'#eea047')+bean(15,-35,6,9,'#eea047')+at(2,-22,.66,eyes(0,0))+bean(9,-12,5,3,'#86502c')+'</g>';
  const tree='<path d="M0 188Q20 109-1 19L37 8Q59 76 94 59L224 20 229 27 118 79Q63 94 65 170L75 188Z" fill="#a87945"/><path d="M5 110Q20 146 72 170M90 66q13-17 24 0t23-10t30-9t27-9t30-9M132 62q25 34 10 54t7 41" fill="none" stroke="#639c40" stroke-width="9" stroke-linecap="round"/>'+leaf(20,182,-50)+leaf(54,184,100)+leaf(149,152,-20);
  function recognize(f){
    return frame(bean(655,386,230,26,'#b9bc82')+at(469,201,1.06,tree)+at(725,360,.8,leaf(10,45)+leaf(40,35,45)+leaf(65,50,92))+ 
      (f===0?'<path d="M592 226h155m-81 0v124m3-77 39 24" fill="none" stroke="#687746" stroke-opacity=".66" stroke-width="12" stroke-linecap="round"/>':'')+
      at(f===0?485:f===1?600:f===2?655:722,f===0?202:f===1?226:f===2?287:365,1.12,squirrel(f)));
  }
  const monkey=(kind)=>'<path d="M-13 26q-35 8-44-33" fill="none" stroke="#a65235" stroke-width="3"/>'+bean(0,11,17,21,kind===1?'#854a37':kind===3?'#9f5442':'#68a9c5')+
    '<path d="M-13 26l-3 17m23-18 6 16m-25-29-13 11m37-12 13 11" stroke="#ac5837" stroke-width="7" stroke-linecap="round"/>'+
    bean(-18,-13,8,7,'#bd6638')+bean(18,-13,8,7,'#bd6638')+bean(0,-15,22,23,'#bf6335')+
    '<path d="M-18-13q3-27 21-20 13-2 18 20-6-9-14-7-7 1-7 7-6-10-18 0Z" fill="#b15831"/>'+
    bean(0,-10,16,15,'#f2b080')+at(0,-12,.7,eyes(0,0))+bean(0,-2,5,3,'#8b3a31')+
    (kind===1?[[-14,-33],[0,-36],[13,-32]].map(([x,y])=>bean(x,y,6,5,'#fff6d7')+bean(x,y,2,2,'#efbc5c')).join(''):'');
  function forest(read,success){
    const roots='<path d="M22 0q104 143-20 359H0V0m999 0h-138q-27 142 49 349h89Z" fill="#719454" opacity=".6"/><path d="M-8 352q77-29 142 9 80-39 166 8 214 55 376 14 167-69 324-35v152H0Z" fill="#adca62"/>';
    const worm=at(265,107,1,'<path d="M-36 20q24 28 65-11l-5 25q-34 24-66-1Z" fill="#517c36"/><path d="M-27 16q14 13 27 9 15-6 18-28" fill="none" stroke="#ffc44b" stroke-width="13" stroke-linecap="round"/>'+bean(19,0,8,10,'#ffe481')+bean(21,-3,3,4,'#65482d'));
    return frame(roots+'<path d="M49-10q83 166 14 213q-35 24-28-18m743-185q37 109 109 31" fill="none" stroke="#387f7a" stroke-width="14"/>'+
      greenVine(false)+[leaf(393,115),leaf(487,225),leaf(606,118),leaf(539,290)].join('')+worm+
      [0,1,2].map(i=>at(i<read||i===read&&success?432+i*105:438+i*79,i<read||i===read&&success?408:95,i===0?.86:1,monkey(i))).filter((_,i)=>i<=read).join('')+
      (read===2&&success?at(498,85,1.42,monkey(3)):'')+
      bean(60,473,95,45,'#479596')+bean(951,467,56,58,'#ed9565')+bean(898,438,30,16,'#ffdf9b')+'<path d="M896 445l-9 42" stroke="#f8cf88" stroke-width="8"/>');
  }
  const monster=(color,bell,horn)=>'<path d="M-29-27-33-50Q-12-45-9-30M28-27 35-50Q16-45 11-30" fill="'+horn+'"/><path d="M-4-39C-41-39-52-5-43 24Q-32 49 0 48q32 1 43-24 8-31-18-55Z" fill="'+color+'"/>'+bean(0,24,22,16,bell)+eyes(0,-13)+bean(0,0,11,6,'#99523c')+'<path d="M-30 34l-10 12m67-11 10 12" stroke="'+color+'" stroke-width="10" stroke-linecap="round"/>';
  function juice(correct,round){
    return frame('<path d="M0 348Q500 281 1000 353V500H0Z" fill="#afce6e"/><path d="M0 410Q510 350 1000 413V500H0Z" fill="#8bb958"/>'+
      at(204,241,1.32,'<path d="M-100 13h176q24 0 27 24v53H-99Z" fill="#e88fae"/><path d="M-86 18v-74H43q27 0 32 24l10 49Z" fill="#fff2ce"/><path d="M-75-45H29v50H-75Zm115 8q16 2 22 15L69 4H40Z" fill="#fff9d5"/><path d="M-92 15H73L51-4H-88Z" fill="#f2cd98"/><path d="M-22-35H44L51-20H-28Z" fill="#ee786f"/><path d="m-14-36-4 16m20-16-4 16m21-16-3 16m19-16 0 16" stroke="#fffaf1" stroke-width="5"/>'+bean(-62,91,22,22,'#594b63')+bean(66,91,21,22,'#594b63')+bean(-62,91,9,9,'#dba5a9')+bean(66,91,9,9,'#dba5a9'))+
      '<path d="M487 143V71l-22-27-102 27" fill="none" stroke="#f7abc0" stroke-width="16" stroke-linecap="round"/><path d="M428 182q7-101 83-101t93 102Z" fill="#b3e5e9" stroke="#ffdb99" stroke-width="6"/><path d="M424 168Q515 155 604 168Q627 183 600 194H433Q407 190 424 168Z" fill="#f395ad"/><path d="M441 180h153" stroke="#ffe37e" stroke-width="10" stroke-linecap="round" stroke-dasharray="5 26"/><rect x="434" y="173" width="165" height="148" rx="29" fill="#d4eee8" stroke="#fff1cc" stroke-width="5"/><path d="M441 228q34-10 72 0t79 0v62q-2 24-25 24H463q-22 0-22-22Z" fill="#ffc45d"/><path d="M445 238q32-10 70 0t72 0" fill="none" stroke="#ffda88" stroke-width="4"/><path d="M441 300h150q18 0 18 15v62q0 15-19 15H439q-18 0-18-15v-62q0-15 20-15Z" fill="#ed92ab"/><path d="M443 328h-19q-14 0-14 19" fill="none" stroke="#f9db93" stroke-width="12" stroke-linecap="round"/>'+
      (correct?'<path class="down-stream" d="M410 346q-4 5-6 23" stroke="#ffb337" stroke-width="9" fill="none" stroke-linecap="round"/>':'')+
      at(378,354,1.03,monster('#6aaa4c','#bcd76e','#ec994e')+'<g class="down-cup"><path d="M10 10h23l-5 25H16Z" fill="#f6d78b" stroke="#fff0bf" stroke-width="3"/><path d="M14 20h15l-3 12H18Z" fill="#ff9e49"/></g>',correct?'class="down-drinker sip"':'class="down-drinker"')+
      at(740,345,1.28,'<path d="M-45 2 39-19Q49 23 2 35-30 40-45 2Z" fill="#82b953"/><path d="M-42 0 37-18Q39 16-2 26-31 32-42 0Z" fill="#ed7580"/><path d="M-19 2l2 5m11-8 1 5m12-6 3 4m12-9 3 4" stroke="#714a4f" stroke-width="3"/>')+
      at(820,374,1,bean(0,0,17,19,'#b96391')+bean(-23,9,14,16,'#e27a82')+leaf(3,-16,125))+
      at(43+round*64,48,.62,'<path d="M0 17Q42-13 63-1q-11 18-34 18l-18 13Z" fill="#9b71b2"/><path d="M49 1q2-7 14-9 9 0 10 9l10 3-12 4Z" fill="#b488c8"/>',correct?'class="down-quiz-bird"':''));
  }
  function water(finish=false){
    return frame(bean(506,417,246,24,'#4cae9b')+
      at(194,386,1.13,'<path d="M-65 24q-4-30 22-23-2-22 25-18 12-34 43-22 19 4 24 35 26 4 17 27Z" fill="#3cb3a0"/>'+leaf(-43,-7,-45)+leaf(-31,1,-71)+bean(-15,27,19,14,'#f6d989'))+
      at(787,416,1.06,'<path d="M-48 22q2-46 31-50 42-8 58 50Z" fill="#a79cce"/><circle cx="-15" cy="-27" r="4" fill="#f7d77c"/><circle cx="14" cy="-16" r="4" fill="#f7d77c"/><circle cx="30" cy="9" r="3" fill="#f7d77c"/>')+
      (finish?'<g class="down-final">'+at(202,400,1.78,monster('#f46d63','#ffce79','#ffb97b'))+at(328,421,.91,monster('#7ac056','#b9e285','#b6d77a'))+
        at(658,416,1.23,monster('#7395ee','#c5c8f4','#918ce1'))+at(801,391,1.86,monster('#f5c544','#fff1b9','#8776a9'))+'</g>':''));
  }
  return {hills,recognize,forest,juice,water,treat,bug,at,frame};
})();
