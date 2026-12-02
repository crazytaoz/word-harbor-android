(function(root){
  'use strict';
  function pageOffsets(total,span=7,stride=5){
    if(!Number.isSafeInteger(total)||total<0||!Number.isSafeInteger(span)||span<1||
        !Number.isSafeInteger(stride)||stride<1||stride>span)throw Error('invalid route bounds');
    const end=Math.max(0,total-span),pages=[0];
    for(let offset=stride;offset<end;offset+=stride)pages.push(offset);
    if(end)pages.push(end);
    return pages;
  }
  const five={
    id:'test-5',han:'测5',after:6,theme:'juice',certificate:true,activity:'听声音，帮五位小客人接果汁',
    questions:[
      {answer:'口',audio:'mouth-kou',tiles:['山','口','火','风'],tint:'#ffa341',juice:'#ffa94f'},
      {answer:'云',audio:'cloud-yun',tiles:['石','口','水','云'],tint:'#ef87c0',juice:'#ffd463'},
      {answer:'山',audio:'mountain-shan',tiles:['火','风','云','山'],tint:'#ffd74a',juice:'#65ef9c'},
      {answer:'水',audio:'water-shui',tiles:['风','水','石','月'],tint:'#70e4a6',juice:'#b599ee'},
      {answer:'月',audio:'moon-yue',tiles:['田','云','水','月'],tint:'#ba95f4',juice:'#f8a7dd'}
    ]
  };
  const fortyFive={
    id:'test-45',han:'测45',after:45,theme:'library',certificate:false,returnToMap:true,
    activity:'在太空书房听声音，选出五个汉字',
    questions:[
      {answer:'木',audio:'wood-mu',tiles:['足','车','女','木']},
      {answer:'八',audio:'eight-ba',tiles:['八','六','五','刀']},
      {answer:'九',audio:'nine-jiu',tiles:['牙','七','九','五']},
      {answer:'小',audio:'small-xiao',tiles:['七','牙','车','小']},
      {answer:'十',audio:'ten-shi',tiles:['九','木','小','十']}
    ]
  };
  // Dad is ID 51. Fly retains its original saved-progress ID 50 but comes later.
  const fifty={
    id:'test-50',han:'测50',after:51,theme:'capsule',certificate:false,returnToMap:true,
    activity:'听声音，转动星际扭蛋机',
    questions:[
      {answer:'贝',audio:'shell-bei',tiles:['八','十','女','贝']},
      {answer:'竹',audio:'bamboo-zhu',tiles:['八','牙','竹','九']},
      {answer:'禾',audio:'grain-he',tiles:['贝','禾','十','六']},
      {answer:'画',audio:'paint-hua',tiles:['牙','画','小','十']},
      {answer:'爸',audio:'dad-ba',tiles:['八','爸','七','小']}
    ]
  };
  // Recorded after 中. Keep dormant until 伞 and its bundled narration are ready.
  const fiftyFive={
    id:'test-55',han:'测55',after:55,theme:'juice',certificate:false,returnToMap:true,
    activity:'听声音，给五位客人各接一杯果汁',
    questions:[
      {answer:'妈',audio:'mom-ma',tiles:['十','妈','画','木'],tint:'#ffa341',juice:'#f8a7dd'},
      {answer:'伞',audio:'umbrella-san',tiles:['伞','爸','十','九'],tint:'#ef87c0',juice:'#ffd463'},
      {answer:'飞',audio:'fly-fei',tiles:['画','飞','妈','禾'],tint:'#ffd74a',juice:'#69e6b4'},
      {answer:'头',audio:'head-tou',tiles:['爸','竹','头','贝'],tint:'#70e4a6',juice:'#c6a9ec'},
      // The reference did not establish the final drink's color.
      {answer:'中',audio:'middle-zhong',tiles:['头','竹','中','禾'],tint:'#ba95f4',juice:'#ffc78d'}
    ]
  };
  function route(order,assessments){
    const following=new Map();
    assessments.forEach(a=>{
      if(!order.includes(a.after)||following.has(a.after)||order.includes(a.id))throw Error('invalid assessment anchor');
      following.set(a.after,a.id);
    });
    const steps=[];
    order.forEach(id=>{steps.push(id);if(following.has(id))steps.push(following.get(id));});
    return steps;
  }
  const initial=()=>({index:0,answers:[],phase:'question'});
  function answer(test,state,selection){
    if(state.phase!=='question')return state;
    const q=test.questions[state.index];
    if(!q||!q.tiles.includes(selection))return state;
    return {index:state.index,answers:state.answers.concat(selection===q.answer),phase:'feedback'};
  }
  function next(test,state){
    if(state.phase!=='feedback')return state;
    return state.index+1>=test.questions.length?
      {...state,phase:'results'}:{...state,index:state.index+1,phase:'question'};
  }
  const correct=state=>state.answers.filter(Boolean).length;
  function record(previous,state,total){
    if(state.phase!=='results'||state.answers.length!==total)return previous;
    const score=correct(state);
    return {last:score,best:Math.max(score,previous&&previous.best||0),total};
  }
  const art=`<svg class="assessment-world" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="a-sky" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#75dae5"/><stop offset="1" stop-color="#e2fbee"/></linearGradient>
      <linearGradient id="a-pine" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#fff199"/><stop offset="1" stop-color="#efac4b"/></linearGradient>
      <linearGradient id="a-glass" x2="1" y2="0" gradientUnits="objectBoundingBox"><stop stop-color="#d4f7ff" stop-opacity=".85"/><stop offset=".52" stop-color="#e9fdff" stop-opacity=".13"/><stop offset="1" stop-color="#b8eff4" stop-opacity=".8"/></linearGradient>
    </defs>
    <path d="M0 0H960V540H0z" fill="#87e0e7"/><path d="M0 0H960V359H0z" fill="url(#a-sky)"/>
    <path d="M0 328Q102 190 190 293Q270 355 337 212Q388 131 472 227Q559 350 631 243Q738 121 828 217Q919 140 960 198V540H0z" fill="#fee5ed"/>
    <path d="M0 370Q245 307 435 365Q710 411 960 329V540H0z" fill="#fff3ba"/>
    <path d="M0 484Q367 414 606 445Q818 456 960 392V540H0z" fill="#f3c7e9"/>
    <g fill="#fafff9"><ellipse cx="92" cy="81" rx="40" ry="15"/><ellipse cx="109" cy="67" rx="22" ry="19"/><ellipse cx="554" cy="90" rx="32" ry="12"/><ellipse cx="549" cy="78" rx="18" ry="14"/><ellipse cx="858" cy="71" rx="52" ry="14"/></g>
    <g fill="none" stroke-width="8" opacity=".66"><path d="M551 332Q746 338 949 441" stroke="#f28db0"/><path d="M547 341Q746 347 947 450" stroke="#ffd27b"/><path d="M543 350Q746 356 945 459" stroke="#7ee1a0"/><path d="M539 359Q746 365 943 468" stroke="#9dacee"/></g>
    <g transform="translate(52 207)">
      <ellipse cx="104" cy="163" rx="121" ry="13" fill="#92bbaf" opacity=".4"/>
      <path d="M4 123V51Q4 14 46 14H183Q226 14 226 53V135Q226 151 207 151H25Q4 151 4 123z" fill="#71c7bc" stroke="#528f9c" stroke-width="4"/>
      <path d="M4 109H222V134Q222 153 204 153H23Q4 151 4 134z" fill="#79d5e4"/>
      <rect x="18" y="46" width="49" height="57" rx="11" fill="#cff4ef"/><rect x="81" y="42" width="122" height="63" rx="11" fill="#527e77"/>
      <path d="M79 37H205L219 60H73z" fill="#fff3e7"/><path d="M82 37h15l-5 23H75zm33 0h15v23h-18zm32 0h15l4 23h-17zm33 0h15l12 23h-18z" fill="#f18f8e"/>
      <path d="M83 96h119" stroke="#f6c275" stroke-width="9" stroke-linecap="round"/>
      <g fill="#f8a453"><circle cx="98" cy="88" r="8"/><circle cx="119" cy="86" r="10"/><circle cx="143" cy="89" r="8"/></g>
      <g fill="#548691" stroke="#d8f6e8" stroke-width="4"><circle cx="52" cy="147" r="16"/><circle cx="175" cy="147" r="16"/></g>
      <circle cx="104" cy="7" r="25" fill="#ffb751" stroke="#fff299" stroke-width="6"/><path d="M90-5l29 23m-28 0 26-23m-12-5v31m-16-16h33" stroke="#fff3bb" stroke-width="3"/><circle cx="146" cy="3" r="23" fill="#9c664d" stroke="#f5d894" stroke-width="5"/><path d="M128-4q17 19 36 0" fill="#fff5c9"/>
    </g>
    <g transform="translate(636 169)">
      <ellipse cx="112" cy="229" rx="105" ry="18" fill="#bc9ac0" opacity=".34"/>
      <path d="M61 49q-30-31-13-41 19-9 49 15-2-36 19-34 25 4 24 32 23-25 43-16 17 10-10 44z" fill="#52bf98"/>
      <path d="M29 91q4-61 83-61t84 61zM22 177h183q0 54-91 54t-92-54z" fill="#ffd46a" stroke="#edb257" stroke-width="4"/>
      <rect x="29" y="88" width="169" height="99" rx="16" fill="url(#a-glass)" stroke="#d5f7f0" stroke-width="3"/>
      <rect class="assessment-fill" x="33" y="92" width="161" height="89" rx="12" fill="var(--a-juice)"/>
      <path d="M64 99v74m107-69v64" stroke="#fff" stroke-opacity=".48" stroke-width="4" stroke-linecap="round"/>
      <path d="M26 92h174M22 183h183" stroke="#79a3a2" stroke-width="10" stroke-linecap="round"/>
      <g fill="#ffd772">${Array.from({length:10},(_,i)=>`<circle cx="${34+18*i}" cy="92" r="2.4"/><circle cx="${33+18*i}" cy="183" r="2.4"/>`).join('')}</g>
      <path d="M50 67H29Q13 67 5 88l-9 21" fill="none" stroke="#ffce59" stroke-width="20" stroke-linecap="round"/>
      <path class="assessment-flow" d="M-5 116v37" stroke="var(--a-juice)" stroke-width="9" stroke-linecap="round"/>
    </g>
    <g class="assessment-guest" transform="translate(401 241)">
      <ellipse cx="57" cy="157" rx="66" ry="9" fill="#bba0c0" opacity=".34"/>
      <path d="M37 139Q-14 145 8 117q8-10 14 2-1 6-7 6 9 10 31-4z" fill="var(--a-tint)" stroke="#ca833e" stroke-opacity=".44" stroke-width="3"/>
      <path d="M26 68L11 56 24 47 15 31l19-7 8-20 23 10" fill="#dd6b59"/>
      <path d="M33 140q-10-19 0-45 9-21 27-21 24 0 29 28l-2 34q11 6 8 15H67l-5-15h-9l-3 15H26q-1-8 7-11z" fill="var(--a-tint)"/>
      <ellipse cx="61" cy="116" rx="17" ry="24" fill="#fff0b0" opacity=".62"/>
      <path d="M76 96q17 12 33-5l7-1 2 7q-14 26-41 16" fill="var(--a-tint)" stroke="#91668a" stroke-opacity=".27" stroke-width="3" stroke-linecap="round"/>
      <path d="M30 50q0-34 40-35 42 0 46 43 2 34-41 39-48 1-45-47z" fill="var(--a-tint)"/>
      <ellipse cx="67" cy="55" rx="11" ry="15" fill="#fff8d8"/><ellipse cx="94" cy="55" rx="11" ry="15" fill="#fff8d8"/>
      <ellipse cx="69" cy="57" rx="6" ry="10" fill="#392934"/><ellipse cx="96" cy="57" rx="6" ry="10" fill="#392934"/>
      <circle cx="71" cy="53" r="2.8" fill="#fff"/><circle cx="98" cy="53" r="2.8" fill="#fff"/>
      <ellipse cx="48" cy="71" rx="9" ry="5" fill="#f77e8e" opacity=".7"/><path d="M86 74q8 9 17-2" fill="none" stroke="#7e4f55" stroke-width="3" stroke-linecap="round"/>
    </g>
    <g class="assessment-cup" transform="translate(615 323)"><path d="M0 0h34l-5 32H5z" fill="#eaf9f4" fill-opacity=".72" stroke="#fff" stroke-width="3"/><path class="assessment-cup-liquid" d="M4 15h26l-3 14H7z" fill="var(--a-juice)"/></g>
    <g fill="#a5da72"><ellipse cx="365" cy="354" rx="36" ry="18"/><ellipse cx="922" cy="350" rx="45" ry="22"/><ellipse cx="902" cy="404" rx="34" ry="23"/></g>
  </svg>`;
  const libraryArt=`<svg class="assessment-world" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="al-space" x2="0" y2="1"><stop stop-color="#1b1d50"/><stop offset="1" stop-color="#6156a0"/></linearGradient>
      <linearGradient id="al-table" x2="0" y2="1"><stop stop-color="#f8a5c4"/><stop offset="1" stop-color="#b367b5"/></linearGradient>
      <linearGradient id="al-dino" x2="0" y2="1"><stop stop-color="#ffec93"/><stop offset="1" stop-color="#edaa4d"/></linearGradient>
      <linearGradient id="al-glass"><stop stop-color="#e4ebff" stop-opacity=".85"/><stop offset=".44" stop-color="#eeebfd" stop-opacity=".32"/><stop offset="1" stop-color="#a8d7f0" stop-opacity=".53"/></linearGradient>
    </defs>
    <path d="M0 0H960V540H0z" fill="#6b5293"/>
    <path d="M20 360Q-4 34 256 8H698Q956 31 946 360Z" fill="url(#al-space)" stroke="#b09bdb" stroke-width="14"/>
    <g fill="#e1e3ff">${Array.from({length:44},(_,i)=>`<circle cx="${65+i*173%836}" cy="${25+i*67%280}" r="${i%5===0?2.5:1.2}" opacity="${.36+i%5*.13}"/>`).join('')}</g>
    <g transform="translate(192 113) rotate(-17)"><ellipse rx="67" ry="15" fill="none" stroke="#f4bcbd" stroke-width="7"/><circle r="38" fill="#c790e5"/><path d="M-65 3Q0 24 65 3" fill="none" stroke="#ffe0db" stroke-width="6"/></g>
    <g transform="translate(532 92) rotate(14)"><circle r="27" fill="#f3c175"/><path d="M-45 0Q-48 21 9 16T45-2" fill="none" stroke="#ffe6aa" stroke-width="6"/></g>
    <circle cx="805" cy="174" r="44" fill="#8f9ce0"/><path d="M774 146q46 21 67 18m-67 31q42 16 63 9" fill="none" stroke="#b0baf2" stroke-width="7"/>
    <g fill="none" stroke="#b6a4df" stroke-width="12" opacity=".8"><path d="M118 360Q133 101 311 15M842 360Q825 99 649 13M19 266Q480 174 943 264M51 119Q484 306 923 119"/><path d="M480 12v325"/></g>
    <path d="M0 331Q480 295 960 331V540H0z" fill="url(#al-table)"/><path d="M0 340Q480 307 960 340" fill="none" stroke="#f4bacd" stroke-width="7"/>
    <g transform="translate(520 126)">
      <path d="M48 105Q29 68 45 37Q65 9 99 37Q131 3 154 29Q155 47 145 62L171 61Q194 74 168 104z" fill="#679e71"/>
      <path d="M93 159q103 37 168-37-4 78-118 91z" fill="#87b47a" stroke="#6b996e" stroke-width="4"/>
      <path d="M21 168q7-53 68-70 66 8 81 63l-8 43H21z" fill="url(#al-dino)"/>
      <path d="M23 118Q3 96 24 66Q45 40 95 43q70 6 72 56 1 32-35 45H65q-31 0-42-26z" fill="url(#al-dino)" stroke="#e4ae59" stroke-width="4"/>
      <path class="al-eye" d="M54 91q12-14 25 0m26 0q12-14 25 0" fill="none" stroke="#755648" stroke-width="5" stroke-linecap="round"/>
      <path d="M68 113q31 16 50-1" fill="none" stroke="#a5684d" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="46" cy="109" rx="11" ry="6" fill="#f39589"/><ellipse cx="134" cy="110" rx="11" ry="6" fill="#f39589"/>
    </g>
    <g transform="translate(260 228)"><ellipse cx="118" cy="97" rx="124" ry="16" fill="#9a588e" opacity=".5"/><path d="M4 86Q-4 4 57-31q60-37 124 0 58 34 51 117z" fill="url(#al-glass)" stroke="#d4e5f6" stroke-width="4"/><path d="M47 48Q88 18 115 56q34-37 77-11l-2 33q-44-13-75 7-25-20-71-9z" fill="#fff3cd" stroke="#bda37f" stroke-width="4"/><path d="M115 57v27M55 60q31-13 48 10m23 0q22-17 53-11" fill="none" stroke="#e3c292" stroke-width="3"/><rect x="0" y="84" width="237" height="14" rx="6" fill="#e7a57f"/></g>
    <g transform="translate(61 303)"><ellipse cx="83" cy="49" rx="77" ry="16" fill="#9a588e" opacity=".53"/><path d="M13 18q-8-44 37-54 44-12 75 13 19 14 17 43z" fill="url(#al-glass)" stroke="#d8e6ff" stroke-width="4"/><rect x="28" y="12" width="100" height="31" rx="13" fill="#e8b580"/><ellipse cx="124" cy="26" rx="14" ry="16" fill="#f5d6a5"/><path d="M122 20q11-4 8 8" fill="none" stroke="#c89175" stroke-width="3"/></g>
    <g transform="translate(790 233) rotate(4 65 72)" stroke-width="5" stroke-linejoin="round"><path d="M-7 130h135v18H-4z" fill="#eecb98" stroke="#b2ae63"/><path d="M-13 106h133v20H-5z" fill="#f5d9b4" stroke="#599495"/><path d="M3 83h128v20H-2z" fill="#ffe5bf" stroke="#83a6cb"/><path d="M-9 58h136v21H-4z" fill="#f1d8ac" stroke="#d4a05f"/><path d="M9 33h128v21H4z" fill="#fff0ca" stroke="#b36b8c"/></g>
    <ellipse cx="493" cy="501" rx="318" ry="22" fill="#86498d" opacity=".33"/>
    <g class="al-panel"><rect x="229" y="365" width="530" height="134" rx="30" fill="#af8937"/><rect x="229" y="354" width="530" height="127" rx="30" fill="#cee98a" stroke="#f4f3bc" stroke-width="6"/><path d="M249 407H300L325 383H673L700 412H734M249 457H315L338 433H657L681 457H734" fill="none" stroke="#9abc55" stroke-width="4"/></g>
    <g class="al-finale"><rect x="235" y="334" width="518" height="144" rx="29" fill="#428f9a" stroke="#a4ebda" stroke-width="8"/><rect x="207" y="467" width="573" height="27" rx="14" fill="#e5b24e"/></g>
  </svg>`;
  const capsuleArt=`<svg class="assessment-world" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="ac-sky" x2="0" y2="1"><stop stop-color="#18164f"/><stop offset="1" stop-color="#514185"/></linearGradient>
      <linearGradient id="ac-floor" x2="0" y2="1"><stop stop-color="#eed6fb"/><stop offset="1" stop-color="#a88adc"/></linearGradient>
      <linearGradient id="ac-shell" x2="0" y2="1"><stop stop-color="#ff866c"/><stop offset="1" stop-color="#e75057"/></linearGradient>
      <linearGradient id="ac-window" x2="0" y2="1"><stop stop-color="#7c6bb1"/><stop offset="1" stop-color="#ded5f5"/></linearGradient>
      <path id="ac-star" d="M0-12 3.8-4 12-3.6 6 2 7.5 10 0 6-7.5 10-6 2-12-3.6-3.8-4Z"/>
    </defs>
    <path d="M0 0H960V540H0" fill="url(#ac-sky)"/>
    <g fill="#e1d7ff">${Array.from({length:54},(_,i)=>`<circle cx="${i*91%960}" cy="${20+i*37%370}" r="${i%7===0?2.7:1.15}" opacity="${.22+i%7*.10}"/>`).join('')}</g>
    <path d="M-25 168Q9 44 179 82T362 200Q443 254 507 132T755 60Q879 70 904 255T996 308" fill="none" stroke="#7186e8" stroke-width="25"/>
    <path d="M-25 168Q9 44 179 82T362 200Q443 254 507 132T755 60Q879 70 904 255T996 308" fill="none" stroke="#94dbff" stroke-width="8" stroke-dasharray="14 5"/>
    <g fill="#9cbaf6"><ellipse cx="153" cy="248" rx="64" ry="15"/><ellipse cx="744" cy="214" rx="44" ry="10"/><ellipse cx="855" cy="289" rx="63" ry="13"/></g>
    <path d="M0 406Q104 339 454 367T960 387V540H0Z" fill="url(#ac-floor)"/>
    <ellipse cx="495" cy="454" rx="313" ry="33" fill="#8061a9" opacity=".27"/>
    <g class="ac-machine">
      <path d="M374 143Q393 111 418 112H586Q624 116 639 144L679 237Q691 309 609 346H373Q290 336 291 264L305 197Z" fill="#fff1df" stroke="#d7bbd9" stroke-width="7"/>
      <ellipse cx="484" cy="105" rx="94" ry="25" fill="#d5bddf" stroke="#ffe1f0" stroke-width="9"/>
      <path d="M403 119l61-26 20 12 70-12m-72 14v21" fill="none" stroke="#e9cfe6" stroke-width="7"/>
      <rect x="329" y="144" width="299" height="167" rx="40" fill="url(#ac-shell)" stroke="#ffab80" stroke-width="10"/>
      <rect x="354" y="171" width="249" height="114" rx="25" fill="url(#ac-window)"/>
      <g stroke="#fff1df" stroke-width="4">
        <circle cx="394" cy="235" r="20" fill="#eca8b6"/><ellipse cx="432" cy="218" rx="22" ry="25" fill="#f3c585"/><circle cx="487" cy="233" r="27" fill="#d5c9e8"/>
        <circle cx="537" cy="208" r="21" fill="#9bdeae"/><ellipse cx="568" cy="251" rx="20" ry="23" fill="#edb7db"/>
        <rect x="419" y="250" width="61" height="27" rx="9" fill="#8bbaf0"/><circle cx="528" cy="263" r="18" fill="#ffd394"/>
      </g>
      <path d="M293 394q6-78 64-78h253q68 0 76 74l4 15q0 26-44 26H327q-46-5-42-25z" fill="url(#ac-shell)" stroke="#ff9975" stroke-width="8"/>
      <g fill="#a9455d" stroke="#ffae7f" stroke-width="7"><circle cx="362" cy="376" r="23"/><circle cx="436" cy="376" r="23"/><circle cx="510" cy="376" r="23"/></g>
      <g class="ac-handle"><rect x="564" y="345" width="73" height="65" rx="19" fill="#d7dbe3" stroke="#eff4fd" stroke-width="6"/><path d="M584 350q24 14 35 40" fill="none" stroke="#9c98b9" stroke-width="13" stroke-linecap="round"/><use href="#ac-star" x="606" y="378" fill="#ffe393"/></g>
      <g class="ac-prize"><circle cx="436" cy="370" r="21" fill="#ffe7a4" stroke="#fff4d4" stroke-width="5"/><use href="#ac-star" x="436" y="370" fill="#f3a834"/></g>
    </g>
    <g transform="translate(763 284)"><ellipse cx="27" cy="130" rx="66" ry="14" fill="#8c70b6" opacity=".34"/><path d="M79 15l13-28" stroke="#bbbadf" stroke-width="12" stroke-linecap="round"/><ellipse cx="29" cy="87" rx="58" ry="41" fill="#fff4f3"/><path d="M-29 86q48-28 116 4l-11 13-27-3-7 21-24-19-40 5z" fill="#ef7669"/><rect x="-33" y="11" width="122" height="70" rx="35" fill="#fffbf6" stroke="#ddd3e3" stroke-width="5"/><g fill="#7e4f69"><circle cx="5" cy="31" r="10"/><circle cx="30" cy="30" r="10"/></g><g fill="#fff"><circle cx="8" cy="28" r="3.5"/><circle cx="33" cy="27" r="3.5"/></g><rect x="-8" y="49" width="60" height="16" rx="8" fill="#ed7a65"/></g>
    <g fill="#ffe68a"><use href="#ac-star" x="93" y="440"/><use href="#ac-star" x="127" y="458"/><use href="#ac-star" x="845" y="452"/><use href="#ac-star" x="880" y="430"/><use href="#ac-star" x="485" y="149"/></g>
  </svg>`;
  root.MapAssessment={all:[five,fortyFive,fifty,fiftyFive],five,fortyFive,fifty,fiftyFive,pageOffsets,route,initial,answer,next,correct,record,
    art,artFor:theme=>theme==='library'?libraryArt:theme==='capsule'?capsuleArt:art};
})(typeof module==='object'?module.exports:window);
