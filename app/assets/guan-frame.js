/* Scoped application frame adapted from verified independent c48c825. */
const GuanFrame=`<section id="stage" aria-label="关字首关：关上糖果城门" data-phase="intro" data-left="0" data-right="0" data-upper="0" data-lower="0">
<svg xmlns:xlink="http://www.w3.org/1999/xlink" id="scene" viewBox="0 0 960 420" aria-hidden="true">
<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#7fb9eb"/><stop offset="1" stop-color="#c1ebed"/></linearGradient>
 <linearGradient id="wall" x2=".2" y2="1"><stop stop-color="#f8c3a9"/><stop offset="1" stop-color="#ec9697"/></linearGradient>
 <linearGradient id="pillar" x2="1" y2="0"><stop stop-color="#c96785"/><stop offset=".48" stop-color="#ea91a2"/><stop offset="1" stop-color="#c3637d"/></linearGradient>
 <linearGradient id="wood" x2=".1" y2="1"><stop stop-color="#e79a6a"/><stop offset="1" stop-color="#df7859"/></linearGradient>
 <linearGradient id="gold" x2=".23" y2="1"><stop stop-color="#ffe4a0"/><stop offset="1" stop-color="#eb9c4b"/></linearGradient>
 <linearGradient id="turf" x2=".5" y2="1"><stop stop-color="#79cbbb"/><stop offset="1" stop-color="#429e9a"/></linearGradient>
 <radialGradient id="bubble"><stop stop-color="#fff5c3"/><stop offset="1" stop-color="#f0bc6a"/></radialGradient>
 <radialGradient id="leaf"><stop stop-color="#d3ef98"/><stop offset="1" stop-color="#82bd72"/></radialGradient>
 <path id="star" d="M0-29 9-11 30-7 15 9 17 30 0 20-17 30-15 9-30-7-9-11Z"/>
 <g id="window">
  <rect x="-49" y="-62" width="98" height="124" rx="8" fill="#ad6b8c" stroke="#dc857e" stroke-width="9"/>
  <rect x="-43" y="-57" width="86" height="112" rx="5" fill="#8bc6dc"/><path d="M-43 43Q-28 0-5 24 11 6 43 27v25h-86z" fill="#65a8a4"/>
  <path d="M-32-53V55m21-108V55m22-108V55m21-108V55" stroke="#e89c98" stroke-width="7"/><path d="M-51 49H50v18H-51z" fill="#df847e"/>
 </g>
 <g id="column">
  <rect x="-57" y="-207" width="114" height="324" rx="19" fill="url(#pillar)"/><rect x="-62" y="106" width="124" height="39" rx="13" fill="#c46984"/>
  <path d="M-55-191h110v41l-15 20-24-38-16 38-20-41-21 41-14-23z" fill="#af9ac5"/><path d="M-64-205H64v24Q0-157-64-181Z" fill="url(#gold)"/>
 </g>
 <g id="panelArt">
  <path d="M0 78Q99 82 149 42L220 2v313H0Z" fill="url(#wood)" stroke="#eca14f" stroke-width="12" stroke-linejoin="round"/>
  <path d="M0 80Q99 85 149 44Q197 6 220 0M3 109h214M6 306h211M20 110v193m73-193v193m74-193v193" fill="none" stroke="url(#gold)" stroke-width="14" stroke-linecap="round"/>
  <path d="M43 118v180m28-180v180m44-180v180m25-180v180m48-186v180m19-183v182" fill="none" stroke="#c76c55" stroke-width="2" opacity=".56"/>
  <path d="M220 141q-54-5-73 33-18 25-8 71 8 41 81 30Z" fill="#fff1ba" stroke="#f9bd64" stroke-width="7"/>
  <rect x="176" y="153" width="22" height="18" rx="6" fill="#df9a61" transform="rotate(33 187 162)"/>
  <rect x="158" y="187" width="21" height="21" rx="5" fill="#de9760"/><rect x="143" y="216" width="25" height="22" rx="5" fill="#de9760"/>
  <rect x="170" y="244" width="41" height="18" rx="5" fill="#de9760" transform="rotate(-45 190 253)"/>
  <path d="M218 144v129" stroke="#c4794b" stroke-width="7" stroke-linecap="round"/>
 </g>
 <g id="blueGuard">
  <ellipse cx="0" cy="68" rx="62" ry="13" fill="#885482" opacity=".28"/><path d="M-25 43h19v26h-28zm33 0h19l9 26H9z" fill="#3c9dbc"/>
  <ellipse cy="28" rx="38" ry="38" fill="#5babc9"/><circle cy="-20" r="44" fill="#84c9d2"/>
  <path d="M-43-14q-1-76 52-63 39 15 35 71l-18-9q1-43-30-48-28 3-27 53z" fill="#509fcf" stroke="#75c7e2" stroke-width="5"/><path d="M-37-25q-23-8-20-22 8-11 21 8m64 13q20-11 16-23-6-4-15 12" fill="#9277b6"/>
  <ellipse cx="-18" cy="-20" rx="9" ry="12" fill="#eafff5"/><ellipse cx="16" cy="-20" rx="9" ry="12" fill="#eafff5"/><circle cx="-16" cy="-19" r="5" fill="#566183"/><circle cx="18" cy="-19" r="5" fill="#566183"/><path d="M-10-1q12 11 24-2-2 17-11 17t-13-15" fill="#874f6d"/>
 </g>
 <g id="shieldArt"><path d="M-27-33 0-43 29-34v32Q20 21 0 34q-21-9-27-34z" fill="#eeecf5" stroke="#847ab4" stroke-width="7"/><use xlink:href="#star" transform="translate(0 -7) scale(.57)" fill="#f3cf75" stroke="#d7a862" stroke-width="4"/></g>
 <g id="visitor">
  <ellipse cy="37" rx="55" ry="10" fill="#977f59" opacity=".27"/><path d="M-27 22v20h20l5-20m9 0 4 20h21l-5-20" fill="#7caf65"/>
  <path d="M-31-12q-27-22-35-4-5 15 34 19m59-15q29-21 34-4 5 18-34 19" fill="#9ad486"/>
  <path d="M-29-43q-17-24-11 8m70-8q18-24 13 9m-57-17 14-21 14 23" fill="#f0d47a"/>
  <ellipse cy="-11" rx="44" ry="50" fill="url(#leaf)"/><ellipse cx="-18" cy="-29" rx="16" ry="16" fill="#f5ffed"/><ellipse cx="18" cy="-29" rx="16" ry="16" fill="#f5ffed"/><circle cx="-15" cy="-28" r="8" fill="#595984"/><circle cx="15" cy="-28" r="8" fill="#595984"/><path d="M-22-8q20 13 44 0-4 31-23 27-16-2-21-27" fill="#88566e"/><path d="M-15-6h31v7h-31z" fill="#ffecc9"/>
 </g>
 <g id="swirl"><circle r="25" fill="#f284a9" stroke="#ffb5ab" stroke-width="5"/><path d="M-15 11q-15-25 4-28 20-8 24 9 4 13-7 16-13 3-10-7 3-5 9-2" stroke="#fff094" stroke-width="5" fill="none" stroke-linecap="round"/></g>
 <g id="wordBars" fill="none" stroke="currentColor" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"><path d="M-40-57l13 16m63-16L24-41M-50-24h100m-63 32h126M5-21Q0 24-52 58M12 19q13 19 43 39"/></g>
</defs>
<g id="learn-scene"><rect width="960" height="420" fill="#e8bad9"/>
<g id="courtyard">
 <rect x="240" width="485" height="330" fill="url(#sky)"/>
 <path d="M256 178q112-190 209 0 56-149 169-53l100 134H235z" fill="#b3a5db"/><path d="M314 111q57-75 108 28-29-14-48-7-29 6-60-21m187 40q53-110 111-26-41-12-53 9-20 21-58 17" fill="#f5eeff"/>
 <path d="M236 193q85-85 141 0 77-68 140 1 87-87 196-20l24 154H231z" fill="url(#turf)"/>
 <path d="M499 181q62-6 153 38l94 127H234l86-84q56-53 179-81" fill="#ffe6a3"/>
 <ellipse cx="474" cy="363" rx="489" ry="87" fill="#f6d3e2"/><path d="M0 334h960m-942 43h926" stroke="#e6b5d4" stroke-width="3" opacity=".65"/>
 <path d="M0 0h270v307H0zM710 0h250v307H710z" fill="url(#wall)"/><path d="M0 263h239v45H0zm743 0h217v45H743z" fill="#db838e"/><path d="M0 124h261m-261 47h261m481-47h218m-210 47h210" stroke="#ea9aa0" stroke-width="4"/>
 <use xlink:href="#window" transform="translate(86 88)"/><use xlink:href="#window" transform="translate(881 88)"/>
 <use xlink:href="#column" transform="translate(218 170)"/><use xlink:href="#column" transform="translate(762 170)"/>
 <g id="approach" transform="translate(519 254) scale(.69)"><use xlink:href="#visitor"/></g>
 <g id="doors">
  <g id="leftLeaf" data-interaction="left" transform="translate(270 15) scale(.46 1)"><use xlink:href="#panelArt"/><ellipse class="hit" cx="187" cy="212" rx="76" ry="63"/><g class="guide"><circle class="cue" cx="187" cy="210" r="25"/><path transform="translate(173 220)" d="M37 24l-20-18q-13-2-10 8l17 16q-12 5-7 12l16 11q21 7 29-8l5-13q4-6-6-13q-4-6-11-3q-4-6-10-3z" fill="#fffaf0" stroke="#d6e5d6" stroke-width="3"/></g></g>
  <g id="rightLeaf" data-interaction="right" transform="translate(710 15) scale(-.46 1)"><use xlink:href="#panelArt"/><ellipse class="hit" cx="187" cy="212" rx="76" ry="63"/><g class="guide"><circle class="cue" cx="187" cy="210" r="25"/><path transform="translate(173 220)" d="M37 24l-20-18q-13-2-10 8l17 16q-12 5-7 12l16 11q21 7 29-8l5-13q4-6-6-13q-4-6-11-3q-4-6-10-3z" fill="#fffaf0" stroke="#d6e5d6" stroke-width="3"/></g></g>
 </g>
 <g id="latching" display="none" aria-hidden="true" pointer-events="none">
  <g id="upperLatch" transform="translate(490 204)"><rect class="bar" x="-54" y="-8" width="108" height="16" rx="6"/><rect x="-33" y="-11" width="20" height="22" rx="5" fill="#f2bc77"/></g>
  <g id="lowerLatch" transform="translate(490 242)"><rect class="bar" x="-65" y="-8" width="130" height="16" rx="6"/><rect x="-42" y="-11" width="21" height="22" rx="5" fill="#efb16d"/></g>
  <rect x="479" y="181" width="22" height="69" rx="8" fill="url(#gold)" opacity=".65"/>
 </g>
 <g id="lockWord" display="none" color="#8dc680"><use xlink:href="#wordBars"/></g>
 <g id="snail" transform="translate(812 179)">
  <ellipse r="26" fill="#77c8bb" stroke="#5aaea7" stroke-width="4"/><path d="M-8 17q-20-12-9-29 11-14 25-4 14 11 3 21Q1 14-6 4q-3-7 4-10" fill="none" stroke="#48998c" stroke-width="4"/><path d="M-12-12-25-30m14 16 1-24" stroke="#63a194" stroke-width="5"/><circle cx="-25" cy="-31" r="7" fill="#e5f7df"/><circle cx="-24" cy="-32" r="3" fill="#527b84"/>
 </g>
 <g id="guard" transform="translate(218 333) scale(.91)"><use xlink:href="#blueGuard"/><g id="shield" transform="translate(-41 29) rotate(-12)"><use xlink:href="#shieldArt"/></g></g>
 <g id="chest" transform="translate(595 343)">
  <path d="M-62-14l-11-43q0-12 13-12h124q13 1 14 13l1 36z" fill="#db8e78" stroke="#f5bd6d" stroke-width="10" stroke-linejoin="round"/><ellipse cy="56" rx="78" ry="13" fill="#ac7792" opacity=".34"/>
  <use xlink:href="#swirl" transform="translate(-34 -9) scale(.92)"/><ellipse cy="-15" rx="24" ry="21" fill="#80bfe4"/><use xlink:href="#swirl" transform="translate(44 -9) scale(.78)"/><path d="M-52 0h111l-7 52H-45z" fill="#d58c78" stroke="#fac26c" stroke-width="10" stroke-linejoin="round"/><path d="M-57 2h121" stroke="#ffda91" stroke-width="11"/><use xlink:href="#star" transform="scale(.35) translate(6 49)" fill="#ffe194"/><path id="chest-lid" display="none" d="M-59 2q-5-38 16-45h88q19 1 17 45z" fill="#d58c78" stroke="#fac26c" stroke-width="9"/>
 </g>
 <g fill="#e5b46d" opacity=".86"><ellipse cx="88" cy="367" rx="17" ry="6"/><ellipse cx="115" cy="358" rx="10" ry="4"/><ellipse cx="887" cy="340" rx="13" ry="7"/></g>
</g>
<g id="intro"><rect width="960" height="420" fill="#b0a3cf"/><circle cx="480" cy="116" r="48" fill="#7fb4d5"/><ellipse cx="482" cy="124" rx="29" ry="24" fill="#e9f2ec"/><circle cx="465" cy="112" r="6" fill="#635576"/><circle cx="494" cy="112" r="6" fill="#635576"/><rect x="383" y="147" width="192" height="182" rx="22" fill="#ffebba" stroke="#f0cea4" stroke-width="8"/><g transform="translate(480 239) scale(.9)" color="#603e55"><use xlink:href="#wordBars"/></g></g>
<g id="wordPanel" display="none"><rect width="960" height="420" fill="#8cbae7"/><g transform="translate(480 208) scale(1.05)" color="#f0bd73"><use xlink:href="#wordBars"/></g></g>
<g id="confetti" display="none"></g><g id="stars" display="none"></g>
</g><g id="recognition" display="none"></g><g id="reading" display="none"></g><g id="practice" display="none"></g><g id="writing-scene" display="none"></g></svg><div id="writing-overlay" hidden></div>
<header><span id="stage-heading">学 · 糖果城门</span></header>
<p id="status" role="status">关：糖果城门</p>
<button id="guan-read-next" class="guan-continue" type="button" hidden>▶ 继续练习</button>
<section id="guan-prompts" aria-label="操作提示" hidden>
 <button id="guan-replay" type="button" hidden>🔊 重听</button>
 <button id="guan-text-help" type="button" hidden>文字提示</button>
 <span id="guan-text-answer" aria-live="polite" hidden></span>
</section>
<button id="guan-finish" class="guan-continue" type="button" hidden>完成，回到地图</button>
</section>`;
