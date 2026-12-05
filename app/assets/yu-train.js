'use strict';
const YuTrain=(()=>{
  // Each answered prompt leads to its own spur. Appended cargo stays attached.
  const prizes=['logs','giraffe','windmill'];
  const routes=[
    'M56 344C191 350 209 268 348 221S624 222 823 231',
    'M56 344C246 364 228 179 466 149S679 199 823 231',
    'M56 344C216 378 330 349 450 284S695 221 823 231',
    'M56 344C290 411 513 394 663 324S771 262 823 231'
  ];
  const initial=()=>Object.freeze({round:0,cargo:Object.freeze([]),mode:'ask',track:0});
  function answer(s,choice,correct){
    if(s.mode!=='ask'||s.round>=prizes.length)return s;
    if(choice!==correct)return Object.freeze({...s,mode:'retry'});
    return Object.freeze({...s,mode:'collect',track:s.round+1});
  }
  function settle(s){
    if(s.mode==='retry')return Object.freeze({...s,mode:'ask'});
    if(s.mode!=='collect')return s;
    const round=s.round+1;
    return Object.freeze({round,cargo:Object.freeze(s.cargo.concat(prizes[s.round])),mode:round===3?'castle':'ask',track:0});
  }
  function scenery(track){
    const road=routes.map((r,i)=>{
      const col=i===track?'#b659bf':'#8c65ac';
      return '<path d="'+r+'" stroke="#b287be" stroke-width="19"/><path d="'+r+'" stroke="#efd3ef" stroke-width="15" stroke-dasharray="3 12"/><path d="'+r+'" stroke="'+col+'" stroke-width="9"/><path d="'+r+'" stroke="#e0b0dc" stroke-width="4"/>';
    }).join('');
    return YuArt.svg('yu-train-art','<defs>'+YuArt.gradient('yu-meadow','#fff2a1','#d8df86')+'</defs><rect width="960" height="432" fill="url(#yu-meadow)"/><path d="M0 191q118-71 272-36 128 53 302 4 238-81 386 17V0H0Z" fill="#eaf0a3"/><g fill="#f3bd82"><ellipse cx="92" cy="210" rx="33" ry="17"/><ellipse cx="640" cy="320" rx="51" ry="16"/><ellipse cx="768" cy="354" rx="49" ry="27"/></g><g fill="none" stroke-linecap="round">'+road+'</g><g transform="translate(831 155)"><path d="M-51-28h29v102h-29m106-102h28v102H55M-19-2h71v81h-71" fill="#f7a4bd" stroke="#dc7894" stroke-width="4"/><path d="m-56-26 20-40 20 40Zm106 0 20-40 20 40ZM-25-3l43-43L60-3Z" fill="#ffcf67" stroke="#f59e55" stroke-width="4" stroke-linejoin="round"/><path d="M-5 80V52q0-23 23-22 24 0 24 22v28" fill="#647ab6"/><path d="M18-46v-30l30 9-30 9" fill="#72cede" stroke="#5daed2" stroke-width="3"/><rect x="-42" y="-13" width="13" height="20" rx="4" fill="#fff3cc"/><rect x="61" y="-13" width="13" height="20" rx="4" fill="#fff3cc"/></g>');
  }
  function engine(){
    return '<svg viewBox="0 0 118 74" aria-hidden="true"><path d="M9 53V17h42v36m24-22V16h13v17" fill="#ffda59" stroke="#da714c" stroke-width="4"/><path d="M4 13h51v9H4zm64 0h27v8H68zM12 47h75l23 13H10Z" fill="#ee7456"/><rect x="18" y="23" width="23" height="18" rx="4" fill="#71cbe6"/><rect x="43" y="30" width="63" height="25" rx="12" fill="#51a3cf"/><circle cx="92" cy="42" r="13" fill="#9de3f0"/><circle cx="89" cy="40" r="2" fill="#314e71"/><circle cx="96" cy="40" r="2" fill="#314e71"/><path d="M89 46q4 5 9 0" fill="none" stroke="#375178" stroke-width="2"/><circle cx="26" cy="61" r="11" fill="#825c8a" stroke="#ffe59b" stroke-width="3"/><circle cx="75" cy="61" r="11" fill="#825c8a" stroke="#ffe59b" stroke-width="3"/></svg>';
  }
  function wagon(name){
    const palette={banana:'#ef7671',logs:'#74c69a',giraffe:'#918bd8',windmill:'#f7a967'};
    let load='';
    if(name==='banana')load='<path d="M19 18q22 15 37-3-5 21-26 18-11-3-11-15" fill="#ffe782" stroke="#dc9d45" stroke-width="2"/>';
    if(name==='logs')load='<path d="M15 27 49 12l18 11-35 15Z" fill="#8d6948"/><path d="m14 26 18 11 35-15m-38 2 15 8m-7-13 15 9" stroke="#ddad71" stroke-width="3" fill="none"/>';
    if(name==='giraffe')load='<path d="M30 33q-9-13 12-15l8-19h12l-9 23 5 11Z" fill="#ffd46a"/><circle cx="51" cy="10" r="3" fill="#d9934d"/><circle cx="41" cy="25" r="4" fill="#d9934d"/><circle cx="58" cy="4" r="2" fill="#705272"/>';
    if(name==='windmill')load='<path d="m17 34 10-22 12 22Z" fill="#e57469"/><path d="M55 35V9m0 9-10-10 4-5 6 10 11-10 4 5-9 10 9 10-5 4-10-10-9 10-4-4Z" fill="#6cadae" stroke="#688bbc" stroke-width="2"/>';
    return '<svg viewBox="0 0 84 58" aria-hidden="true">'+load+'<path d="M9 32h66l-8 14H17Z" fill="'+palette[name]+'" stroke="#986382" stroke-width="2"/><circle cx="24" cy="49" r="6" fill="#835b89"/><circle cx="60" cy="49" r="6" fill="#835b89"/></svg>';
  }
  function point(path,t){
    const len=path.getTotalLength();
    const pt=path.getPointAtLength(Math.max(0,Math.min(1,t))*len);
    return {x:pt.x,y:pt.y};
  }
  function ride(el,route,onDone){
    const train=el.querySelector('.yu-train-set'), guide=el.querySelector('.yu-ride-path');
    guide.setAttribute('d',routes[route]);
    let start=null,raf=0,stopped=false;
    function frame(ms){
      if(stopped)return;if(start===null)start=ms;
      const t=Math.min(1,(ms-start)/(route===0?2400:1850)), p=point(guide,t);
      train.style.left=p.x/9.6+'%';train.style.top=p.y/4.32+'%';
      if(t<1)raf=requestAnimationFrame(frame);else onDone();
    }
    raf=requestAnimationFrame(frame);
    return ()=>{stopped=true;cancelAnimationFrame(raf);};
  }
  function board(s){
    return '<section class="yu-train-board" aria-label="小火车岔轨">'+scenery(s.track)+'<svg viewBox="0 0 960 432" aria-hidden="true" class="yu-motion-guide"><path class="yu-ride-path" fill="none"/></svg>'+
      '<div class="yu-train-set" aria-hidden="true">'+engine()+['banana'].concat(s.cargo).map(wagon).join('')+'</div>'+
      (s.mode==='collect'?'<span class="yu-track-load" data-yu-spur="'+s.track+'" aria-hidden="true">'+wagon(prizes[s.round])+'</span>':'')+'</section>';
  }
  return Object.freeze({initial,answer,settle,board,ride,routes});
})();
if(typeof module==='object')module.exports={YuTrain};
