/* Original vector scenery. All coordinates use a 960 × 540 stage. */
(() => {
  const palettes = {
    map:['#97e1ff','#f3fbff','#9ed683','#77b878'],
    learn:['#9adff5','#fff1cc','#e7ac7d','#d68c74'],
    know:['#ffd3d0','#ffe7d2','#f8adad','#ed898d'],
    read:['#9bdff1','#e7ffed','#cbe592','#97c780'],
    quiz:['#f6a69a','#ffdc91','#edb37d','#e69873'],
    write:['#ffd6c1','#fff2df','#ffc1ae','#ffa593']
  };
  const boats = `<g stroke-linejoin="round" stroke-linecap="round">
    <path d="M345 75L340 321M507 12L506 324M641 82L644 313" stroke="#9d654c" stroke-width="9" fill="none"/>
    <path d="M160 195Q290 145 346 81Q395 152 508 15Q627 115 731 218M347 83L505 321M509 15L640 321M640 82L566 326M640 82L733 239" stroke="#6c554d" stroke-width="2.4" fill="none" opacity=".81"/>
    <path class="furled-sail" d="M323 64q21 14 48 34m108-76q44 28 74 49m65-5q28 21 55 37" stroke="#fff1c9" stroke-width="12" fill="none"/>
    <path class="full-sail" d="M339 81q18 17 24 55q14 28 33 27q-27 2-58 12ZM506 28q32 35 57 60q25 35 20 74q-36-9-78 22ZM640 92q31 17 57 46q-13 16-58 30Z" fill="url(#sail)" stroke="#fff4d2" stroke-width="3"/>
    <path d="M165 210Q141 185 158 175q12-7 20 9q-9-9-11 0Q180 215 264 221L305 252Q372 266 428 256L552 233Q584 231 591 264Q658 261 725 209Q749 190 737 178q-7-8-16 3q1-18 14-19q21 5 20 24Q737 250 715 297Q675 354 635 388L405 405Q296 408 254 376Q216 354 205 277Q173 251 165 210Z" fill="url(#wood)" stroke="#a55743" stroke-width="4"/>
    <path d="M182 219q120 6 134 52m-110-14q43 20 114 21m-100 40q60 29 153 17m-142 11q49 31 146 24m145-97q46 15 165-26m-170 47q70 0 159-19m-122 64q34 3 90-19m-95 46q33 2 74-13" stroke="#ad5e43" stroke-width="4" fill="none" opacity=".48"/>
    <path d="M389 292q111-39 203-24q-53 19-56 32q-20 17-60 41q-70 16-94-10q56-10 100-38q-54 26-114 13Z" fill="#ea9b67" stroke="#cc7a58" stroke-width="4"/>
    <path d="M424 400v-42a43 43 0 0 1 86 0v42" fill="#b46445" stroke="#f9bd88" stroke-width="8"/>
    <path d="M444 398v-42m20 42v-51m22 51v-43" stroke="#d98e66" stroke-width="4"/>
    <path d="M202 214h88m-66 0v46m20-46v55m21-55v56" stroke="#cf885d" stroke-width="5" fill="none"/>
    <path d="M643 70q22-13 51 8q-31 0-51 15Z" fill="#ffe7ac"/>
    <g fill="#fcc58c" stroke="#bc744e" stroke-width="3"><circle cx="331" cy="290" r="7"/><circle cx="590" cy="284" r="7"/><circle cx="625" cy="276" r="7"/><circle cx="660" cy="266" r="6"/></g></g>`;
  function shore(){
    return `<path d="M0 270h117l17 16H0Z" fill="#e7a363"/><path d="M13 271v-49h28v49m5 0v-77h36v77m8 0v-43h28v43" fill="#ffd8ab"/>
      <path d="M9 225l19-29 19 29m-5-26l22-44 23 44m0 31l17-27 19 27" fill="#e6875d"/>
      <path d="M25 250v11m41-35v14m38 11v11" stroke="#bd785f" stroke-width="5"/>
      <path d="M809 305q21-29 64-32q15 0 36 16q-55 4-100 16Z" fill="#406890"/><circle cx="883" cy="285" r="3" fill="#eafef8"/>`;
  }
  function streetProps(){
    return `<path d="M278 353v-132m16 132v-132m19 132v-132m20 132v-132m20 132v-132m20 132v-132" stroke="#d18c74" stroke-width="13"/>
      <ellipse cx="484" cy="327" rx="151" ry="126" fill="#a4bb75"/><g><rect x="395" y="79" width="196" height="249" rx="12" fill="#e1ed9c" opacity=".55"/>
      <path d="M394 82h201l-22-41H409Z" fill="#83a26d"/><path d="M441 42l-13 39m49-39l-7 39m46-39l4 39m36-39l14 39" stroke="#c4cf91" stroke-width="14"/>
      <rect x="397" y="275" width="216" height="103" rx="8" fill="#c3ce7e"/>
      <ellipse cx="498" cy="253" rx="49" ry="55" fill="#f0b7b1"/><ellipse cx="472" cy="203" rx="13" ry="15" fill="#ffe3d5"/><ellipse cx="513" cy="199" rx="13" ry="15" fill="#ffe3d5"/>
      <circle cx="473" cy="205" r="5.2" fill="#626062"/><circle cx="514" cy="201" r="5.2" fill="#626062"/>
      <rect x="468" y="264" width="17" height="15" rx="4" fill="#597b79"/></g>
      <path d="M625 347V135" stroke="#8b8777" stroke-width="8"/><circle cx="625" cy="116" r="51" fill="#f1b958"/><circle cx="625" cy="116" r="38" fill="#fff3d6"/>
      <path d="M599 107h27V96l26 20-26 22v-12h-27Z" fill="#efb653"/>
      <g><ellipse cx="824" cy="300" rx="29" ry="47" fill="#f7ab57"/><ellipse cx="812" cy="286" rx="8" ry="9" fill="#fff2dc"/><ellipse cx="833" cy="283" rx="8" ry="9" fill="#fff2dc"/>
      <circle cx="814" cy="287" r="3.4" fill="#684842"/><circle cx="835" cy="284" r="3.4" fill="#684842"/></g>
      <path d="M0 418H960M0 453H960M0 486H960m318-68l-26 35m123-35l-22 35m125-35l-13 35m125-35l10 35m93-35l20 35m95-35l27 35" stroke="#9b5a4e" stroke-width="2.8" opacity=".22"/>`;
  }
  function cloud(x,y,s=1){return `<g opacity=".8" transform="translate(${x} ${y}) scale(${s})"><path d="M0 27q6-17 25-16 7-23 34-17 17 2 23 22 21-1 29 11 5 13-14 14H10Q-7 41 0 27Z" fill="#fff8ed"/></g>`;}
  function shrub(x,y,s,color='#50ae83'){ return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="11" rx="43" ry="10" fill="#40476a" opacity=".11"/><path fill="${color}" d="M-42 10C-54-15-28-34-12-24C-4-53 32-45 31-21C53-23 62 17 36 18H-25Q-38 18-42 10Z"/><path d="M-33-4q12-16 25-10m9-8q8-13 18-5" fill="none" stroke="#fffbee" stroke-width="4" stroke-linecap="round" opacity=".28"/></g>`;}
  function hills(){return '<path d="M0 315Q65 188 166 245Q255 223 322 328Q429 214 563 309Q660 180 817 240Q878 225 960 291V540H0Z" fill="url(#hill)"/><path d="M0 355Q120 272 262 330Q403 249 590 350Q753 255 960 330V540H0Z" fill="#98cd9f"/><path d="M0 394Q158 326 336 392Q586 296 755 384Q864 363 960 386V540H0Z" fill="url(#ground)"/>';}
  function scene(kind){
    const c=palettes[kind]||palettes.map;
    const g=`<defs><linearGradient id="sky" x2=".15" y2="1"><stop stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient><linearGradient id="ground" x2="0" y2="1"><stop stop-color="${c[2]}"/><stop offset="1" stop-color="${c[3]}"/></linearGradient><linearGradient id="hill" x2="0" y2="1"><stop stop-color="#81ccb4"/><stop offset="1" stop-color="#5bb4a6"/></linearGradient><linearGradient id="sea" x2="0" y2="1"><stop stop-color="#55c9cb"/><stop offset="1" stop-color="#208f9d"/></linearGradient><linearGradient id="wood" x2="0" y2="1"><stop stop-color="#f4b277"/><stop offset="1" stop-color="#ba5f43"/></linearGradient><linearGradient id="sail" x2="0" y2="1"><stop stop-color="#fff9de"/><stop offset="1" stop-color="#e9bf89"/></linearGradient><radialGradient id="sun"><stop stop-color="#fffae5"/><stop offset="1" stop-color="#fff3bc" stop-opacity=".38"/></radialGradient></defs>`;
    let decor='';
    if(kind==='quiz'){
      decor = `<ellipse cx="713" cy="142" rx="463" ry="240" fill="url(#sun)"/>${cloud(44,119,1.2)}${cloud(729,102,.9)}<path d="M0 257l62-19 49 4 39-74 35 62 24-30 31 69Z" fill="#f7c29d" opacity=".8"/><rect y="280" width="960" height="260" fill="url(#sea)"/><g class="water" stroke="#ddfff1" stroke-width="4" opacity=".55" stroke-linecap="round"><path d="M12 322h49m42 29h66m57-47h71m480 20h104m-150 43h34m116 14h57M8 398h56"/></g>${shore()}<g class="ship">${boats}</g><path d="M0 414Q452 397 960 412V540H0Z" fill="url(#ground)"/><path d="M0 412Q450 399 960 408" fill="none" stroke="#ffdcaa" stroke-width="11"/><g fill="#986b76"><rect x="35" y="387" width="17" height="45" rx="7"/><rect x="158" y="381" width="17" height="47" rx="7"/><rect x="783" y="382" width="17" height="44" rx="7"/><rect x="913" y="383" width="17" height="45" rx="7"/></g><path d="M47 397q57 22 120-6m625 2q61 29 129-1" fill="none" stroke="#645864" stroke-width="5"/>`;
    }else if(kind==='learn'){
      decor=`${cloud(520,128,1.25)}${cloud(738,161,1)}<path d="M0 371H960V540H0Z" fill="url(#ground)"/><path d="M0 443Q479 438 960 447m0 35Q479 470 0 484" fill="none" stroke="#bb7369" stroke-width="4" opacity=".4"/><g><rect x="0" y="94" width="251" height="309" rx="25" fill="#fbd3a0"/><path d="M0 119h260l-23-50H0Z" fill="#ec8b70"/><rect x="29" y="179" width="148" height="111" rx="19" fill="#8eb8b0" stroke="#fff1c7" stroke-width="12"/><path d="M102 180v109m-66-55h136" stroke="#fff1c7" stroke-width="7"/><rect x="710" y="140" width="249" height="259" rx="18" fill="#fbe0ae"/><rect x="754" y="247" width="175" height="104" rx="13" fill="#597880"/><path d="M703 222l32-62h216l9 62Z" fill="#f79774"/><path d="M767 160h37l-14 62h-38m104-62h37l-5 62h-39m80-62h28l3 62h-34" fill="#fff4ce"/><path d="M757 351h170" stroke="#fff0c1" stroke-width="14" stroke-linecap="round"/></g>${shrub(205,419,.7)}${shrub(742,419,.72,'#8cbc83')}`;
      decor+=streetProps();
    }else if(kind==='map'||kind==='read'){
      decor=`${cloud(119,149,1.3)}${cloud(415,109,.9)}${cloud(734,145,1.2)}${hills()}${shrub(93,395,1.15)}${shrub(871,410,1.65)}${shrub(786,348,.7,'#82ba8c')}`;
      if(kind==='map') decor += '<path d="M-30 549Q254 394 456 461Q718 517 979 380" stroke="#f6d6a4" stroke-width="55" stroke-linecap="round" fill="none"/><g opacity=".6" fill="none" stroke="#fff7d7"><circle cx="807" cy="257" r="63" stroke-width="5"/><path d="M793 319l-16 49h59l-18-49m-11-126v126m-64-63h128m-108-46l90 91m-90 0l90-91" stroke-width="4"/></g>';
      if(kind==='read')decor+='<ellipse cx="590" cy="442" rx="145" ry="17" fill="#507258" opacity=".18"/><path d="M497 390q88-20 175 0v40q-90 39-175 0Z" fill="#ad6e46"/><ellipse cx="584" cy="390" rx="88" ry="28" fill="#e8ad74"/><ellipse cx="584" cy="391" rx="67" ry="19" fill="none" stroke="#bb865e" stroke-width="4"/><path d="M792 348v83" stroke="#9b7553" stroke-width="8" stroke-linecap="round"/><path d="M792 330l9 15 18 4-13 12 2 16-16-8-15 8 3-17-14-11 18-4Z" fill="#ffe384" stroke="#edab57" stroke-width="3"/>';
    }else{
      decor = `<ellipse cx="470" cy="348" rx="380" ry="230" fill="#fff3d7" opacity=".29"/><path d="M0 404Q427 354 960 400V540H0Z" fill="url(#ground)" opacity=".55"/>${shrub(112,431,.76,'#dc8e89')}${shrub(842,432,.72,'#f2ad9a')}<ellipse cx="210" cy="472" rx="29" ry="7" fill="#67516a" opacity=".13"/><path d="M182 468q9-25 22-19 10-14 20 5l13 14Z" fill="#e7a9c7"/><circle cx="786" cy="424" r="7" fill="#f6da7f"/><circle cx="809" cy="430" r="4" fill="#fff3cc"/>`;
    }
    return `<svg class="scenery" viewBox="0 0 960 540" aria-hidden="true" preserveAspectRatio="none">${g}<rect width="960" height="540" fill="url(#sky)"/>${decor}</svg>`;
  }
  // Re-drawn from the authorized visual reference. Each actor is a vector rig:
  // body, eyes, hands, feet and mouth can move separately, without video frames.
  let serial = 0;
  const oval = (x,y,rx,ry,color) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
  const part = (p, color, stroke='', width=0) => `<path d="${p}" fill="${color}" stroke="${stroke||'none'}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const round = (x,y,w,h,r,color) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
  const limb = (kind, p, color, width=10) => `<g class="limb ${kind}">${part(p,'none',color,width)}</g>`;
  const eyes2 = (x,y,space,r,iris='#59352e') => `<g class="eyes">${[x,x+space].map(a=>oval(a,y,r,r*1.11,'#fff8e9')+oval(a+1.8,y+1,r*.63,r*.71,iris)+oval(a+.5,y-2,r*.21,r*.23,'#fff')).join('')}</g>`;
  const eye = (x,y,r,iris='#775145') => `<g class="eyes">${oval(x,y,r,r,'#fff7df')}${oval(x+1,y,r*.66,r*.66,iris)}${oval(x-2,y-3,r*.23,r*.23,'white')}</g>`;
  const mouth = (x,y,c='#713e38') => `<g class="mouth">${oval(x,y,5.3,3.6,c)}${oval(x+.5,y+1.7,3.1,1.6,'#f68b8a')}</g>`;
  const schemes = {
    dog:['#72d5ff','#1669c9','#03488e'], alpaca:['#fffdf0','#e2d3b4','#b9a488'],
    swing:['#ffcfbb','#f49483','#a7566a'], builder:['#b4ce58','#67942e','#315d32'],
    shades:['#bbb9ff','#7d75dd','#5145aa'], radio:['#fc8676','#d2484b','#9a293a'],
    reader:['#93d3dc','#47758c','#243440'], monocle:['#fff08a','#e8b84d','#c57a36'],
    boy:['#ffddb2','#f0aa7f','#cb7660'], portorange:['#ffab60','#df6940','#9c3e36'],
    portgreen:['#8cb674','#51897b','#374d51'], pirateblue:['#7ac5e1','#4599bf','#355e89'],
    piratered:['#f28a71','#da5a52','#a02b44'], robot:['#e3e1d8','#a8b7bf','#657783'], pink:['#ffaaae','#ef7898','#a84264'], monkey:['#dfa76f','#b47c49','#805430']
  };
  function actor(name,cls=''){
    const colors=schemes[name];
    if(!colors) throw new Error('Unknown actor '+name);
    const id='paint'+(++serial), ink=`url(#${id})`, shadow=colors[1], dark=colors[2];
    const foot=(x,y,rx=12) => oval(x,y,rx,7,shadow);
    const body = part('M44 103 Q42 62 64 48 Q88 32 116 41 Q143 46 147 86 Q154 128 125 145 Q94 161 62 147 Q45 138 44 103Z',ink);
    let bits='';
    if(name==='dog'){
      bits = `
       ${foot(79,153,16)}${foot(113,153,16)}
       ${part('M74 111q22-12 47 0l3 26q-17 18-47 4Z','#f48d3e')}${part('M78 138q22 6 42 0l-5 13-14 2-7-7-5 7-13-2Z','#5bbae0')}
       ${limb('armL','M76 118Q62 123 63 139','#8ccff5',9)}${limb('armR','M118 117Q132 123 132 135','#82cafa',9)}
       ${part('M53 42Q19 35 19 49Q20 68 47 78L68 60Z',shadow)}${part('M130 43Q164 34 168 49Q166 67 142 80L121 60Z',shadow)}
       ${part('M49 48q8-22 46-23q37 0 47 25q15 27 5 46q-12 26-51 26q-45 0-52-27q-4-18 5-47Z',ink)}
       ${part('M89 42q5-8 11 0l4 43-17 1z','#fcf2dc')}${oval(95,96,43,21,'#ffefdf')}${eyes2(72,77,49,14,'#805529')}
       ${oval(95,92,10,7,'#ab481d')}${oval(93,89,4,2,'#ee8d44')}${mouth(96,105)}
       ${oval(81,151,12,6,'#fff8e6')}${oval(112,151,13,6,'#fff8e6')}`;
    } else if(name==='alpaca'){
      bits = `
       ${foot(82,158)}${foot(109,158)}
       ${part('M64 147Q55 134 59 117Q51 101 61 87Q53 72 68 56L122 56Q137 74 131 91Q141 109 132 123Q135 138 119 151Z',ink)}
       ${oval(71,45,12,21,shadow)}${oval(118,45,12,21,shadow)}
       ${oval(94,54,40,28,ink)}${oval(74,32,18,16,ink)}${oval(95,27,20,17,ink)}${oval(116,34,16,15,ink)}
       ${oval(94,62,26,17,'#f0d7c0')}${eyes2(80,56,28,5.5)}${oval(94,67,5,3,'#98715e')}${mouth(95,73,'#98715e')}`;
    } else if(name==='swing'){
      bits = `
        ${part('M63 91L50 4M130 92L144 4','none','#6c9f83',4)}
        ${oval(96,99,49,32,'#8975b9')}${oval(96,99,43,24,'#b59cd3')}
        ${oval(97,82,25,23,ink)}${eyes2(89,78,16,4)}${mouth(98,88)}
        ${part('M49 99q40 28 95 0q-6 35-43 40q-43-3-52-40Z','#b09bcc')}${part('M57 111q41 23 74 4','none','#e2cbeb',5)}`;
    } else if(name==='builder'){
      bits = `
        ${foot(69,150)}${foot(120,150)}${body}
        ${part('M46 66q1-38 42-44q43-3 55 36l12 4q6 8-3 14q-59 10-116-1q-6-7 10-9Z','#ffd156')}
        ${round(82,33,23,29,4,'#ef9b32')}${part('M88 41h10m-10 6h10m-10 6h10','none','#ffde75',2)}
        ${eyes2(73,90,43,9.3,'#45553c')}${part('M57 85l34 4m11 1 32-7','none','#83a53b',7)}
        ${limb('armL','M53 115q0 13 18 10','#a9c966',13)}${limb('armR','M140 114q9 8-1 18','#a9c966',13)}
        ${round(63,110,24,24,4,'#f27b40')}${oval(75,109,13,4,'#ffe698')}${mouth(94,111)}`;
    } else if(name==='shades'){
      bits = `
        ${foot(70,151)}${foot(120,151)}
        ${part('M107 46q-3-22 11-23q12 0 12 17q16-10 20 1q2 15-19 21Z','#544dc0')}${body}
        ${part('M48 114q44 19 98-2q-4 34-45 41q-44 1-53-39Z','#6252bd')}
        ${limb('armL','M53 104q-14 13-9 25','#a099e9',13)}${limb('armR','M138 107q13 8 6 21','#a099e9',13)}
        ${round(47,64,44,31,8,'#b5c44e')}${round(99,64,44,31,8,'#b5c44e')}
        ${part('M53 72h31m-31 8h31m-31 8h31m21-16h31m-31 8h31m-31 8h31m-45-10h9','none','#5e7b33',4)}
        ${mouth(96,109)}`;
    } else if(name==='radio'||name==='monocle'){
      const blue=name==='radio'?'#6ebee9':'#3b9db5';
      bits = `
        ${foot(74,149)}${foot(118,149)}
        ${name==='radio'?part('M57 63Q53 11 93 13q49 1 46 47','none','#333c56',11):part('M82 43l-7-22m39 22 10-21','none','#e8bf62',9)}
        ${body}
        ${name==='radio'?round(35,70,15,46,7,'#75c0e5')+round(140,70,15,46,7,'#75c0e5'):''}
        ${round(60,59,70,64,20,blue)}
        ${round(66,64,58,54,17,name==='radio'?'#ff9b82':'#ffe899')}
        ${name==='radio'?eye(94,78,8,'#675348')+eye(94,101,8,'#675348'):eye(95,88,15,'#75513f')}
        ${part('M70 83h50m-50 17h50','none',blue,5)}
        ${limb('armL','M49 112q-7 8 4 15',shadow,11)}${limb('armR','M143 112q12-1 11-13',shadow,11)}
        ${mouth(97,135)}`;
    } else if(name==='reader'){
      bits = `
        ${foot(73,150)}${foot(117,150)}${body}
        ${part('M46 71q15 26 98 4q-5 53-49 51q-43 1-49-55Z',dark)}
        ${part('M66 91q9-8 17 0m25 0q7-8 16-1','none','#f8aa98',3)}
        ${part('M54 95q26-4 42 6q16-10 44-8l-5 31q-22-4-39 8q-19-11-43-9Z','#738492')}
        ${part('M96 101v30','none','#acb2b8',2)}
        ${limb('armL','M46 111q6 10 14 9','#f0a191',10)}${limb('armR','M146 111q-5 10-12 10','#f0a191',10)}
        ${oval(72,150,12,6,'#f0a191')}${oval(120,150,12,6,'#f0a191')}`;
    } else if(name==='robot'){
      bits = `${foot(74,146,14)}${foot(117,146,14)}${round(63,97,66,45,8,ink)}${round(82,109,28,12,3,'#535f6b')}
        ${limb('armL','M66 109q-19 5-20 17','#bf7159',12)}${limb('armR','M125 110q15 2 17 19','#bf7159',12)}
        <g transform="rotate(-10 96 68)">${round(47,45,102,61,8,'#ce9479')}${round(46,41,90,57,6,ink)}
        ${round(54,49,75,41,3,'#344a52')}${round(64,58,55,3,1,'#739497')}${eye(89,71,9,'#427a82')}</g>`;
    } else if(name==='pink'){
      bits = `${foot(72,148,15)}${foot(118,148,15)}${limb('armL','M56 96q-11 18-24 22',shadow,16)}${limb('armR','M137 98q13 17 22 14',shadow,16)}${body}
        ${part('M69 47l8-25 28 17z','#4f5b73')}${part('M74 34l18 3m-15-9l8 2','none','#ef7d9d',3)}
        ${oval(94,119,22,25,'#fbd0ac')}${eye(90,73,18,'#52768f')}${mouth(94,99)}
        ${part('M61 68l2 5m-9 1l3 5m73 21l3 5m-3-43l-3 3m-3-10l-3 4','none','#b45579',2)}`;
    } else if(name==='monkey'){
      bits = `<g transform="rotate(172 96 87)">${part('M116 110q65 11 48-37q-5-13-15-4','none','#9f6d45',9)}
        ${limb('armL','M67 100q-19 9-23-4','#b68053',10)}${limb('armR','M125 102q17 10 28-6','#b68053',10)}
        ${foot(83,144)}${foot(113,144)}${oval(96,111,37,32,ink)}${oval(58,68,14,16,shadow)}${oval(133,70,14,16,shadow)}
        ${oval(96,72,42,39,ink)}${oval(96,80,32,27,'#edb689')}${eyes2(82,72,28,5.5,'#634a3a')}${mouth(96,90)}</g>`;
    } else if(name==='boy'){
      bits = `
        ${part('M70 120q30-14 53 0l-5 24-11 3-10-7-8 8-15-4Z','#416fab')}
        ${part('M72 116l9-11h29l14 10-4 12H74Z','#edf4fa')}${part('M76 121l6-12h8l-4 11h20l-3-11h9l8 12-3 20H77Z','#528bd1')}
        ${part('M97 122l2 4 5 1-3 4 1 4-5-2-4 2 1-5-3-3 4-1Z','#8dc3ff')}
        ${limb('armL','M77 116q-14 9-15 25','#f8bb98',7)}${limb('armR','M119 118q10 12 16 15','#f8bb98',7)}
        ${part('M84 143l-2 10m27-10 1 10','none','#f1b48c',8)}${oval(80,154,11,5,'#608cd2')}${oval(113,154,11,5,'#608cd2')}
        ${oval(95,79,40,37,ink)}${oval(56,89,7,8,shadow)}${oval(133,89,7,8,shadow)}
        ${part('M53 75q-13-33 12-47q29-19 58 1q19 8 16 38q-7 3-13-9q-3 16-20 7q-3 15-19 6q-8 13-21 7q-4-1-5 13Z','#6c3e32')}
        ${eyes2(80,85,29,10.8,'#588087')}${oval(95,95,4,3,'#b07058')}${mouth(97,105)}`;
    } else {
      const pirate=name.indexOf('pirate')===0, green=name==='portgreen', orange=name==='portorange';
      const head= (pirate? part('M45 126q16-75 42-90q14-14 31-1q-6 2-9 12q41 19 41 70q-12 32-53 34q-31 1-52-25Z',ink) : body);
      bits = `
        ${foot(70,149)}${foot(94,151,10)}${foot(118,149)}
        ${green?part('M59 58l-3-25 21 14m36-3 20-12-3 23','#e7d28b'):''}
        ${head}${pirate?oval(99,86,28,29,'#ffcfab'):''}
        ${green?eyes2(76,85,37,7.4):orange?eye(94,81,17):eyes2(90,77,19,6.1)}
        ${limb('armL','M51 105q-14 10-14 24',shadow,11)}${limb('armR','M140 103q14 9 13 24',shadow,11)}
        ${mouth(96,107)}`;
    }
    return `<svg class="mascot ${cls} actor-${name}" viewBox="0 0 192 168" aria-hidden="true">
      <defs><radialGradient id="${id}" cx=".34" cy=".22" r=".85"><stop stop-color="${colors[0]}"/><stop offset=".65" stop-color="${colors[1]}"/><stop offset="1" stop-color="${colors[2]}"/></radialGradient></defs>
      ${oval(97,154,54,9,'#55465926')}<g class="toy">${bits}</g></svg>`;
  }
  const mascot = actor;
  window.Art={scene,mascot};
})();
