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
  const boats = '<path d="M231 320Q260 351 465 351Q608 349 740 286Q718 357 655 385Q601 411 422 398L315 391Q255 379 231 320Z" fill="url(#wood)" stroke="#a3523e" stroke-width="6"/><path d="M255 344Q430 398 698 338M279 367Q471 417 658 369" fill="none" stroke="#a75c43" stroke-width="5" opacity=".52"/><path d="M297 392V364a34 34 0 0 1 68 0v39" fill="#763928" stroke="#fac28e" stroke-width="8"/><path d="M435 109v248m135-232v225m-259-73L435 127l135 31 133 140" stroke="#8c5c45" fill="none" stroke-width="6" stroke-linecap="round"/><path d="M440 137Q524 172 547 247Q502 227 440 255Z" fill="url(#sail)" stroke="#fdf0c5" stroke-width="4"/><path d="M575 153Q646 175 673 238Q620 235 575 261Z" fill="#f9e7bc" stroke="#fff3d2" stroke-width="4"/><path d="M437 112l49 9-49 24Z" fill="#ee776b"/><circle cx="487" cy="359" r="8" fill="#fce1a4"/><circle cx="548" cy="354" r="8" fill="#fce1a4"/><circle cx="608" cy="340" r="8" fill="#fce1a4"/>';
  function cloud(x,y,s=1){return `<g opacity=".8" transform="translate(${x} ${y}) scale(${s})"><path d="M0 27q6-17 25-16 7-23 34-17 17 2 23 22 21-1 29 11 5 13-14 14H10Q-7 41 0 27Z" fill="#fff8ed"/></g>`;}
  function shrub(x,y,s,color='#50ae83'){ return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="11" rx="43" ry="10" fill="#40476a" opacity=".11"/><path fill="${color}" d="M-42 10C-54-15-28-34-12-24C-4-53 32-45 31-21C53-23 62 17 36 18H-25Q-38 18-42 10Z"/><path d="M-33-4q12-16 25-10m9-8q8-13 18-5" fill="none" stroke="#fffbee" stroke-width="4" stroke-linecap="round" opacity=".28"/></g>`;}
  function hills(){return '<path d="M0 315Q65 188 166 245Q255 223 322 328Q429 214 563 309Q660 180 817 240Q878 225 960 291V540H0Z" fill="url(#hill)"/><path d="M0 355Q120 272 262 330Q403 249 590 350Q753 255 960 330V540H0Z" fill="#98cd9f"/><path d="M0 394Q158 326 336 392Q586 296 755 384Q864 363 960 386V540H0Z" fill="url(#ground)"/>';}
  function scene(kind){
    const c=palettes[kind]||palettes.map;
    const g=`<defs><linearGradient id="sky" x2=".15" y2="1"><stop stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient><linearGradient id="ground" x2="0" y2="1"><stop stop-color="${c[2]}"/><stop offset="1" stop-color="${c[3]}"/></linearGradient><linearGradient id="hill" x2="0" y2="1"><stop stop-color="#81ccb4"/><stop offset="1" stop-color="#5bb4a6"/></linearGradient><linearGradient id="sea" x2="0" y2="1"><stop stop-color="#55c9cb"/><stop offset="1" stop-color="#208f9d"/></linearGradient><linearGradient id="wood" x2="0" y2="1"><stop stop-color="#f4b277"/><stop offset="1" stop-color="#ba5f43"/></linearGradient><linearGradient id="sail" x2="0" y2="1"><stop stop-color="#fff9de"/><stop offset="1" stop-color="#e9bf89"/></linearGradient><radialGradient id="sun"><stop stop-color="#fffae5"/><stop offset="1" stop-color="#fff3bc" stop-opacity=".38"/></radialGradient></defs>`;
    let decor='';
    if(kind==='quiz'){
      decor = `<circle cx="780" cy="164" r="115" fill="url(#sun)"/>${cloud(44,119,1.2)}${cloud(729,102,.9)}<path d="M0 257l62-19 49 4 39-74 35 62 24-30 31 69Z" fill="#f7c29d" opacity=".8"/><rect y="280" width="960" height="260" fill="url(#sea)"/><g class="water" stroke="#ddfff1" stroke-width="4" opacity=".55" stroke-linecap="round"><path d="M12 322h49m42 29h66m57-47h71m480 20h104m-150 43h34m116 14h57M8 398h56"/></g><g class="ship">${boats}</g><path d="M0 414Q452 397 960 412V540H0Z" fill="url(#ground)"/><path d="M0 412Q450 399 960 408" fill="none" stroke="#ffdcaa" stroke-width="11"/><g fill="#986b76"><rect x="35" y="387" width="17" height="45" rx="7"/><rect x="158" y="381" width="17" height="47" rx="7"/><rect x="783" y="382" width="17" height="44" rx="7"/><rect x="913" y="383" width="17" height="45" rx="7"/></g><path d="M47 397q57 22 120-6m625 2q61 29 129-1" fill="none" stroke="#645864" stroke-width="5"/>`;
    }else if(kind==='learn'){
      decor=`${cloud(520,128,1.25)}${cloud(738,161,1)}<path d="M0 371H960V540H0Z" fill="url(#ground)"/><path d="M0 443Q479 438 960 447m0 35Q479 470 0 484" fill="none" stroke="#bb7369" stroke-width="4" opacity=".4"/><g><rect x="0" y="94" width="251" height="309" rx="25" fill="#fbd3a0"/><path d="M0 119h260l-23-50H0Z" fill="#ec8b70"/><rect x="29" y="179" width="148" height="111" rx="19" fill="#8eb8b0" stroke="#fff1c7" stroke-width="12"/><path d="M102 180v109m-66-55h136" stroke="#fff1c7" stroke-width="7"/><rect x="710" y="140" width="249" height="259" rx="18" fill="#fbe0ae"/><rect x="754" y="247" width="175" height="104" rx="13" fill="#597880"/><path d="M703 222l32-62h216l9 62Z" fill="#f79774"/><path d="M767 160h37l-14 62h-38m104-62h37l-5 62h-39m80-62h28l3 62h-34" fill="#fff4ce"/><path d="M757 351h170" stroke="#fff0c1" stroke-width="14" stroke-linecap="round"/></g>${shrub(205,419,.7)}${shrub(742,419,.72,'#8cbc83')}`;
    }else if(kind==='map'||kind==='read'){
      decor=`${cloud(119,149,1.3)}${cloud(415,109,.9)}${cloud(734,145,1.2)}${hills()}${shrub(93,395,1.15)}${shrub(871,410,1.65)}${shrub(786,348,.7,'#82ba8c')}`;
      if(kind==='map') decor += '<path d="M-30 549Q254 394 456 461Q718 517 979 380" stroke="#f6d6a4" stroke-width="55" stroke-linecap="round" fill="none"/><g opacity=".6" fill="none" stroke="#fff7d7"><circle cx="807" cy="257" r="63" stroke-width="5"/><path d="M793 319l-16 49h59l-18-49m-11-126v126m-64-63h128m-108-46l90 91m-90 0l90-91" stroke-width="4"/></g>';
      if(kind==='read')decor+='<ellipse cx="590" cy="442" rx="145" ry="17" fill="#507258" opacity=".18"/><path d="M497 390q88-20 175 0v40q-90 39-175 0Z" fill="#ad6e46"/><ellipse cx="584" cy="390" rx="88" ry="28" fill="#e8ad74"/><ellipse cx="584" cy="391" rx="67" ry="19" fill="none" stroke="#bb865e" stroke-width="4"/><path d="M792 348v83" stroke="#9b7553" stroke-width="8" stroke-linecap="round"/><path d="M792 330l9 15 18 4-13 12 2 16-16-8-15 8 3-17-14-11 18-4Z" fill="#ffe384" stroke="#edab57" stroke-width="3"/>';
    }else{
      decor = `<ellipse cx="470" cy="348" rx="380" ry="230" fill="#fff3d7" opacity=".29"/><path d="M0 404Q427 354 960 400V540H0Z" fill="url(#ground)" opacity=".55"/>${shrub(112,431,.76,'#dc8e89')}${shrub(842,432,.72,'#f2ad9a')}<ellipse cx="210" cy="472" rx="29" ry="7" fill="#67516a" opacity=".13"/><path d="M182 468q9-25 22-19 10-14 20 5l13 14Z" fill="#e7a9c7"/><circle cx="786" cy="424" r="7" fill="#f6da7f"/><circle cx="809" cy="430" r="4" fill="#fff3cc"/>`;
    }
    return `<svg class="scenery" viewBox="0 0 960 540" aria-hidden="true" preserveAspectRatio="none">${g}<rect width="960" height="540" fill="url(#sky)"/>${decor}</svg>`;
  }
  function mascot(name='pip',cls=''){
    const cfg={
      pip:['#ffb878','#e46c54','#ffedc3','#346e77','M34 48L39 23Q49 12 64 38M119 37Q135 11 147 26L148 54'],
      moss:['#9bdc9b','#51aa87','#f6e8b2','#e78862','M56 47Q51 20 76 19l12 19m11 0q7-25 28-15l-8 21'],
      bead:['#a6d0ff','#6868b7','#ece7fa','#dd825f','M40 46Q13 25 24 62l17 22m100-38q27-21 16 16l-16 22']
    }[name];
    const [a,b,c,scarf,ears]=cfg;
    return `<svg class="mascot ${cls}" viewBox="0 0 180 168" aria-hidden="true">
      <defs><radialGradient id="fur-${name}" cx=".34" cy=".25" r=".78"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs>
      <ellipse cx="90" cy="150" rx="58" ry="12" fill="#404067" opacity=".18"/>
      <g class="toy"><path d="${ears}" fill="url(#fur-${name})" stroke="${b}" stroke-width="4" stroke-linecap="round"/>
      <path d="M43 98q-22 4-23 17 3 12 23 6m95-21q21 2 23 14-2 13-23 8" fill="${b}" stroke="${b}" stroke-width="4"/>
      <ellipse cx="57" cy="143" rx="17" ry="10" fill="${b}"/><ellipse cx="123" cy="143" rx="17" ry="10" fill="${b}"/>
      <path d="M33 92Q33 39 91 37Q148 38 148 93Q149 147 91 147Q34 146 33 92Z" fill="url(#fur-${name})"/>
      <path d="M53 97Q64 75 90 90Q114 73 130 97Q142 117 119 127Q90 140 61 127Q38 119 53 97Z" fill="${c}"/>
      <g class="eyes"><ellipse cx="69" cy="82" rx="7.7" ry="11.5" fill="#432f48"/><ellipse cx="112" cy="82" rx="7.7" ry="11.5" fill="#432f48"/><circle cx="67" cy="79" r="2.7" fill="white"/><circle cx="110" cy="79" r="2.7" fill="white"/></g>
      <ellipse cx="54" cy="98" rx="7" ry="4" fill="#ef867e" opacity=".76"/><ellipse cx="127" cy="98" rx="7" ry="4" fill="#ef867e" opacity=".76"/>
      <path d="M84 97q8-6 13 0-5 9-13 0Z" fill="#704451"/><path d="M82 109q8 10 18 0" fill="none" stroke="#794559" stroke-width="3.3" stroke-linecap="round"/>
      <path d="M61 130q27 12 58-2l-3 9q-30 12-51 1Z" fill="${scarf}"/><path d="M102 135l15 2 1 16-14-9Z" fill="${scarf}"/>
      </g></svg>`;
  }
  window.Art={scene,mascot};
})();
