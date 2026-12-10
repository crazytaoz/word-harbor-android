/* Scoped application frame adapted from verified independent 4cc120c. */
const KaiFrame=`<section id="stage" data-phase="intro" data-door="1" data-strokes="0" data-total="0" aria-label="开字学关：糖果洞的石门和白板">
<svg xmlns:xlink="http://www.w3.org/1999/xlink" id="scene" viewBox="0 0 960 450" aria-hidden="true">
<defs>
 <linearGradient id="stone" x2=".8" y2="1"><stop stop-color="#88d8ff"/><stop offset="1" stop-color="#245b9f"/></linearGradient>
 <linearGradient id="ice" x1="0" x2="1" y2="1"><stop stop-color="#8decff"/><stop offset=".46" stop-color="#347bd0"/><stop offset="1" stop-color="#343189"/></linearGradient>
 <linearGradient id="floor" x2=".65" y2="1"><stop stop-color="#213b91"/><stop offset=".53" stop-color="#acaff9"/><stop offset="1" stop-color="#dedafb"/></linearGradient>
 <linearGradient id="wall" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="#231558"/><stop offset=".5" stop-color="#6235a2"/><stop offset="1" stop-color="#aa59cf"/></linearGradient>
 <radialGradient id="light"><stop stop-color="#fffadf"/><stop offset="1" stop-color="#eeb641"/></radialGradient>
 <linearGradient id="secondInk" x2=".14" y2="1"><stop stop-color="#18b6ff"/><stop offset="1" stop-color="#3388ec"/></linearGradient>
 <linearGradient id="room" x2=".18" y2="1"><stop stop-color="#215987"/><stop offset=".62" stop-color="#529fc5"/><stop offset="1" stop-color="#95cfd8"/></linearGradient>
 <linearGradient id="firstInk" x2=".14" y2="1"><stop stop-color="#c1b2ff"/><stop offset="1" stop-color="#9072e6"/></linearGradient>
 <pattern id="brick" width="100" height="74" patternUnits="userSpaceOnUse"><rect width="100" height="74" fill="url(#stone)"/><path d="M0 4h100M0 39h100M27 5l-4 34m47 2 4 33M3 42l-2 32" fill="none" stroke="#226198" stroke-width="4"/><path d="M5 9h94M5 45h90" stroke="#a9eaff" stroke-width="2" opacity=".54"/></pattern>
 <clipPath id="doorBounds"><rect x="244" y="71" width="472" height="306" rx="9"/></clipPath>
 <clipPath id="leftBounds"><path d="M244 71h236v306H244z"/></clipPath>
 <clipPath id="rightBounds"><path d="M480 71h236v306H480z"/></clipPath>
 <path id="stroke1" d="M365 119H595"/>
 <path id="stroke2" d="M353 214H607"/>
 <path id="stroke3" d="M427 124C427 198 435 277 363 328"/>
 <path id="stroke4" d="M544 124V329"/>
 <g id="word"><use xlink:href="#stroke1"/><use xlink:href="#stroke2"/><use xlink:href="#stroke3"/><use xlink:href="#stroke4"/></g>
 <path id="star" d="m0-31 10 20 24 3-17 16 4 23L0 20l-21 11 4-23-17-16 24-3Z"/>
 <g id="spiral"><path d="M0 3v82" stroke="#fff1d2" stroke-width="11"/><circle r="42" fill="#ffb5ce" stroke="#fff3c0" stroke-width="4"/><path d="M-25 16c-15-26 7-44 27-42 26 3 31 33 12 45-14 8-29-4-25-15 3-9 13-11 20-5" fill="none" stroke="#fff3b3" stroke-width="7" stroke-linecap="round"/><circle cx="-24" cy="-25" r="4" fill="white"/></g>
 <g id="ring"><circle r="32" fill="#e99c4e"/><path d="M-31-9c2-34 51-36 61 2-17 13-22 1-30 6-7 5-18 6-31-8z" fill="#ed8fb3"/><circle r="11" fill="#301754"/><path d="m-20-15 7-5m19-8 7 4m9 10 5 1" stroke="#fee77f" stroke-width="4"/></g>
 <g id="cane"><path d="M0 42V-10c0-23 34-23 34 0" fill="none" stroke="#fff3e3" stroke-width="13" stroke-linecap="round"/><path d="M0 41v-5m0-9v-6m0-10V5m4-16 6-3m10-4 6 3m7 6 1 4" stroke="#ee7495" stroke-width="12"/></g>
 <g id="buddyArt">
  <ellipse cx="-23" cy="50" rx="19" ry="9" fill="#b77032"/><ellipse cx="22" cy="50" rx="18" ry="9" fill="#b77032"/>
  <path class="arm left" d="M-35-9Q-57-13-61-46" fill="none" stroke="#dda33d" stroke-width="17" stroke-linecap="round"/>
  <path class="arm right" d="M37 0Q52 10 57 30" fill="none" stroke="#c98a34" stroke-width="16" stroke-linecap="round"/>
  <path d="M-31-31q-15-19-4-28 3 8 15 13zm63 0q15-18 4-28-3 8-15 13z" fill="#f3a5ab"/>
  <ellipse rx="43" ry="52" fill="url(#light)"/><ellipse cx="-12" cy="-16" rx="8" ry="10" fill="#fff"/><ellipse cx="12" cy="-16" rx="8" ry="10" fill="#fff"/><circle cx="-10" cy="-15" r="4" fill="#514052"/><circle cx="10" cy="-15" r="4" fill="#514052"/>
  <path d="M-17 5Q0 21 17 5Q14 31 0 29T-17 5" fill="#7b454a"/><path d="M-11 20q11-6 22 0-5 7-11 7t-11-7z" fill="#f6919b"/>
 </g>
</defs>
<g id="learn-scene"><rect width="960" height="450" fill="#252164"/>
<g id="cave">
 <path d="M0 0h960v363L717 377H243L0 367Z" fill="url(#ice)"/>
 <path d="M242 335h478l240 115H0z" fill="url(#floor)"/>
 <path d="M241 360h480m-531 21h580m-633 24h684M74 431h817M302 367 122 447m253-83-108 85m317-84 101 85m-32-82 169 79" fill="none" stroke="#7e86d4" stroke-width="5" opacity=".53"/>
 <g id="portal">
  <rect x="230" y="54" width="500" height="335" rx="19" fill="#22387b" stroke="#76e0ff" stroke-width="10"/>
  <rect x="244" y="71" width="472" height="306" rx="9" fill="#141d57"/>
  <g clip-path="url(#doorBounds)">
   <g id="deep" display="none">
    <rect x="244" y="71" width="472" height="306" fill="url(#wall)"/><path d="m244 377 119-103h228l125 103z" fill="url(#floor)"/><g id="deep-panel"><rect x="359" y="143" width="242" height="132" rx="11" fill="#fcfffe" stroke="#54dafa" stroke-width="8"/><use xlink:href="#word" transform="translate(239 91) scale(.5)" fill="none" stroke="#1b9dd5" stroke-width="31"/></g>
    <use xlink:href="#spiral" transform="translate(310 254) scale(.62)"/><use xlink:href="#ring" transform="translate(635 176) scale(.62)"/><use xlink:href="#star" transform="translate(652 288) scale(.69)" fill="#f3d37e"/>
   </g>
   <g id="treasure" display="none">
    <rect x="244" y="71" width="472" height="306" fill="url(#room)"/><path d="M270 96h420v237H270z" fill="none" stroke="#7ec8db" stroke-width="3"/><path d="m244 377 58-67h351l63 67z" fill="#acd5dc"/>
    <path d="M346 343V233q46-89 95 0v110" fill="none" stroke="#a7d557" stroke-width="26"/>
    <g transform="translate(407 279)" id="bot"><path d="M-25-3q-31 10-35-25m84 25q26 10 29-34M-12 30v28m23-28v28" fill="none" stroke="#795bc1" stroke-width="8" stroke-linecap="round"/><rect x="-24" y="-58" width="48" height="38" rx="9" fill="#578fdf" stroke="#2f5895" stroke-width="4"/><rect x="-22" y="-14" width="44" height="44" rx="8" fill="#578fdf"/><path d="M-11-31h22" stroke="#ff9eae" stroke-width="5"/><circle cx="-9" cy="-43" r="6" fill="#f5fbff"/><circle cx="9" cy="-43" r="6" fill="#f5fbff"/><use xlink:href="#star" transform="translate(0 7) scale(.34)" fill="#fff6a4"/></g>
    <g transform="translate(587 201) rotate(-23)"><path d="M-25 21l-14 45 20-10h39l19 10-14-45" fill="#ee9658"/><ellipse ry="64" rx="31" fill="#f4c951"/><path d="M-26-33Q0-88 26-33Z" fill="#ef9960"/><circle cy="-4" r="15" fill="#92d7ef" stroke="#ee9357" stroke-width="6"/><path d="M-11 55q11 47 22 0" fill="#ffecab"/></g>
    <g transform="translate(646 304)"><ellipse cy="30" rx="28" ry="36" fill="#eea4c6"/><rect x="-19" y="-69" width="15" height="57" rx="8" fill="#f3b4d2"/><rect x="7" y="-70" width="15" height="58" rx="8" fill="#f8bfd7"/><ellipse cy="-13" rx="35" ry="24" fill="#eba7c8"/><circle cx="-8" cy="-14" r="4" fill="#704b79"/><circle cx="11" cy="-14" r="4" fill="#704b79"/><ellipse cy="-4" rx="7" ry="4" fill="#fff3e5"/></g>
    <path d="M270 350h79v20h-79z" fill="#59bad6"/><path d="M284 337h84v19h-84z" fill="#f6cf72"/><path d="M282 325h72v16h-72z" fill="#e587a7"/>
    <g transform="translate(550 335) rotate(-10)"><path d="M-44 8v-20l18-1 14-27h42l16 27 15 4V8z" fill="#58b8e4"/><path d="M-8-34h32l13 20h-51z" fill="#bdedfa"/><circle cx="-26" cy="9" r="12" fill="#34557a"/><circle cx="41" cy="9" r="12" fill="#34557a"/></g>
    <use xlink:href="#star" transform="translate(480 158) scale(.74)" fill="#ffda70"/><use xlink:href="#ring" transform="translate(359 121) scale(.58)"/><use xlink:href="#spiral" transform="translate(303 170) scale(.48)"/><use xlink:href="#cane" transform="translate(537 115) rotate(18) scale(.55)"/>
    <g fill="#f597bb"><circle cx="469" cy="349" r="27"/><circle cx="497" cy="321" r="19"/><circle cx="615" cy="361" r="15"/></g><g fill="#ffdc8c"><circle cx="487" cy="355" r="18"/><circle cx="624" cy="348" r="11"/></g>
   </g>
   <g id="stoneGate">
    <g id="leftPanel" clip-path="url(#leftBounds)"><rect x="244" y="71" width="472" height="306" fill="url(#brick)"/><use class="etched" xlink:href="#word"/><use class="carved" xlink:href="#word"/></g>
    <g id="rightPanel" clip-path="url(#rightBounds)"><rect x="244" y="71" width="472" height="306" fill="url(#brick)"/><use class="etched" xlink:href="#word"/><use class="carved" xlink:href="#word"/></g>
    <path id="seam" d="M480 72v304" stroke="#99f1ff" stroke-width="2" opacity=".8"/>
   </g>
   <g id="whiteGate" display="none"><rect x="244" y="71" width="472" height="306" rx="9" fill="#fffef0" stroke="#62dbea" stroke-width="9"/><use class="white-glyph" xlink:href="#word"/></g>
   <g id="progress"><g id="completed"></g><path id="live" visibility="hidden"/></g>
  </g>
 </g>
 <g id="foreground">
  <path d="M0 0h202l-48 54 46 49-46 62 32 52-69 64 18 51-52 118H0zm960 0H760l40 56-23 60 51 49-50 47 72 61-20 62 49 115h81z" fill="url(#wall)"/>
  <path d="m9 5 84 54 22 78-49 57 49 82-91 70m926-343-96 77 19 63-28 46 62 67-56 67 72 96" fill="none" stroke="#b37fe4" stroke-width="8" opacity=".52"/>
  <path d="M182 0h603l-43 38-233-12-280 20z" fill="#3b3789"/><path d="M199 12l83 17 119-20 146 16 152-10 50 15" fill="none" stroke="#82c5f3" stroke-width="4" opacity=".7"/>
  <use xlink:href="#spiral" transform="translate(136 333) rotate(10) scale(1.02)"/><use xlink:href="#spiral" transform="translate(840 332) rotate(-12) scale(.77)"/><use xlink:href="#cane" transform="translate(207 112) rotate(-15) scale(.8)"/>
  <use xlink:href="#ring" transform="translate(774 80) scale(.94)"/><use xlink:href="#star" transform="translate(906 276) rotate(17) scale(1.13)" fill="#f9adc9" stroke="#fff1df" stroke-width="4"/>
  <path d="m42 316 39 61-25-3 19 33-28-6v27H24v-34l-24 4 20-26-18-1z" fill="#9dd9a0" stroke="#e8ffca" stroke-width="4"/>
  <path d="M262 29v23m490-51v49" stroke="#b7a9ed" stroke-width="2"/><ellipse cx="264" cy="63" rx="36" ry="13" fill="none" stroke="#f4ad78" stroke-width="9" transform="rotate(-16 264 63)"/><circle cx="264" cy="63" r="23" fill="#f9cf73"/>
 </g>
</g>
<rect id="draw" x="309" y="85" width="340" height="279" fill="transparent"/>
<circle id="hint" r="9" fill="#fff1b7" stroke="#fff" stroke-width="2" visibility="hidden"/>
<circle id="contact" r="9" fill="#fff" opacity=".73" visibility="hidden"/>
<g id="buddy" transform="translate(701 387) scale(.83)"><use xlink:href="#buddyArt"/></g>
<g id="intro"><rect width="960" height="450" fill="#72bb9d"/><g transform="translate(480 107)"><ellipse rx="39" ry="38" fill="#65a8d1"/><path d="M-21-26c-31-23-44 4-24 19l17-14m48-5c31-23 44 4 24 19L28-21" fill="#5799be"/><ellipse cy="9" rx="22" ry="20" fill="#f3f5ec"/><ellipse cx="-13" cy="-7" rx="7" ry="9" fill="#fff"/><ellipse cx="13" cy="-7" rx="7" ry="9" fill="#fff"/><circle cx="-11" cy="-6" r="3" fill="#463954"/><circle cx="11" cy="-6" r="3" fill="#463954"/><ellipse cy="3" rx="6" ry="4" fill="#be777e"/><path d="M-6 12q6 8 12 0" fill="none" stroke="#67414b" stroke-width="2"/></g><rect x="397" y="126" width="166" height="181" rx="21" fill="#ffebb2" stroke="#f2d694" stroke-width="8"/><use xlink:href="#word" transform="translate(283 128) scale(.41)" fill="none" stroke="#634552" stroke-linecap="round" stroke-width="28"/></g>
<g id="local-stars" display="none"></g></g><g id="recognition" display="none"></g><g id="reading" display="none"></g><g id="practice" display="none"></g><g id="writing-scene" display="none"></g></svg><div id="writing-overlay" hidden></div>
<header><span id="stage-heading">学 · 糖果洞双门</span></header>
<p id="status" role="status">开：糖果洞的秘密</p>
<button id="kai-read-next" class="kai-continue" type="button" hidden>▶ 继续练习</button>
<section id="kai-prompts" aria-label="操作提示" hidden>
 <button id="kai-replay" type="button" hidden>🔊 重听</button>
 <button id="kai-text-help" type="button" hidden>文字提示</button>
 <span id="kai-text-answer" aria-live="polite" hidden></span>
</section>
<button id="kai-finish" class="kai-continue" type="button" hidden>完成，回到地图</button>
</section>`;
