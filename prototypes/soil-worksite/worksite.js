'use strict';
(()=>{
  const byId=id=>document.getElementById(id);
  const scene=byId('landscape'),cue=byId('cue'),progress=byId('progress');
  const collect=byId('collect'),forward=byId('forward'),reset=byId('reset');
  const c=(x,y,r,f,cls='')=>`<circle class="${cls}" cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const r=(x,y,w,h,rx,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
  const p=(d,f)=>`<path d="${d}" fill="${f}"/>`;
  const l=(d,f,w)=>`<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const oval=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
  const g=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  const n=(length,make)=>Array.from({length},(_,i)=>make(i)).join('');
  const mound=(x,y,s)=>g(x,y,s,oval(0,3,44,13,'#c18358')+oval(-8,-5,35,15,'#edb681')+oval(10,-16,24,12,'#e1a674'));
  const tire=(x,y,s)=>g(x,y,s,`<g class="tire">`+c(0,0,31,'#45405c')+
    n(12,i=>`<rect x="-7" y="-35" width="14" height="14" rx="3" fill="#45405c" transform="rotate(${i*30})"/>`)+
    c(0,0,15,'#fec449')+c(0,0,8,'#dc852e')+'</g>');
  function vehicle(cargo,blade){
    const shovel=blade?l('M354 270l64 32h42','#edaa35',18)+p('M416 291q19 29 62 26l-5 11h-61z','#f8cb51'):
      '<g class="arm">'+l('M360 265l47-33 42 57','#d78725',18)+l('M360 261l47-32 42 57','#ffc757',12)+
        c(407,231,6,'#755641')+c(446,286,6,'#755641')+p('M434 279q2 21 29 27l16-10-5 24-37-4-10-24z','#f5bd46')+'</g>';
    return g(0,0,1,'<g class="vehicle">'+oval(279,332,125,14,'#56682440')+
      n(cargo,i=>mound(220+i*25,267,.45))+
      p('M187 265h92l-6 28h-70Z','#eaa044')+r(216,278,162,20,7,'#e8a837')+
      r(273,226,76,59,8,'#faca50')+r(282,228,49,39,4,'#9bdef0')+
      r(273,217,84,12,4,'#424450')+r(303,207,21,10,5,'#e86d4f')+
      r(254,227,10,48,3,'#9c9b95')+r(324,251,26,32,1,'#565764')+
      l('M311 279v49m14-49v43m-14-35h14m-14 12h14m-14 12h14','#b1ada2',3)+
      tire(222,303,1.08)+tire(349,312,.77)+shovel+'</g>');
  }
  function landscape(s,fx){
    const round=s.round, wide=round===3, colors=['#d8dc8f','#dce9ac','#c3df99','#eedd89'];
    const shift=s.phase==='approach'?28:s.phase==='cross'||s.phase==='done'?-137:s.phase==='atPit'||s.phase==='push'?-78:0;
    const pitX=wide?716:684, right=pitX+(wide?93:64), left=pitX-(wide?93:64);
    const basin=`M${left} 334H${right}Q${right-19} 391 ${pitX} 383Q${left+19} 382 ${left} 334Z`;
    const hole=p(basin,s.filled===2?'#d69865':'#684232');
    const repairs=s.filled?'<g class="dirt">'+(s.filled===2?
      l(`M${left} 334 Q${pitX} 322 ${right} 334`,'#e3ac76',8):
      p(`M${left+15} 357 Q${pitX} 342 ${right-15} 356 Q${right-32} 390 ${pitX} 381 Q${left+23} 381 ${left+15} 357Z`,'#d69865'))+'</g>':'';
    const trees=n(3,i=>g(20+(i*480+round*92)%1020,255,1.03,
      l('M0 71q25-159 5-237m2 47 45-36','#a37654',20)+
      oval(5,-167,70,43,'#7dbb77')+oval(43,-152,68,31,'#8bc689')));
    const geology=n(26,i=>oval((59+i*201+round*34)%1034,367+(i*23)%194,5+i%14,5+i%9,i%2?'#a4674140':'#f6b77c80'))+
      g(89+round*33,470,.9,l('M-25 7l45-17m-36 11-2-12m13 7 0-13m14 7 1-13m-10 19 8 9','#fcddaf',4)+oval(21,-10,11,8,'#fcddaf')+c(23,-12,3,'#b67d50'));
    return `<svg viewBox="0 0 1000 562" preserveAspectRatio="xMidYMid slice" class="${fx}"><defs>
       <linearGradient id="top" x2="0" y2="1"><stop stop-color="#6acbf7"/><stop offset="1" stop-color="#dcf4ff"/></linearGradient>
       <linearGradient id="earth" x2="0" y2="1"><stop stop-color="#dfa074"/><stop offset="1" stop-color="#a96c45"/></linearGradient></defs>`+
      r(0,0,1000,562,0,'url(#top)')+n(3,i=>oval(156+i*310,83+i%2*30,84,22,'#f8f6df'))+
      p('M0 252Q104 155 247 206T491 182T759 192T1000 162V365H0Z',colors[round])+trees+
      r(0,329,1000,233,0,'url(#earth)')+geology+
      p('M0 323q115-4 192 3t155 0 167 1 152-1 178-2 156 0v22q-80 17-153 4t-160 3-149-1-172-2-183 3-183 1Z','#a7bf42')+
      g(shift,0,1,hole+repairs+
        (s.phase==='collect'?mound(570,321,1.2)+`<text x="568" y="286" text-anchor="middle" fill="#9d522c" stroke="#fff0bc" stroke-width="1" font-size="43">土</text>`:'')+
        (s.phase==='push'?n(2-s.filled,i=>mound(500+i*60,318,.7)):'')+
        (round>0?mound(144,353,.95):''))+
      g(s.phase==='done'?443:s.phase==='cross'?156:s.phase==='approach'?-29:0,0,1,vehicle(s.cargo,wide))+'</svg>';
  }
  let state=SoilWorksite.initial();
  function render(effect='',notice=''){
    const s=state;
    const messages={approach:'点右箭头，开到土堆边。',collect:'点「土」装土，再点右箭头。',atPit:'点右箭头，把土倒进坑里。',push:'点右箭头，推土填大坑。',cross:'坑填好了，点箭头开过去。',done:'四个坑都填好了！这是「学」的样稿。'};
    scene.innerHTML=landscape(s,effect);cue.textContent=notice||messages[s.phase];
    progress.textContent=(s.phase==='done'?4:s.round)+'／4';collect.hidden=s.round===3;forward.hidden=s.phase==='done';reset.hidden=s.phase!=='done';
  }
  function control(action){
    const old=state;
    state=SoilWorksite.act(state,action);
    if(state===old){
      if(old.phase==='collect'&&action==='forward')render('','还要装土。点左边的「土」。');
      return;
    }
    const effect=action==='soil'?'dug':state.filled>old.filled?'filled':'moved';
    render(effect);
    if(state.round===3&&action==='forward'&&state.phase==='done')reset.focus();
  }
  collect.addEventListener('click',()=>control('soil'));
  forward.addEventListener('click',()=>control('forward'));
  reset.addEventListener('click',()=>{state=SoilWorksite.initial();render();forward.focus();});
  render();
})();
