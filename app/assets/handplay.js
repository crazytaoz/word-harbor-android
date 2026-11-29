/* Local audiovisual chart; no WebGL, remote assets, or exact timing claims for EP17. */
const HandPlay=(()=>{
  'use strict';
  const keys=['fist','victory','palm','character'], labels=['拳头','剪刀手','手掌','手字'];
  const duration=63, travel=3.4;
  // Authored to match the observed gesture family and approximate scene length.
  const bars=[[3,2,0,1],[2,1,0,3],[1,2,2,3],[0,0,1,3],[2,1,2,3],[2,0,1,3],[0,1,2,3],[1,2,0,3]];
  const chart=[];
  bars.forEach((bar,i)=>bar.forEach((k,j)=>chart.push({key:keys[k],at:4.0+i*7.6+j*1.15})));
  const markup=()=>'<div id="hand-stage-art" data-pose="rest">'+HandArt.stage()+'</div>'+
    '<div class="hand-meter" aria-label="歌曲进度"><i id="hand-progress"></i></div>'+
    '<div class="hand-score">得分 <b id="hand-score">0</b></div>'+
    '<div id="hand-track" class="hand-track" aria-hidden="true"><div id="hand-target"></div></div>'+
    '<div class="hand-inputs">'+keys.map((key,i)=>'<button class="hand-choice" data-gesture="'+key+
      '" disabled aria-label="'+labels[i]+'">'+HandArt.icon(key)+'</button>').join('')+'</div>'+
    '<button id="hand-start" class="pill">开始节奏挑战</button>'+
    '<button id="hand-next" class="pill" hidden aria-label="进入认识手">继续认字 ›</button>'+
    '<p class="hand-instruction" id="hand-status" role="status">图案滑到圆圈时，点下方一样的图案。</p>';
  function attach(root,opts){
    const get=id=>root.querySelector('#hand-'+id);
    const stage=get('stage-art'),track=get('track'),cue=get('status'),target=get('target');
    const start=get('start'),next=get('next'), buttons=Array.from(root.querySelectorAll('.hand-choice'));
    const clock=()=>performance.now()/1000, engine=Rhythm.create({clock,cues:chart,duration,early:.32,late:.36,points:100});
    let frame=0,destroyed=false,mode='ready',lastNote=-1,until=0,pose='',lastTarget='',go=false,advance=0;
    const notes=chart.map((c,i)=>{
      const el=document.createElement('span');
      el.className='hand-note';
      el.innerHTML=HandArt.icon(c.key);
      el.hidden=true;track.appendChild(el);
      return el;
    });
    function active(enabled){
      buttons.forEach(b=>b.disabled=!enabled);
      stage.classList.toggle('hand-dancing',enabled);
    }
    function animate(){
      frame=0;
      if(destroyed||mode!=='playing'||opts.hidden())return;
      const s=engine.state();
      get('progress').style.width=s.progress*100+'%';
      const mark=Math.floor(s.time/.575);
      if(mark!==lastNote){lastNote=mark;opts.beat(mark);}
      let nearest=null;
      s.cues.forEach((c,i)=>{
        const dt=c.at-s.time,el=notes[i],show=dt<=travel&&dt>-.55&&c.status==='pending';
        if(el.hidden===show)el.hidden=!show;
        if(show){
          el.style.left=(34+dt/travel*64)+'%';
          if(dt<=.34&&dt>=-.36&&(!nearest||Math.abs(dt)<Math.abs(nearest.at-s.time)))nearest=c;
        }
      });
      const key=nearest?nearest.key:'';
      if(key!==lastTarget){target.classList.toggle('lit',!!key);lastTarget=key;}
      if(s.time>=until&&pose){pose='';stage.dataset.pose='rest';stage.innerHTML=HandArt.stage();}
      if(s.time>=8&&!go){next.hidden=false;go=true;}
      if(s.done){
        active(false);mode='done';target.classList.remove('lit');next.hidden=false;
        opts.celebrate();
        cue.textContent='节奏挑战结束，下面来认识「手」！';
        go=true;advance=setTimeout(()=>{if(go&&!destroyed&&!opts.hidden())next.click();},1800);return;
      }
      frame=requestAnimationFrame(animate);
    }
    start.onclick=()=>{
      if(destroyed||opts.hidden()||mode==='playing'||mode==='done')return;
      opts.start();
      const fresh=mode==='ready'; mode='playing';engine.start();
      start.hidden=true;next.hidden=!go;active(true);
      cue.textContent=fresh?'图案滑到圆圈时，点下方一样的图案。':'继续跟着节拍点图案。';
      animate();
    };
    next.onclick=()=>{if(go&&!destroyed){go=false;opts.next();}};
    buttons.forEach((b,i)=>b.onclick=()=>{
      if(destroyed||mode!=='playing'||opts.hidden())return;
      const result=engine.input(keys[i]);
      if(result.outcome==='hit'){
        get('score').textContent=result.score;cue.textContent='踩中节拍！＋100';
        pose=keys[i];stage.dataset.pose=pose;stage.innerHTML=HandArt.stage(pose);until=engine.state().time+.64;
        target.classList.remove('hit');void target.offsetWidth;target.classList.add('hit');
      }else if(result.outcome==='wrong'){
        cue.textContent='看看圆圈里的图案，再试一次。';
      }else if(result.outcome==='offbeat'){
        cue.textContent='等图案滑到圆圈再点哦。';
      }
    });
    return {
      pause(){
        if(mode!=='playing')return;
        engine.pause();mode='paused';cancelAnimationFrame(frame);frame=0;
        active(false);next.hidden=true;start.hidden=false;start.textContent='继续节奏挑战';
        cue.textContent='已暂停。点继续接着玩。';
      },
      destroy(){
        destroyed=true;cancelAnimationFrame(frame);clearTimeout(advance);
      }
    };
  }
  return {markup,attach};
})();
