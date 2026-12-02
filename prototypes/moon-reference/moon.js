'use strict';
(()=>{
 const root=document.getElementById('moon');
 let route=MoonRoute.initial(),scene='learn',known=0,round=0,hit=false,message='',x=null,ignoreClick=false;
 function btn(label,action,attrs=''){return '<button type="button" data-action="'+action+'" '+attrs+'>'+label+'</button>';}
 function stageStatus(){
  if(scene==='learn')return route.finished?'星星送到啦！':'触碰或向左滑动月亮，沿太空轨道前进。';
  if(scene==='know')return known===4?'月亮就像一条小船。':'点一下，看月亮的样子。';
  if(scene==='read')return '录像略过跟读操作，当前只复原镜子舞台。';
  if(scene==='quiz')return message||(hit?'机器人出来啦！':'听一听，选出「月」。');
  return '写字画面：撇、横折钩、横、横。';
 }
 function render(){
  root.dataset.scene=scene;
  let visuals='',control='',cards='';
  if(scene==='learn'){
   const [px,py]=MoonRoute.path[route.step];visuals=MoonArt.rail(route);
   control=route.finished?btn('去认字','know'):'';
   if(!route.finished)visuals+=btn('移动月亮','move','class="moon-hit" style="left:'+px/10+'%;top:'+py/5.62+'%" aria-label="移动月亮"');
  }else if(scene==='know'){
   visuals=MoonArt.know(known);cards='<div class="preview-card">'+MoonRoute.know.slice(0,known).map(w=>'<span>'+w+'</span>').join('')+'</div>';
   control=known===4?btn('看镜子舞台','read'):btn('点月亮','show');
  }else if(scene==='read'){
   visuals=MoonArt.mirrors();control=btn('查看已确认的练习','quiz');
  }else if(scene==='quiz'){
   visuals=MoonStation.render(round,hit,false);
   const q=MoonRoute.quiz[round];
   cards='<span class="preview-cue">'+(q.prompt==='♫'?'🔊':hit?q.prompt.replace('？','月'):q.prompt)+'</span>';
   control=hit?btn('继续','next'):q.choices.split('').map(ch=>btn(ch,'answer','data-char="'+ch+'"')).join('');
  }else{visuals=MoonArt.writing(true,true);control=btn('返回样稿开头','reset');}
  root.innerHTML=visuals+'<p class="preview-title">月 · '+{learn:'学',know:'认',read:'读',quiz:'练',write:'写'}[scene]+' · 开发样稿</p>'+cards+
    '<p role="status" class="preview-status">'+stageStatus()+'</p><div class="preview-controls">'+control+'</div>';
 }
 function move(){route=MoonRoute.advance(route);render();}
 root.addEventListener('pointerdown',ev=>{
   const target=ev.target.closest('[data-action=move]');
   if(!target||!ev.isPrimary)return;
   x=ev.clientX;
   if(typeof root.setPointerCapture==='function')root.setPointerCapture(ev.pointerId);
 });
 root.addEventListener('pointerup',ev=>{
   if(x===null||!ev.isPrimary)return;
   const delta=x-ev.clientX;x=null;
   ignoreClick=true;setTimeout(()=>{ignoreClick=false;},120);
   if(delta>25||Math.abs(delta)<12)move();
 });
 root.addEventListener('pointercancel',()=>{x=null;});
 root.addEventListener('click',ev=>{
   const b=ev.target.closest('button');if(!b)return;
   const k=b.dataset.action;
   if(k==='move'){if(!ignoreClick)move();return;}
   if(k==='show')known=Math.min(4,known+1);
   if(k==='know'||k==='read'||k==='quiz')scene=k;
   if(k==='answer'){hit=b.dataset.char==='月';message=hit?'':'再看一下字卡。';}
   if(k==='next'){if(round===2)scene='write';else round++;hit=false;message='';}
   if(k==='reset'){scene='learn';route=MoonRoute.initial();known=0;round=0;hit=false;message='';}
   render();
 });
 render();
})();
