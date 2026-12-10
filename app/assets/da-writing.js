/* Da's shared writer and reward; the host saves only after explicit confirmation. */
const DaWritingUi=(()=>{
 'use strict';
 // R2 paths on the 266 × 272 tracing pad, projected to the shared 350 × 310 writing grid.
 const source=[
  [[387,172],[425,170],[457,167]],
  [[429,122],[429,221],[428,309],[423,315],[411,300]],
  [[373,249],[411,237],[453,213]],
  [[479,173],[535,168],[581,165]],
  [[539,171],[539,240],[538,310],[532,316],[516,302]]
 ];
 const strokes=source.map(line=>line.map(([x,y])=>[
   Math.round((x-350)*3500/266)/10,
   Math.round((y-77)*3100/272)/10
 ]));
 const names=['横','竖钩','提','横','竖钩'];
 const star=(x,y,s,color)=>`<path transform="translate(${x} ${y}) scale(${s})" fill="${color}" d="M0-20l6 13l15 2l-11 11l3 15L0 14l-13 7l3-15l-11-11l15-2z"/>`;
 const flowers=[[186,338,.9],[234,343,.5],[759,336,.71],[802,267,.45],[156,279,.55]].map(([x,y,s])=>`
  <g transform="translate(${x} ${y}) scale(${s})"><path d="M0 26q-63 2-36-16q49-4 36 16q17-21 28-15q14 15-28 15M0 27v-54" fill="#6abbbb" stroke="#5caeaf" stroke-width="4"/><circle cy="-29" r="26" fill="#f6d174"/><circle cy="-29" r="15" fill="#f0efc9"/></g>`).join('');
 const background='<rect width="960" height="470" fill="#9c90ee"/><path d="M0 373q195-52 415-17q325 38 545-6v120H0z" fill="#a89af2"/>'+flowers;
 // Companion colors are visual anchors; these are original reusable dev shapes.
 function companion(x,y,paint,index){
  return `<g data-da-mascot="${index}" transform="translate(${x} ${y})">
    <ellipse cy="28" rx="45" ry="12" fill="#6054a1" opacity=".23"/>
    <path d="M-25 16q-13-28-3-49q10-21 30-21q20 0 30 18q13 24-2 49q-18 17-44 13z" fill="${paint}" stroke="#676089" stroke-width="3"/>
    <circle cx="-10" cy="-23" r="4" fill="#423c65"/><circle cx="11" cy="-23" r="4" fill="#423c65"/>
    <path d="M-10-10q10 10 20 0" fill="none" stroke="#423c65" stroke-width="3" stroke-linecap="round"/>
  </g>`;
 }
 const celebrate=`<g id="wh-da-celebration" class="da-celebration" pointer-events="none">
   ${companion(147,260,'#ee777d',0)}${companion(220,308,'#8dc77d',1)}
   ${companion(737,308,'#7fbce8',2)}${companion(810,260,'#f3d16d',3)}
   ${[[118,112,.7],[820,120,.7],[254,99,.9],[713,83,.72],[104,340,.53],[843,338,.53]].map(([x,y,s],i)=>star(x,y,s,['#ffd267','#ff8a88','#8bc2fc'][i%3])).join('')}
 </g>`;
 const train=`<g id="wh-da-reward-train" class="da-reward-train" role="img" aria-label="小火车载着星星">
  <ellipse cx="474" cy="331" rx="147" ry="16" fill="#6957a0" opacity=".28"/>
  <rect x="362" y="225" width="164" height="92" rx="28" fill="#e77b52" stroke="#ffd283" stroke-width="4"/>
  <rect x="484" y="244" width="99" height="58" rx="14" fill="#bf97db" stroke="#f7a5cc" stroke-width="4"/>
  <rect x="421" y="183" width="86" height="74" rx="14" fill="#f9a066"/>
  <rect x="442" y="195" width="39" height="39" rx="8" fill="#7dc5ec"/>
  <circle cx="394" cy="310" r="25" fill="#706c9e"/><circle cx="482" cy="310" r="25" fill="#706c9e"/><circle cx="552" cy="305" r="21" fill="#706c9e"/>
  ${star(534,273,.92,'#ffec92')}
 </g>`;
 function mount(svg,root,callbacks){
  const show=(el,state)=>el.setAttribute('visibility',state?'visible':'hidden');
  const layer=svg.querySelector('#wh-da-writing-room'),timers=new Set();
  let active=true,started=false,completed=false,stopWriter=null;
  function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);if(active)fn();},ms);timers.add(id);return id;}
  function stage(phase,label){svg.dataset.phase=phase;svg.setAttribute('aria-label',label);callbacks.speak(label);}
  function finish(){
    if(!active||completed)return;
    completed=true;svg.dataset.written='5';
    if(callbacks.cueVoice)callbacks.cueVoice.stop();
    layer.insertAdjacentHTML('beforeend',celebrate);
    stage('writing-reward','「打」五笔完成，伙伴们一起庆祝');
    later(()=>{
      root.hidden=true;if(stopWriter){stopWriter();stopWriter=null;}
      layer.insertAdjacentHTML('beforeend',train);stage('train','小火车载着星星驶来');
      later(()=>{
        layer.innerHTML=background+celebrate;
        stage('reward-ready','打字五笔完成，确认后返回地图');
        callbacks.finish();
      },2270);
    },740);
  }
  function start(){
    if(!active||started)return;
    started=true;svg.dataset.written='0';
    show(svg.querySelector('#wh-da-practice-room'),false);
    layer.innerHTML=background;show(layer,true);
    root.hidden=false;stage('writing','描写「打」的五笔');
    stopWriter=WordHarborWriting.mount(root,'打',strokes,names,finish,{hidden:callbacks.hidden});
    if(callbacks.cueVoice)callbacks.cueVoice.show({kind:'guide',lane:'write',key:'da-write-guide',text:'跟着亮点，把五笔写完。'});
    // Completed-stroke count is reflected by the shared writer itself; the SVG
    // scene only changes its own count on all-five completion.
  }
  function dispose(){active=false;timers.forEach(clearTimeout);timers.clear();if(stopWriter)stopWriter();}
  return Object.freeze({start,dispose});
 }
 return Object.freeze({mount});
})();
