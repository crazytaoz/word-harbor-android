'use strict';
const DadArt=(()=>{
 const frame=(type,body)=>'<svg class="dad-world dad-world-'+type+'" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+body+'</svg>';
 function snake(actor,baby=false){
  const skin=actor.skin,hat=actor.hat;
  return '<svg viewBox="0 0 150 170" aria-hidden="true"><ellipse cx="76" cy="155" rx="45" ry="8" fill="#58492d" opacity=".22"/><g class="dad-sway">'+
  '<path d="M56 110q-18 17-11 30 18 19 58 5 17-7 11-27-12 13-38 10-9-3-7-19z" fill="'+hat+'"/>'+
  '<path d="M51 130q11-11 23 0t21 1 17-4" fill="none" stroke="#fff4cc" stroke-opacity=".55" stroke-width="6"/>'+
  '<rect x="34" y="58" width="93" height="60" rx="29" fill="'+skin+'"/><path d="M45 93q-3-14 3-21" fill="none" stroke="#fffae2" stroke-width="5" opacity=".55" stroke-linecap="round"/>'+
  '<ellipse cx="63" cy="83" rx="11" ry="14" fill="#fffae9"/><ellipse cx="99" cy="83" rx="11" ry="14" fill="#fffae9"/><circle cx="65" cy="85" r="6" fill="#353b35"/><circle cx="100" cy="85" r="6" fill="#353b35"/><circle cx="67" cy="82" r="2" fill="#fff"/><circle cx="102" cy="82" r="2" fill="#fff"/>'+
  '<path d="M75 99q8 6 16-1" fill="none" stroke="#6c4748" stroke-linecap="round" stroke-width="3"/>'+
  (actor.glasses==='round'?'<g fill="#4a4b70" stroke="#213f62" stroke-width="4"><circle cx="63" cy="83" r="14"/><circle cx="102" cy="83" r="14"/><path d="M76 83h12"/></g>':
   actor.glasses==='square'?'<g fill="none" stroke="#49373a" stroke-width="3"><rect x="49" y="74" width="26" height="22" rx="5"/><rect x="89" y="74" width="26" height="22" rx="5"/><path d="M75 83h14"/></g>':'')+
  (baby?'':'<path d="M31 58q0-24 34-28l-18-14q-10-12 2-17 13-5 25 14l8 13 14-22q15-9 22 3 6 12-10 21l-6 7q28 8 26 26-18 8-47-5-28 15-50 2z" fill="'+hat+'"/><path d="M40 43l16 7 12-6 14 7 13-7 18 7" fill="none" stroke="#fff4cc" stroke-opacity=".4" stroke-width="5" stroke-linecap="round"/>')+
  '</g></svg>';
 }
 function canyon(){
  return frame('learn','<path d="M0 0H960V540H0" fill="#ffd9cd"/><path d="M0 203q180-175 330 10 151 85 301-9 141-85 329-14v350H0" fill="#ffe2a6"/><path d="M0 309Q414 214 960 301V540H0" fill="#f3d396"/><path d="M0 0h210l42 126-40 61-19 168 41 94H0" fill="#d8795b"/><path d="M0 128q89-86 145 22 34 68 33 304H0" fill="#70416d"/><path d="M12 41q111 55 194 23m-43 50q41 81-3 149m-2 23q18 82 48 131" fill="none" stroke="#f5a46c" stroke-width="38" stroke-linecap="round"/><g fill="#edb479"><ellipse cx="787" cy="222" rx="74" ry="96" transform="rotate(-26 787 222)"/><ellipse cx="884" cy="240" rx="62" ry="43"/></g><g fill="#8f5a48"><circle cx="765" cy="180" r="15"/><circle cx="888" cy="236" r="9"/><path d="M831 267q3-43 28-43 26 3 25 43z"/></g><path d="M854 538q27-107 93-64m-62 56q-6-40-33-46" fill="none" stroke="#79b79a" stroke-width="8" stroke-linecap="round"/>');
 }
 function human(child){
  return '<div class="dad-human"><svg viewBox="0 0 250 260" aria-hidden="true"><ellipse cx="123" cy="242" rx="83" ry="10" fill="#47683c" opacity=".2"/><path d="M106 144 88 209 71 237m80-93 15 64 21 29" fill="none" stroke="#365261" stroke-width="27" stroke-linecap="round"/><path d="M76 236h-12m125 0h8" stroke="#a97a58" stroke-width="14" stroke-linecap="round"/><path d="M88 93q-39 16-40-49m105 47q51 12 49-46" fill="none" stroke="#81c6e7" stroke-width="24" stroke-linecap="round"/><path d="M48 44l4-16m148 17-3-21" stroke="#f2bc98" stroke-width="11" stroke-linecap="round"/><rect x="81" y="73" width="82" height="82" rx="25" fill="#6fb5dc"/><path d="M105 75q18 27 33 0" fill="#ecf8f6"/><ellipse cx="122" cy="52" rx="25" ry="28" fill="#ffd1a7"/><path d="M97 53q-5-40 25-35 33 2 24 33l-8-19-9 9-14-10-15 17z" fill="#614737"/><circle cx="112" cy="52" r="2.7" fill="#4b392f"/><circle cx="133" cy="52" r="2.7" fill="#4b392f"/><path d="M114 64q7 6 15 0" fill="none" stroke="#b87761" stroke-width="3"/>'+(child?'<g class="dad-girl" transform="translate(193 64)"><circle cx="21" cy="9" r="13" fill="#ffc9a9"/><path d="M9 10Q2-10 24-5q17 1 10 16L25 1 14 3z" fill="#67454a"/><circle cx="37" cy="3" r="9" fill="#67454a"/><path d="M20 21 4 54h37L30 21z" fill="#ed8aad"/><path d="M16 54l-1 14m17-14 1 14" stroke="#f2a0a9" stroke-width="6"/></g>':'')+'</svg></div>';
 }
 function know(n){
  return frame('know','<path d="M0 0H960V540H0" fill="#c6d494"/><ellipse cx="640" cy="424" rx="415" ry="128" fill="#dce8b6" opacity=".65"/>')+
   human(n>=3)+(n<3?'<div class="dad-know-kid">'+snake(DadData.cast[4],true)+'</div>':'')+
   (n===1||n===2?'<div class="dad-parts" aria-hidden="true"><span>父</span>'+(n===2?'<span>巴</span>':'')+'</div>':'');
 }
 function read(i,success){
  const color=['#ce83b2','#429fb8','#8d70bd'][i]||'#429fb8';
  const big={skin:'#ffe28a',hat:color},little={skin:'#fff2a1',hat:i===1?'#ab88c8':'#5abcc8'};
  return frame('read','<path d="M0 0H960V540H0" fill="#a2e8eb"/><path d="M0 178q85-131 181-69 64 51 98 129 59-66 128-54 71-99 157-103 145-21 207 120h189v339H0" fill="#96cc9a"/><path d="M0 249q266-82 558-34 247 20 402-26v351H0" fill="#6eb481"/><path d="M746 0h214v351q-147 5-166-65-5-77-48-141Q705 50 746 0z" fill="#a76b43"/><path d="M854 190q31-49 87-15 24 21 19 122h-115q-18-60 9-107z" fill="#734a36"/><path d="M853 298h107m-88-22h88m-63-22h63" stroke="#c09063" stroke-width="10"/><path d="M705 2q50 152 183 204" fill="none" stroke="#4f9b5b" stroke-width="8"/><g fill="#edf6d4"><circle cx="774" cy="95" r="10"/><circle cx="815" cy="139" r="10"/><circle cx="855" cy="178" r="10"/></g><path d="M0 453h182v87H0" fill="#ae7d51"/><ellipse cx="67" cy="453" rx="115" ry="28" fill="#f9d895"/>')+
   '<div class="dad-read-family side-'+i+(success?' dad-read-success':'')+'"><div class="dad-read-baby">'+snake(little,true)+'</div><div class="dad-read-adult">'+snake(big)+'</div></div>';
 }
 function quiz(i,correct,done){
  return frame('quiz','<path d="M0 0H960V540H0" fill="#ffd791"/><path d="M0 231h960v151H0" fill="#69bac4"/><path d="M0 359h960v181H0" fill="#f6a087"/><path d="M156 211q49 17 89 57l389 8q93-11 103-80 17-30 30-7 8 39-41 88l-64 61H245q-63-32-89-127z" fill="#a9674d" stroke="#d88e61" stroke-width="9"/><path d="M264 293q211 22 430-14m-399 42q166 13 360-10m-243 32v-40q23-46 54 0v40" fill="none" stroke="#f9b283" stroke-width="6"/><path d="M330 278V100m147 178V33m140 244V113m-454 108L330 99l147-66 140 80 121 131" fill="none" stroke="#845b50" stroke-width="5"/><path d="M301 94l61 32m72-85 94 32m56 38 60 40" fill="none" stroke="#fff4d7" stroke-width="20"/><path d="M827 239q33-27 56 0" fill="#477a9e"/>')+
   '<div class="dad-dock">'+['#db5268','#64aebf','#eb8358'].map((col,j)=>'<div aria-hidden="true" class="dad-passenger'+(j<i||done?' dad-aboard':j===i&&correct?' dad-board':'')+'" style="--dad-col:'+col+';--dad-n:'+j+'"><span></span></div>').join('')+'</div>';
 }
 const write=()=>frame('write','<path d="M0 0H960V540H0" fill="#b5a4ec"/><ellipse cx="481" cy="467" rx="500" ry="97" fill="#a390dd"/><g fill="#6ca9df"><path d="M127 369q-25-38 6-73h40q22 22 3 73z"/><path d="M783 308q-17-40-2-53h33q21 13 0 53z"/></g><g fill="#ffe47b"><circle cx="100" cy="339" r="15"/><circle cx="125" cy="343" r="15"/><circle cx="113" cy="326" r="14"/><circle cx="112" cy="343" r="10" fill="#fff5c9"/></g>');
 return {snake,canyon,know,read,quiz,write};
})();
