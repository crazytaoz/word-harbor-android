/* Layered drawings derived from the observed EP11 staging, not extracted art. */
const PersonArt=(()=>{
  const svg=(scene,defs,body)=>'<svg class="ren-art" data-ren-art="'+scene+'" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>'+defs+'</defs>'+body+'</svg>';
  const tree=(x,y,k,col)=>'<g transform="translate('+x+' '+y+') scale('+k+')"><path d="M-8 9v133h16V11z" fill="#98623f"/><path d="M3 80q22 0 40-30" fill="none" stroke="#985d3e" stroke-width="8" stroke-linecap="round"/><circle cy="3" r="52" fill="'+col+'"/><circle cx="39" cy="46" r="22" fill="#ffb965"/></g>';
  const hills='<rect width="960" height="540" fill="url(#ren-sky)"/><path d="M0 166Q92 91 187 170Q260 102 376 185Q474 87 624 176Q762 83 960 173V342H0Z" fill="#d2f3ff"/><path d="M0 252Q157 154 339 209T686 203T1050 179V359H0Z" fill="#459f7b"/><path d="M0 304Q172 234 357 270T675 266T980 258V412H0Z" fill="#a2ce70"/><path d="M0 319Q250 303 422 320T960 307V540H0Z" fill="#ffd491"/>';
  const sky='<linearGradient id="ren-sky" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#75cdfa"/><stop offset="1" stop-color="#e0fbfd"/></linearGradient>';
  function stiltKid(state,last){
    const t=state.index, x=Math.min(440,136+t*42), isSlip=!!state.recovery;
    const left=isSlip?-101:t%2?-44:-76,right=isSlip?108:t%2?70:39;
    const h=isSlip?201:165;
    return '<g transform="translate('+x+' '+h+')"><ellipse cx="'+left+'" cy="'+(374-h)+'" rx="18" ry="5" fill="#96754d" opacity=".34"/><ellipse cx="'+right+'" cy="'+(374-h)+'" rx="18" ry="5" fill="#96754d" opacity=".34"/>'+
      '<g class="'+(last==='walk'||last==='splash'?'ren-stride':'')+'">'+
      '<path d="M-16 87L'+left+' '+(374-h)+'M24 94L'+right+' '+(374-h)+'" fill="none" stroke="#ad805c" stroke-width="9" stroke-linecap="round"/>'+
      '<path d="M-18 83L'+(left-2)+' '+(369-h)+'M22 90L'+(right-2)+' '+(369-h)+'" fill="none" stroke="#e1ae79" stroke-width="3"/>'+
      '<ellipse cx="9" cy="78" rx="30" ry="38" fill="#eabf54"/><path d="M-25 55q12-19 25 3l-9 24-19-9M26 50q11-3 15 10l-13 24-14-10" fill="#5b93d9"/>'+
      '<path d="M-24 104h24v13h-24zM25 104h25v13H25z" fill="#ed7452"/><path d="M-28 112H4v7h-32zM21 112h31v7H21z" fill="#fff9df"/>'+
      '<ellipse cy="12" rx="47" ry="40" fill="#f3bd55"/><ellipse cx="20" cy="15" rx="38" ry="33" fill="#ffd8a0"/>'+
      '<circle cx="-24" cy="17" r="15" fill="#f1ad47"/><path d="M-47 4Q-9-24 46-9l15 11q-34 2-108 14z" fill="#f37353"/>'+
      '<rect x="3" y="-19" width="38" height="18" rx="8" fill="#438ac0"/><path d="m11-15 12 0-5 10H7z" fill="#9de7ef"/>'+
      (isSlip?'<path d="m14 14 8 3m16-3-7 3" fill="none" stroke="#693b34" stroke-width="3"/>':'<ellipse cx="20" cy="15" rx="4" ry="6" fill="#593b39"/><ellipse cx="40" cy="14" rx="4" ry="6" fill="#593b39"/>')+
      '<ellipse cx="33" cy="29" rx="7" ry="5" fill="#a95045"/><circle cx="-15" cy="64" r="8" fill="#ffda9d"/><circle cx="26" cy="66" r="8" fill="#ffda9d"/></g>'+
      (state.index===0||isSlip||last==='stand'?'<text class="ren-reveal" x="-59" y="188" font-size="151" font-weight="800" fill="#fff3ba" stroke="#e79666" stroke-width="4">人</text>':'')+
      '</g>';
  }
  function walk(state,last){
    const part=PersonWalk.sectionAt(state.index),step=part.step,shift=(state.index*64)%820;
    let back=hills+tree(126-shift*.35,174,1.1,'#80bf63')+tree(530-shift*.55,187,.75,'#ffc460')+tree(830-shift*.49,147,1.08,'#f39855')+tree(1090-shift*.42,175,.83,'#ffb957');
    if(part.id==='road'&&step<2){
      back=back.replace('fill="url(#ren-sky)"','fill="#ffd4b9"');
      back+='<g fill="#fff3cd"><path d="M288 54l5 13 14 2-11 8 4 14-12-8-12 8 4-14-11-8 14-2z"/><path d="M466 109l4 10 11 1-8 7 3 10-10-6-9 6 3-10-8-7 11-1z"/><path d="M730 52l5 12 13 2-10 8 3 13-11-7-11 7 3-13-10-8 13-2z"/></g>';
    }
    back+='<g transform="translate('+(856-shift*.36)+' 247)"><ellipse rx="25" ry="13" fill="#ecbb51"/><ellipse cx="4" cy="-19" rx="13" ry="9" fill="#519cd1"/><circle cx="12" cy="-22" r="8" fill="#539bd6"/><path d="m18-22 8 3-8 3z" fill="#f9ba4e"/></g>';
    if(part.id==='pond'){
      const x=688-step*113;
      back+='<g transform="translate('+x+' 380)"><ellipse rx="241" ry="82" fill="#67bad9" stroke="#e4edbb" stroke-width="12"/><ellipse cx="-104" cy="-17" rx="45" ry="14" fill="#61ae67"/><ellipse cx="-105" cy="-31" rx="16" ry="13" fill="#8fc858"/><circle cx="-113" cy="-39" r="5" fill="#f9f8c9"/><circle cx="-98" cy="-39" r="5" fill="#f9f8c9"/><path d="M31-20q28-16 40 8-20 16-46 5l15-9z" fill="#65a866"/></g>';
    }else if(part.id==='ice'){
      back+='<g transform="translate('+(666-step*118)+' 385)"><path d="M-247-38Q-203-81-148-52T-61-65Q40-97 129-67T231-43Q256-11 236 26T209 54Q165 89 109 64T-4 72Q-66 89-114 60T-217 41Q-273 18-247-38Z" fill="#f2fcff"/><ellipse rx="219" ry="53" fill="#9fdcee"/><path d="m-179 19 77-24 43 2m69 34 31-37 83 6m14-18 45-12" fill="none" stroke="#e0f9fc" stroke-width="5"/><g transform="translate(134 -123)"><circle cy="21" r="23" fill="#fafefb"/><circle r="13" fill="#fff"/><path d="m-12-5 16-15 10 17z" fill="#dc6b62"/><circle cx="4" cy="1" r="2" fill="#568395"/></g></g>';
    }else if(part.id==='peel'){
      back+='<path d="M'+(state.recovery==='peel'?465:754-step*96)+' 353q-20 30-45 18 26 33 51-6 14 17 42 13-27-9-33-36z" fill="#ffdc58" stroke="#dbae48" stroke-width="3"/>';
    }else if(part.id==='flags'){
      back+='<g transform="translate('+(763-step*69)+' 151)"><path d="M-104 13V219M104 0v219" stroke="#f4bc4d" stroke-width="8"/><circle cx="-104" cy="13" r="8" fill="#f07e53"/><circle cx="104" r="8" fill="#f07e53"/><path d="M-101 18Q0 73 102 3" fill="none" stroke="#b28862" stroke-width="3"/><path d="m-81 27 38 14-29 31z" fill="#ffa064"/><path d="m-39 42 39 5-15 37z" fill="#72bcc9"/><path d="m5 47 41-9-15 41z" fill="#ed8a9d"/><path d="m49 37 40-23-8 44z" fill="#ffcb64"/></g>';
    }
    const ripple=last==='splash'?'<ellipse class="ren-ripple" cx="447" cy="377" rx="38" ry="13" fill="none" stroke="#d5fbff" stroke-width="5"/>':'';
    return svg('walk',sky,back+ripple+stiltKid(state,last));
  }
  const dog=(x,y)=>'<g transform="translate('+x+' '+y+')"><ellipse cy="27" rx="37" ry="6" fill="#b89168" opacity=".29"/><path d="M-29 11q-23-11-18-27" fill="none" stroke="#f8a650" stroke-width="7" stroke-linecap="round"/><ellipse cy="9" rx="29" ry="15" fill="#f5a34d"/><circle cx="18" cy="-10" r="22" fill="#ffba58"/><ellipse cx="7" cy="-21" rx="10" ry="14" fill="#c57848"/><ellipse cx="31" cy="-3" rx="13" ry="8" fill="#fff0b0"/><circle cx="26" cy="-14" r="4" fill="#513923"/><circle cx="40" cy="-5" r="4" fill="#513923"/><path d="m-17 19-4 9m18-7-2 8m21-9 5 8" stroke="#fff0be" stroke-width="7" stroke-linecap="round"/><path d="m0 9 23 5" stroke="#54adcb" stroke-width="5"/></g>';
  function figure(kind){
    let clothes='#5a91da',hair='#5b4438',skin='#ffd7ac',face='',more='';
    if(kind==='elder'){hair='#f4f3e8';face='<path d="M-27 4Q0 18 26 3Q20 57 1 43-20 49-27 4Z" fill="#fffdf3"/>';more='<path d="M38 34q26-16 15 8v62" fill="none" stroke="#ac7d47" stroke-width="7"/>';}
    if(kind==='giant'||kind==='fallen'){
      const hat='<path d="M-49-33q9-22 35-27t42 26q34 4 21 15t-52 4q-71-9-46-18Z" fill="#ffac4d"/>';
      more=(kind==='giant'?hat:'')+'<path d="M-28 86l-10 34m64-34 18 34" stroke="#cc9c61" stroke-width="7"/>';
    }
    if(kind==='early'){hair='#254366';clothes='#69a154';face='<path d="M-31 6Q-18 27 0 21Q22 26 31 1Q34 42 0 44Q-32 40-31 6Z" fill="#254366"/>';more='<path d="m32 69 83-20" stroke="#a8643d" stroke-width="12" stroke-linecap="round"/>';}
    if(kind==='ancient'){clothes='#d4a84e';more='<path d="m-38 91 176-44" stroke="#985a45" stroke-width="7" stroke-linecap="round"/><path d="m113 49 24-18 28 5-27 21z" fill="#869fb3"/><g fill="#85543c"><circle cy="55" r="8"/><circle cx="-18" cy="74" r="7"/><circle cx="20" cy="77" r="9"/></g>';}
    if(kind==='adult'||kind==='modern'){clothes=kind==='adult'?'#297eac':'#404b77';more=kind==='adult'?'<path d="m-30 70 60-2" stroke="#df7659" stroke-width="7"/>':'<path d="m-17 31 18 26 16-26-12 0-4 15-6-15z" fill="#f5f3df"/><path d="m-3 43 8 0-3 25-7-3z" fill="#bb5258"/>';}
    const pants=kind==='modern'?'#f4e4ae':kind==='early'||kind==='ancient'?skin:'#4f74a9';
    return '<ellipse cy="114" rx="53" ry="8" fill="#725d40" opacity=".23"/><g class="ren-legs"><path d="M-18 79l-6 32m40-30 5 31" fill="none" stroke="'+pants+'" stroke-width="20" stroke-linecap="round"/><path d="M-35 111h23m22 0h24" stroke="#745c49" stroke-width="8" stroke-linecap="round"/></g>'+
      '<path d="M-25 29Q0 21 26 29q18 26 12 56-35 13-76 0-2-41 13-56Z" fill="'+clothes+'"/><path d="m-31 42-16 32m79-32 15 30" stroke="'+skin+'" stroke-width="15" stroke-linecap="round"/>'+
      '<circle cy="-6" r="37" fill="'+skin+'"/><path d="M-37-9Q-41-36-16-44T25-40Q40-35 39-5L23-17l-15-9-18 18-19-6-4 16z" fill="'+hair+'"/><circle cx="-11" cy="0" r="4" fill="#49373a"/><circle cx="14" cy="0" r="4" fill="#49373a"/><path d="M-4 15q6 5 13-1" fill="none" stroke="#a85843" stroke-width="3"/>'+face+more;
  }
  function know(i){
    const door=(x,lit)=>'<g transform="translate('+x+' 137)"><rect width="118" height="233" rx="39" fill="#d7cc8e"/><rect x="13" y="20" width="92" height="190" rx="26" fill="#cac687"/>'+
      (lit?'':'<rect x="13" y="20" width="92" height="190" rx="27" fill="url(#ren-curtain)"/>')+
      '<path d="M7 53Q5 4 54 3Q106-1 111 53" fill="none" stroke="#faf1db" stroke-width="13"/><path d="M7 51v148m104-148v148" fill="none" stroke="#efdfae" stroke-width="8"/></g>';
    const defs='<linearGradient id="ren-cream" x2="1" y2="1"><stop stop-color="#ffe2b1"/><stop offset="1" stop-color="#fff3d4"/></linearGradient><pattern id="ren-curtain" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#fbad69"/><circle cx="4" cy="4" r="2" fill="#ffeac1"/><circle cx="11" cy="11" r="1.6" fill="#ffeac1"/></pattern>';
    const booth=i>0?door(585,i===2)+door(702,i>=3):'';
    const actor=i===2?'<g class="ren-reveal" transform="translate(646 244) scale(.71)">'+figure('elder')+'</g>':
      i===3?'<g class="ren-reveal" transform="translate(760 231) scale(.74 1.05)">'+figure('giant')+'</g>':
      i>=4?'<g class="ren-tumble" transform="translate(794 315) rotate(34) scale(.74 .74)">'+figure('fallen')+'</g><g transform="translate(866 387) rotate(-17)"><g class="ren-hat"><ellipse rx="33" ry="11" fill="#ffad54"/><path d="M-19-4Q-16-26 4-23 23-22 22-4Z" fill="#f69742"/></g></g>':
      '<g class="ren-reveal" transform="translate('+(i===0?507:625)+' 286) scale(.71)">'+figure('adult')+'</g>';
    return svg('know',defs,'<rect width="960" height="540" fill="url(#ren-cream)"/>'+booth+actor+dog(i===0?415:552,368)+(i===0?'<text x="458" y="388" font-size="140" font-weight="800" fill="#956547" opacity=".79">人</text>':''));
  }
  function reading(i,success){
    const color=['#87c847','#ecab4b','#56a66b'];
    const trees=[93,215,465,702,872].map((x,j)=>'<g transform="translate('+(x-28*i)+' '+(j%2?128:139)+')"><path d="M-18-20q-7 123-58 175h153Q30 99 24-22Z" fill="#b78445"/><path d="M-13 20Q-5 89-23 134" stroke="#cf9955" stroke-width="10" fill="none"/><ellipse cy="-19" rx="'+(j%2?82:106)+'" ry="47" fill="'+color[(j+i)%3]+'"/></g>').join('');
    const floor='<path d="M0 365Q215 330 432 359T960 355V540H0Z" fill="#92d56a"/><path d="M0 473Q260 453 490 475T960 463V540H0Z" fill="#8a693b"/>';
    const log='<g transform="translate(211 369)"><path d="M-26-13h52v35h-52z" fill="#b68351"/><ellipse cy="-13" rx="26" ry="9" fill="#ead39f"/><path d="m47 23 2-18m35 18 2-30" stroke="#fbe8c2" stroke-width="7"/><ellipse cx="48" cy="6" rx="14" ry="6" fill="#ef8666"/><ellipse cx="87" cy="-7" rx="13" ry="7" fill="#f7a16e"/></g>';
    const who=['early','ancient',success?'modern':'adult'][i];
    return svg('forest',sky,'<rect width="960" height="540" fill="url(#ren-sky)"/><path d="M0 306Q153 159 343 258T591 278T960 216V460H0Z" fill="#f8d77a"/>'+trees+floor+log+'<g transform="translate(772 364)">'+log+'</g><g transform="translate(496 326) scale(1.05)"><g class="ren-forest-walk">'+figure(who)+'</g></g>');
  }
  function writing(show){
    const backdrop='<rect width="960" height="540" fill="#52cbbd"/><path d="M0 413Q160 393 315 414T683 407T960 401V540H0Z" fill="#72d7c6"/>'+
      '<g transform="translate(165 383)"><ellipse rx="87" ry="18" fill="#42ae9e" opacity=".58"/><path d="M-65 0q1-55 27-51 26-21 51 9 23-25 43 2L58 0Z" fill="#40b8a9"/><path d="M-38-22q-9-33-38-48m38 46q-38-8-52-28" stroke="#1ead8d" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="-46" cy="12" rx="26" ry="12" fill="#eece73"/></g>'+
      '<g transform="translate(817 419)"><ellipse rx="66" ry="16" fill="#41ad9f" opacity=".51"/><path d="M-49 2q-3-60 39-66 50-8 56 66z" fill="#b3a5d6"/><path d="m-43-31 6-4m13-18 6-4m22 2 6 2m25 11 5 5m7 16 6 5" stroke="#f3cb7e" stroke-width="9" stroke-linecap="round"/></g>';
    if(!show)return svg('write','',backdrop);
    const buddies=[['#ed635f',-5,1.3,1],['#74bc63',12,.7,2],['#696ed9',8,1,3],['#eebf4f',-13,1.5,4]].map(([c,dy,k,n],i)=>{
      const x=[168,342,675,820][i],y=425+dy;
      return '<g transform="translate('+x+' '+y+') scale('+k+')"><ellipse cy="41" rx="40" ry="8" fill="#458579" opacity=".4"/><g class="ren-cheer" data-ren-buddy="'+n+'"><path d="M-27 21l-9 20m64-20 9 20m-72-45-11 17m82-17 11 17" stroke="'+c+'" stroke-width="12" stroke-linecap="round"/><ellipse rx="41" ry="39" fill="'+c+'"/><path d="M-28-27q-16-33-4-31l14 28m39 1q14-34 25-30l-11 35" fill="'+c+'"/><ellipse cy="17" rx="19" ry="12" fill="#ffdf91"/>'+
       (n===1?'<ellipse cy="-10" rx="16" ry="16" fill="#fff3d4"/><circle cx="2" cy="-9" r="5" fill="#515079"/>':'<ellipse cx="-13" cy="-10" rx="9" ry="12" fill="#fff3d4"/><ellipse cx="13" cy="-10" rx="9" ry="12" fill="#fff3d4"/><circle cx="-11" cy="-8" r="3" fill="#515079"/><circle cx="14" cy="-8" r="3" fill="#515079"/>')+
       '<path d="M-13 3q13 16 26 0" fill="#8b5364"/></g></g>';
    }).join('');
    return svg('write','',backdrop+buddies);
  }
  function prize(round){
    const drawings=[
      '<rect x="-31" y="9" width="62" height="17" rx="7" fill="#71845e"/><path d="m-32 12 11-22h40l16 22z" fill="#9fae6d"/><path d="M-8-8v-10h21l7 10m-21-9-26-5" fill="#aabe7d" stroke="#768756" stroke-width="5"/>',
      '<ellipse cy="5" rx="31" ry="19" fill="#4a87c9"/><path d="M17 7 50-4v-9h7v19L21 18M-21 26h54m-43-4v5m37-5v5" fill="none" stroke="#495e80" stroke-width="5"/><path d="M0-15v-10m-37-1h74" stroke="#fbc758" stroke-width="5"/><ellipse cx="-15" cy="-2" rx="12" ry="8" fill="#d9f6fc"/>',
      '<rect x="-37" y="-9" width="74" height="30" rx="9" fill="#e96853"/><path d="m-24-9 12-15h31L32-9z" fill="#f68d69"/><path d="m-16-11 8-9H3v9zm23 0v-9h11l7 9z" fill="#bfe7ee"/><circle cx="-23" cy="21" r="9" fill="#526786"/><circle cx="25" cy="21" r="9" fill="#526786"/>',
      '<path d="M-30 6Q-35-32 0-32Q36-32 31 10q8 17-5 19l-9-6-8 9-9-8-9 8-9-9-9 5Q-39 24-30 6Z" fill="#ed8ea0"/><circle cx="-9" cy="-7" r="4" fill="#674954"/><circle cx="11" cy="-7" r="4" fill="#674954"/><path d="M-8 7q8 6 16 0" fill="none" stroke="#b45a74" stroke-width="4"/><path d="M1-32q0-12 12-12" fill="none" stroke="#f9ba7c" stroke-width="4"/>'
    ];
    return '<g data-ren-prize="'+round+'">'+drawings[round]+'</g>';
  }
  return {walk,know,reading,writing,prize};
})();
