'use strict';
// Hand-drawn local SVGs. No source footage or stills are bundled.
const MoonArt=(()=>{
  const {p,r,e,a,l,rep}=TwoArt;
  const star=(s,k='#ffd86b')=>'<path d="M0-19l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1Z" fill="'+k+'" transform="scale('+s+')"/>';
  const svg=(cls,body)=>'<div aria-hidden="true" class="moon-frame"><svg class="'+cls+'" viewBox="0 0 1000 562" preserveAspectRatio="xMidYMid slice">'+body+'</svg></div>';
  const moonlight='<defs><radialGradient id="moon-sphere" cx=".28" cy=".2" r=".75"><stop stop-color="#fff5a2"/><stop offset="1" stop-color="#eeb649"/></radialGradient><radialGradient id="moon-sky" cx=".21" cy=".18" r=".98"><stop stop-color="#3397c3"/><stop offset=".43" stop-color="#5258a9"/><stop offset="1" stop-color="#292e74"/></radialGradient><radialGradient id="moon-planet" cx=".25" cy=".08" r=".8"><stop stop-color="#9fddcb"/><stop offset="1" stop-color="#327e9e"/></radialGradient></defs>';
  function sky(){
    return moonlight+r(0,0,1000,562,0,'url(#moon-sky)')+
      e(293,208,391,79,'#8650b646')+e(464,375,449,70,'#9b57ce31')+
      rep(127,i=>e((i*167+31)%1000,(i*139+18)%558,1+i%3*.55,i%5===0?2.9:1.55,
        ['#fff0ae9e','#bcddf194','#dd87e364','#a8f3aec0','#ffd87d70'][i%5]));
  }
  function planet(x,y,k){
    return a(x,y,k,e(0,0,105,106,'url(#moon-planet)')+
      p('M-97-23q35-50 67-36l37 28 33-15 35 17 20-8Q57-103-3-105-81-99-97-23Z','#b5d877')+
      p('M-102 21l38-14 40 14 13 30-28 33-17 8q-40-26-46-71Z','#88c06f')+
      p('M35 2l38-16 29 18q-2 42-39 74l-31-13-8-28Z','#9ed37a'));
  }
  function face(glyph){
    return e(0,0,41,41,'url(#moon-sphere)')+e(9,-15,14,10,'#f9d66d')+
      e(-12,10,9,10,'#f8ecaa')+e(-20,-14,10,12,'#fff5cf')+e(-25,-15,4,6,'#745352')+
      l('M-29 1q8 6 13-2','#ad7644',2.8)+(glyph?'<text x="12" y="13" fill="#c68443" text-anchor="middle" font-size="32" font-weight="800">月</text>':'');
  }
  const disk=(kind)=>kind===1?p('M13-36q-53 14-50 46 3 43 56 33-29-8-33-31-5-21 27-48Z','#fbd46b'):
    kind===2?p('M-1-36A36 36 0 0 1-1 36Z','#fbd46b'):e(0,0,35,35,'url(#moon-sphere)');
  function pod(kind){
    return l('M-26 24l-10 35m65-35 7 34','#f6dc75',8)+
      r(-41,-39,84,71,17,'#d58b54')+r(-33,-33,66,55,14,'#80b8b2')+
      r(-43,21,86,20,7,'#e1a262')+rep(4,i=>e(-27+i*18,31,2,2,'#ffdea4'))+
      a(0,-6,.62,disk(kind));
  }
  function intro(){
    return svg('moon-intro',r(0,0,1000,562,0,'#91dce7')+ovalShadow()+
      r(365,214,287,223,26,'#e3ce93')+r(375,204,274,218,23,'#ffeeb4')+
      '<rect x="400" y="229" width="224" height="170" rx="14" fill="none" stroke="#dac888" stroke-dasharray="6 7"/>'+
      '<text x="512" y="361" text-anchor="middle" fill="#534737" font-size="149" font-weight="800">月</text>')+
      Art.mascot('dog','soil-intro-dog');
  }
  function ovalShadow(){return e(503,444,145,22,'#60aabc6b');}
  const trackD='M110 439Q291 176 497 238Q701 213 877 447';
  function rail(state){
    const loc=MoonRoute.path[state.step];
    const end=state.finished;
    const from=MoonRoute.path[Math.max(0,state.step-1)];
    const moveStyle='style="--moon-dx:'+(from[0]-loc[0])+'px;--moon-dy:'+(from[1]-loc[1])+'px"';
    const pods=[[267,371,1],[438,307,2],[650,313,0],[779,378,0]];
    const extras='<g class="moon-stars">'+[[190,221],[236,190],[412,141],[474,122],[621,162],[685,192],[771,249]].filter((_,j)=>j<Math.max(1,8-state.step)).map(([x,y],j)=>a(x,y,.76,star(1,j%2?'#ffeb91':'#ffe184'))).join('')+'</g>';
    const wing=(x,y,flip)=>'<g transform="translate('+x+' '+y+') scale('+flip+' 1)">'+p('M-54-45q-9-56-50-87 13 71 52 133 58 77 161 16 31-23 27-66-43 54-111 46-42-9-79-42Z','#bfd2ea')+l('M-20 27l-21 34m73-30-14 40','#f3e494',9)+'</g>';
    const shape=state.turn===0?face(state.step>=2):state.turn===3?disk(1)+e(2,-7,4,5,'#7c5c58'):face(state.turn===2);
    return svg('moon-rail',sky()+planet(551,620,2.1)+l(trackD,'#70b5a8',98)+
      l(trackD,'#695498',78)+rep(13,i=>a(159+i*58,358-89*Math.sin(i/12*Math.PI)+(i>7?(i-7)*10:0),.9,star(.8,'#d7ad50')))+
      l('M109 420Q283 155 500 214Q710 177 875 424','#f5e193',38)+
      rep(17,i=>{let x=160+i*43,y=233+179*Math.pow((x-505)/374,2);return l('M'+x+' '+(y-14)+'l3 23','#e9ca76',2.2);})+
      wing(833,444,1)+wing(168,444,-1)+pods.map(([x,y,k])=>a(x,y,.74,pod(k))).join('')+extras+
      (end?'':a(Math.max(139,loc[0]-113),loc[1]-85,1.08,e(0,0,27,27,'#f3d1717d')+e(0,0,24,24,'#c7ce665e')+'<text x="0" y="12" text-anchor="middle" fill="#fff49c" font-weight="800" font-size="33">月</text>'))+
      a(loc[0],loc[1],1,'<g class="moon-mover" '+moveStyle+'>'+shape+'</g>','data-moon-step="'+state.step+'" data-moon-shape="'+state.turn+'"'));
  }
  function know(i){
    const hues=['#ffe277','#ffd574','#ffdb78'];
    const clouds=[[345,143,.71],[596,232,.4],[787,144,.72],[747,332,.55]].map(([x,y,k])=>a(x,y,k,TwoArt.cloud('#fff1ef'))).join('');
    const body=i===0||i===2?face(false):disk(1)+e(0,-16,4.2,5.6,'#795d54')+
      e(13,-15,4.2,5.6,'#795d54')+e(-5,0,5,4,'#ed9a76')+l('M-2 0q9 9 18-1','#ad8258',2);
    const child=a(655,258,.46,e(0,10,27,40,'#8dc6df')+e(0,-30,37,29,'#ade1e8')+e(-28,-53,12,10,'#9bcee6')+
      e(28,-52,12,10,'#9bcee6')+e(-10,-32,7,9,'#5e6881')+e(12,-32,7,9,'#5e6881')+e(1,-12,8,6,'#e99ba6'));
    return svg('moon-know',r(0,0,1000,562,0,'#eeb6b7')+r(0,411,1000,151,0,'#f2c0bb')+clouds+
      a(544,196,.73,star(1,hues[0]))+a(707,126,.66,star(1,hues[1]))+a(814,216,.7,star(1,hues[2]))+
      e(i?656:515,418,i?79:109,17,'#b67c9560')+
      (i===0?a(514,278,3.8,body):a(659,314,2.26,'<g class="moon-bob">'+body+'</g>'))+(i>=4?child:''));
  }
  function mirrors(){
    const colors=['#dda846','#dc6591','#9e69ce','#7975d4'],xs=[249,417,591,760];
    const shapes=['M-65-139Q-98-82-72-19T-63 113q65 34 125-5 25-66 7-112T64-141Q0-157-65-139Z',
      'M-60-137q-49 90-35 145l31 112q65 18 123-3l29-106q17-75-27-148Z',
      'M-67-134Q-75-33-75 111q38 21 135 3 22-103 18-252Z',
      'M-65-142 81-131 63 119-76 118Z'];
    return svg('moon-mirrors',r(0,0,1000,562,0,'#3b2959')+
      p('M0 315q123-116 268-24 110-71 260 0 157-136 472 7v265H0Z','#7f6ebe')+
      e(510,479,494,194,'#aba8ee')+p('M0 0h151Q58 140 39 442H0Zm1000 0H840q108 142 122 432h38Z','#b28059')+
      xs.map((x,j)=>a(x,272,.9,p(shapes[j],colors[j])+a(0,0,.91,p(shapes[j],'#d9e8f4'))+
      e(-66,-134,12,9,colors[j])+e(63,-135,12,9,colors[j])+e(0,-151,15,12,colors[j])+
      e(0,128,65,11,colors[j]))).join('')+a(149,433,1.33,disk(1)));
  }
  // The reference camera skipped the activity. This feedback is our adaptation.
  function readScene(index,done){
    const xs=[249,417,591,760],d=['●','◐','☾','✦'];
    return mirrors()+svg('moon-reflections',xs.map((x,j)=>j<index+Number(done)?
      a(x,265,1,e(0,0,45,43,'#fff1c1')+'<text x="0" y="12" text-anchor="middle" fill="#9b64aa" font-size="37">'+d[j]+'</text>'):'').join('')+
      a(xs[index],411,.57,disk(1)));
  }
  function writing(done,board){
    const sides=[[224,401,1.27],[799,386,.92],[290,348,.54]].map(([x,y,k],i)=>a(x,y,k,e(0,9,39,9,'#555cbc44')+
      p('M-22-47q-12 60 1 77 23 14 44 0 12-22 0-77Z',i===2?'#76b7bf':'#7bafe1')+
      e(0,-47,22,10,'#9ccef1')+e(0,-46,15,4,'#578ecc'))).join('');
    const all=board?r(329,102,342,350,28,'#effbef')+l('M500 112v323m-156-156h312','#c3c0e0',2)+
      MoonRoute.strokes.map(points=>l(points.map(([x,y],i)=>(i?'L':'M')+(330+x*.97)+' '+(107+y*1.08)).join(' '),'#ffd56e',14)).join(''):'';
    return svg('moon-write',r(0,0,1000,562,0,'#9d90e8')+r(0,346,1000,216,0,'#a49bec')+sides+all)+
      (done?BambooArt.celebrate():'');
  }
  return {svg,sky,planet,face,pod,disk,star,intro,rail,know,mirrors,readScene,writing};
})();
