/* Scoped offline Android port of the repository's original-art Duo R2 prototype. */
const DuoCourseUi=(()=>{
 'use strict';
 // The duration is the R2 development approximation, not confirmed source timing.
 const ROUND_MS=48000;
 const SVG=`
<svg xmlns:xlink="http://www.w3.org/1999/xlink" id="wh-duo-stage" viewBox="0 0 960 470" aria-label="多字厨房，拖粉色肉片到小怪嘴里">
<defs>
<linearGradient id="wh-duo-wall" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#f8d59b"/><stop offset="1" stop-color="#bd6945"/></linearGradient>
<linearGradient id="wh-duo-fur" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#fff68a"/><stop offset="1" stop-color="#f5ae35"/></linearGradient>
<pattern id="wh-duo-tiles" width="72" height="42" patternUnits="userSpaceOnUse"><path d="M0 0H72V42H0Z M36 0V42" stroke="#f8d7a2" stroke-opacity=".35" stroke-width="2" fill="none"/></pattern>
<clipPath id="wh-duo-beltClip"><rect x="0" y="338" width="960" height="117" rx="14"/></clipPath>
<g id="wh-duo-meatSlice"><path d="M-26 7Q-34-4-17-13Q0-22 17-11Q31-3 21 9Q7 22-18 15Q-22 13-26 7Z" fill="#fd9caa" stroke="#ffe0bf" stroke-width="4"/><path d="M-18 6Q-8-4 12-6" fill="none" stroke="#ffbad0" stroke-width="4"/></g>
<g id="wh-duo-meat"><path d="M-32 10Q-43-3-24-15Q-10-25 8-12Q18 0 4 14Q-15 25-32 10Z" fill="#fd9caa" stroke="#ffe0bf" stroke-width="5"/><path d="M-1 14Q-11 0 9-11Q25-20 36-8Q45 6 29 18Q10 25-1 14Z" fill="#f58494" stroke="#ffe0bf" stroke-width="5"/><path d="M-25 4Q-16-3-5-3M10 7Q18 0 27 3" fill="none" stroke="#ffbad0" stroke-width="3"/></g>
<g id="wh-duo-shrimp"><path d="M22-12Q-10-24-22-6Q-37 18-6 21L3 10Q-16 10-10 2Q-4-7 16 1Z" fill="#fe8c3c" stroke="#bb4c32" stroke-width="3"/><path d="M15-8L28-18L29-8L39-2L18 1 M-13-11L-6-3M-23 0L-12 4M-24 12L-14 10" fill="#ffb05b" stroke="#bb4c32" stroke-width="3"/></g>
<g id="wh-duo-sausage"><path d="M-27 4Q-9-18 17-11Q34-8 29 5Q25 16 10 12Q-2 9-18 17Q-34 20-27 4Z" fill="#d87944" stroke="#a94d2e" stroke-width="3"/><path d="M-12-1l6 9M-2-5l6 10M10-7l5 9" stroke="#f5ad69" stroke-width="3"/></g>
<g id="wh-duo-cube"><path d="M-27 2L-15-13L-1-5L-9 12Z M-5 9L12-9L28 1L20 17Z M-5-7L10-21L19-9L6 3Z" fill="#8fc556" stroke="#579246" stroke-width="3"/></g>
<g id="wh-duo-lime"><path d="M-29 1L7-14Q24 11 4 20Q-18 27-29 1Z M4 0L32-14Q46 8 28 17Q13 24 4 0Z" fill="#dfeb77" stroke="#83a23b" stroke-width="4"/><path d="M-24 1L6 4M-16 12L5-6M13 1L34 4" stroke="#f8fab8" stroke-width="3"/></g>
<g id="wh-duo-pepper"><path d="M-30 11Q-9 14 5-9Q13-19 25-9Q30 2 17 11Q-6 25-30 11Z" fill="#ea5140" stroke="#b12d2d" stroke-width="3"/><path d="M24-7Q30-19 35-14" stroke="#669145" stroke-width="5" fill="none"/></g>
</defs>
<g id="wh-duo-kitchen">
<rect width="960" height="470" fill="url(#wh-duo-wall)"/><rect y="235" width="960" height="123" fill="url(#wh-duo-tiles)"/>
<rect x="21" y="56" width="227" height="218" rx="26" fill="#793f33"/><rect x="33" y="69" width="202" height="182" rx="19" fill="#ffd7a0"/><path d="M39 201Q96 173 151 200T233 178V246H37Z" fill="#ecad76"/><path d="M135 73V248M34 140H234" stroke="#af6648" stroke-width="8"/><path d="M46 86H225M75 86v28m58-28v38m63-38v26" stroke="#91634d" stroke-width="4"/><use href="#wh-duo-shrimp" xlink:href="#wh-duo-shrimp" transform="translate(75 136) rotate(70)"/><use href="#wh-duo-sausage" xlink:href="#wh-duo-sausage" transform="translate(134 139) rotate(84)"/><use href="#wh-duo-meat" xlink:href="#wh-duo-meat" transform="translate(196 134) scale(.73) rotate(-23)"/>
<path d="M11 274H264L250 287H20Z" fill="#6b382e"/>
<rect x="727" y="95" width="202" height="221" rx="16" fill="#8a493b"/><rect x="740" y="104" width="175" height="192" rx="8" fill="#b1714f"/>
<g id="wh-duo-cans"></g><path d="M738 166H918M738 229H918M738 291H918" stroke="#794233" stroke-width="10"/>
<ellipse cx="474" cy="339" rx="168" ry="17" fill="#885043" opacity=".34"/>
<g id="wh-duo-monster">
<path d="M331 314Q301 294 312 278Q325 258 348 281M606 301Q632 261 647 282Q668 308 625 321" fill="#f2bc4b" stroke="#dc9734" stroke-width="5"/>
<path d="M355 327Q315 269 351 196Q363 172 383 159Q381 122 407 130Q424 136 425 150Q448 138 469 143Q477 104 501 121Q513 129 511 144Q575 143 611 194Q655 261 610 328Q579 353 481 350Q380 352 355 327Z" fill="url(#wh-duo-fur)" stroke="#dc9633" stroke-width="5"/>
<path d="M380 291Q482 321 599 290Q594 337 566 348Q474 367 410 343Q388 326 380 291Z" fill="#479fe5" stroke="#2375af" stroke-width="5"/>
<path d="M451 328Q457 315 474 320Q471 308 485 305Q496 306 498 317L511 319L500 325Q488 340 471 339Q456 338 451 328Z" fill="#ffda57"/><circle cx="488" cy="312" r="2.4" fill="#584435"/>
<ellipse cx="407" cy="236" rx="21" ry="10" fill="#f79a79" opacity=".7"/><ellipse cx="553" cy="236" rx="21" ry="10" fill="#f79a79" opacity=".7"/>
<g id="wh-duo-eyes"><ellipse cx="431" cy="208" rx="17" ry="22" fill="#fffdf3"/><ellipse cx="526" cy="208" rx="17" ry="22" fill="#fffdf3"/><ellipse cx="433" cy="211" rx="8" ry="12" fill="#553935"/><ellipse cx="524" cy="211" rx="8" ry="12" fill="#553935"/></g>
<path id="wh-duo-grimace" d="M419 201l23 13m0-14l-23 14 M515 201l23 13m0-14l-23 14" stroke="#573930" stroke-width="7" stroke-linecap="round" visibility="hidden"/>
<ellipse id="wh-duo-mouth" cx="479" cy="252" rx="48" ry="27" fill="#73373c" stroke="#d9863d" stroke-width="4"/><path d="M450 264Q480 251 506 265Q486 280 450 264Z" fill="#ed8595"/>
<path id="wh-duo-tongue" d="M451 258Q480 252 509 258Q507 292 479 290Q455 286 451 258Z" fill="#f7809c" stroke="#b64d6a" stroke-width="3" visibility="hidden"/>
</g>
<g clip-path="url(#wh-duo-beltClip)"><rect y="340" width="960" height="111" fill="#785455"/><rect y="348" width="960" height="84" fill="#ac7770"/><g id="wh-duo-treads"></g><g id="wh-duo-plates"></g><path d="M0 343H960M0 436H960" stroke="#5d4147" stroke-width="10" pointer-events="none"/></g>
<g pointer-events="none">
<g transform="translate(104 48)" id="wh-duo-dial" role="timer" aria-label="剩余时间">
 <circle r="34" fill="#fff7d7" stroke="#f7e5a5" stroke-width="4"/>
 <circle id="wh-duo-dial-face" r="29" fill="#d9eff6" stroke="#8ac4dd" stroke-width="5"/>
 <circle id="wh-duo-dial-arc" r="29" fill="none" stroke="#307eae" stroke-width="5" stroke-linecap="round" stroke-dasharray="182.2 182.2" transform="rotate(-90)"/>
 <path id="wh-duo-dial-hand" d="M0 5V-17" stroke="#2e6792" stroke-width="4" stroke-linecap="round"/>
 <text x="0" y="60" id="wh-duo-clock" text-anchor="middle" fill="#bb372e" stroke="#fff4cc" stroke-width="2" paint-order="stroke fill" visibility="hidden"></text>
</g>
<rect x="370" y="14" width="219" height="43" rx="21" fill="#8a5042"/><text id="wh-duo-hint" x="480" y="43" text-anchor="middle" fill="#fff2cd">把肉片拖到嘴里</text>
<rect x="732" y="12" width="199" height="57" rx="20" fill="#fff0d4"/><use href="#wh-duo-meat" xlink:href="#wh-duo-meat" transform="translate(775 41) scale(.65)"/><text id="wh-duo-score" x="856" y="48" text-anchor="middle" fill="#793f33">0</text>
<text id="wh-duo-increment" x="865" y="115" font-size="39" fill="#68c654" stroke="#fff4b4" stroke-width="3" paint-order="stroke fill" visibility="hidden">+1</text><text id="wh-duo-glyph" x="267" y="239" font-size="80" fill="#72ca58" stroke="#fff4a8" stroke-width="3" paint-order="stroke fill" visibility="hidden">多</text></g>
</g>
<g id="wh-duo-dragLayer" pointer-events="none"></g>
<g id="wh-duo-result" visibility="hidden" pointer-events="none"><rect width="960" height="470" fill="#532f31" opacity=".57"/><rect x="310" y="112" width="340" height="224" rx="42" fill="#fff1c8" stroke="#f9c265" stroke-width="7"/><text x="480" y="171" text-anchor="middle" fill="#8f4e3e" font-size="29">计时结束</text><use href="#wh-duo-meat" xlink:href="#wh-duo-meat" transform="translate(385 240) scale(1.05)"/><text x="480" y="268" id="wh-duo-total" text-anchor="middle" fill="#e17149" font-size="89"></text><text x="480" y="310" text-anchor="middle" fill="#8f4e3e">盘肉片</text></g>
<g id="wh-duo-recognition" class="lessonLayer" visibility="hidden">
<rect width="960" height="470" fill="#91deeb"/><path d="M0 370Q230 310 500 371T960 361V470H0Z" fill="#a2e3dc" opacity=".58"/>
<g id="wh-duo-redScene">
<g id="wh-duo-topMonster" visibility="hidden">
<path d="M425 252Q412 211 437 180Q437 163 451 166L461 175Q483 165 508 174Q523 155 533 166L533 181Q554 199 549 254Z" fill="#f3a347" stroke="#dc7c39" stroke-width="4"/>
<path d="M468 168L462 151H506L500 168Z M456 169q29 8 55-1" fill="#45414a" stroke="#45414a" stroke-width="5"/><path d="M467 163H502" stroke="#cc665b" stroke-width="4"/>
<circle cx="464" cy="201" r="15" fill="#fff5c8"/><circle cx="510" cy="201" r="15" fill="#fff5c8"/><circle cx="466" cy="201" r="8" fill="#6a4337"/><circle cx="509" cy="201" r="8" fill="#6a4337"/>
<path d="M474 219Q487 229 500 218" stroke="#804838" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M475 225L500 237V225L475 238Z" fill="#4a424a"/>
</g>
<path d="M304 300l-33 86h26l43-75m330-8l30 84h-26l-43-77m-270 4l-20 84h30l28-78m215-4l26 83h-29l-32-82" fill="#c7554d"/>
<ellipse cx="480" cy="286" rx="219" ry="68" fill="#c8514a"/><ellipse cx="480" cy="268" rx="220" ry="65" fill="#ed7467"/><ellipse cx="480" cy="261" rx="98" ry="36" fill="#fcfcfb"/><ellipse cx="480" cy="260" rx="75" ry="25" fill="#e1edf0"/>
<g id="wh-duo-plateFood" pointer-events="none"></g>
<circle id="wh-duo-tapRipple" cx="510" cy="268" r="26" fill="none" stroke="#fff4b1" stroke-width="5" pointer-events="none"/>
<path id="wh-duo-tapHand" d="M544 302q-7-8-16-16q-5-5-10-2q-6 4-2 10l6 6l-24-18q-6-4-11 1q-4 5 1 11l19 17q-13-8-15-1q-2 6 15 21l17 12q14 6 25-4q12-11 2-23Z" fill="#fff9ee" stroke="#badddf" stroke-width="3" transform="translate(-13 -28)" pointer-events="none"/>
<ellipse id="wh-duo-recognizePlate" cx="480" cy="260" rx="100" ry="43" fill="transparent" role="button" aria-label="点盘子" tabindex="-1"/>
</g>
<g id="wh-duo-duoStamp" visibility="hidden"><text x="480" y="188" text-anchor="middle" fill="#37565a" style="font-size:106px">多</text></g>
<g id="wh-duo-duoCards" aria-label="认字词牌">
<g id="wh-duo-cardDuo" visibility="hidden"><rect x="215" y="78" width="116" height="109" rx="23" fill="#fffef6"/><text x="273" y="162" text-anchor="middle" fill="#37565a" style="font-size:77px">多</text></g>
<g id="wh-duo-cardMany" visibility="hidden"><rect x="92" y="210" width="171" height="66" rx="16" fill="#fffef6"/><text x="177" y="255" text-anchor="middle" fill="#37565a" style="font-size:35px">好多</text></g>
<g id="wh-duo-cardKinds" visibility="hidden"><rect x="273" y="210" width="171" height="66" rx="16" fill="#fffef6"/><text x="358" y="255" text-anchor="middle" fill="#37565a" style="font-size:35px">多种</text></g>
<g id="wh-duo-cardSentence" visibility="hidden"><rect x="87" y="300" width="368" height="63" rx="16" fill="#fffef6"/><text x="271" y="341" text-anchor="middle" fill="#37565a" style="font-size:30px">小怪物吃了好多肉！</text></g></g>
</g>
<g id="wh-duo-readScene" class="lessonLayer" visibility="hidden">
<rect width="960" height="470" fill="#99e9ed"/><path d="M0 357Q94 228 242 369Q454 309 672 363Q814 211 960 332V470H0Z" fill="#94d576"/>
<path d="M0 74q48-59 92-20q72-9 96 48H0m960-31q-48-59-92-20q-72-9-96 48h188" fill="#e8fff8"/>
<text x="841" y="58" text-anchor="middle" fill="#e8737d" style="font-size:39px">♥ ♥ ♥</text>
<ellipse cx="104" cy="372" rx="77" ry="70" fill="#efb44b"/><path d="M105 312q-7-40 20-45" stroke="#74a55a" stroke-width="11" fill="none"/><path d="M64 367q9-22 20 0m35 0q9-22 20 0m-58 20q26 26 54-1" stroke="#b76d42" stroke-width="8" stroke-linecap="round" fill="none"/>
<ellipse cx="830" cy="371" rx="63" ry="55" fill="#dde896"/><circle cx="824" cy="372" r="17" fill="#a38d54"/><circle cx="895" cy="352" r="36" fill="#efa875"/><circle cx="876" cy="327" r="12" fill="#efa875"/><circle cx="917" cy="328" r="12" fill="#efa875"/>
<g class="spoonKid">
<ellipse cx="487" cy="338" rx="49" ry="55" fill="#6266cc"/><ellipse cx="481" cy="260" rx="81" ry="69" fill="#f8aeb5"/><ellipse cx="428" cy="267" rx="20" ry="15" fill="#f58f9e"/><ellipse cx="527" cy="267" rx="20" ry="15" fill="#f58f9e"/>
<path d="M400 236q-12-47 70-56q37-10 75 29l-4 22q-24-28-67-29q-40 25-74 34" fill="#704d4b"/>
<path d="M446 251q5-13 12 0m28 0q6-13 12 0m-38 17q11 13 22 0" fill="none" stroke="#624046" stroke-width="4" stroke-linecap="round"/>
<path d="M433 310l-44-13m141 11l42-19" stroke="#f8aeb5" stroke-width="20" stroke-linecap="round"/>
<ellipse cx="459" cy="385" rx="22" ry="15" fill="#5a8bd0"/><ellipse cx="512" cy="385" rx="22" ry="15" fill="#5a8bd0"/>
<path d="M365 238L387 369" stroke="#359ad1" stroke-width="18" stroke-linecap="round"/><ellipse cx="358" cy="201" rx="29" ry="42" transform="rotate(-16 358 201)" fill="#47b1dc" stroke="#3695ca" stroke-width="7"/>
</g>
<text x="300" y="434" text-anchor="middle" fill="#496d6d" style="font-size:20px">可以自己读，不录音，也不判音。</text>
<g id="wh-duo-readContinue" role="button" aria-label="继续练习" tabindex="-1"><rect x="639" y="391" width="211" height="62" rx="31" fill="#ffe1a1"/><text x="737" y="430" text-anchor="middle" fill="#6c5852">继续练习 ›</text></g>
</g>
<defs>
<g id="wh-duo-flatBook"><path d="M-56-20h103l16 43H-44Z" fill="currentColor"/><path d="M-44 23H63v12h-107Z" fill="#f9f2cf"/><path d="M-56-20l12 43v12l-12-42Z" fill="currentColor"/><path d="M-31-12l10 32m45-32l10 32" stroke="#fff" opacity=".25" stroke-width="4"/></g>
<g id="wh-duo-bookCover"><rect x="-47" y="-35" width="94" height="76" rx="6" fill="currentColor"/><path d="M-43-31h87M-37 33h73" stroke="#f7eed4" stroke-width="4"/><path d="M-33-20h67v12H-33Z" fill="#fff" opacity=".18"/></g>
</defs>
<g id="wh-duo-quizScene" class="lessonLayer" visibility="hidden">
<rect width="960" height="470" fill="#f8cd85"/><path d="M0 85h960M0 161h960M0 237h960M0 313h960M0 389h960" stroke="#dcac6b" stroke-width="3"/>
<ellipse cx="496" cy="297" rx="301" ry="166" fill="#bedbc5" stroke="#a3c6b0" stroke-width="8"/>
<path d="M84 94q65-38 85 34l11 101q-42 38-105-13Z" fill="#b890c9" stroke="#8c68ad" stroke-width="6"/><ellipse cx="121" cy="136" rx="37" ry="47" fill="#e5c4db"/><circle cx="106" cy="139" r="5" fill="#685570"/><circle cx="133" cy="138" r="5" fill="#685570"/>
<circle cx="213" cy="130" r="28" fill="#e98273"/><circle cx="206" cy="122" r="10" fill="#ec9a82"/>
<path d="M306 219v115m270-115v115" stroke="#bd8659" stroke-width="24" stroke-linecap="round"/><rect x="278" y="170" width="328" height="68" rx="19" fill="#edac7a"/><ellipse cx="355" cy="178" rx="42" ry="13" fill="#f7e9dd"/><rect x="324" y="126" width="62" height="50" rx="15" fill="#e18192"/><ellipse cx="355" cy="133" rx="34" ry="19" fill="#fff0e8"/><circle cx="356" cy="112" r="10" fill="#c75160"/>
<path d="M438 127l8 49h32l8-49Z" fill="#a6c38c" stroke="#e0e9ad" stroke-width="5"/><path d="M463 166l19-57l22-6" stroke="#69ad60" stroke-width="6" fill="none"/>
<path d="M400 310q14-32 99-26q43 5 41 37q-59 33-133 4Z" fill="#b17b62"/><path d="M405 278l-26 13m68 16l45-8" stroke="#dba766" stroke-width="8" stroke-linecap="round"/>
<use href="#wh-duo-flatBook" xlink:href="#wh-duo-flatBook" transform="translate(720 265)" style="color:#a67db9"/>
<g id="wh-duo-steps"></g><g id="wh-duo-blueMonster"><path d="M757 237q-16-59 25-87l-7-24l20 14l21-1l21-18l-5 24q43 28 24 92l-32 14h-37Z" fill="#68c7d4" stroke="#47a9c1" stroke-width="5"/><path d="M772 213h72l-7 32h-57Z" fill="#5a63a2"/><path d="M784 214l4 28m13-28l2 28m14-28l-2 28m18-28l-4 28" stroke="#b3bf68" stroke-width="6"/><ellipse cx="788" cy="180" rx="11" ry="13" fill="#eafffb"/><ellipse cx="825" cy="180" rx="11" ry="13" fill="#eafffb"/><circle cx="789" cy="181" r="6" fill="#3c577a"/><circle cx="823" cy="181" r="6" fill="#3c577a"/><path d="M797 199q10 9 20 0" stroke="#287988" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="786" cy="253" rx="16" ry="9" fill="#68c7d4"/><ellipse cx="831" cy="253" rx="16" ry="9" fill="#68c7d4"/></g>
<g id="wh-duo-quizPrompt"><rect x="44" y="291" width="195" height="61" rx="17" fill="#e6fcf5"/>
 <g id="wh-duo-speaker" visibility="hidden" role="button" aria-label="听一听题目" tabindex="-1"><rect x="51" y="294" width="64" height="56" rx="14" fill="transparent"/><path d="M66 317h7l9-7v25l-9-7h-7z" fill="#467984"/><path d="M88 316q7 6 0 12m4-16q11 10 0 20" fill="none" stroke="#467984" stroke-width="2.5" stroke-linecap="round"/></g>
 <text id="wh-duo-questionText" x="142" y="332" text-anchor="middle" fill="#467984"></text>
</g>
<g id="wh-duo-books"></g>
<text id="wh-duo-quizFeedback" x="480" y="359" text-anchor="middle" fill="#476f62" style="font-size:20px"></text>
</g>
<g id="wh-duo-starWipe" visibility="hidden" pointer-events="none"></g>
<g id="wh-duo-rewardScene" class="lessonLayer" visibility="hidden">
<rect width="960" height="470" fill="#275f61" opacity=".92"/><text x="480" y="84" text-anchor="middle" fill="#ffe59a" style="font-size:43px">★ +1</text>
<path d="M250 315H704m-420 20h380" stroke="#c4ebe5" stroke-width="9" stroke-linecap="round"/>
<g stroke="#534d81" stroke-width="6"><circle cx="338" cy="315" r="26" fill="#9096d8"/><circle cx="450" cy="315" r="26" fill="#9096d8"/><circle cx="560" cy="315" r="21" fill="#9096d8"/><circle cx="650" cy="315" r="21" fill="#9096d8"/></g>
<path d="M287 287v-57h53v-68h88l39 44v81Z" fill="#f38568" stroke="#ad5756" stroke-width="6"/><rect x="354" y="181" width="57" height="52" rx="10" fill="#a8dce2"/><path d="M459 271h63m70 0h19" stroke="#deb180" stroke-width="9"/>
<path d="M513 239h85l-11 51h-65Z M603 239h88l-10 51h-67Z" fill="#c792cc" stroke="#996cae" stroke-width="5"/>
<text x="552" y="255" fill="#ffdb7b" style="font-size:38px">★</text><text x="643" y="255" fill="#ffdb7b" style="font-size:38px">★</text>
<g id="wh-duo-rewardButton" role="button" aria-label="回到地图" tabindex="-1"><rect x="380" y="368" width="200" height="55" rx="27" fill="#ffe1a1"/><text x="480" y="406" text-anchor="middle" fill="#6c5852">回到地图</text></g>
</g>
</svg>
`;
 const paths=[
  'M484 92Q468 140 408 164',
  'M468 123Q502 115 533 116Q504 170 424 215',
  'M452 152Q473 159 480 178',
  'M500 194Q472 238 411 269',
  'M478 228Q519 216 554 218Q506 302 386 353',
  'M451 258Q471 266 485 286'
 ];
 const strokeNames=['撇','横撇','点','撇','横撇','点'];
 function mount(host,options){
  host.innerHTML='<section class="wordharbor-duo" aria-label="多字关卡">'+SVG+
    '<div id="wh-duo-writing" class="shared-writing-host" hidden></div>'+
    '<p id="wh-duo-announce" class="duo-status" role="status" aria-live="polite"></p></section>';
  const content=host.firstElementChild, timers=new Set();
  const $=id=>content.querySelector('#wh-duo-'+id);
  const ref=id=>'#wh-duo-'+id;
  const svg=$('stage'), belt=$('plates'), dragLayer=$('dragLayer');
  const NS=svg.namespaceURI, XLINK='http://www.w3.org/1999/xlink';
  const el=(tag,attrs,parent)=>{
    const node=document.createElementNS(NS,tag);
    Object.keys(attrs).forEach(key=>{
      node.setAttribute(key,attrs[key]);
      if(key==='href')node.setAttributeNS(XLINK,'xlink:href',attrs[key]);
    });
    parent.appendChild(node);return node;
  };
  function href(node,id){node.setAttribute('href',ref(id));node.setAttributeNS(XLINK,'xlink:href',ref(id));}
  const show=(node,visible)=>node.setAttribute('visibility',visible?'visible':'hidden');
  let active=true, phase=options.cueVoice?'preroll':'play', frame=0, writingCleanup=null, canClaim=false;
  function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);if(active)fn();},ms);timers.add(id);return id;}
  const isHidden=()=>Boolean(options.hidden&&options.hidden());
  const model=DuoKitchenState.open(ROUND_MS);
  let foreground=0,last=performance.now(),paused=isHidden(),feedbackUntil=0,feedback='';
  let ghost=null,previousSecond=-1;
  svg.dataset.phase=phase;content.dataset.stage=phase;
  for(let i=0;i<15;i++){
    const col=i%5,row=Math.floor(i/5), x=754+col*31, y=122+row*62+(i%3)*3;
    const c=['#d0a166','#9ab875','#e08a63','#ebbb67','#9baab0'][i%5];
    el('rect',{x,y,width:18,height:39,rx:5,fill:c,stroke:'#805143','stroke-width':2},$('cans'));
    el('rect',{x:x+2,y:y+14,width:14,height:13,rx:2,fill:'#fff1df'},$('cans'));
  }
  for(let i=0;i<28;i++)el('path',{d:'M'+(i*38)+' 350l-15 81',stroke:'#c89281','stroke-width':5},$('treads'));
  const plates=Array.from({length:DuoKitchenState.count},(_,i)=>{
    const g=el('g',{'data-slot':i},belt);
    el('ellipse',{cx:0,cy:400,rx:60,ry:27,fill:'#6c504e',opacity:'.45'},g);
    el('ellipse',{cx:0,cy:393,rx:60,ry:26,fill:'#fffbeb',stroke:'#e8d8c6','stroke-width':2},g);
    el('ellipse',{cx:0,cy:392,rx:47,ry:17,fill:'#eee3d7'},g);
    const food=el('g',{class:'food',transform:'translate(0 387)','data-food-slot':i},g);
    el('ellipse',{cx:0,cy:1,rx:44,ry:28,fill:'transparent'},food);
    return {g,food,icon:el('use',{},food),cycle:-1};
  });
  function clock(now){
    const latest=Math.max(now,last);
    if(phase==='play'&&!paused)foreground+=latest-last;
    last=latest;paused=isHidden();return foreground;
  }
  function locate(e) {
    const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  }
  function clearGhost(){if(ghost){ghost.remove();ghost=null;}}
  function cancelDrag(id){if(model.cancel(id))clearGhost();}
  const pre=options.cueVoice?DuoPreroll.createPreroll(openRound):null;
  function openRound(reason){
    if(!active||phase!=='preroll'||isHidden())return;
    options.cueVoice.clearSkip();options.cueVoice.cancelPlayback();
    phase='play';svg.dataset.phase=phase;content.dataset.stage=phase;
    const observed=pre.snapshot();
    svg.dataset.prerollExit=reason;
    svg.dataset.prerollElapsedMs=String(observed.elapsed);
    if(observed.startedAt!==null)svg.dataset.prerollIntentForegroundMs=String(observed.startedAt);
    if(observed.readyAt!==null)svg.dataset.prerollReadyForegroundMs=String(observed.readyAt);
    if(observed.playingAt!==null)svg.dataset.prerollPlayingForegroundMs=String(observed.playingAt);
    foreground=0;last=performance.now();paused=false;
  }
  function onVisibility(){
    const now=performance.now();clock(now);
    if(pre)pre.tick(now,!isHidden());
    if(paused)cancelDrag();
  }
  document.addEventListener('visibilitychange',onVisibility);
  function paint(state){
    $('treads').setAttribute('transform','translate('+((state.elapsed*.094%38)-38)+' 0)');
    plates.forEach((element,i)=>{
      const p=model.plate(i);
      if(p.cycle!==element.cycle){
        element.cycle=p.cycle;href(element.icon,p.type);
        element.g.dataset.kind=p.type;element.g.dataset.cycle=String(p.cycle);
      }
      element.g.setAttribute('transform','translate('+p.x+' 0)');
      const carried=state.drag&&state.drag.slot===i&&state.drag.cycle===p.cycle;
      show(element.food,!p.spent&&!carried);
    });
  }
  function end(state){
    if(phase!=='play')return;
    if(options.cueVoice)options.cueVoice.stop();
    clearGhost();phase='result';svg.dataset.phase=phase;content.dataset.stage=phase;
    svg.dataset.roundElapsedMs=String(state.elapsed);
    paintDial(0);$('total').textContent=String(state.score);
    $('announce').textContent='计时结束，喂了 '+state.score+' 盘肉片。';
    show($('result'),true);
    later(()=>{show($('kitchen'),false);show($('result'),false);openRecognition();},2800);
  }
  function paintDial(remaining){
    const fraction=remaining/ROUND_MS, seconds=Math.ceil(remaining/1000);
    $('dial-arc').setAttribute('stroke-dasharray',(182.2*fraction)+' 182.2');
    $('dial-hand').setAttribute('transform','rotate('+(360*(1-fraction))+')');
    if(seconds===previousSecond)return;
    previousSecond=seconds;
    const final=seconds<=5; // Decoded P8: blue dial before the visible 5, then a red face with digits below.
    $('dial').setAttribute('aria-label','还剩 '+seconds+' 秒');$('dial').dataset.urgent=String(final);
    $('dial-arc').setAttribute('stroke',final?'#e56b61':'#307eae');
    $('dial-face').setAttribute('fill',final?'#f8a295':'#d9eff6');
    $('dial-hand').setAttribute('stroke',final?'#a43d35':'#2e6792');
    $('clock').setAttribute('fill',seconds>=4?'#317739':seconds>=2?'#9b6304':'#bb372e');
    show($('clock'),final);
    $('clock').textContent=final?String(seconds):'';
  }
  function tick(now){
    if(!active)return;
    if(phase==='preroll'){
      pre.tick(now,!isHidden());
      frame=requestAnimationFrame(tick);
      return;
    }
    if(phase!=='play')return;
    model.advance(clock(now));
    const state=model.snapshot();
    if(state.phase==='result'){end(state);return;}
    if(paused)cancelDrag();
    if(!paused)paint(state);
    paintDial(state.remaining);
    if(feedback&&foreground>=feedbackUntil){
      feedback='';delete svg.dataset.feedback;
      show($('eyes'),true);show($('grimace'),false);show($('tongue'),false);show($('glyph'),false);show($('increment'),false);
    }
    frame=requestAnimationFrame(tick);
  }
  ZhiCourseUi.bindMotion(svg,e=>{
    if(!active||phase!=='play'||isHidden()||e.button!==0)return false;
    const food=e.target.closest('[data-food-slot]');
    if(!food||food.getAttribute('visibility')==='hidden')return false;
    const p=locate(e);
    const slot=Number(food.dataset.foodSlot), now=clock(performance.now());
    if(!model.begin(e.pointerId,slot,p.x,p.y,now))return false;
    e.preventDefault();
    ghost=el('use',{transform:'translate('+p.x+' '+p.y+') scale(1.13)'},dragLayer);
    const state=model.snapshot();href(ghost,state.drag.type);paint(state);return true;
  },e=>{
    if(!active||phase!=='play'||!ghost)return;
    const held=model.snapshot().drag;
    if(!held||held.id!==e.pointerId)return;
    if(isHidden()){cancelDrag(e.pointerId);return;}
    const p=locate(e);model.move(e.pointerId,p.x,p.y,clock(performance.now()));
    ghost.setAttribute('transform','translate('+p.x+' '+p.y+') scale(1.13)');
  },e=>{
    if(!active||phase!=='play'||!ghost)return;
    const held=model.snapshot().drag;
    if(!held||held.id!==e.pointerId)return;
    if(e.type!=='pointerup'||isHidden()){cancelDrag(e.pointerId);paint(model.snapshot());return;}
    const p=locate(e), now=clock(performance.now());
    const result=model.drop(e.pointerId,p.x,p.y,now), state=model.snapshot();
    clearGhost();paint(state);
    if(state.phase==='result'){end(state);return;}
    if(result==='correct'||result==='wrong'){
      const correct=result==='correct';feedback=result;feedbackUntil=now+620;
      svg.dataset.feedback=result;$('score').textContent=String(state.score);
      $('announce').textContent=correct?'已喂 '+state.score+' 盘肉片。':'不是这道菜，再找找肉片。';
      show($('eyes'),correct);show($('grimace'),!correct);show($('tongue'),!correct);
      show($('glyph'),correct);show($('increment'),correct);
    }
  });
  function empty(n){while(n.firstChild)n.removeChild(n.firstChild);}
  function tap(node,fn,enabled) {
    const run=()=>{if(active&&enabled())fn();};
    ZhiCourseUi.bindTap(node,target=>node.contains(target)&&enabled()?node:null,run);
    node.addEventListener('click',run);
    node.addEventListener('keydown',e=>{if(!e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();run();}});
  }
  const stages={recognition:'recognition',read:'readScene',quiz:'quizScene',reward:'rewardScene'};
  let readReady=false;
  function openStage(next, title){
    Object.keys(stages).forEach(name=>show($(stages[name]),name===next));
    phase=next; svg.dataset.phase=phase;svg.setAttribute('aria-label',title);content.dataset.stage=phase;
    readReady=next==='read';
    $('readContinue').setAttribute('tabindex',readReady?'0':'-1');
    $('announce').textContent=title;
  }
  function starPath(x,y,r){
    return Array.from({length:10},(_,i)=>{
      const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.46:r;
      return (i===0?'M':'L')+(x+Math.cos(a)*d)+' '+(y+Math.sin(a)*d);
    }).join(' ')+'Z';
  }
  const pinks=['#f49b95','#efc278','#f6a8c1','#ffe393'];
  function wipe(next, title, then){
    const g=$('starWipe');empty(g);
    // Insert at the top even when the previous stage was the reward.
    svg.appendChild(g);
    for(let i=0;i<34;i++){
      const n=el('path',{d:starPath(30+(i*137)%911,15+(i*83)%450,52+i%5*11),fill:pinks[i%4]},g);
      n.style.opacity=String(.72+i%4*.07);
    }
    show(g,true);later(()=>{openStage(next,title);show(g,false);if(then)then();},640);
  }
  const recognize=$('recognizePlate'), cards=['cardDuo','cardMany','cardKinds','cardSentence'];
  let readStep=0, readLocked=false;
  function setTapGuide(on){show($('tapRipple'),on);show($('tapHand'),on);}
  function food(kind,x,y,s,r=0){return el('use',{href:ref(kind),transform:'translate('+x+' '+y+') rotate('+r+') scale('+s+')'},$('plateFood'));}
  function plateState(step) {
    empty($('plateFood'));
    if(step===1){const g=$('plateFood');g.classList.remove('splitMeat');
      food('meatSlice',465,229,1.12,-10);food('meatSlice',490,183,1.13,9);
      g.getBoundingClientRect();g.classList.add('splitMeat');
    }else if(step===2){food('meat',480,259,.78);}
    else if(step>=3&&step<=5){
      [[449,254,.68,9],[483,251,.83,-8],[510,258,.73,15],[477,237,.75,12]].forEach(args=>food('meat',...args));
      if(step>=4){food('sausage',516,265,.85,9);food('shrimp',443,264,.7,16);}
    }
  }
  function unlockPlate(nextLabel){recognize.setAttribute('aria-label',nextLabel);readLocked=false;recognize.setAttribute('aria-disabled','false');setTapGuide(true);}
  tap(recognize,()=>{
    if(readStep===0)options.cueVoice.stop();
    readLocked=true;recognize.setAttribute('aria-disabled','true');setTapGuide(false);
    readStep++;$('recognition').dataset.step=readStep;
    if(readStep===1){
      plateState(1);
      later(()=>show($('duoStamp'),true),690);
      later(()=>{show($('duoStamp'),false);$('redScene').classList.add('rightTable');show($(cards[0]),true);plateState(2);$('announce').textContent='多';},1800);
      later(()=>unlockPlate('再点盘子，看看有多少片肉'),2510);
    }else if(readStep===2){
      plateState(3);show($(cards[1]),true);$('announce').textContent='好多';
      later(()=>unlockPlate('再点盘子，看看有几种肉'),980);
    }else if(readStep===3){
      plateState(4);show($(cards[2]),true);$('announce').textContent='多种';
      show($('topMonster'),true);$('topMonster').classList.add('monsterEntered');
      later(()=>{show($(cards[3]),true);$('announce').textContent='小怪物吃了好多肉！';},940);
      later(()=>{plateState(6);$('topMonster').classList.add('monsterHappy');},2340);
      later(()=>{recognize.setAttribute('tabindex','-1');wipe('read','多字自读')},5550);
    }
  },()=>phase==='recognition'&&!readLocked);
  function openRecognition(){
    readStep=0;openStage('recognition','认关：点一点白盘');$('recognition').dataset.step='0';
    recognize.setAttribute('tabindex','0');unlockPlate('点白盘，看看两片肉');
    options.cueVoice.show({kind:'guide',lane:'plate',key:'duo-plate-guide',text:'点一下白盘，看看盘里有什么。'});
  }
  tap($('readContinue'),()=>{
    readReady=false;$('readContinue').setAttribute('tabindex','-1');
    wipe('quiz','练关：选书给小怪垫台阶',drawQuestion);
  },()=>phase==='read'&&readReady&&!isHidden());

  const prompts=['听音选字','？种','好？'];
  const opts=[['白','多','厂','男'],['多','男','片','头'],['工','白','皮','多']];
  const bookColors=['#e77870','#63b3cf','#72b197'];
  let question=0, quizLocked=false;
  const bookSpace=$('books');
  function addRewardBook(i){
    const x=686-42*i,y=250-29*i;
    el('use',{href:ref('flatBook'),transform:'translate('+x+' '+y+')',style:'color:'+bookColors[i],'data-reward-book':i},$('steps'));
  }
  function drawQuestion(){
    quizLocked=false; $('quizScene').dataset.question=question;
    $('questionText').textContent=prompts[question];
    show($('speaker'),question===0);$('speaker').setAttribute('tabindex',question===0?'0':'-1');
    $('questionText').setAttribute('x',question===0?'152':'142');
    $('questionText').style.fontSize=question===0?'25px':'33px';
    $('quizFeedback').textContent='';
    empty(bookSpace);
    const enabled=()=>phase==='quiz'&&!isHidden()&&!quizLocked&&(question!==0||options.cueVoice.mayChoose());
    const cards=opts[question].map((word,i)=>{
      const x=315+i*146;
      const g=el('g',{transform:'translate('+x+' 410)',role:'button','aria-label':'选「'+word+'」','data-choice':word,tabindex:0},bookSpace);
      el('rect',{x:-50,y:-40,width:100,height:84,rx:9,fill:'transparent'},g);
      el('use',{href:ref('bookCover'),style:'color:'+bookColors[question]},g);
      el('text',{x:0,y:16,'text-anchor':'middle',fill:'#fff6e8',style:'font-size:41px'},g).textContent=word;
      tap(g,()=>selectBook(word,i),enabled);
      return g;
    });
    if(question===0)options.cueVoice.show({kind:'target',key:'duo-han',text:'多',
      update:ready=>cards.forEach(card=>card.setAttribute('aria-disabled',String(!ready)))});
  }
  tap($('speaker'),()=>options.cueVoice.replay(),()=>phase==='quiz'&&question===0&&!quizLocked&&!isHidden());
  function selectBook(word,i){
    if(word!=='多'){
      $('quizFeedback').textContent='再看看题目';
      const n=bookSpace.children[i];n.classList.remove('mistake');n.getBoundingClientRect();n.classList.add('mistake');
      return;
    }
    quizLocked=true;const q=question; empty(bookSpace);
    if(q===0)options.cueVoice.stop();$('speaker').setAttribute('tabindex','-1');
    $('questionText').textContent=['多','多种','好多'][q];show($('speaker'),false);$('quizFeedback').textContent='';
    const x=315+i*146;
    const flying=el('use',{href:ref('bookCover'),class:'bookFly',style:
      'color:'+bookColors[q]+';transform:translate('+x+'px,410px);--arc:translate('+((x+685)/2)+'px,220px) rotate(25deg);--land:translate('+(686-42*q)+'px,'+(250-29*q)+'px) scale(.72)'},bookSpace);
    later(()=>{flying.remove();addRewardBook(q);},670);
    later(()=>{
      if(q<2){question++;drawQuestion();}
      else{
        show($('quizPrompt'),false);$('blueMonster').classList.add('blueHop');
        later(()=>wipe('write','沿着指引写六笔',prepareStroke),1850);
      }
    },1290);
  }

  function prepareStroke(){
    const root=$('writing');root.hidden=false;
    // R2 paths on a 358x358 board are mapped into the shared 350x310 tracing viewBox.
    const strokes=paths.map(d=>{
      const path=el('path',{d:d,visibility:'hidden'},svg);
      const len=path.getTotalLength(), samples=Math.ceil(len/24);
      const pts=Array.from({length:samples+1},(_,i)=>{
        const p=path.getPointAtLength(len*i/samples);
        return [(p.x-301)*350/358,(p.y-40)*310/358];
      });
      path.remove();return pts;
    });
    writingCleanup=options.writing(root,'多',strokes,strokeNames,()=>{
      if(!active||phase!=='write')return;
      options.cueVoice.stop();
      later(()=>{
        writingCleanup();writingCleanup=null;root.hidden=true;
        wipe('reward','多字练习完成，火车奖励',()=>{canClaim=true;$('rewardButton').setAttribute('tabindex','0');});
      },1150);
    });
    options.cueVoice.show({kind:'guide',lane:'write',key:'duo-write-guide',text:'跟着亮点，把六笔写完。'});
  }
  tap($('rewardButton'),()=>{canClaim=false;options.complete();},()=>phase==='reward'&&canClaim);
  if(pre){
    paint(model.snapshot());paintDial(ROUND_MS);
    const prerollMountedAt=performance.now();
    svg.dataset.prerollMountedAt=String(prerollMountedAt);
    if(options.entry){
      const {entryAt,warmTrace}=options.entry;
      svg.dataset.prerollEntryAt=String(entryAt);
      svg.dataset.prerollMapScheduleState=warmTrace.state;
      if(warmTrace.scheduledAt!==undefined)svg.dataset.prerollMapScheduledAt=String(warmTrace.scheduledAt);
      if(warmTrace.dispatchAt!==undefined)svg.dataset.prerollMapDispatchedAt=String(warmTrace.dispatchAt);
      if(warmTrace.via)svg.dataset.prerollMapDispatchVia=warmTrace.via;
    }
    pre.tick(prerollMountedAt,!isHidden());
    options.cueVoice.show({kind:'guide',lane:'kitchen',key:'duo-kitchen-guide',
      text:'只把盘子里的肉片拖到小怪物嘴里。虾不要喂哦。',
      report:status=>pre.media(status,performance.now(),!isHidden()),
      audioOwner:media=>{
        if(svg.hasAttribute('data-preroll-audio-owner'))return;
        svg.dataset.prerollAudioOwner=media.origin==='map'?'map-prewarmed':'fresh';
        svg.dataset.prerollAudioConstruct=media.origin;
        svg.dataset.prerollInitialReadyState=String(media.readyState);
        if(media.origin==='map')svg.dataset.prerollMapWarmAt=String(media.startedAt);
        if(media.origin==='entry')svg.dataset.prerollEntryAudioAt=String(media.startedAt);
      },
      playIntent:when=>{
        if(!active||phase!=='preroll'||isHidden())return;
        if(!svg.hasAttribute('data-preroll-intent-at'))svg.dataset.prerollIntentAt=String(when);
        pre.media('play-intent',when,true);
      },
      visibility:onVisibility,
      skip:()=>pre.skip(performance.now(),!isHidden())});
  }
  frame=requestAnimationFrame(tick);
  return ()=>{
    if(!active)return;
    active=false;if(pre)pre.dispose();cancelAnimationFrame(frame);timers.forEach(clearTimeout);timers.clear();
    document.removeEventListener('visibilitychange',onVisibility);
    if(writingCleanup)writingCleanup();
    host.textContent='';
  };
 }
 return Object.freeze({mount});
})();
