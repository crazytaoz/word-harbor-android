/* Visual-only opener based on archive R2 and a decoded P8 frame; no recording or feedback. */
const DaReadUi=(()=>{
 'use strict';
 const txt=(x,y,s,size=30,fill='#24476a',extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" style="font-size:${size}px" ${extra}>${s}</text>`;
 const rr=(x,y,w,h,r,fill,edge='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${edge}" stroke-width="4"/>`;
 const star=(x,y,s=1,color='#ffd668')=>`<path transform="translate(${x} ${y}) scale(${s})" fill="${color}" d="M0-20l6 13l15 2l-11 11l3 15L0 14l-13 7l3-15l-11-11l15-2z"/>`;
 const pill=(s)=>rr(20,14,205,44,21,'#fff5d5')+txt(122,46,s,23,'#785543');
 const c=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;

 const scene=`<rect width="960" height="470" fill="#b9e8bd"/><path d="M0 268q60-107 145-78q50-153 142-72q65-118 136 0q59-76 147 5q76-159 166-27q87-76 224 80v141H0z" fill="#71b584"/><path d="M0 292h960v178H0z" fill="#9aca86"/>${pill('读 · 森林拳台')}${star(839,38,.78)}${star(873,38,.78)}${star(908,38,.78)}${txt(871,90,'♥ ♥ ♥',25,'#d95162')}
 <path d="M184 236h590l119 171H66Z" fill="#eacdb1" stroke="#bc9379" stroke-width="9"/><path d="M72 250h815M60 312h841" stroke="#f8f6df" stroke-width="9"/><path d="M61 218v162m839-162v162" stroke="#b95059" stroke-width="17"/>
 <path d="M334 338q-46 43-128 8q47 2 89-62" fill="#d98048"/>
 <ellipse cx="371" cy="298" rx="81" ry="53" fill="#dc8a4c"/><ellipse cx="390" cy="302" rx="41" ry="36" fill="#edb177"/>
 <path d="M337 211q-25-91 0-98q20 2 29 62q0-67 21-69q24 7 11 101" fill="#d98753" stroke="#ad6047" stroke-width="4"/>
 <ellipse cx="383" cy="217" rx="52" ry="45" fill="#e69559"/>${c(400,210,6,'#623d49')}${rr(400,219,38,19,9,'#f4bb87')}${c(433,229,7,'#854c50')}${rr(312,238,53,49,16,'#dc555b','#bb414a')}
 <g class="da-glove-jab"><path d="M404 271q52-3 81-27" stroke="#da8850" stroke-width="21" fill="none"/>${rr(464,221,66,54,18,'#e8545a','#b13d4c')}</g>
 <path d="M634 62v64" stroke="#795b64" stroke-width="9"/><g class="da-bag-rock">${rr(585,119,99,162,28,'#df5563','#aa3e52')}${rr(599,136,18,126,9,'#f37c83')}${star(634,192,.94,'#ffd991')}</g>`;
 function mount(svg,callbacks){
  const show=(el,state)=>el.setAttribute('visibility',state?'visible':'hidden');
  const layer=svg.querySelector('#wh-da-read-room');
  let active=true,started=false,ready=false;
  function start(){
    if(!active||started)return;
    started=true;
    show(svg.querySelector('#wh-da-recognition-room'),false);
    layer.innerHTML=scene+txt(301,440,'可以自己读，不录音，也不判音。',22,'#345449')+
     '<g data-da-read-continue role="button" aria-label="继续练习" tabindex="0">'+
       rr(640,392,220,63,29,'#ffe1a1','#b28c57')+txt(750,431,'继续练习 ›',27,'#644b33')+'</g>';
    show(layer,true);
    svg.dataset.phase='read';svg.setAttribute('aria-label','打字自读：森林拳台。不录音、不判音。');
    callbacks.speak('可以自己读，不录音，也不判音。');
    const next=layer.querySelector('[data-da-read-continue]');
    ready=true;
    const finish=()=>{
     if(!active||!ready||callbacks.hidden())return;
     ready=false;next.setAttribute('tabindex','-1');
     svg.dataset.phase='read-done';callbacks.finish();
    };
    ZhiCourseUi.bindTap(next,target=>ready&&next.contains(target)?next:null,finish);
    next.addEventListener('click',event=>{if(event.isTrusted)finish();});
    next.addEventListener('keydown',event=>{
     if(event.isTrusted&&!event.repeat&&(event.key===' '||event.key==='Enter')){event.preventDefault();finish();}
    });
  }
  function dispose(){active=false;ready=false;}
  return Object.freeze({start,dispose});
 }
 return Object.freeze({mount});
})();
