/* Scoped app-shaped frame, not yet registered on any map. */
const JiFrame=`<section id="stage" data-phase="low-ready" aria-label="鸡字学关海岛土台独立预览">
<svg xmlns:xlink="http://www.w3.org/1999/xlink" id="scene" viewBox="0 0 960 420" aria-label="海岛草地、小鸡和土台">
<defs>
 <linearGradient id="ji-sky" x2="0" y2="1"><stop stop-color="#b9e8f4"/><stop offset="1" stop-color="#e0f6e5"/></linearGradient>
 <linearGradient id="ji-ocean" x2="0" y2="1"><stop stop-color="#72c6e5"/><stop offset="1" stop-color="#9bdfde"/></linearGradient>
 <linearGradient id="ji-soil" x2="0" y2="1"><stop stop-color="#ce9768"/><stop offset="1" stop-color="#af7f62"/></linearGradient>
 <linearGradient id="ji-grass" x2="0" y2="1"><stop stop-color="#afe181"/><stop offset="1" stop-color="#83bf68"/></linearGradient>
 <radialGradient id="ji-bubble-fill"><stop stop-color="#c5f8ee" stop-opacity=".12"/><stop offset="1" stop-color="#ccf8ff" stop-opacity=".78"/></radialGradient>
 <g id="ji-chick">
  <ellipse cx="0" cy="-24" rx="43" ry="33" fill="#ed9e54"/>
  <path d="M25-34q25-32 31-21q3 20-21 29" fill="#df8b51"/>
  <circle cx="-16" cy="-54" r="31" fill="#f3aa54"/>
  <path d="M-25-79q-11-14-4-20q10 3 12 13q2-14 9-12q5 5-2 17" fill="#ed8a60"/>
  <path d="M-44-55l-20 11l20 7z" fill="#ffd67c" stroke="#e78d55" stroke-width="2"/>
  <ellipse cx="-23" cy="-56" rx="8" ry="10" fill="#fff5da"/><circle cx="-25" cy="-55" r="4" fill="#634757"/>
  <path d="M1-38q29-4 26 15q-6 14-29 10q-12-5-13-13" fill="#ffc47d" stroke="#e59153" stroke-width="3"/>
  <path d="M-14 2v12m26-12v12m-30 0h12m15 0h12" fill="none" stroke="#b87747" stroke-width="4" stroke-linecap="round"/>
 </g>
 <g id="ji-egg"><path d="M0-15c7 0 13 13 13 20q0 11-13 11T-13 5C-13-2-7-15 0-15z" fill="#fff9e6" stroke="#e0cba6" stroke-width="2"/><path d="M-6 3q0-6 4-9" fill="none" stroke="#fffdf3" stroke-width="3" stroke-linecap="round"/></g>
 <g id="ji-bubble"><circle r="34" fill="url(#ji-bubble-fill)" stroke="#d4ffff" stroke-width="4"/><path d="M-23-11q5-13 19-17m15 1 4 2" fill="none" stroke="#fffdf5" stroke-width="4" stroke-linecap="round"/></g>
 <g id="ji-sail"><path d="M-48 18h92l-16 13h-63z" fill="#a98167"/><path d="M-5-48v68" stroke="#806d69" stroke-width="4"/><path d="M-8-44l-35 55h35z" fill="#fff5db"/><path d="M0-41l37 53H0z" fill="#df9ca7"/><path d="M-6-47l24 7l-24 8z" fill="#d78490"/></g>
</defs>
<g id="learn-scene"><g id="landscape"></g><g id="journey"></g></g><g id="recognition" display="none"></g><g id="reading" display="none"></g><g id="practice" display="none"></g><g id="writing-scene" display="none"></g></svg><div id="writing-overlay" hidden></div>
<header><span id="stage-heading">学 · 海岛土台</span><span id="preview-label">开发演示 · 手势与节奏为预览设置</span></header>
<p id="status" role="status"></p>
<button id="ji-read-next" class="ji-continue" type="button" hidden>▶ 继续练习</button>
<section id="ji-prompts" aria-label="操作提示" hidden>
 <button id="ji-replay" type="button" hidden>🔊 重听</button>
 <button id="ji-text-help" type="button" hidden>文字提示</button>
 <span id="ji-text-answer" aria-live="polite" hidden></span>
</section>
<button id="ji-finish" class="ji-continue" type="button" hidden>完成，回到地图</button>
</section>`;
