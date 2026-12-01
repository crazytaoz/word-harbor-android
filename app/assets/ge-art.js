/* Local vector redraw of the documented EP12 wardrobe and farm scenes. */
const GeArt=(()=>{
  const svg=(scene,body,defs='')=>'<svg class="ge-art" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" data-ge-art="'+scene+'" aria-hidden="true"><defs>'+defs+'</defs>'+body+'</svg>';
  const move=(x,y,k,body,cls='')=>'<g transform="translate('+x+' '+y+') scale('+k+')"><g class="'+cls+'">'+body+'</g></g>';
  const clothes=['#ea82aa','#53a1d1','#8c8fdb','#8c66df','#e69841'];
  const belts=['#a74775','#4177a1','#6b7bbd','#e4bc4c','#f2ca57'];
  const shadow='<ellipse cy="177" rx="61" ry="15" fill="#664726" opacity=".19"/>';
  function coat(i,left,right){
    const c=clothes[i], b=belts[i];
    return '<path d="M-25 98l-9 24h68L25 98z" fill="#978749"/><path d="M-30 118l-2 17m11-17-1 18m10-18v19m11-19v19m11-19v19m11-19 1 18m10-18 2 17" stroke="#b09a50" stroke-width="6" stroke-linecap="round"/>'+
      '<path class="ge-arm-left" d="M-27 28l-'+left+' '+(right?'39':'45')+'" stroke="'+(i===2?'#ffcd70':c)+'" stroke-width="18" stroke-linecap="round"/>'+
      '<path class="ge-arm-right" d="M27 28l'+left+' '+(right?'39':'45')+'" stroke="'+(i===2?'#ffcd70':c)+'" stroke-width="18" stroke-linecap="round"/>'+
      (i===2?'<path d="m-42 38-5 8m-8 3-5 8m-8 2-5 8m113-29 5 8m8 3 5 8m8 2 5 8" stroke="#fff5c8" stroke-width="11"/>':'')+
      '<path d="M-79 62l-8 14m6-10-12 9m11-7-8 13m169-19 8 14m-6-10 12 9m-11-7 8 13" fill="none" stroke="#bb9652" stroke-width="3" stroke-linecap="round"/>'+
      '<path d="M-31 16Q0 3 31 16l5 102q-36 11-72 0z" fill="'+c+'"/><path d="M-35 93Q0 101 35 93v9q-35 7-70 0z" fill="'+b+'"/>'+
      (i===2?'<path d="M-27 15v31H27V15M-13 57q12 4 25 0v19q-13 12-25 0z" fill="#9ab4eb" stroke="#6579b6" stroke-width="4"/>':
       i===1?'<path d="M0 24v68m-26-14h14m24 0h14" fill="none" stroke="#397198" stroke-width="5"/><path d="m-24 13 24 11-14 16zm48 0L0 24l14 16z" fill="#80c2db"/>':
       '<circle cy="41" r="4" fill="#ffdb72"/><circle cy="61" r="4" fill="#ffdb72"/><circle cy="80" r="4" fill="#ffdb72"/>');
  }
  function face(i){
    const h=i===3?'#44302e':'#82532e';
    const top=[
      'M-34-18Q-22-44 0-42 30-45 35-16l-12-5-6 8-7-9-11 7-7-10-10 12-6-10z',
      'M-36-16Q-31-40-7-43 22-49 37-19l-15-5-5 11-11-11-8 13-13-11-8 10-7-8z',
      'M-33-15Q-29-44 0-44 31-43 35-15l-9-5-3 10-10-10-6 10-8-12-9 12-7-11-10 9z',
      'M-28-18Q-27-43 0-45 27-43 30-14l-11-8-4 9-11-10-6 11-12-9-6 8z'
    ][i];
    return '<path d="M-30-6q-8 19 6 22 17-11 24-19 15 13 24 19 17-2 6-25" fill="'+h+'"/>'+
      '<ellipse cx="0" cy="-9" rx="'+(i===1?25:29)+'" ry="'+(i===1?33:31)+'" fill="#ffd7a3"/><path d="'+top+'" fill="'+h+'"/>'+
      (i===2||i===3?'<path d="M-28-15q-16 9-10 16 6 2 12-4-13 12-4 14 9-2 9-7m50-19q16 9 10 16-6 2-12-4 13 12 4 14-9-2-9-7" fill="'+h+'"/>':'')+
      '<ellipse cx="-18" cy="-1" rx="'+(i===2?11:8)+'" ry="8" fill="#f88577" opacity=".82"/><ellipse cx="18" cy="-1" rx="'+(i===2?11:8)+'" ry="8" fill="#f88577" opacity=".82"/>'+
      '<circle cx="-10" cy="-12" r="3" fill="#503837"/><circle cx="10" cy="-12" r="3" fill="#503837"/>'+
      (i===2?'<path d="M-7 1q7 13 14 0" fill="none" stroke="#963f38" stroke-width="3" stroke-linecap="round"/>':
        i===1?'<path d="M-9 1q9 3 19 0v5q-3 12-10 12T-9 6z" fill="#a34c3b"/>':'<path d="M-11 0q11 6 22 0-10 23-22 0z" fill="#a34c3b"/>');
  }
  function neck(i){
    const c=['#ec694d','#b05348','#e77891','#f1c95e'][i];
    return i===1?'<path d="M-20 13q7-3 19 5 13-7 20-5v13q-7 3-19-4-14 8-20 4z" fill="'+c+'" stroke="#8f4945" stroke-width="2"/><rect x="-4" y="16" width="8" height="9" rx="3" fill="#e69a72"/>':
      '<path d="M-26 13q23 10 51 0l-2 13-21 1 7 28-13 3-7-28-17-3z" fill="'+c+'"/>';
  }
  function hat(i){
    if(i===0)return '<path d="M-46-41q24-18 46-29 29 10 46 29-19 15-46 15-31 0-46-15z" fill="#b77937" stroke="#8e613b" stroke-width="2"/><path d="M-33-44 0-59l32 16" stroke="#dba858" stroke-width="2" fill="none"/>';
    const base=['','#f4bd4d','#4e86bd','#f2ad3b','#f2b747'][i], brim=i===2?'#6ca8d5':'#ffd171', band=i===3?'#9a70cb':i===2?'#a1dce9':'#da9838';
    return '<ellipse cy="-44" rx="48" ry="13" fill="'+brim+'"/>'+
      (i===4?'<path d="M-26-48q13-19 30-30-2-8-1-18 13 21 29 48z" fill="'+base+'"/><path d="m5-78-11-20m10 11 8-12" stroke="#e1ae48" stroke-width="3"/>':
       '<path d="M-28-47q3-10 9-25 11-13 20-4 10-7 20 4 4 8 7 25z" fill="'+base+'"/>')+
      '<path d="M-28-47q28 8 56 0l-3 8q-28 7-50 0z" fill="'+band+'"/>';
  }
  const glyph=(x,y,k,color)=>move(x,y,k,'<path d="M0-65Q-23-20-62 4M0-56Q29-15 68 3M5-5v68" fill="none" stroke="'+color+'" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>','ge-glyph');
  const scare=(x,y,k,o,cls='')=>move(x,y,k,shadow+
    '<path d="M0 14v157" stroke="#865832" stroke-width="15" stroke-linecap="round"/><path d="M-4 42v113" stroke="#ac7c4c" stroke-width="2"/>'+
    (o.coat===null?'':coat(o.coat,53,false))+(o.face===null?'':face(o.face))+(o.neck===null?'':neck(o.neck))+(o.hat===null?'':hat(o.hat)),cls);
  const old={coat:3,face:0,neck:3,hat:3}, blue={coat:1,face:1,neck:1,hat:2}, pink={coat:0,face:2,neck:2,hat:1}, apron={coat:2,face:1,neck:0,hat:0}, orange={coat:4,face:3,neck:3,hat:4};
  function glow(x,y){
    return move(x,y,1,'<path d="M0-14 5-5 14 0 5 4 0 14-5 5-14 0-5-5z" fill="#ffe59a"/>','ge-sparkle');
  }
  const sky=(night)=>'<linearGradient id="ge-sky" x2="0" y2="1"><stop stop-color="'+(night?'#233b78':'#c6ebff')+'"/><stop offset="1" stop-color="'+(night?'#caa9d6':'#fff1c7')+'"/></linearGradient>'+
    '<linearGradient id="ge-ridge" x2="0" y2="1"><stop stop-color="#f8cc64"/><stop offset="1" stop-color="#cc873d"/></linearGradient>';
  function crop(x,y,r,k,n){
    const body='<path d="M0 18V-22m0 28q-12-15-17-10 3 12 17 10m0-7q13-17 19-9-6 12-19 9" stroke="#d79a3d" stroke-width="2" fill="#e5a944" stroke-linecap="round"/>'+
      Array.from({length:7},(_,i)=>'<ellipse cx="'+([-5,5,0,-6,6,0,0][i])+'" cy="'+(Math.floor(i/2)*-7-11)+'" rx="6" ry="8" fill="'+(['#ffc857','#f7be50','#f3b048'][(n+i)%3])+'"/>').join('');
    return '<g transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')"><g class="ge-wheat" style="animation-delay:-'+((n%11)*.19)+'s">'+body+'</g></g>';
  }
  function field(night){
    const hues=night?['#6a79b0','#536c9c','#a5a9df']:['#a8cd8c','#82b88c','#d2ecac'];
    let out='<rect width="960" height="540" fill="url(#ge-sky)"/><path d="M0 206Q64 82 164 160 229 242 299 173 330 121 411 179 466 236 520 161 658-9 760 158 827 224 960 132V327H0z" fill="'+hues[0]+'"/><path d="M0 234q66-104 128-57 50 42 100 48 45 4 86-19 59-25 135 20 60 17 127-50 113-95 234 9 86 44 150-10v166H0z" fill="'+hues[1]+'"/>'+
      (night?'<path d="M676 44q35 9 25 38-7 18-33 17 19-8 20-27 1-17-12-28z" fill="#ffd67a"/><circle cx="596" cy="58" r="3" fill="#ffe688"/><circle cx="619" cy="71" r="2" fill="#fff3ba"/><circle cx="360" cy="86" r="2" fill="#ffe688"/>':'')+
      '<g fill="'+(night?'#c2bee6':'#fff8e4')+'"><ellipse cx="535" cy="94" rx="61" ry="16"/><circle cx="509" cy="87" r="23"/><circle cx="545" cy="86" r="25"/><ellipse cx="845" cy="134" rx="48" ry="14"/><circle cx="838" cy="126" r="18"/><ellipse cx="210" cy="114" rx="53" ry="17"/></g>';
    out+='<path d="M0 240Q165 226 316 250T597 238T960 245V540H0z" fill="#ecb757"/><path d="M0 265 217 239 285 256 225 307 0 321zm272 42 91-50 252-10 62 25-92 47zm362 24 96-65 230-10 4 65-124 20zM0 363l197-39 155 17-101 89H0zm270 81 110-103 213-4 58 26-61 76zm356-1 87-88 247-15v110z" fill="url(#ge-ridge)" stroke="#f4cb69" stroke-width="9" stroke-linejoin="round"/>';
    return out;
  }
  const wheat=(count)=>Array.from({length:count},(_,i)=>crop(((i*67)%977)-8,462+((i*71)%64),((i*29)%40)-20,.65+(i%7)*.09,i)).join('');
  const bird=(x,y,k,flip)=>'<g transform="translate('+x+' '+y+') scale('+(flip?-k:k)+' '+k+')"><g class="ge-bird"><ellipse rx="23" ry="26" fill="#2fabc9"/><ellipse cx="4" cy="11" rx="12" ry="14" fill="#f69352"/><path d="M-18 8-32-7q1 23 14 26z" fill="#4a8cc7"/><path d="m-1-22 6-11 4 14" stroke="#367fc5" stroke-width="5" stroke-linecap="round"/><ellipse cx="12" cy="-11" rx="8" ry="10" fill="#fff8d5"/><circle cx="15" cy="-11" r="3" fill="#344c65"/><path d="m20-12 15 7-13 5zM-6 24l-4 8 9-5m10-3 3 8 4-5" fill="#ffd166"/></g></g>';
  function wardrobe(s){
    const ready=s.finished;
    return svg('wardrobe',field(true)+scare(247,201,1.22,old,'ge-land-sway')+scare(487,215,1.17,s.outfit,ready?'ge-land-sway':'ge-part-reveal')+
      (ready?bird(163,232,.55,false)+bird(290,237,.56,true)+bird(428,241,.51,false)+bird(546,231,.59,true)+glyph(725,296,1.15,'#99ca66')+
      glow(645,260)+glow(785,310):'')+wheat(46),sky(true));
  }
  function icon(category,index){
    const art={coat:()=>coat(index,53,false),face:()=>face(index),neck:()=>neck(index),hat:()=>hat(index),gift:()=>'<rect x="-27" y="-17" width="54" height="45" rx="8" fill="#ed8595"/><rect x="-31" y="-19" width="62" height="14" rx="4" fill="#ffacb7"/><path d="M0-18v45M0-18c-25-3-24-23-10-18l10 18c25-3 24-23 10-18z" stroke="#fff2b0" stroke-width="6" fill="none"/>'};
    let boxes={coat:'-91 2 181 139',face:'-43 -48 86 75',neck:'-30 6 60 57',hat:'-50 -86 100 65',gift:'-36 -45 72 79'};
    return '<svg viewBox="'+boxes[category]+'" aria-hidden="true">'+art[category]()+'</svg>';
  }
  function melon(x,y,k,half,joined){
    const green='<ellipse rx="34" ry="27" fill="#82b75c" stroke="#548656" stroke-width="3"/><path d="M-24-17q11 8 3 23t8 16m0-45q11 8 3 23t8 23M1-25q11 8 3 23t8 23m2-41q8 6 2 20t7 14" fill="none" stroke="#bdd264" stroke-width="5"/><path d="M0-24q-7-13 7-16" fill="none" stroke="#588259" stroke-width="3"/>';
    const cut='<path d="M-34-5H34Q27 26 0 28-27 26-34-5z" fill="#538e58"/><path d="M-30-5h60Q24 20 0 21-24 20-30-5z" fill="#ff806f"/><path d="m-14-1 2 3m11-5 1 4m12-2-1 4m-19 6 1 3m11-3-1 3" stroke="#813e49" stroke-width="2.8" stroke-linecap="round"/>';
    return move(x,y,k,half?'<g transform="translate(-28 2) rotate(-23)">'+cut+'</g><g transform="translate(30 -3) rotate(23)">'+cut+'</g>':
      green+(joined?'<path d="M4-24l-3 13 5 5-3 8 4 4-2 13" stroke="#fff3b4" stroke-width="3.5" fill="none"/>':''),half?'ge-melon-split':joined?'ge-melon-join':'');
  }
  const leaf=(x,y,r,k)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')"><path d="M-38 16q17-19 35-9-7-27 3-34 12 3 15 16 19-16 24-4 5 8-9 18 21-6 20 6-4 11-20 8-12 16-24 3-26 2-44-4z" fill="#6ba257"/><path d="M-30 14 21 5M1 8 7-16m6 22 20 2" stroke="#96bd5e" stroke-width="2" fill="none"/></g>';
  function know(i){
    if(i===0)return svg('know','<rect width="960" height="540" fill="#b3ecf1"/>'+scare(515,237,1.63,orange,'ge-land-sway')+glyph(518,252,2.2,'#367681'));
    return svg('know','<rect width="960" height="540" fill="#b3ecf1"/>'+
      '<path d="M473 264Q480 245 501 245h258q25 1 32 19l54 92q10 40-28 43H475q-44 0-34-32z" fill="#dca572" stroke="#bc885d" stroke-width="7"/><path d="M487 275q109-6 142 6 68-13 142-5m-304 81q126-7 183 3 89-11 171-9" fill="none" stroke="#bd8657" stroke-width="9" stroke-linecap="round"/>'+
      scare(641,188,.92,orange,i>=4?'ge-celebrate':'ge-land-sway')+leaf(545,288,-23,.63)+leaf(699,289,54,.44)+leaf(537,347,-16,.6)+leaf(769,347,26,.76)+leaf(615,312,43,.74)+
      melon(574,282,.58,false,false)+melon(696,278,.52,false,false)+melon(540,335,.62,false,false)+melon(763,330,.68,false,false)+melon(645,321,.96,i===2,i>=3)+
      (i===4?glow(549,185)+glow(747,180):''));
  }
  function reading(i,success){
    const count=GeWardrobe.readingCrowCount(i,success);
    const lineup=count===4?[[264,249,.93,old],[408,269,.86,pink],[554,273,1.01,blue],[686,259,.91,apron]]:
      count===2?[[408,269,.86,pink],[554,273,1.01,blue]]:count===1?[[554,273,1.01,blue]]:[];
    return svg('read',field(false)+'<g data-ge-crows="'+count+'">'+lineup.map(row=>scare(row[0],row[1],row[2],row[3],success?'ge-part-reveal':'ge-land-sway')).join('')+'</g>'+wheat(46),sky(false));
  }
  const prizes=[
    '<rect x="-36" y="-10" width="73" height="23" rx="10" fill="#55bfc3"/><path d="M-31 11h65m-5 0 16 18-13 6-13-24" stroke="#e9b65b" stroke-width="9"/><path d="M-40-7v16m28-27h29" stroke="#637ab8" stroke-width="7" stroke-linecap="round"/>',
    '<ellipse cy="4" rx="31" ry="19" fill="#497ec4"/><path d="M17 7 47-5m-65 31 43 2m-42-9v7m33-7v8" stroke="#465b6d" stroke-width="5" stroke-linecap="round"/><path d="M0-17v-12m-27 0h55m8 26 13-5" stroke="#ffca6c" stroke-width="5"/><ellipse cx="-13" cy="-3" rx="13" ry="8" fill="#a5d9ec"/>',
    '<circle cx="-20" cy="-22" r="10" fill="#edac53"/><circle cx="20" cy="-22" r="10" fill="#edac53"/><ellipse cy="13" rx="22" ry="23" fill="#f2ba62"/><circle cy="-10" r="25" fill="#fac675"/><ellipse cy="15" rx="14" ry="12" fill="#ffe3a2"/><circle cx="-8" cy="-14" r="2.7" fill="#684938"/><circle cx="8" cy="-14" r="2.7" fill="#684938"/><path d="M-6-6q6-5 12 0l-6 5z" fill="#604538"/><path d="m-20 6-14 8m53-8 14 8" stroke="#e9a953" stroke-width="9" stroke-linecap="round"/>',
    '<path d="M-29 10Q-28-29 0-29t29 39q6 19-4 20l-8-5-7 8-9-8-9 8-8-8-9 4q-9-4-4-19z" fill="#ef8c94"/><path d="M0-28q-1-12 9-13" stroke="#f4af6c" stroke-width="4" fill="none"/><circle cx="-10" cy="-6" r="4" fill="#674554"/><circle cx="10" cy="-6" r="4" fill="#674554"/><path d="M-10 5q10 12 20 0" stroke="#a95465" stroke-width="4" fill="none"/>'
  ];
  const prize=i=>'<g data-ge-prize="'+i+'">'+prizes[i]+'</g>';
  function writing(done,keepBoard){
    const background='<rect width="960" height="540" fill="#f3a5b6"/><path d="M0 405q224-18 449 6 265 18 511-5v134H0z" fill="#f9b9c9"/>'+
      '<path d="M114 418q-25-32 1-41 19-4 22 7 1-34 30-17 10 8 10 22 28-5 28 8 0 19-28 21z" fill="#dd819f"/><path d="M136 413q-2-17-23-36m24 37q13-21 32-32" fill="none" stroke="#bd6590" stroke-width="4"/><path d="M91 438q0-24 24-24 18 3 21 24z" fill="#9cace2"/><path d="M748 452q2-52 45-52 47 0 54 52z" fill="#b3ce93"/><g fill="#9bafd9"><circle cx="777" cy="410" r="5"/><circle cx="804" cy="405" r="5"/><circle cx="817" cy="421" r="5"/></g><path d="M750 467v-31m0 13-11-9m11 10 12-15" stroke="#8bb27f" stroke-width="3"/><g fill="#f58ea4"><circle cx="738" cy="438" r="5"/><circle cx="762" cy="433" r="6"/><circle cx="750" cy="435" r="5"/></g>';
    const board=keepBoard?'<g data-ge-finished-chalkboard><rect x="310" y="107" width="340" height="307" rx="31" fill="#ca798d" opacity=".3"/><rect x="310" y="98" width="340" height="307" rx="31" fill="#fff1f4"/><path d="M480 114v276M325 252h311" fill="none" stroke="#efc1cc" stroke-width="2" stroke-dasharray="7 7"/><path d="M478 136Q464 179 389 240M478 151Q535 217 571 229M481 214v123" fill="none" stroke="#f3a268" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></g>':'';
    return svg('write',background+board)+(done?BambooArt.celebrate():'');
  }
  return {wardrobe,icon,know,reading,prize,writing};
})();
