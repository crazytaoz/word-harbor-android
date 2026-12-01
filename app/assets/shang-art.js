/* Vector redraw of EP13. Reference video is not packaged with the game. */
const ShangArt=(()=>{
  const defs=`<linearGradient id="shSky" x2="0" y2="1"><stop stop-color="#7cdbf4"/><stop offset="1" stop-color="#ecf4af"/></linearGradient>
  <linearGradient id="shCyan" x2="0" y2="1"><stop stop-color="#a1e2f0"/><stop offset=".76" stop-color="#bff3f8"/><stop offset="1" stop-color="#88cddd"/></linearGradient>
  <linearGradient id="shGrass" x2=".12" y2="1"><stop stop-color="#bcf58f"/><stop offset="1" stop-color="#61ba61"/></linearGradient>
  <linearGradient id="shWood" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="#ffdc8c"/><stop offset=".55" stop-color="#dfa55e"/><stop offset="1" stop-color="#a87640"/></linearGradient>
  <linearGradient id="shBark" x2="1" y2=".6"><stop stop-color="#ecb162"/><stop offset=".57" stop-color="#db8e50"/><stop offset="1" stop-color="#b87047"/></linearGradient>
  <linearGradient id="shCoral" x2=".26" y2="1"><stop stop-color="#eaa781"/><stop offset="1" stop-color="#be6e50"/></linearGradient>
  <linearGradient id="shLeaf" x2=".2" y2="1"><stop stop-color="#b6e77b"/><stop offset=".5" stop-color="#6fbd58"/><stop offset="1" stop-color="#3e813f"/></linearGradient>
  <radialGradient id="shPeach" cx=".35" cy=".24" r=".82"><stop stop-color="#fff5c8"/><stop offset=".63" stop-color="#ffcfaf"/><stop offset="1" stop-color="#ef8e80"/></radialGradient>
  <radialGradient id="shCloud"><stop stop-color="#fff"/><stop offset="1" stop-color="#d8f6fc"/></radialGradient>
  <linearGradient id="shRose" x2="0" y2="1"><stop stop-color="#e98d9f"/><stop offset=".58" stop-color="#f8aeba"/><stop offset="1" stop-color="#e991a2"/></linearGradient>
  <linearGradient id="shPanel" x2=".2" y2="1"><stop stop-color="#fff9f9"/><stop offset=".8" stop-color="#fff3f6"/><stop offset="1" stop-color="#f3dbe1"/></linearGradient>`;
  const svg=(scene,b)=>`<svg class="sh-art" viewBox="0 0 960 540" preserveAspectRatio="none" data-sh-art="${scene}" aria-hidden="true"><defs>${defs}</defs>${b}</svg>`;
  const at=(x,y,k,b,cl='')=>`<g transform="translate(${x} ${y}) scale(${k})"><g class="${cl}">${b}</g></g>`;
  const rect=(fill)=>`<path fill="${fill}" d="M0 0h960v540H0z"/>`;
  const cloud=(x,y,k)=>at(x,y,k,'<path fill="url(#shCloud)" d="M-58 6q-8-28 25-35Q-20-62 7-44q18 5 25 21 24-3 32 19 6 22-25 27-48 12-82-2-10-4-15-15z"/>');
  const leaf=(rot=0,tone='url(#shLeaf)')=>`<g transform="rotate(${rot})"><path d="M0 18C-21 6-14-14 3-24 23-10 15 13 0 18z" fill="${tone}"/><path d="M0 15q5-13 3-29" stroke="#4b8c48" opacity=".48" fill="none"/></g>`;
  const leaves=(x,y,k,i)=>at(x,y,k,`<g transform="rotate(${(i*47)%180-90})">${leaf(-51,i%4===0?'#64b565':undefined)}${leaf(1)}${leaf(52,i%3===0?'#82cb63':undefined)}</g>`);
  const sprout=(x,y,k)=>at(x,y,k,leaf(-49,'#419951')+leaf(13,'#5bac55')+leaf(60,'#2c8751'));
  const daisy=(x,y,k)=>at(x,y,k,'<path d="M0 0q1 18-9 24" fill="none" stroke="#55a456" stroke-width="3"/><g fill="#fff7d5"><ellipse cy="-9" rx="4" ry="7"/><ellipse cx="-8" cy="-2" rx="8" ry="4"/><ellipse cx="9" cy="-1" rx="7" ry="4"/><ellipse cy="7" rx="5" ry="7"/></g><circle r="5" fill="#ecc354"/>');
  const peach=(x,y,k=.9)=>at(x,y,k,'<path d="M0-22q18-11 24 11 13 23-5 38C5 37-21 25-26 8q-8-24 18-28Q-4-21 0-22z" fill="url(#shPeach)"/><path d="M-1-20q-7 12 4 25" stroke="#ed9e86" stroke-width="1.7" fill="none"/><path d="M0-23q4-9 11-7" stroke="#8bc367" stroke-width="2.5" fill="none"/>');
  const monkey=(x,y,k,kind,role)=>at(x,y,k,`<g class="sh-${role}" data-sh-animal="${role}"><path d="M-15 13q-27-3-31-25t24-12" fill="none" stroke="${kind}" stroke-width="8" stroke-linecap="round"/>
    <ellipse cy="15" rx="15" ry="23" fill="${kind}"/><ellipse cy="16" rx="9" ry="16" fill="#ffe5b5"/>
    <path d="M-10 30l-5 8m25-8 7 6M-12 9l-10 10M13 8l13-10" fill="none" stroke="${kind}" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="-19" cy="-12" rx="9" ry="10" fill="${kind}"/><ellipse cx="19" cy="-12" rx="9" ry="10" fill="${kind}"/><ellipse cx="-19" cy="-12" rx="5" ry="6" fill="#ffb5a2"/>
    <ellipse cy="-13" rx="22" ry="22" fill="${kind}"/><ellipse cx="3" cy="-10" rx="17" ry="15" fill="#ffe6bf"/><circle cx="-3" cy="-12" r="2.5" fill="#634331"/><circle cx="10" cy="-11" r="2.5" fill="#634331"/><path d="M2-4q4 5 8 0" fill="none" stroke="#b65c53" stroke-width="1.7"/></g>`);
  const squirrel=(x,y,k,role)=>at(x,y,k,`<g class="sh-${role}" data-sh-animal="squirrel">
    <path d="M-7 23C-53 34-65-5-49-30q12-25 33-14c-19 9-24 34-4 42z" fill="#e86c36"/><path d="M-21 19C-52 15-54-16-30-35" stroke="#ffc179" stroke-width="5" fill="none" opacity=".68"/>
    <ellipse cy="15" rx="16" ry="22" fill="#e96734"/><ellipse cx="5" cy="18" rx="9" ry="15" fill="#ffae72"/><path d="M-8 27l-8 10m25-9 7 7M7 5l14 5" stroke="#e96734" stroke-width="8" stroke-linecap="round"/>
    <path d="M-13-25q-8-17 1-19l7 10m12 0q9-15 14-9l-5 15" fill="#dd572e"/><ellipse cy="-17" rx="21" ry="19" fill="#ef7541"/><ellipse cx="7" cy="-11" rx="11" ry="8" fill="#ffae80"/><circle cx="1" cy="-20" r="5.2" fill="#fff5df"/><circle cx="13" cy="-19" r="5.2" fill="#fff5df"/><circle cx="2" cy="-20" r="2.6" fill="#643730"/><circle cx="14" cy="-19" r="2.5" fill="#643730"/><ellipse cx="14" cy="-13" rx="4" ry="3" fill="#793c34"/></g>`);
  const butterfly=(x,y,k,fill,d)=>at(x,y,k,`<g class="sh-butterfly" style="animation-delay:${d}s"><path d="M0 0q-20-19-20-2-1 13 20 7 15 12 20-1Q24-15 0 0z" fill="${fill}" opacity=".79"/><path d="M-1-3v10" stroke="#aa8a6e" stroke-width="2"/></g>`);
  const forest=(mode)=>rect(mode==='read'?'#86def7':'url(#shSky)')+cloud(305,193,1.08)+cloud(740,140,.9)+`
    <path d="M0 369q65-122 169-94 96-33 198 65 96-77 178-10 111-120 210-55 105-74 205-8v273H0z" fill="#84c76e"/>
    <path d="M0 352q133-42 250 19 122-61 268 10 119-76 242-12 90-52 200-37v208H0z" fill="#56ad70"/>
    <path d="M0 376Q426 326 960 388v152H0z" fill="url(#shGrass)"/>
    <path d="M83 325q28-110 9-325h61q-22 197-14 325zM858 322q5-173-56-322h65q52 119 65 322z" fill="${mode==='read'?'#be7a4c':'#b07545'}"/>
    <path fill="#79ac73" opacity=".53" d="M198 293L226 0h47l-28 293zM682 262L644 0h53l31 262z"/>
    <path d="M39 0q-19 73 58 99t26 86 15 57M941 0q8 84-87 92t37 102 31 120" stroke="#48964f" stroke-width="9" fill="none"/>
    <path d="M0 0h167Q131 85 76 63 36 94 0 57zM773 0h187v74q-68 20-112-24-40 24-75-50z" fill="#3c9864"/>
    <path d="M0 358q14-52 55-32 31-23 75 13l38 30zm784 24q44-51 88-28 56-46 88-13v41z" fill="#9ad689"/>
    <path d="M0 377q11-48 35-40 22-21 48 10 35-1 41 30zm838-10q18-39 47-28 54-41 75 6v31z" fill="#f3a38b"/>
    <ellipse cx="137" cy="456" rx="32" ry="5" fill="#80b768"/><ellipse cx="562" cy="488" rx="46" ry="6" fill="#7eb46b"/>
    ${daisy(130,433,1)}${daisy(574,483,1.2)}${daisy(230,499,.64)}${daisy(822,403,.77)}
    ${sprout(54,338,1)}${sprout(910,360,.85)}${sprout(353,410,.59)}`+
    (mode==='learn'?squirrel(876,141,.56,'peek')+butterfly(584,87,.66,'#ffd9a8',0)+butterfly(691,135,.54,'#ffc4c9',-.9):'');
  const branch=(tone='shBark')=>`<path d="M-195 144q-19 1-20 19 1 17 20 17h390q19-1 18-20 0-14-18-15l-140 2q-39-1-39-35L15 40q0-30 30-35l103-16q19-3 18-19-2-15-20-12L51-29q-31 6-36-16v-77q-1-21-26-18-24 2-23 19l11 228q3 35-40 37z" fill="url(#${tone})"/>
    <path d="M-168 159q60 0 107-3m-7 11 10-1m56-266 1 44m-4 23 2 14m42 2 60-10m23-1 14-4M-2 59q4 59-2 70m50 40q64 1 121-4" stroke="#9e6843" stroke-width="2.6" opacity=".48" fill="none" stroke-linecap="round"/>
    <path d="M-17-89q17 8 15 28-23-1-15-28zM-14 35q15-13 19 4 3 19-17 15z" fill="#eec280" opacity=".68"/>
    ${sprout(-11,-139,.65)}${sprout(157,-39,.54)}${sprout(-205,152,.62)}${sprout(76,-17,.42)}`;
  const vines=[
    [16,i=>[284+i*27,415+Math.sin(i*1.3)*10]],
    [13,i=>[482+Math.sin(i*1.9)*11,405-i*27]],
    [6,i=>[488+i*25,195+Math.sin(i*1.9)*10]]
  ];
  function learned(n,busy){
    const paths=['M280 417q21-24 47-3t52 0t52 0t52 0t52 0t52 0t53 0t53 0','M483 421q-21-26 0-51t0-51t0-51t0-51t0-51t0-51t0-47q-37-23-33 10 5 19 17 2','M482 195q16-14 40 0t41 3q21 15 38 1t30-11'];
    return vines.slice(0,Math.min(n,3)).map(([count,pos],s)=>`<g class="${busy&&n===s+1?'sh-grow':''}" data-sh-grown="${s}">
      <path class="sh-vine-line" pathLength="100" d="${paths[s]}" stroke="#3b8955" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${Array.from({length:count},(_,i)=>{const [x,y]=pos(i);
      return at(x,y,1,`<g class="sh-sprig" style="animation-delay:${i*.033}s">${leaves(i%2?-6:5,-5,.74+(i%3)*.10,i+s*7)}${leaves(i%2?7:-7,i%3?-12:6,.46+(i%3)*.056,i*4+s*9+1)}</g>`);
    }).join('')}</g>`).join('');
  }
  function learn(n,busy){
    const m=n===5, collect=n>=5;
    return svg('learn',forest('learn')+
    '<ellipse cx="498" cy="425" rx="239" ry="17" fill="#588c47" opacity=".36"/><path d="M290 412H723M482 407V63M482 194H619" stroke="url(#shWood)" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M294 406l153-1m51 0 169-1M477 68l2 105m12 32-1 124m10-142 112-2" stroke="#ffe0a2" stroke-width="3" opacity=".64" fill="none" stroke-linecap="round"/>'+
    leaves(282,408,.86,1)+learned(n,busy)+(n>=3?daisy(566,183,.76):'')+
    (n>=3&&n<6?peach(m?620:613,m?163:165,1.12):'')+
    (n>=4?monkey(collect?602:324,collect?176:407,1.02,'#df9f77',m&&busy?'climb-peach':'peach-monkey'):'')+
    (n===3?'<path class="sh-glyph-flash" d="M290 412H723M482 407V63M482 194H619" stroke="#fff4e8" stroke-width="24" fill="none" stroke-linecap="round"/>':''));
  }
  function know(n,busy){
    const tree=at(n?627:480,n?220:239,n?.79:1.04,branch());
    const fruit=n>=4?[[598,110],[616,119],[632,120],[655,120],[607,149],[620,158],[663,225],[681,215],[704,211],[723,200]].map(([x,y],i)=>i%3===2?`<circle cx="${x}" cy="${y}" r="8" fill="#98c657"/>`:peach(x,y,.31)).join(''):'';
    return svg('know',rect('url(#shCyan)')+tree+(n===1&&busy?'<text class="sh-glyph-morph" x="480" y="280" text-anchor="middle" fill="#326170" font-family="serif" font-size="192">上</text>':'')+fruit+
      (n>=2?squirrel(n<3?602:704,n<3?168:168,.79,busy&&n===2?'squirrel-trunk':busy&&n===3?'squirrel-branch':'squirrel-rest'):'')+
      (n>=4?monkey(835,370,.84,'#e8bf51','fruit-monkey'):''));
  }
  function koala(x,y,k,index,climb,rest){
    const c=['#efba47','#56b3dd','#ee8c88'][index], hi=['#ffd77b','#83d5ef','#ffb3a5'][index], dark=['#bd8a37','#3a87bc','#cd6a6b'][index];
    return at(x,y,k,`<g class="${climb?'sh-koala-climb ':''}${rest?'sh-koala-rest':''}" data-sh-koala="${index}" data-sh-on-tree="${rest}"><ellipse cy="44" rx="28" ry="6" fill="#697e62" opacity=".24"/>
    <ellipse cy="12" rx="21" ry="31" fill="${c}"/><ellipse cx="-6" cy="13" rx="13" ry="21" fill="${hi}"/>
    <path d="M-14 31v10m23-11 4 10M-18 2l-8 15M18 3l9 15" stroke="${c}" stroke-width="12" stroke-linecap="round"/>
    <ellipse cx="-24" cy="-18" rx="16" ry="20" fill="${dark}"/><ellipse cx="24" cy="-18" rx="16" ry="20" fill="${dark}"/><ellipse cx="-25" cy="-18" rx="10" ry="13" fill="${hi}"/><ellipse cx="26" cy="-18" rx="10" ry="13" fill="${hi}"/>
    <ellipse cy="-23" rx="29" ry="28" fill="${c}"/><path d="M-4-51q1-9 11-4 4 4-2 6" fill="${hi}"/>
    ${rest?'<path d="M-13-26q4 7 8 0m10 0q4 7 8 0" stroke="#594438" stroke-width="2" fill="none"/>':'<g fill="#fff8d8"><ellipse cx="-10" cy="-25" rx="7" ry="9"/><ellipse cx="11" cy="-25" rx="7" ry="9"/></g><g fill="#624330"><circle cx="-11" cy="-24" r="4"/><circle cx="10" cy="-24" r="4"/></g>'}
    <ellipse cy="-15" rx="8" ry="11" fill="#5f5140"/><path d="M-4 0q4 4 9 0" stroke="#624e3b" fill="none" stroke-width="1.5"/>${rest?'<circle class="sh-snooze" cx="-8" cy="-5" r="4" fill="#fffae5" opacity=".6"/>':''}</g>`);
  }
  function reading(i,success){
    const reached=i+Number(success), spots=[[587,166,.83],[586,107,.77],[438,102,.83]];
    return svg('read',forest('read')+at(478,210,1.24,branch('shCoral'))+
      [0,1,2].map(j=>{const rest=j<reached;return rest?koala(...spots[j],j,success&&i===j,true):koala(627+j*108,431,1.10,j,false,false);}).join(''));
  }
  function intro(){
    return BigArt.warmup('上')+Art.mascot('dog','big-intro-dog')+svg('intro','<ellipse cx="661" cy="432" rx="64" ry="10" fill="#557959" opacity=".3"/><path d="M609 406q6-23 27-26l17-28q33-11 51 24l12 35-21 10h-72z" fill="#51a9dc" stroke="#358ab4" stroke-width="4"/><path d="M640 380l16-21q20-9 35 17z" fill="#a5daea"/><path d="M613 403h97" stroke="#c8e7e7" stroke-width="7"/><g fill="#543f62"><circle cx="638" cy="421" r="13"/><circle cx="691" cy="421" r="13"/></g><g fill="#d0c0a7"><circle cx="638" cy="421" r="6"/><circle cx="691" cy="421" r="6"/></g><ellipse cx="619" cy="392" rx="6" ry="9" fill="#ffd66e"/><ellipse cx="638" cy="391" rx="6" ry="9" fill="#ffd66e"/>');
  }
  const toy=(x,y,k,c,i)=>at(x,y,k,`<g class="sh-write-toy" style="animation-delay:${i*-.17}s"><ellipse cy="46" rx="36" ry="7" fill="#9a596c" opacity=".3"/><path d="M-32 12q-19 15-22 3-1-9 21-18m63 6q20-23 24-11 5 12-21 24" fill="${c}"/><path d="M-27 21l-10 16q-2 13 10 10l17-15m24-1 11 13q14 5 13-7l-6-15" fill="${c}"/>
    <ellipse rx="39" ry="44" fill="${c}"/><ellipse cy="22" rx="18" ry="14" fill="#fff1a7" opacity=".82"/>
    ${i===1?'<circle cx="-11" cy="-19" r="6" fill="#ffffdf"/><circle cx="10" cy="-19" r="6" fill="#ffffdf"/><circle cx="-11" cy="-18" r="3" fill="#335b42"/><circle cx="10" cy="-18" r="3" fill="#335b42"/>'+leaf(13)+leaf(65)+leaf(-62):
       i===3?'<path d="M-25-30q-14-31-12-34 19 6 22 32m39 1q8-30 20-31-1 20-11 38" fill="#549eb4"/><path d="M-34-49l11 8m64-9-7 12" stroke="#f7db66" stroke-width="4"/><ellipse cx="-11" cy="-13" rx="11" ry="12" fill="#fff8d9"/><ellipse cx="11" cy="-13" rx="11" ry="12" fill="#fff8d9"/><path d="M-16-13q5-6 10 0m12 0q5-6 10 0" fill="none" stroke="#6b5060" stroke-width="2"/><path d="M-13 3q13 16 26 0" fill="#bb5448"/>':
       i===2?'<path d="M-20-32q0-24-9-19-9 12 0 23m49-7q13-20 21-12 2 9-14 17" fill="#846fd3"/><g fill="#e5dcff"><ellipse cx="-13" cy="-13" rx="8" ry="10"/><ellipse cx="13" cy="-13" rx="8" ry="10"/></g><g fill="#50456d"><circle cx="-13" cy="-12" r="3"/><circle cx="13" cy="-12" r="3"/></g><ellipse cy="1" rx="15" ry="9" fill="#7764c7"/><path d="M-8 12q8 8 16 0" fill="none" stroke="#514b83" stroke-width="2"/>':
       '<path d="M-20-31q-24-23-17-7l6 19m58-12q24-23 17-7l-6 19" fill="#ffc461"/><ellipse cy="-13" rx="17" ry="14" fill="#fffbe0"/><circle cy="-11" r="5" fill="#63434e"/><path d="M-7 3q7 13 14 0" fill="#914c54"/>'}</g>`);
  function writing(done,board){
    const deco='<path d="M0 452q320-20 960 0v88H0z" fill="#f6a8b7"/><ellipse cx="190" cy="396" rx="68" ry="19" fill="#d78495"/><path fill="#d57891" d="M131 381q-16-30 14-37 34 3 42 21 21-24 49-10 29 36-4 49-64 4-101-23z"/><path fill="#91abdd" d="M145 416q-9-33 25-31 31 4 25 31z"/><path d="M752 446q1-67 52-67 46 3 53 63-41 17-105 4z" fill="#a4cf93"/><g fill="#77b5d7"><circle cx="781" cy="395" r="5"/><circle cx="816" cy="413" r="6"/><circle cx="834" cy="392" r="5"/></g>';
    const letter=board?'<rect x="306" y="104" width="348" height="337" rx="28" fill="url(#shPanel)"/><path d="M480 109v325M309 272h342" stroke="#eab6bd" stroke-width="2" stroke-dasharray="7 7"/><path data-sh-finished-ink d="M470 157l2 198m7-114 60-16m-174 142 203-14" stroke="#42c1bc" stroke-width="19" fill="none" stroke-linecap="round"/>':'';
    return svg('write',rect('url(#shRose)')+deco+letter+(done?toy(201,436,1.42,'#ed795e',0)+toy(342,464,.78,'#79bb63',1)+toy(628,463,1.02,'#729bdd',2)+toy(760,427,1.50,'#ebc257',3):''));
  }
  return {learn,know,reading,intro,writing};
})();
