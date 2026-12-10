/* Local original project vectors; no reference video files. */
const ZuoFrame=`<div id="stage" data-phase="intro" data-seats="0" data-hearts="3" data-obstacle="" data-jumps="0" data-cleared="0">
<svg xmlns:xlink="http://www.w3.org/1999/xlink" id="scene" viewBox="0 0 960 432" aria-hidden="true">
 <defs>
  <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#f8d8dc"/><stop offset="1" stop-color="#fff5df"/></linearGradient>
  <linearGradient id="floor" x2="0" y2="1"><stop stop-color="#ffdf94"/><stop offset="1" stop-color="#f6bf7b"/></linearGradient>
  <linearGradient id="clay" x2="0" y2="1"><stop stop-color="#d69353"/><stop offset="1" stop-color="#a45b39"/></linearGradient>
  <linearGradient id="paper" x2="1" y2="1"><stop stop-color="#ebc68d"/><stop offset="1" stop-color="#fff1d2"/></linearGradient>
  <g id="tree"><path d="M56 228Q39 127 12 70l23-9 22 74q23-16 51-83l15 5q-29 89-58 100l30 71z" fill="#ad7550"/><path d="M11 103Q-18 77 17 51Q2 20 53 24Q84-12 113 21Q160 20 157 55Q183 94 144 106Z" fill="#45ad65"/><path d="M22 65q44-51 108-18" fill="none" stroke="#8bd575" stroke-width="8" opacity=".8" stroke-linecap="round"/></g>
  <g id="sprout"><path d="M16 28Q-4 14 2 3q16 4 17 21Q20 4 36 2q2 17-17 26" fill="#a5ce52"/></g>
  <g id="flower"><path d="M0 20V4m18 18V10" stroke="#8fa547" stroke-width="3"/><g fill="#fbe8d6"><ellipse cx="0" cy="3" rx="8" ry="5"/><ellipse cx="18" cy="8" rx="6" ry="4"/></g><circle cy="3" r="3" fill="#eea354"/><circle cx="18" cy="8" r="2" fill="#e79666"/></g>
  <g id="bird"><path d="M-23 13q3-23 20-16q19 1 17 16l-7 12l-22 8z" fill="#5b7cba"/><path d="M-17 14q13-19 18-2l-5 11" fill="#b9a2d0"/><circle cx="7" cy="6" r="6" fill="#fff2d6"/><circle cx="9" cy="6" r="3" fill="#463648"/><path d="m13 8 13 4-13 4" fill="#f2bc62"/></g>
  <g id="soil"><ellipse cy="-3" rx="104" ry="10" fill="#b87551" opacity=".25"/><path d="M0-120v105m-54-67H55M-92-20H93" fill="none" stroke="url(#clay)" stroke-width="28" stroke-linecap="round"/><path d="M-89-26H90m-136-62h37m26 0h30" fill="none" stroke="#f4b77a" stroke-width="4" opacity=".75" stroke-linecap="round"/><path d="M-15-128q16-10 30 0M-59-92h41m36 0h41M-91-30h78m26 0h78" fill="none" stroke="#80b653" stroke-width="9" stroke-linecap="round"/></g>
  <g id="prickle"><path d="M-57-4Q-68-22-49-33Q-59-62-27-68Q-15-99 10-81Q43-84 47-51Q68-42 57-17Q55 4 24 0Z" fill="#7aa53f"/><path d="M-36-14Q-39-56-24-64M32-62Q48-40 41-18" fill="none" stroke="#9cbd56" stroke-width="5"/><path d="m-45-49-9-5m29-18-3-7m34 1 4-8m33 26 6-7m-4 46 8-3" stroke="#506536" stroke-width="3" stroke-linecap="round"/><g fill="#fff3cd"><circle cx="-19" cy="-35" r="11"/><circle cx="7" cy="-35" r="11"/></g><g fill="#4d5434"><circle cx="-15" cy="-33" r="4"/><circle cx="11" cy="-33" r="4"/></g></g>
  <g id="high-prickle"><path d="M-31-13Q-40-77-27-112Q-17-130 1-129Q30-130 34-103L34-82q18-20 23-33q11 28-1 48Q51-53 34-50L30-16q-26 20-61 3Z" fill="#6ba343"/><path d="M-31-55q-29 2-38-30l11-12q7 25 25 20" fill="#8bb657"/><path d="m-26-112-6-9m35-8 1-7m28 29 6-7m19 4 7-6m-112 35-7-3" stroke="#4d653b" stroke-width="3"/><g fill="#fff3cd"><circle cx="-16" cy="-92" r="10"/><circle cx="7" cy="-94" r="10"/></g><g fill="#41614a"><circle cx="-19" cy="-91" r="3.5"/><circle cx="4" cy="-93" r="3.5"/></g><ellipse cx="-5" cy="-77" rx="8" ry="5" fill="#f3be6c"/></g>
  <g id="rock"><path d="M-46-3l11-26 21-15 33 4 21 28L32-3Z" fill="#8c9da1"/><path d="m-32-26 19-16 32 4-24 13z" fill="#c6ced1"/><path d="m37-3 15-13 13 13m-115 0-13-10-13 10" fill="#98a5a9"/></g>
  <g id="bubble"><circle cy="-135" r="49" fill="#acedea" opacity=".8" stroke="#7ed2dc" stroke-width="4"/><path d="M-29-141q7-24 27-25m21 14 8 4m-9 24 11 2" fill="none" stroke="#f8ffff" stroke-width="5" stroke-linecap="round"/></g>
  <g id="finish-line"><path d="M-44 10v-117M44-2v-105" stroke="#66514e" stroke-width="5" stroke-linecap="round"/><path d="M-42-66q37 11 82-6v27q-44 16-82 4Z" fill="#d9484c"/><path d="M-34-57q36 6 65-3" fill="none" stroke="#f78570" stroke-width="4" stroke-linecap="round"/></g>
  <g id="finish-broken"><path d="M-44 10v-117M44-2v-105" stroke="#66514e" stroke-width="5" stroke-linecap="round"/><path d="M63-30q31 10 69-2l-8 20q-29 15-61 0Z" fill="#d9484c"/></g>
  <g id="water"><ellipse cy="-8" rx="94" ry="27" fill="#9adbd0"/><ellipse cy="-8" rx="66" ry="19" fill="none" stroke="#88ccc8" stroke-width="3"/><path d="M-23-4q31-13 56-3" fill="none" stroke="#bcead9" stroke-width="4" stroke-linecap="round"/></g>
  <g id="runner"><path d="M-27 4L-4-29L25 3M-4-29Q-7-60-6-69" fill="none" stroke="#da5b54" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="M-16-37q-15-2-17-12m43 12q13-2 17-12" fill="none" stroke="#71394d" stroke-width="4" stroke-linecap="round"/><path d="M-9-72Q6-80 17-63Q20-46 6-41Q-13-41-17-53Q-20-64-9-72Z" fill="#ed6d5f"/><circle cx="-4" cy="-57" r="7" fill="#fff4e0"/><circle cx="10" cy="-57" r="7" fill="#fff4e0"/><circle cx="-1" cy="-56" r="3.5" fill="#5d435e"/><circle cx="13" cy="-56" r="3.5" fill="#5d435e"/><path d="M0-42q5 5 10 0" fill="none" stroke="#733f4f" stroke-width="3" stroke-linecap="round"/></g>
  <g id="cap"><path d="m-18-66 3-10l11-6 15 7-5 8z" fill="#47abc0"/><path d="M-15-68H6" stroke="#74dbdb" stroke-width="3" stroke-linecap="round"/></g>
  <g id="bow"><path d="m-10-73-9-9 15 2 10 3 12-6-6 14z" fill="#fff1ce"/><circle cx="3" cy="-74" r="3" fill="#eeaf69"/></g>
  <path id="star" d="M0-19l6 12 14 2-10 10 3 14-13-7-13 7 3-14-10-10 14-2z"/>
 </defs>
 <g id="forest">
  <rect width="960" height="432" fill="url(#sky)"/>
  <g id="far" fill="#e6c6d6">
    <path d="M-220 255q150-69 228-203l31 11q-96 205-210 251zM70 244Q168 143 163-37l32 11q13 205-89 312zM324 237Q439 92 415-42l29 2q38 198-76 304zM642 259Q700 72 784-22l34 19q-82 123-113 287zM1000 231q50-122 115-226l42 19-112 247z"/>
    <path d="M-220 258Q-74 180 65 235Q211 174 357 236Q465 156 652 233Q742 175 933 235Q1020 182 1240 241L1240 347H-220Z" fill="#b1d6c6"/>
  </g>
  <path d="M0 283Q53 229 111 258Q204 198 263 267Q337 238 435 272Q501 227 576 267Q662 209 746 267Q843 221 960 277V357H0Z" fill="#6ba981"/>
  <g id="grove"><use xlink:href="#tree" x="30" y="52"/><use xlink:href="#tree" x="614" y="60"/><use xlink:href="#tree" x="985" y="40"/><use xlink:href="#bird" x="711" y="198"/></g>
  <path d="M0 315Q235 295 476 314Q733 330 960 304V432H0Z" fill="#a8cf65"/>
  <path d="M0 329Q252 307 480 333Q698 351 960 320V432H0Z" fill="url(#floor)"/>
  <g id="verge"><use xlink:href="#sprout" x="34" y="286"/><use xlink:href="#flower" x="189" y="305"/><use xlink:href="#sprout" x="447" y="305"/><use xlink:href="#flower" x="696" y="310"/><use xlink:href="#sprout" x="907" y="301"/><use xlink:href="#flower" x="1032" y="307"/></g>
  <g id="obstacles"></g>
  <ellipse id="shadowA" cx="408" cy="399" rx="31" ry="5" fill="#96623e" opacity=".25"/><ellipse id="shadowB" cx="523" cy="399" rx="31" ry="5" fill="#96623e" opacity=".25"/>
  <g id="a"><use xlink:href="#runner"/><use xlink:href="#cap"/></g><g id="b"><use xlink:href="#runner"/><use xlink:href="#bow"/></g>
  <g id="hint-hand" transform="translate(857 234)" visibility="hidden"><path d="M32 29L4 13Q-6 6 0 1q7-4 18 2l26 15 5-7q13-9 18 8l-1 16q-6 17-28 14L18 37q-9-6-4-10 5-4 18 2z" fill="#fffae8" stroke="#a3a3b8" stroke-width="2"/></g>
 <text id="combined" x="516" y="360" text-anchor="middle" fill="#fffce1" stroke="#acd862" stroke-width="5" paint-order="stroke" font-size="128" visibility="hidden">坐</text>
  <g id="splash" visibility="hidden" fill="#b1f2eb"><ellipse rx="9" ry="3" transform="rotate(-34)"/><circle cx="22" cy="-19" r="4"/><circle cx="-18" cy="-13" r="5"/></g>
 </g>
 <g id="practice-ghost" visibility="hidden" aria-hidden="true" pointer-events="none">
 <path d="M408 371q54-149 115 0" fill="none" stroke="#fff2b0" stroke-width="7" stroke-dasharray="11 8"/>
 <g opacity=".8"><use xlink:href="#runner" transform="translate(408 326) scale(.8)"/>
 <use xlink:href="#runner" transform="translate(523 280) scale(.8)"/></g>
</g>
<g id="intro"><rect width="960" height="432" fill="#a4cdb0"/><path d="M0 328Q135 295 309 326T645 322T960 329V432H0Z" fill="#c6dfbd"/><rect x="368" y="116" width="224" height="223" rx="28" fill="#e7cb8f"/><rect x="380" y="128" width="200" height="197" rx="23" fill="url(#paper)"/><text x="480" y="256" fill="#58433e" text-anchor="middle" font-size="105">坐</text><g transform="translate(480 112) scale(.8)"><use xlink:href="#runner"/><use xlink:href="#cap"/></g></g>
 <g id="celebrate" visibility="hidden" fill="#ffe287"><path d="M0 0H960V432H0Z" fill="#f0a184" opacity=".91"/><use xlink:href="#star" transform="translate(166 179) scale(4) rotate(-17)"/><use xlink:href="#star" transform="translate(395 302) scale(5.4) rotate(16)" fill="#fff1bc"/><use xlink:href="#star" transform="translate(591 144) scale(4.5) rotate(-14)"/><use xlink:href="#star" transform="translate(775 290) scale(5) rotate(16)" fill="#ffcba7"/></g>
 <g id="recognition" display="none"></g><g id="reading" display="none"></g><g id="practice" display="none"></g><g id="writing-scene" display="none"></g>
</svg><div id="writing-overlay" hidden></div>
<header><nav aria-label="关卡"><b id="learn">学</b> <span id="lane-title">林间跳一跳</span></nav><span id="hearts" aria-label="三颗爱心。预览不计算扣心。">♥♥♥</span></header>
<button id="action" type="button" aria-label="跳跃" disabled>↑</button>
<p id="status" role="status">两个「人」要去森林里找座位。</p>

<button id="start-run" class="zuo-continue" type="button" hidden>开始跑</button>
<button id="guide-replay" type="button" aria-label="重听操作提示" hidden>🔊</button>
<div id="jump-primer-art" aria-hidden="true" hidden>
 <svg viewBox="0 0 124 98" aria-hidden="true" focusable="false">
  <path d="M12 69c13-41 39-48 59-10 M59 50l13 11 4-16" fill="none" stroke="#382859" stroke-width="8" opacity=".8" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M12 69c13-41 39-48 59-10 M59 50l13 11 4-16" fill="none" stroke="#ffed81" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M64 83l13-10 23-5 16-9q6 0 5 5l-16 13-7 12q-28 16-34-6z" fill="#fff9dc" stroke="#4f3d71" stroke-width="3" stroke-linejoin="round"/>
  <path d="M110 51l5-8m3 12l6-3" stroke="#ffed81" stroke-width="4" stroke-linecap="round"/>
 </svg>
</div>
<button id="continue-read" class="zuo-continue" type="button" hidden>继续练习</button>
<button id="finish" class="zuo-continue" type="button" hidden>完成，回到地图</button>
<section id="listen-controls" aria-label="练习提示" hidden>
 <button id="listen" type="button" hidden>🔊 听题</button>
 <button id="text-help" type="button">文字提示</button>
 <span id="text-answer" aria-live="polite" hidden></span>
</section>
</div>`;
