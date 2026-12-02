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
    id:'test-5',han:'测5',after:6,activity:'听声音，帮五位小客人接果汁',
    questions:[
      {answer:'口',audio:'mouth-kou',tiles:['山','口','火','风'],tint:'#ffa341',juice:'#ffa94f'},
      {answer:'云',audio:'cloud-yun',tiles:['石','口','水','云'],tint:'#ef87c0',juice:'#ffd463'},
      {answer:'山',audio:'mountain-shan',tiles:['火','风','云','山'],tint:'#ffd74a',juice:'#65ef9c'},
      {answer:'水',audio:'water-shui',tiles:['风','水','石','月'],tint:'#70e4a6',juice:'#b599ee'},
      {answer:'月',audio:'moon-yue',tiles:['田','云','水','月'],tint:'#ba95f4',juice:'#f8a7dd'}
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
  root.MapAssessment={all:[five],five,pageOffsets,route,initial,answer,next,correct,record,art};
})(typeof module==='object'?module.exports:window);
