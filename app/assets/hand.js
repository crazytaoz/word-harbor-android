/* Layered SVG drawings for the settings visible in EP17. */
const HandArt=(()=>{
  'use strict';
  const frame=(body,cls='hand-picture')=>'<svg class="'+cls+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+body+'</svg>';
  const oval=(x,y,rx,ry,c,extra='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" '+extra+'/>';
  const at=(x,y,s,body,extra='')=>'<g transform="translate('+x+' '+y+') scale('+s+')" '+extra+'>'+body+'</g>';
  const rect=(x,y,w,h,r,c,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" '+extra+'/>';
  const outline=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
  const eyes=()=>oval(-9,0,7,9,'#fff')+oval(10,0,7,9,'#fff')+oval(-8,0,3.5,4.7,'#493336')+oval(11,0,3.5,4.7,'#493336');
  const badge=()=>'<text x="0" y="10" text-anchor="middle" font-size="39" font-family="serif" font-weight="900" fill="#ffdc63">手</text>';
  const digitShapes={
    palm:'M-22 18q-13-11-19-20-4-7 2-11 7-1 17 9l-7-24q-1-10 6-11 7-1 10 8l6 17-1-30q0-10 8-10 8 0 9 10l1 28 7-24q4-10 11-6 6 3 3 13l-7 25 12-14q7-8 14-2 4 5-1 12l-13 19Q20 32 15 35v10h-31V32Z',
    victory:'M-21 15q-13-7-16-16-4-11 4-13 8-3 17 9l-9-35q-3-11 5-13 9 0 13 10l8 27 6-40q1-10 10-9 8 1 7 13l-4 35q19-1 18 15 0 22-18 33v14h-31V31Z',
    fist:'M-19 25q-20-14-19-31-3-8 4-11-2-12 9-14 6 0 10 4 2-14 15-13 9 1 12 9 12-8 18 3 10-3 13 9 3 26-10 39-9 9-13 15v10h-31V32Z'
  };
  function digit(key,color='#ffcf42'){
    if(key==='character')return badge();
    const d=digitShapes[key]||digitShapes.palm;
    return '<path d="'+d+'" fill="'+color+'" stroke="#e5a23a" stroke-width="2.7" stroke-linejoin="round"/>'+
      (key==='fist'?outline('M-24-17q5 5 4 12m10-18q6 5 3 13M5-27q5 4 2 15m13-14q6 4 4 10M-24 4q11-10 25-1', '#e8a23a',3):outline('M-15 11q7 2 12 12m26-8q-11-2-16 5','#e7aa3c',3.5));
  }
  function icon(key){return '<svg class="hand-icon" viewBox="-55 -65 110 112" aria-hidden="true">'+at(0,key==='character'?-8:0,key==='character'?2:1,digit(key))+'</svg>';}
  const star=(x,y,s)=>at(x,y,s,'<path d="M0-21 6-8 21-7 10 4 12 19 0 12-14 19-12 4-22-7-6-8Z" fill="#fc86b3" stroke="#ee4c97" stroke-width="3"/>');
  const speaker=(x,y,r)=>'<g transform="translate('+x+' '+y+') rotate('+r+')">'+rect(-48,-72,96,153,18,'#8b559f')+
    rect(-44,-69,74,145,12,'#754b91')+oval(-8,-25,27,34,'#533d73')+oval(-8,-25,18,23,'#402b64')+oval(-8,-25,11,14,'#876fa0')+
    oval(-8,42,26,27,'#533d73')+oval(-8,42,18,18,'#70508c')+'</g>';
  function dancer(pose){
    const lifted=!!pose, gl=pose==='character'?'palm':pose||'palm';
    const skin='#ffd345';
    const arm=side=>{
      const x=side*60;
      const path=lifted?'M'+x+' 35q'+(side*40)+'-10 '+(side*51)+'-51':'M'+x+' 35q'+(side*31)+' 8 '+(side*40)+' 48';
      return outline(path,'#e3a739',16)+outline(path,skin,11)+
        at(side*(lifted?114:107),lifted?-33:100,.83,digit(gl), 'class="hand-glove '+(side<0?'left':'right')+'"');
    };
    return oval(0,122,98,15,'#d876aa')+oval(-27,98,17,32,skin)+oval(27,98,17,32,skin)+
      arm(-1)+arm(1)+oval(0,54,72,54,'#ffba37')+
      '<path d="M-74 20q7-36 26-37H46q33 8 31 39l-12 51q-13 10-43-2L4 61l-21 12q-38 10-51-4Z" fill="#269d9c"/>'+
      '<path d="M-64 14q6-30 19-30h98q16 5 24 33l-9 46q-16 9-45-6L4 50l-28 8q-33 12-44-2Z" fill="#36b6af"/>'+
      oval(-10,37,4,5,'#176f76')+oval(-10,51,4,5,'#176f76')+at(22,41,.78,badge())+
      '<path d="M-55-40q-25 17-28 41 4 20 28 21 27 2 55-7 24 11 55 7 28-2 31-24-5-20-33-39Z" fill="#8edee8"/>'+
      oval(0,-36,61,51,skin)+
      '<path d="M-48-73q-6-21 19-28 34-10 56 9 21 8 39-8-1 40-38 48-30 5-44-10-18-13-32-11Z" fill="#f57546"/>'+
      '<path d="M-55-59q16-9 40-4 13 2 15 9 4-7 15-8 29-4 42 5-2 35-27 34-19 0-27-19H-4q-8 19-25 19-24-1-26-36Z" fill="#16415b" stroke="#58c2e2" stroke-width="7"/>'+
      outline('M-35-10q38 13 70 0','#dd8137',5);
  }
  function stage(pose){
    const lamps=[[158,106],[210,185],[243,258],[842,104],[781,188],[751,258],[50,18],[951,18]];
    return frame('<defs><linearGradient id="hand-disco" x2="0" y2="1"><stop stop-color="#321847"/><stop offset="1" stop-color="#6e379b"/></linearGradient><linearGradient id="hand-stagefloor" x2="0" y2="1"><stop stop-color="#ffd08a"/><stop offset=".26" stop-color="#fb9cbc"/><stop offset="1" stop-color="#ff9fcb"/></linearGradient></defs>'+
      rect(0,0,1000,500,0,'url(#hand-disco)')+
      '<path d="M0 2Q239 101 290 444H0Zm1000 0Q761 101 710 444h290Z" fill="#a162de"/>'+
      '<path d="M-8 62Q188 157 223 446m785-384Q812 157 777 446" fill="none" stroke="#7c50bf" stroke-width="49"/>'+
      '<path d="M0 0q110 47 234 10 128 52 270-1 142 47 254-3 122 45 242-6Z" fill="#a84183"/>'+
      '<path d="M284 0 505 414 622 433 329 0ZM712 0 504 408l-151 28L665 0Z" fill="#f6b2ef" opacity=".12"/>'+
      oval(741,79,61,61,'#5d306e','class="hand-disco-ball"')+
      [[721,40],[755,40],[701,66],[735,65],[769,67],[709,94],[745,92],[776,94],[729,116],[757,114]].map(([x,y])=>oval(x,y,5.6,5.6,'#e875d6')).join('')+
      lamps.map(([x,y])=>star(x,y,1)).join('')+
      [[5,128],[96,191],[141,267],[994,120],[902,181],[864,274]].map(([x,y])=>oval(x,y,19,19,'#dcacfe')).join('')+
      '<path d="M0 359q208-61 506-56 290 0 494 58v139H0Z" fill="url(#hand-stagefloor)"/>'+
      '<path d="M172 437 391 406l113-66 104 65 234 35-191 27-50 33H403l-46-37Z" fill="#ffd1bc"/>'+
      speaker(59,346,-13)+speaker(925,375,10)+at(500,274,1.05,'<g class="hand-dancer">'+dancer(pose)+'</g>'));
  }
  function know(phase){
    const blue='<defs><linearGradient id="hand-know" x2="0" y2="1"><stop stop-color="#8bdbea"/><stop offset="1" stop-color="#d1f6f7"/></linearGradient></defs>'+rect(0,0,1000,500,0,'url(#hand-know)');
    if(!phase)return frame(blue+at(505,279,3.1,rect(-19,18,39,66,12,'#eeaa8b')+digit('palm','#ffccad')+
      '<text x="-3" y="26" text-anchor="middle" font-size="86" font-family="serif" font-weight="900" fill="#385d62">手</text>'));
    const rabbit=(raised)=>oval(0,19,27,32,'#f6737c')+
      '<path d="M-16-9q-7-20-7-31-1-12 8-10 9 1 14 31M9-13q-1-22 6-34 7-13 14-4 5 10-7 37" fill="#f87e89"/>'+
      oval(0,0,34,28,'#f6707d')+at(0,-4,.82,eyes())+oval(0,7,7,3.6,'#9d4053')+
      outline(raised?'M-20 29q-25-23-17-37m57 37q23-20 17-37':'M-21 29q15 14 24 12m16-13q-3 18-15 21','#f4878f',11);
    const girl=(wave)=>'<path d="M-28 10q-9-47 16-59 20-9 39 3 15 13 11 62Z" fill="#694338"/>'+
      '<path d="M-27 39q4-21 26-21 31 0 38 23l3 23h-73Z" fill="#75b2cf"/>'+
      outline(wave?'M18 30q24 2 27-24v-15':'M18 33q14 10 5 23','#f7bd99',9)+
      oval(0,-8,29,31,'#ffcfaa')+at(0,-4,.9,eyes())+oval(-17,7,5,3,'#f0a695')+oval(18,7,5,3,'#f0a695')+
      outline('M-4 8q4 4 8-1','#a96252',2.4)+
      '<path d="M-29-10q-7-37 21-42 37-6 37 37-7-3-9-22-5 18-10 19-5-7-5-17-6 18-13 17-4-7-5-14-5 16-16 22Z" fill="#8b5541"/>'+
      '<path d="M22-32q-2-16 10-15l4 13 12-6 5 10-14 4-9 11Z" fill="#559dc4"/>';
    const wash=phase>=2;
    return frame(blue+at(602,254,1.17,rabbit(phase===1))+at(694,240,1.16,'<g class="'+(phase===1?'hand-girl-wave':'')+'">'+girl(phase===1)+'</g>')+
      (wash?at(646,323,1.18,'<path d="M-98-1q0 43 38 46H69q31-4 31-46Z" fill="#e4a3ca"/>'+oval(0,0,100,25,'#fff5f6')+
        oval(0,0,62,18,'#d398c2')+outline('M10 15v-53q-9-21-22-11l-5 13','#a3b6bf',8)+
        (phase===2?'<g class="hand-tap-water">'+outline('M-17-34v39','#c5fbff',7)+'<circle cx="-17" cy="9" r="8" fill="#f7fdff" opacity=".64"/><circle cx="-29" cy="3" r="4" fill="#ddfdff"/></g>':'')+
        oval(63,-19,22,14,'#efa74d')+oval(63,-24,24,9,'#ffd259')+
        '<path d="M55-25v-14l5 4 5-3v12m8-2 7-12 7 10-9 6Z" fill="#f7a441"/>'):''));
  }
  function lab(turn,success){
    const tube=outline('M-12 65H239v58H386M1000 95H761v74H664M746 0v62h-62','#5b7770',13)+
      outline('M-12 61H239v58H386M1000 91H761v74H664M746 0v58h-62','#a5b1a4',7);
    const tiles=Array.from({length:9},(_,i)=>outline('M'+(i*127)+' 0v311','#789a81',1)).join('')+
      [58,116,175,236,297].map(y=>outline('M0 '+y+'h1000','#80a28a',1)).join('');
    const consoles=(color,positive)=>{
      const display=positive?outline('M-22 9l13 14 27-30','#58d99b',9):outline('M-30 18h13L-9 1h14m-34-14h42l9 12m-46 32H6v-12h15','#719e9a',2);
      return '<path d="M-75 75q1-21 12-27V-66q4-24 30-27h75q28 1 32 27l5 133q-8 19-31 18H-49Z" fill="'+color+'"/>'+
        rect(-54,-71,110,106,25,'#dfe7f8')+rect(-42,-57,85,85,16,'#476967')+display+
        '<path d="M-62 44H52l28 30q-4 17-21 17H-55q-21 0-22-14Z" fill="#c6d6eb"/>'+rect(-41,48,56,11,3,'#fff6e8')+
        outline('M38 65v-21','#959cab',6)+oval(38,44,9,8,'#e48153');
    };
    const chalk='<path d="M-112-41q24-20 42 0v39h-42Zm-10 43h62v55h-62Zm2 57v16m51-16v15m-21-100q10-5 14 7-8 12-15 0Zm82-20h121v116H-8Z" fill="none" stroke="#d2e2c9" stroke-width="2" stroke-dasharray="4 3"/>'+
      '<text x="50" y="41" text-anchor="middle" fill="#dcebec" opacity=".78" font-family="serif" font-size="71">手</text>';
    const claw=' <path d="M-25 14h45l6-37-18 3-3 17H-7l-5-20-18 3Z" fill="#f3ad38"/>'+
      rect(-30,8,59,12,4,'#ffc75d')+rect(-24,27,47,9,4,'#ffcb68')+oval(0,24,7,7,'#f2e5c9')+oval(0,24,3,3,'#806b60');
    const arm=(x,lift)=>at(x,lift?257:309,1,oval(0,0,20,20,'#d9d5bb')+oval(0,0,8,8,'#87786c')+outline('M0 13l0 30','#614c4f',12)+
      at(0,56,1,claw,'class="hand-claw"'));
    const robot=at(498,286,1.04,'<path d="M-33 46v62m63-62v62" stroke="#685b52" stroke-width="21"/>'+
      oval(-33,101,23,10,'#ffb54a')+oval(29,101,23,10,'#ffb54a')+
      rect(-64,-59,124,140,52,'#ed9c36')+rect(-52,-56,100,128,45,'#ffc55a')+
      rect(-35,-25,72,80,24,'#fff0d0')+'<text x="0" y="31" text-anchor="middle" font-family="serif" font-size="44" fill="#eb873a" font-weight="900">手</text>'+
      outline('M0-125q-9-23 12-34 12 7 0 16','#d88343',7)+rect(-49,-120,100,98,40,'#ffbb49')+
      oval(0,-74,26,27,'#da8c3f')+oval(0,-74,22,23,'#fff4df')+oval(0,-74,10,10,'#55474c'));
    const connectors=outline('M454 293l-46 1m137 12 42-3','#6f5f51',13);
    return frame(rect(0,0,1000,500,0,'#99af84')+tiles+tube+
      '<path d="M0 314q464-55 1000 0v186H0Z" fill="#b292c8"/>'+
      [345,382,429,476,520,573,630].map(x=>outline('M'+x+' 321 '+(x*1.8-400)+' 500','#a17cb6',1.4)).join('')+
      at(510,129,1,rect(-180,-119,355,237,15,'#cadfee')+rect(-163,-98,319,201,10,'#476b63')+chalk)+
      at(140,242,1.15,consoles('#76b4b2',success))+at(859,240,1.12,consoles('#b4cce4',success))+
      oval(503,426,138,28,'#cf9861')+oval(503,419,129,19,'#ffbb67')+oval(503,418,85,16,'#cbdff0')+
      rect(624,353,60,24,7,'#9baacb')+oval(645,353,12,5,'#f7a44d')+oval(713,433,28,15,'#a7b7d2')+oval(713,430,8,6,'#ea9949')+
      connectors+robot+
      (turn===0?at(success?367:281,success?350:392,1,claw,'class="hand-loose-claw"'):arm(412,success))+
      arm(582,success&&turn>0));
  }
  function paper(){
    return frame('<defs><linearGradient id="hand-paper" x2="0" y2="1"><stop stop-color="#f3adae"/><stop offset="1" stop-color="#fcd0bc"/></linearGradient></defs>'+
      rect(0,0,1000,500,0,'url(#hand-paper)')+oval(492,462,422,28,'#d68588','opacity=".21"')+
      '<path d="M0 409q87-42 152-12 75 18 159 20l-19 83H0Zm1000-19q-59-6-129 25-31 14-109 12l27 73h211Z" fill="#f49c95"/>'+
      '<path d="M75 462q-54-30-50-64 37 29 50 64-12-62 2-72 18 28 0 72 37-49 61-39-19 37-55 41Z" fill="#ca647f"/>'+
      oval(191,442,43,26,'#7596bb')+oval(185,433,29,14,'#9ad4df')+oval(850,454,58,27,'#80af84')+oval(856,441,42,17,'#a1c591')+
      [823,843,872,884].map((x,i)=>oval(x,439+(i%2)*12,4+i,5,'#63a9c0')).join(''));
  }
  return {stage,icon,know,lab,paper};
})();
