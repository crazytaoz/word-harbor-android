'use strict';
const NanArt=(()=>{
  const svg=(className,children)=>'<svg class="nan-art '+className+'" viewBox="0 0 960 432" preserveAspectRatio="none" aria-hidden="true">'+children+'</svg>';
  const vertical=(id,from,to)=>'<linearGradient id="'+id+'" x2="0%" y2="100%"><stop stop-color="'+from+'"/><stop offset="1" stop-color="'+to+'"/></linearGradient>';
  function fan(index,x){
    const tones=[['#fb9dc3','#ca5d62'],['#80e2fb','#279ec9'],['#a9e289','#77b968'],['#96ebec','#4eabc3'],['#9ce5a1','#63b695'],['#ffc878','#e68447']];
    const [light,dark]=tones[index];
    const forms=['M-22 8V-25Q-22-35-9-35h21q10 0 10 12V8Z','M-30-9q14-34 34-28 15 1 25 27Q44 8 19 14H-20q-23-4-10-23Z','M-33-10q0-24 34-24t34 24Q35 8 0 9t-33-19Z','M-28 10v-27q0-20 15-24h25q16 4 16 24v27Z','M-25 12v-28q0-22 25-24 25 2 25 25v27Z','M-23 0q-10-35 22-38 34 3 26 37-3 15-26 15t-22-14Z'];
    const tops=['<path d="M-5-35q-22-17-10-19 9 2 13 14 2-17 11-13 6 6-7 16 17-11 20-5 1 7-13 8" fill="#9e7b53"/>','<path d="M0-36q-15-6-9-11m9 10q8-11 13-9" fill="none" stroke="#548eb0" stroke-width="4"/>','<path d="M-39-29h78M-13-32v-23q4-6 13-2 8-5 13 2v23" stroke="#7d4553" stroke-width="9" stroke-linecap="round"/><path d="M-13-39h26" stroke="#e97ea0" stroke-width="7"/>','<rect x="-18" y="-48" width="36" height="13" rx="6" fill="#b9f1ea"/>','<path d="M-14-35l7-21M0-36l8-21m4 20 9-16" stroke="#68b77e" stroke-width="5" stroke-linecap="round"/>','<path d="M-2-36q-16-9-6-12m7 11 8-15m-4 14 12-7" stroke="#a95034" stroke-width="4" fill="none"/>'];
    return '<g transform="translate('+x+' 141)"><path d="M-36 19q8-24 20-24h32q14 0 19 24Z" fill="'+dark+'"/><path d="'+forms[index]+'" fill="'+light+'" stroke="'+dark+'" stroke-width="2"/>'+tops[index]+'<ellipse cx="-9" cy="-14" rx="6" ry="7" fill="#fff"/><ellipse cx="9" cy="-14" rx="6" ry="7" fill="#fff"/><circle cx="-8" cy="-13" r="3" fill="#35344b"/><circle cx="10" cy="-13" r="3" fill="#35344b"/><path d="M-8-4q8 8 16 0" fill="none" stroke="#ac5a5d" stroke-width="3" stroke-linecap="round"/></g>';
  }
  function court(){
    return svg('nan-arena','<defs>'+vertical('nan-floor','#f6927d','#ffbf9b')+vertical('nan-bleachers','#f9ca7b','#f4ac50')+vertical('nan-stand','#583b91','#9f6bca')+'</defs>'+
      '<path d="M0 0H960V181H0Z" fill="#8bdff0"/><path d="M0 31H960M30 0V117m107-117v117m107-117v117m108-117v117m108-117v117m108-117v117m108-117v117m108-117v117m108-117v117" stroke="#70bcd8" stroke-width="2"/>'+
      '<path d="M0 19H364L390 58V164H0ZM960 19H594L564 58V164H960Z" fill="#fff2db"/><path d="M0 66H381L392 82V160H0ZM960 66H583L568 82V160H960Z" fill="url(#nan-bleachers)"/>'+
      [161,244,321,652,733,817].map((x,i)=>fan(i,x)).join('')+
      '<rect y="158" width="960" height="64" fill="#725168"/><rect y="157" width="960" height="9" fill="#b9bdd9"/>'+
      ['#f88963','#829ed8','#8ccfa8','#ed9978','#829ed8','#8ad3ab'].map((c,i)=>'<rect x="'+(i*160+2)+'" y="169" width="157" height="41" rx="3" fill="'+c+'"/>').join('')+
      '<g fill="#e1efff" text-anchor="middle" font-size="21" font-weight="bold"><text x="237" y="197">★★★ 男篮 ★★★</text><text x="718" y="197">★★★ 男篮 ★★★</text></g>'+
      '<rect y="220" width="960" height="212" fill="url(#nan-floor)"/><path d="M97 220Q35 300 180 432M864 220q66 83-83 212m-366-212-36 183q105 70 206 0l-37-183M378 400H583M380 399q104-61 203 0" stroke="#fff5ed" stroke-width="7" fill="none"/>'+
      '<path d="M450 76h52l21 131h-99Z" fill="url(#nan-stand)"/><rect x="418" y="207" width="116" height="13" rx="6" fill="#8960bd"/><rect x="409" y="4" width="140" height="103" rx="3" fill="#6a69a6"/><path d="M418 14h122v83H418Z" fill="#ffb5cc"/><path d="M479 14v83m-61-43h122" stroke="#6878b3" stroke-width="8"/>'+
      '<path d="m452 77 17 58h24l14-58m-51 9 35 48m-29-49 32 41m6-41-29 48m21-49-25 38m30-13h-32m29 11h-25" stroke="#fff4e8" fill="none" opacity=".8"/><ellipse cx="480" cy="76" rx="29" ry="5" fill="none" stroke="#5bd9ac" stroke-width="4"/>');
  }
  function ball(){
    return '<svg viewBox="0 0 54 54" aria-hidden="true"><defs>'+vertical('nan-ball','#ffd273','#f69743')+'</defs><circle cx="27" cy="27" r="25" fill="url(#nan-ball)" stroke="#d98447" stroke-width="2"/><path d="M4 20Q27 8 47 15M5 38q21-14 40 7M14 4q-5 25 26 45m2-39Q23 19 24 52" stroke="#9e5337" stroke-width="1.7" fill="none"/></svg>';
  }
  function player(){
    return '<svg viewBox="0 0 124 162" aria-hidden="true"><defs>'+vertical('nan-kit','#ff6d79','#d9104a')+'</defs><ellipse cx="60" cy="153" rx="41" ry="7" fill="#6b5063" opacity=".2"/><g class="nan-boy-legs"><path d="m51 101-5 20-13 18m37-41 4 22 17 16" stroke="#febf94" stroke-width="14" stroke-linecap="round"/><path d="m32 136-9 10q3 10 21 5l5-8-5-6m42-4 11 8q5 7-16 7l-6-8 3-5" fill="#ff5364" stroke="#fff4dc" stroke-width="3"/></g>'+
      '<path d="M42 67q-9 11-5 38l7 16 19-4 14-13-7-36Z" fill="url(#nan-kit)"/><path d="m46 77 1 32m6-32 1 31" stroke="#ffd1cc" stroke-width="2"/>'+
      '<path d="M52 62q0 12 13 12 8-5 5-15" fill="#ec9a78"/><path d="M53 80q12 11 23 10l21-10" stroke="#febf94" fill="none" stroke-linecap="round" stroke-width="10"/><path d="m93 82 6-3" stroke="#fff0d4" stroke-width="4" stroke-linecap="round"/>'+
      '<circle cx="61" cy="42" r="26" fill="#ffc297"/><path d="M43 51Q30 46 32 28L35 11l9 6 5-13 7 11 9-14 7 12 7-7 5 17q2 11-10 10-18-4-30 3Z" fill="#493037"/><circle cx="45" cy="49" r="7" fill="#ffb78d"/><path d="M73 40q4-3 7 0" stroke="#51373b" fill="none" stroke-linecap="round" stroke-width="2"/><ellipse cx="76" cy="46" rx="2.8" ry="4" fill="#3a2f3d"/><path d="M80 47q11 6 3 9m-9 3q4 4 10 0" stroke="#d4876e" fill="none" stroke-linecap="round" stroke-width="2"/><ellipse cx="69" cy="54" rx="5" ry="2.8" fill="#f2968d"/></svg>';
  }
  return Object.freeze({court,ball,player,svg,vertical});
})();
