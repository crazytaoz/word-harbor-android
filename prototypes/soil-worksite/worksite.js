'use strict';
(()=>{
  const byId=id=>document.getElementById(id);
  const scene=byId('landscape'),cue=byId('cue'),progress=byId('progress');
  const collect=byId('collect'),forward=byId('forward'),reset=byId('reset');
  let state=SoilWorksite.initial();
  function render(effect='',notice=''){
    const s=state;
    const messages={approach:'点右箭头，开到土堆边。',collect:'点「土」装土，再点右箭头。',atPit:'点右箭头，把土倒进坑里。',push:'点右箭头，推土填大坑。',cross:'坑填好了，点箭头开过去。',done:'四个坑都填好了！这是「学」的样稿。'};
    scene.innerHTML=SoilWorksiteArt.landscape(s,effect);cue.textContent=notice||messages[s.phase];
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
