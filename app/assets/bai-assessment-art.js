(function(){
 'use strict';
 var colors=['#be6cdb','#f5a1c9','#6679dc','#83d6d3','#fb99c0'];
 function frame(s){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 455" preserveAspectRatio="none" focusable="false" aria-hidden="true">'+s+'</svg>';}
 function trees(){return [[53,192,.65],[434,220,.7],[476,241,.43],[885,210,.62]].map(function(o){return '<g transform="translate('+o[0]+' '+o[1]+') scale('+o[2]+')"><path d="M-5 40l4-76h9l5 76" fill="#b68e63"/><path d="M-43 8q24-32 35-48q13-19 26 0q13 28 31 48q-7 21-40 7q-20 11-52-7m8 39q18-28 33-44q5 14 35 44q-5 19-33 10q-24 13-35-10" fill="#75c5a5"/></g>';}).join('');}
 function landscape(){
  return frame('<defs><linearGradient id="t60sky" x2="0" y2="1"><stop stop-color="#b3ecee"/><stop offset="1" stop-color="#fff5bb"/></linearGradient><linearGradient id="t60grass" x2="1" y2="1"><stop stop-color="#dafa68"/><stop offset="1" stop-color="#91d739"/></linearGradient><linearGradient id="t60whale" x2="0" y2="1"><stop stop-color="#35b3e4"/><stop offset="1" stop-color="#338fcd"/></linearGradient></defs>'+
  '<path fill="url(#t60sky)" d="M0 0h1000v455H0z"/><path d="M0 176Q150 126 237 180T412 199q180-59 276 33q140-58 312-23v145H0z" fill="#a5efbf"/>'+
  '<path d="M101 130Q89 55 140 24Q204-21 276 14q60 28 88 95q31 20 52-14q-4-31 16-33q20-2 23 22q20-7 22-1q18 37-54 70q-63 25-130 19l-143-2z" fill="url(#t60whale)"/>'+
  '<path d="M99 118q65-7 111 38q-68 3-100-15z" fill="#eafffb"/><path d="M129 117l11 29m18-22 13 29m17-16 9 16m-45-65h5m8 0h5" stroke="#396b94" stroke-width="2.6" fill="none" stroke-linecap="round"/>'+
  '<path d="M0 202q98-95 243-67q165 14 275 130H0z" fill="#7ddcbd"/><path d="M0 203q51-37 135-61q25-7 14 7Q63 184 81 206q13 24 65 54L0 269z" fill="#efd6ae"/>'+trees()+
  '<path d="M247 260q103-111 278-59q108 30 157 45q166-46 318-11v83H247z" fill="#daf898"/>'+
  '<path d="M700 258l96-258h45l-82 258z" fill="#c98679"/><rect x="601" y="249" width="275" height="23" rx="12" fill="#c78676"/><path d="M448-16Q684 130 1020 105" stroke="#d7a544" stroke-width="21" fill="none"/><path d="M448-21Q684 125 1020 100" stroke="#ffd277" stroke-width="16" fill="none"/>'+
  '<path d="M0 269h1000v186H0z" fill="#fff49a"/><path d="M168 455q-68-47-21-115q32-47 101-47q89 18 246 16q119 8 179-10q74-10 136 2q66 5 191-23v177z" fill="url(#t60grass)"/>'+
  '<path d="M0 425l64-109 47 139H0m764 0 194-170 42 110v60z" fill="#40bab4"/><path d="M835 455l123-170-37 170z" fill="#fbe27f"/><path d="M958 285l42 110v60l-71-47z" fill="#fa92aa"/>'+
  '<circle cx="64" cy="320" r="13" fill="#ef8e77"/><circle cx="957" cy="285" r="17" fill="#ff9870"/><path d="M154 369q-10-19 5-30q20-10 27 9q21 14 44-14q-3 36-32 42q-30 8-44-7z" fill="#ffe575"/><circle cx="160" cy="349" r="2.7" fill="#675235"/><path d="M155 351l-9 4 9 3" fill="#ef9b55"/>');
 }
 function passenger(i){
  var c=colors[i], tall=i===3, hat=i===1?'#ff9b48':i===4?'#677cef':i===3?'#466b94':'';
  return '<svg viewBox="0 0 100 118" focusable="false" aria-hidden="true"><ellipse cx="49" cy="107" rx="33" ry="6" fill="#597139" opacity=".19"/><path d="M38 85q-15 18-21 10q-7-8 12-17m24 7q12 19 24 13q10-6-9-17" fill="'+c+'"/><ellipse cx="47" cy="79" rx="'+(tall?27:23)+'" ry="22" fill="'+(tall?'#439cb5':c)+'"/><ellipse cx="51" cy="54" rx="'+(tall?22:31)+'" ry="'+(tall?28:25)+'" fill="'+c+'"/>'+
   (hat?'<path d="M23 51q-3-15 3-20q-3-17 10-19q9-2 13 11q-5-21 8-22q15 0 14 27q14 1 11 15l-6 10z" fill="'+hat+'"/>':'<path d="M29 43q-1-23 15-21l14 14m-25 46q-15 12-29 5" fill="#6143a8"/>')+
   '<ellipse cx="51" cy="55" rx="7" ry="9" fill="#fff"/><ellipse cx="69" cy="55" rx="7" ry="9" fill="#fff"/><circle cx="54" cy="55" r="3" fill="#25435d"/><circle cx="71" cy="55" r="3" fill="#25435d"/><path d="M52 68q8 11 17-2" stroke="#6b405d" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="30" cy="66" r="6" fill="#f58ba4"/></svg>';
 }
 function car(col,cls,rider){
  return '<div class="t60-car '+cls+'"><svg viewBox="0 0 170 126" aria-hidden="true"><path d="M78 4h15l7 17h-30z" fill="#36877a"/><path d="M5 87q-7-65 59-66h43q57 1 56 60q2 36-44 37H46Q2 117 5 87z" fill="'+col+'"/><path d="M21 88q-5-55 51-57h30q41 0 46 50q5 27-32 28H50Q23 108 21 88z" fill="#466f7a"/><path class="t60-glass left" d="M19 85q-3-51 64-53v62H41q-24 0-22-9z"/><path class="t60-glass right" d="M151 85q3-51-64-53v62h43q24 0 21-9z"/><path d="M67 26q3-16 18-16t18 16z" fill="#52ab85"/></svg>'+(rider==null?'':'<div class="t60-riding">'+passenger(rider)+'</div>')+'</div>';
 }
 function map(){
  return frame('<path fill="#9ee6e3" d="M0 0h1000v455H0z"/><path fill="#a7db69" d="M0 164q112-51 282-11q246 39 418-31q137-42 300 10v323H0z"/><path fill="#e8eaa1" d="M0 230q295 24 532 5q296-26 468 6v112q-231-31-470-6q-271 20-530-13z"/>'+
   [0,1,2,3,4,5].map(function(i){return '<g transform="translate('+(52+i*168)+' '+(54+(i*17)%47)+')"><path d="M-9 101l1-65H8l9 65z" fill="#74563d"/><ellipse rx="87" ry="52" fill="'+(i%2?'#7fc556':'#8fd15b')+'"/><circle cx="-32" cy="-6" r="13" fill="#ef8060"/><circle cx="36" cy="19" r="12" fill="#ed9454"/></g>';}).join(''));
 }
 window.BaiAssessmentArt={landscape:landscape, passenger:passenger, car:car, map:map};
})();
