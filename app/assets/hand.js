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
      speaker(59,346,-13)+speaker(925,375,10)+at(500,274,1.05,dancer(pose),'class="hand-dancer"'));
  }
  return {stage,icon,frame,oval,at,rect,outline,eyes};
})();
