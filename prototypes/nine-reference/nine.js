'use strict';
(()=>{
 const root=document.getElementById('nine');
 let phase='learn',rot=NineTrack.initial(),know=0,round=0,correct=false,retry=false,ink=0,leave=false;
 const action=(tag,html,attrs='')=>'<button type="button" data-action="'+tag+'" '+attrs+'>'+html+'</button>';
 function render(){
  let stage='',cards='',ctl='',notice='';
  root.dataset.scene=phase;
  if(phase==='learn'){
   const solved=NineTrack.solved(rot);stage=NineArt.learn(rot,solved);
   notice=solved?'两辆赛车都到了！':'点方格旋转，把赛道拼成「九」。';
   if(solved)ctl=action('know','去认字');
   else stage+='<div class="nine-buttons">'+rot.map((k,i)=>action('turn','旋转路块 '+(i+1),'data-tile="'+i+'" data-rotation="'+k+'" class="nine-tile"')).join('')+'</div>';
  }else if(phase==='know'){
   stage=NineArt.know(know);notice='发现「九」字形的赛道。';
   cards='<div class="preview-card">'+NineData.words.slice(0,know).map(t=>'<span>'+t+'</span>').join('')+'</div>';
   ctl=know<4?action('reveal','点赛车'):action('read','看读关场景');
  }else if(phase==='read'){
   stage=NineArt.readBackdrop();notice='录像没有显示跟读词卡或后续玩法。';
   ctl=action('quiz','查看已确认的练习');
  }else if(phase==='quiz'){
   stage=NineArt.quiz(round,correct,leave);notice=leave?'拖拉机出发啦！':correct?'小动物坐上车啦！':retry?'再找找「九」。':'听一听，选出「九」。';
   const q=NineData.quiz[round];
   cards='<span class="preview-cue">'+(q.prompt==='♫'?'🔊':correct?q.prompt.replace('？','九'):q.prompt)+'</span>';
   if(leave)ctl=action('write','看写字');
   else if(correct)ctl=action('next','继续');
   else ctl=q.choices.split('').map(ch=>action('pick',ch,'data-char="'+ch+'"')).join('');
  }else{
   stage=NineArt.writing(ink);notice=ink===0?'第一笔：撇。':ink===1?'第二笔：横折弯钩。':'两笔写好了！';
   ctl=ink<2?action('trace','预览这一笔'):action('reset','再看样稿');
  }
  root.innerHTML=stage+cards+'<p class="preview-title">九 · '+{learn:'学',know:'认',read:'读',quiz:'练',write:'写'}[phase]+
    ' · 开发样稿</p><p role="status" class="preview-status">'+notice+'</p><div class="preview-controls">'+ctl+'</div>';
 }
 root.addEventListener('click',ev=>{
   const b=ev.target.closest('button');if(!b)return;
   const k=b.dataset.action,px=b.dataset.tile;
   if(k==='turn')rot=NineTrack.turn(rot,Number(px));
   if(k==='know'||k==='read'||k==='quiz'||k==='write')phase=k;
   if(k==='reveal')know=Math.min(4,know+1);
   if(k==='pick'){correct=b.dataset.char==='九';retry=!correct;}
   if(k==='next'){if(round===2)leave=true;else{round++;correct=false;}retry=false;}
   if(k==='trace')ink=Math.min(2,ink+1);
   if(k==='reset'){phase='learn';rot=NineTrack.initial();know=0;round=0;correct=false;retry=false;ink=0;leave=false;}
   render();
 });
 render();
})();
