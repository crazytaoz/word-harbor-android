'use strict';
const HeadArt=(()=>{
 const frame=(body,cl='')=>'<svg class="head-world '+cl+'" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+body+'</svg>';
 const paths={tall:'M69 64V22Q69 11 80 11Q92 11 92 22V64Z',square:'M60 60V32Q60 20 74 20H90Q101 20 101 33V59Q101 68 90 68H73Q60 68 60 60Z',
  double:'M62 43Q57 33 65 22Q77 11 91 19Q104 26 98 43Q111 64 89 71Q61 75 58 56Q58 48 62 43Z',
  ears:'M55 29L68 38Q79 31 94 38L105 26L104 55Q101 74 79 73Q55 73 55 53Z',
  cone:'M55 61L78 15L107 59Q110 70 82 71Q56 72 55 61Z',
  wave:'M54 50Q54 41 65 36L70 20L82 31L93 24L97 37Q113 46 107 62Q101 76 81 74Q57 73 54 50Z'};
 const names={tall:'长条形',square:'方形',double:'双圆形',ears:'带耳的',cone:'尖锥形',wave:'波浪形'};
 function driver(a,worn){
  const skin=a.driver, car=a.car, helmet=a.helmet; const face=paths[a.shape];
  return '<svg viewBox="0 0 184 129" aria-hidden="true"><ellipse cx="93" cy="116" rx="76" ry="9" fill="#243952" opacity=".23"/>'+
   '<g class="head-driver-face"><path d="'+face+'" fill="'+skin+'"/><path d="M66 51q9-8 22-10" fill="none" stroke="#fff4df" opacity=".3" stroke-width="5" stroke-linecap="round"/>'+
   '<ellipse cx="81" cy="53" rx="3.1" ry="5" fill="#fcf7e9"/><ellipse cx="94" cy="52" rx="3.4" ry="5" fill="#fcf7e9"/><circle cx="82" cy="53" r="2" fill="#2c3b4a"/><circle cx="95" cy="52" r="2" fill="#2c3b4a"/><path d="M84 61q5 4 9-1" fill="none" stroke="#613b52" stroke-width="2.5"/>'+
   (worn?'<g class="head-helmet-worn"><path d="'+face+'" transform="translate(-8 -10) scale(1.1)" fill="'+helmet+'" stroke="#fff8d9" stroke-width="1"/><path d="M62 54q18-17 42-1v15H62z" fill="'+skin+'"/><text x="81" y="39" text-anchor="middle" fill="#fffbed" font-family="sans-serif" font-size="12" font-weight="800">头</text></g>':'')+
   '</g><path d="M80 74q8-11 20-10" fill="none" stroke="#25394b" stroke-width="4"/><path d="M18 88q15-18 46-13l18 11 33-1 13-17q35 4 44 24l-4 18H20z" fill="'+car+'" stroke="#fff7de" stroke-width="3"/><path d="M24 91q52 13 113-3" fill="none" stroke="#fff7e2" stroke-width="5" opacity=".5"/><path d="M18 84L6 79l-6 10 16 6" fill="#a5bec7"/><path d="M3 83l-3 1m5 7-5 2" stroke="#baf8ff" stroke-width="4"/>'+
   [51,136].map(x=>'<circle cx="'+x+'" cy="107" r="15" fill="#26384a"/><circle cx="'+x+'" cy="107" r="7" fill="#9ab4c1"/><circle cx="'+x+'" cy="107" r="3" fill="#eff4ee"/>').join('')+'<ellipse cx="166" cy="91" rx="5" ry="7" fill="#fff6c1"/></svg>';
 }
 function claw(a){
  return '<svg viewBox="18 0 144 106" aria-hidden="true"><path d="M70 1h20l5 14H65z" fill="#f36468"/><path d="M68 4l23 10m-15-13 18 7" stroke="#ffe0bd" stroke-width="2"/><ellipse cx="80" cy="29" rx="29" ry="16" fill="#7dcbec"/><circle cx="80" cy="29" r="9" fill="#ffd46a"/><circle cx="80" cy="29" r="4" fill="#e99f42"/><path d="M56 35L46 59l7 17m51-41 10 24-7 17" fill="none" stroke="#bdced7" stroke-width="7" stroke-linecap="round"/><path d="M49 73l5 9m56-9-5 9" stroke="#374153" stroke-width="8" stroke-linecap="round"/>'+
   '<g class="head-rack-helmet" transform="translate(7 42) scale(.91)"><path d="'+paths[a.shape]+'" fill="'+a.helmet+'" stroke="#e9f2ec" stroke-width="2"/><path d="M62 60q20-18 38 1" fill="#426675" opacity=".45"/><text x="81" y="48" text-anchor="middle" fill="#fffdf3" font-family="sans-serif" font-size="14" font-weight="800">头</text></g></svg>';
 }
 function track(){
  const tires=[72,102,134,168,250,302,548,580,610,899].map((x,i)=>'<ellipse cx="'+x+'" cy="'+(i%2?109:91)+'" rx="23" ry="9" fill="#273c4d"/><ellipse cx="'+x+'" cy="'+(i%2?107:89)+'" rx="10" ry="4" fill="#526975"/>').join('');
  const flags=Array.from({length:36},(_,i)=>'<path fill="'+((i%9+Math.floor(i/9))%2?'#222b35':'#fff9e9')+'" d="M'+(699+i%9*17)+' '+(140+Math.floor(i/9)*14+i%9*2)+'h17v14h-17z"/>').join('');
  return frame('<rect width="960" height="540" fill="#dbe4e9"/><path d="M-50 150h720q202 0 202 189 0 91 143 96M-34 444h750" fill="none" stroke="#f8f6e8" stroke-width="146"/><path d="M-50 150h720q202 0 202 189 0 91 143 96M-34 444h750" fill="none" stroke="#79a5be" stroke-width="132"/>'+tires+'<path d="M0 235h658M0 357h960" stroke="#9eafb5" stroke-width="12"/>'+
   '<path d="M0 230h663M0 351h960" stroke="#f4f4e3" stroke-width="7"/><g fill="#eaf7ed">'+[66,425,914].map((x,i)=>'<path d="M'+x+' '+(i===2?448:156)+'l13-17h11l-12 17 12 17h-11z"/>').join('')+'</g>'+
   '<path d="M695 140v225m156-207v204" stroke="#ce6861" stroke-width="7"/>'+flags+'<ellipse cx="695" cy="369" rx="18" ry="9" fill="#33475c"/><path d="m697 299 39 12-36 17z" fill="#da5362"/>');
 }
 function race(){
  return '<section id="head-race" aria-label="给赛车手戴头盔">'+track()+'<output class="head-race-status" role="status"></output><p class="head-race-tip"></p>'+
   '<div class="head-race-car"></div>'+HeadData.lanes.map((x,i)=>'<button class="head-claw" data-head-claw="'+i+'" style="left:'+(100*x)+'%"></button>').join('')+'</section>';
 }
 function know(step){
  const a={shape:'wave',driver:'#a58ad6',car:'#e8abd4',helmet:'#ffc460'};
  return frame('<rect width="960" height="540" fill="#a5e5e9"/><ellipse cx="526" cy="445" rx="427" ry="100" fill="#b9ece8"/>')+
   '<div class="head-know-car step-'+step+'">'+driver(a,step<3||step===4)+'</div>';
 }
 function robot(color,kind,x,assembled){
  const heads=['<rect x="-32" y="-89" width="64" height="43" rx="9"/>','<path d="M-33-45l30-49 37 49z"/>','<ellipse cy="-65" rx="33" ry="22"/>'];
  return '<g transform="translate('+x+' 380)"><ellipse cy="67" rx="49" ry="9" fill="#62546c" opacity=".2"/><path d="M-23 13l-12 39m58-39 12 39M-26-26l-23 37m75-37 23 37" stroke="#91b9d1" stroke-width="13" stroke-linecap="round"/><path d="M-37 12l-14 3-7-10m109 0-7 10-13-3" fill="none" stroke="#bed4e0" stroke-width="6"/><path d="M-30-41q28-14 60 0L42 11Q0 31-42 11z" fill="'+color+'" stroke="#89a5bb" stroke-width="2"/>'+
  (kind===1?'<circle cy="-11" r="17" fill="#f4d0a6" stroke="#d36457" stroke-width="6"/><path d="M0-12l7-9" stroke="#994551" stroke-width="4"/>':kind===0?'<path d="M0 3q-25-13-15-23 8-7 15 3 8-10 15-3 11 10-15 23" fill="#f28283"/>':'<g fill="#ffca78"><circle cx="-19" cy="-7" r="11"/><circle cx="19" cy="-7" r="11"/></g>')+
  '<g class="'+(assembled?'head-seated':'head-hovering')+'" transform="translate(0 '+(assembled?0:-72)+')" fill="'+color+'">'+heads[kind]+'<circle cx="-13" cy="-65" r="8" fill="#c7f7ff"/><circle cx="13" cy="-65" r="8" fill="#c7f7ff"/><path d="M-10-53q10 8 20 0" fill="none" stroke="#536483" stroke-width="3"/></g>'+
  '<g fill="'+color+'"><rect x="-44" y="42" width="23" height="18" rx="5"/><rect x="22" y="42" width="23" height="18" rx="5"/></g></g>';
 }
 function read(i,success){
  const colors=['#419ce5','#8cc767','#ec7951'], fixed=[262,701,480];
  const last=Math.min(2,i);
  return frame('<rect width="960" height="540" fill="#f8e7dd"/><rect y="382" width="960" height="158" fill="#eabed6"/><path d="M0 335h960" stroke="#fbba87" stroke-width="42"/><path d="m0 349 30-28m121 28 30-28m121 28 30-28m121 28 30-28m121 28 30-28m121 28 30-28m135 28 30-28" stroke="#52617b" stroke-width="26"/>'+
   '<rect x="320" y="110" width="125" height="104" rx="14" fill="#bceff4" stroke="#d1bfd2" stroke-width="16"/><rect x="487" y="154" width="199" height="162" rx="19" fill="#cfbfcb" stroke="#a696ad" stroke-width="18"/>'+
   '<path d="M73 0v213q0 35-56 38m850-251v230" fill="none" stroke="#b7c8cf" stroke-width="32"/><ellipse cx="480" cy="462" rx="293" ry="39" fill="#c6edeb"/>'+
   '<path d="M480 0v120" stroke="#6b8190" stroke-width="32"/><ellipse cx="480" cy="127" rx="46" ry="24" fill="#72cadf"/><path d="m449 136-24 27 16 20m70-47 24 27-16 20" fill="none" stroke="#8195a5" stroke-width="10"/><circle cx="455" cy="126" r="9" fill="#faca65"/><circle cx="505" cy="126" r="9" fill="#f47e87"/><ellipse cx="852" cy="365" rx="68" ry="33" fill="#f9cb6b"/><circle cx="853" cy="305" r="23" fill="#ffda79"/><rect x="831" y="339" width="46" height="27" rx="6" fill="#6682a4"/>'+
   colors.slice(0,last+1).map((col,j)=>robot(col,j,j<last||success&&last===2?fixed[j]:480,j<last||success)).join(''),'head-read');
 }
 function monster(){
  return '<svg class="head-mascot" viewBox="0 0 165 205" aria-hidden="true"><ellipse cx="83" cy="188" rx="59" ry="12" fill="#527879" opacity=".23"/>'+
   '<path d="M56 172q-24 13-27-1M108 172q24 13 27-1" fill="none" stroke="#52b4be" stroke-width="23" stroke-linecap="round"/>'+
   '<path d="M46 69 37 15q8-11 20 9l13 42m46 4 14-50q15-13 13 9l-10 48" fill="#6797bc"/>'+
   '<path d="M44 120q-24 27-31 7m114-3q18 22 30 3" fill="none" stroke="#55bbc9" stroke-width="20" stroke-linecap="round"/>'+
   '<path d="M37 70q42-51 88-5 40 56 1 101-39 27-78 3-32-37-11-99z" fill="#4fc9da"/>'+
   '<path d="M42 133q53 21 91-1l-6 34q-51 24-79-1z" fill="#4b5e91"/><path d="M65 143v30m18-27v31m18-34v32m17-35v28" stroke="#acbd53" stroke-width="8"/>'+
   '<circle cx="65" cy="90" r="13" fill="#ebfbf6"/><circle cx="110" cy="92" r="13" fill="#ebfbf6"/><circle cx="68" cy="91" r="8" fill="#254e79"/><circle cx="113" cy="93" r="8" fill="#254e79"/><circle cx="71" cy="87" r="3" fill="#fff"/><circle cx="116" cy="89" r="3" fill="#fff"/>'+
   '<ellipse cx="43" cy="112" rx="11" ry="7" fill="#e7b0cb"/><ellipse cx="129" cy="111" rx="11" ry="7" fill="#e7b0cb"/><path d="M70 111q18 15 37-1-18 25-37 1z" fill="#42769a"/></svg>';
 }
 function reward(){
  return '<div class="head-win-train" aria-hidden="true"><svg viewBox="0 0 280 150"><path d="M25 92h136v39H25z" fill="#eb8254"/><path d="M56 36q0-12 13-13h46q16 0 16 15v55H56z" fill="#faab57"/><rect x="72" y="39" width="49" height="37" rx="11" fill="#80cde6"/><path d="M32 89v-47m-11 4h35" stroke="#faab57" stroke-width="15" stroke-linecap="round"/><path d="M163 62h91l-6 64h-80z" fill="#b49adf"/><path d="M160 73h96" stroke="#edc0ea" stroke-width="16" stroke-linecap="round"/><path d="M209 33 218 49 236 51 223 63 226 79 209 71 194 79 196 63 182 51 201 49z" fill="#ffdb6f" stroke="#fff1b1" stroke-width="3"/>'+
  [53,129,190,237].map(x=>'<circle cx="'+x+'" cy="125" r="16" fill="#7e8ac8" stroke="#c6def2" stroke-width="4"/>').join('')+'</svg>'+Art.mascot('dog','head-train-dog')+'</div>';
 }
 function quiz(i,correct,done){
  const buildings='<rect width="960" height="540" fill="#ffe2a6"/><rect y="22" width="960" height="90" fill="#df9a58"/><path d="M0 436h960M0 354h960M0 243h960" fill="none" stroke="#e7aa65" stroke-width="4"/><ellipse cx="488" cy="393" rx="305" ry="140" fill="#abd8bd"/><path d="M264 263v129m278-129v129" stroke="#ca8455" stroke-width="27" stroke-linecap="round"/><rect x="230" y="199" width="344" height="77" rx="20" fill="#f8ba7c"/><path d="M262 248h279" stroke="#ffd99e" stroke-width="8"/>'+
  '<path d="M323 203v-25q17-45 54 0v25z" fill="#e68d9c"/><path d="M323 184q26-17 54 0" fill="none" stroke="#fef4d4" stroke-width="12"/><circle cx="352" cy="162" r="10" fill="#e25860"/>'+
  '<path d="m432 176 7 39h35l8-40z" fill="#b9d98b" stroke="#e9f4bd" stroke-width="4"/><path d="m455 195 14-50 16-2" fill="none" stroke="#84c45c" stroke-width="6"/><circle cx="434" cy="165" r="14" fill="#d9e877"/>'+
  '<path d="M54 267q-17-97 46-104 77 9 44 100l-18 31H65z" fill="#9d71b6"/><path d="M54 217q39 5 78-14v33q-35 31-65 14" fill="#d9bce3"/><path d="M768 88h147v103H768" fill="#fff1d2"/><path d="M782 106h118m-118 42h118" stroke="#e29091" stroke-width="14"/>';
  return frame(buildings)+'<div class="head-step-books">'+['base','red','blue','green'].slice(0,1+i+(correct?1:0)).map((col,j)=>'<i class="book-'+col+'" style="--j:'+j+'"></i>').join('')+'</div>'+
    '<div class="head-juice-monster'+(done?' head-climb':'')+'">'+monster()+'</div>';
 }
 const write=()=>frame('<rect width="960" height="540" fill="#65d5b9"/><ellipse cx="487" cy="474" rx="500" ry="95" fill="#71dac3"/><path d="M102 405q-22-75 22-61 36 8 37 54h-59m731 24q-19-60-43-42-17 12-17 42z" fill="#43a789"/><ellipse cx="784" cy="420" rx="49" ry="31" fill="#b3a5cc"/><g fill="#f8da9c"><circle cx="766" cy="413" r="5"/><circle cx="789" cy="399" r="5"/><circle cx="808" cy="417" r="6"/></g>');
 return Object.freeze({name:shape=>names[shape],driver,claw,race,know,read,quiz,write,reward});
})();
