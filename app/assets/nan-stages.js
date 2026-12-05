'use strict';
const NanStages=(()=>{
  const {svg,vertical}=NanArt;
  function know(index){
    const boy='<div class="nan-know-boy" aria-hidden="true">'+NanArt.player()+'</div>';
    const hoop='<rect x="365" y="91" width="188" height="138" rx="19" fill="#ffcc58"/>'+
      [[385,110],[473,110],[385,168],[473,168]].map(([x,y])=>'<rect x="'+x+'" y="'+y+'" width="56" height="43" rx="10" fill="#fff4ba"/>').join('')+
      '<ellipse cx="451" cy="219" rx="31" ry="7" stroke="#7f9ae3" stroke-width="7" fill="none"/><path d="m423 219 12 41h33l12-41m-51 3 35 36m12-36-40 36m-4-22h39" stroke="#fff9dd" fill="none"/>';
    const stage='<ellipse cx="625" cy="307" rx="73" ry="16" fill="#f3a77f"/><ellipse cx="625" cy="299" rx="73" ry="14" fill="#ffe1a0"/>'+
      '<path d="m493 119 35-8 92 166h-53Zm236-8 33 8-69 158h-53Z" fill="#fff78b" opacity=".69"/><path d="M491 114h43m193 0h44" stroke="#394a69" stroke-width="7" stroke-linecap="round"/>'+
      '<path d="M591 212l-12 75m-13 0h25" stroke="#3b526e" stroke-width="4"/><path d="m589 216 15-12" stroke="#2c3c4d" stroke-width="8" stroke-linecap="round"/>';
    return '<div class="nan-know" data-nan-known="'+index+'">'+svg('nan-know-back','<defs>'+vertical('nan-know-blue','#9be9e9','#d1f6f7')+'</defs><rect width="960" height="432" fill="url(#nan-know-blue)"/><rect y="317" width="960" height="115" fill="#cbf0f4" opacity=".5"/>'+(index===0?hoop:index>=3?stage:'<ellipse cx="638" cy="304" rx="61" ry="13" fill="#4a8f9b" opacity=".23"/>'))+boy+(index===0?'<div class="nan-know-ball">'+NanArt.ball()+'</div>':'')+'</div>';
  }
  function plant(x,y){
    return '<g transform="translate('+x+' '+y+')"><ellipse cy="28" rx="24" ry="6" fill="#386e88" opacity=".2"/><path d="M-19 8h38l-8 22h-22Z" fill="#db995c"/><ellipse cy="8" rx="20" ry="7" fill="#be744b"/><path d="M0 10v-44m0 22 17-11m-17 8-12-13" stroke="#997248" stroke-width="4"/><ellipse cy="-36" rx="16" ry="23" fill="#a2c94b"/><circle cx="-13" cy="-19" r="10" fill="#83b94a"/><circle cx="16" cy="-22" r="10" fill="#a8d454"/><circle cx="20" cy="-26" r="5" fill="#ffc961"/></g>';
  }
  function maze(n,ok){
    const gate=[[[124,192],[190,192]],[[372,118],[431,181]],[[676,248],[677,354]]];
    const tiles='<pattern id="nan-bath-grid" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#9ddbef"/><path d="M0 0H22V22" stroke="#d7eff8" stroke-width="2" fill="none"/></pattern>';
    const floor='M0 43H101V104H211V289H315V83L381 9H578V156H716l44 46v112l46 55h154v63H707l-66-72v-60H487l-74-58v28h112l54 45v77l-50 39H156l-76-65V221H0V43Z';
    const gates=gate.map((g,i)=>'<path d="M'+g[0].join(' ')+'L'+g[1].join(' ')+'" stroke="'+(i<n||i===n&&ok?'#69b982':'#9a81d2')+'" stroke-width="'+(i<n?3:12)+'" stroke-linecap="round"/><g fill="#7395aa"><circle cx="'+g[0][0]+'" cy="'+g[0][1]+'" r="7"/><circle cx="'+g[1][0]+'" cy="'+g[1][1]+'" r="7"/></g>').join('');
    const [x,y]=(n===0?[161,145]:n===1?[371,167]:[639,265]);
    const bathroom='<rect x="771" y="56" width="189" height="339" fill="url(#nan-bath-grid)"/><rect x="792" y="77" width="65" height="29" rx="7" fill="#f2fcff"/><ellipse cx="826" cy="109" rx="25" ry="26" fill="#f7fcff"/><ellipse cx="826" cy="150" rx="27" ry="28" fill="#f3faff" stroke="#c1dfeb" stroke-width="4"/><ellipse cx="826" cy="149" rx="17" ry="18" fill="#b5d6e5"/><path d="M876 82h77v24q-39 25-77 0Z" fill="#e7faff"/><path d="M917 83V67q0-12 13-10" stroke="#f3fcff" stroke-width="7" fill="none"/><path d="M704 289l50-47v147l-50 31Z" fill="#7c6de3" stroke="#7166bd" stroke-width="4"/><path d="M711 296l36-34v49l-36 32Z" fill="#b7aaff"/><text x="729" y="312" text-anchor="middle" fill="#5147a0" font-weight="bold" font-size="29" transform="rotate(-23 729 312)">男</text>';
    return '<div class="nan-maze" data-nan-gate="'+n+'"'+(ok?' data-nan-open="true"':'')+'>'+svg('nan-maze-back','<defs>'+tiles+vertical('nan-wood','#fff0b6','#f8ca75')+'</defs><rect width="960" height="432" fill="#75b0e8"/><path d="M0 36H960m-960 44h960m-960 44h960m-960 44h960m-960 44h960m-960 44h960m-960 44h960m-960 44h960m-960 44h960" stroke="#598cbe" stroke-width="2" opacity=".35"/>'+bathroom+'<defs><clipPath id="nan-maze-floor"><path d="'+floor+'"/></clipPath></defs><path d="'+floor+'" fill="#ca7e31" transform="translate(0 9)"/><path d="'+floor+'" fill="url(#nan-wood)" stroke="#ffac46" stroke-width="17" stroke-linejoin="round"/><g clip-path="url(#nan-maze-floor)" stroke="#eac49b" opacity=".6">'+Array.from({length:42},(_,i)=>'<path d="M'+(i*22)+' 0V432"/>').join('')+'</g>'+gates+plant(54,338)+plant(273,156)+plant(628,126)+plant(591,423)+plant(278,431))+
      '<div class="nan-maze-boy" style="left:'+(100*x/960)+'%;top:'+(100*y/432)+'%">'+NanArt.player()+'</div></div>';
  }
  function quiz(n,ok){
    const prizes=[
      '<g fill="#eab272"><circle cx="23" cy="27" r="13"/><circle cx="74" cy="27" r="13"/><ellipse cx="49" cy="63" rx="33" ry="31"/><ellipse cx="49" cy="42" rx="37" ry="25"/></g><ellipse cx="49" cy="51" rx="16" ry="10" fill="#ffe2a2"/><ellipse cx="49" cy="47" rx="8" ry="5" fill="#7e514a"/><circle cx="38" cy="35" r="4" fill="#513930"/><circle cx="61" cy="35" r="4" fill="#513930"/><ellipse cx="50" cy="76" rx="18" ry="10" fill="#ffd698"/>',
      '<path d="M12 49h17l14-23h24l11 22 13 9v20H10Z" fill="#e26d6b"/><path d="m36 49 12-17h16l10 17Z" fill="#8cd9e4"/><path d="M12 62h9m62 1h8" stroke="#ffeaa6" stroke-width="6"/><g fill="#556382" stroke="#c1d9e3" stroke-width="4"><circle cx="27" cy="76" r="11"/><circle cx="76" cy="76" r="11"/></g>',
      '<path d="m24 37 2-23 23 14 22-13 3 21" fill="#f3a955"/><path d="M16 62q0-34 34-34 36 0 36 33l-4 20-16 5-16-5-16 5-15-6Z" fill="#ffe36c"/><ellipse cx="33" cy="54" rx="7" ry="4" fill="#ffc48b"/><ellipse cx="69" cy="54" rx="7" ry="4" fill="#ffc48b"/><circle cx="42" cy="49" r="3" fill="#614d42"/><circle cx="60" cy="49" r="3" fill="#614d42"/><path d="M45 55q6 8 12 0" fill="none" stroke="#9d605b" stroke-width="3"/>'
    ];
    const cloud=(x,y,n)=>'<g fill="#edfaff" transform="translate('+x+' '+y+') scale('+n+')"><ellipse rx="39" ry="13"/><circle cx="-16" cy="-10" r="17"/><circle cx="11" cy="-9" r="18"/><circle cx="23" cy="1" r="13"/></g>';
    const sky=svg('nan-quiz-back','<defs>'+vertical('nan-quiz-sky','#50bee9','#dcf8ff')+vertical('nan-sand','#efc98e','#ffdfa0')+'</defs><rect width="960" height="432" fill="url(#nan-quiz-sky)"/>'+cloud(282,94,.8)+cloud(530,36,1.3)+cloud(695,112,.68)+'<path d="M0 293q48-120 128-64 92-111 168 5 75-105 208 51 115-140 251-33 86-146 205-42V432H0Z" fill="#b9e5e6"/><path d="M0 287q104-13 267 3t306-17q204-47 387-1V432H0Z" fill="url(#nan-sand)"/><path d="M0 260q133-16 307 10-35 22-307 20Zm632 7q167-36 328-23v34q-208 17-328-11Z" fill="#83d3a7"/><path d="m18 264 100-77 108 77Z" fill="#fff5d5"/><path d="m22 265 96-77-38 77m38-77 35 77h31" fill="#6ba6dd"/><path d="M147 246v-40h64v55" fill="#f9aa82"/><path d="m139 206 42-49 38 49Z" fill="#f57865"/><path d="M854 259l12-137h29l8 137" fill="#72bead"/><path d="M854 138q0-27 28-36 24 6 25 36Z" fill="#b6a8e7"/><path d="M847 138h66" stroke="#f8e689" stroke-width="7"/>');
    return '<div class="nan-quiz-art" data-nan-prize="'+(ok?NanLesson.data.quiz[n].prize:'')+'">'+sky+EarArt.machine(ok,n,prizes[n])+'</div>';
  }
  function coral(){
    return svg('nan-coral','<defs>'+vertical('nan-coral-pink','#d289a2','#fcb1c7')+'</defs><rect width="960" height="432" fill="url(#nan-coral-pink)"/><path d="M0 325q147-50 444-6t516-8v121H0Z" fill="#e99cb4"/><ellipse cx="233" cy="335" rx="65" ry="17" fill="#a96c92" opacity=".27"/><path d="M181 332q-39-32-3-54 44-25 64 18 42-23 53 5 18 33-28 33Z" fill="#df85a1"/><path d="M180 291q-10-25-30-38m19 25-32-6m25-6-4-15" stroke="#b65c8a" stroke-width="8" stroke-linecap="round" fill="none"/><ellipse cx="202" cy="338" rx="23" ry="13" fill="#9997dd"/><path d="M728 364q-2-45 44-50 43 2 48 50Z" fill="#a9d8b8"/><g fill="#86a4e1"><circle cx="752" cy="339" r="6"/><circle cx="786" cy="325" r="6"/><circle cx="800" cy="352" r="6"/></g>');
  }
  return Object.freeze({know,maze,quiz,coral});
})();
