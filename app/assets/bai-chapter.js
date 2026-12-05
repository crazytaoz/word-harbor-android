(function(){
 'use strict';
 function mount(root,stage,events){
 root.classList.add('bai-chapter-host');
 root.innerHTML='<div id="sceneArt" aria-hidden="true"></div><div id="scene-decor" aria-hidden="true"></div><div id="scene-content"></div><p id="scene-status" role="status"></p>';
 var el=function(id){return root.querySelector('#'+id);};
 var body=el('scene-content'),decor=el('scene-decor'),status=el('scene-status');
 var art=window.BaiSceneArt,fa=window.BaiFinalArt,fm=window.BaiFinalModel,final=fm.create(),s=null,last=0,ignoreCabbageClickUntil=0,request=0,stopped=false;
 var LINE='小白兔抱了一棵大白菜。';
 function escapeText(text){return text.replace(/[<>&]/g,function(a){return {'<':'&lt;','>':'&gt;','&':'&amp;'}[a];});}
 function clean(msg){status.textContent=msg;}
 function section(name,step,duration){
   s={name:name,step:step,elapsed:0,due:duration||0,paused:false,pointer:null,attempt:s?s.attempt:0};
   root.setAttribute('data-step',step);
   render();
   if(name==='know'){
     var voices={arrive:'bai-han',rabbit:'bai-rabbit',cabbage:'bai-cabbage',sentence:'bai-sentence'};
     if(voices[step])events.say(voices[step]);
   }
   if(name==='quiz'&&step==='question')events.say(cue());
 }
 function cue(){return ['bai-han','bai-cabbage','bai-rabbit'][final.state.round];}
 function starfield(){
   var items=[];for(var i=0;i<36;i++)items.push('<i class="bai-confetti" style="--left:'+((i*37)%101)+
     '%;--color:'+['#ffb38b','#f4accc','#ffd285','#fbc1b7','#cda7f5'][i%5]+
     ';--turn:'+(i*29%250)+'deg;--delay:'+(i%7*.045)+'s"></i>');
   return items.join('');
 }
 function prop(css,action,label,contents){return '<button type="button" class="bai-prop '+css+'" data-go="'+action+'" aria-label="'+label+'">'+contents+'</button>';}
 function hint(x,y){return '<i class="bai-pointer" style="left:'+x+'%;top:'+y+'%"></i>';}
 function recogn(){
   var phase=s.step, ready=phase!=='arrive', rabbit=phase==='rabbit'||phase==='cabbage'||phase==='sentence', cabbage=phase==='cabbage'||phase==='sentence';
   el('sceneArt').innerHTML=art.recognition();
   var parts=['<div class="bai-glyph '+(ready?'on-card':'')+'" id="white-glyph">白</div>'];
   if(phase==='arrive'||phase==='cabin'){
     parts.push(prop('bai-cabin '+(ready?'dock':''),'rabbit','打开飞行舱，请白兔出来',art.cabin()));
   }
   if(rabbit)parts.push('<div class="bai-words"><span>白兔</span>'+(cabbage?'<span>白菜</span>':'')+'</div>');
   if(rabbit)parts.push(prop('bai-rabbit '+(phase==='sentence'?'pull':''),'show-cabbage','点白兔，请它找白菜',art.rabbit()));
   if(cabbage){
     parts.push('<div class="bai-prop bai-cabbage past">'+art.cabbage()+'</div><div class="bai-prop bai-cabbage far">'+art.cabbage()+'</div>');
     parts.push(prop('bai-cabbage '+(phase==='sentence'?'carried':''),'pull-cabbage','帮白兔抱起白菜',art.cabbage()));
   }
   if(phase==='sentence'){
     parts.push('<p class="bai-example">'+escapeText(LINE)+'</p><button class="bai-spot" type="button" data-go="read">继续</button>');
     decor.innerHTML=starfield();
   }
   body.innerHTML=parts.join('');
   if(phase==='cabin'){decor.innerHTML=hint(77,42);clean('点点飞行舱，请白兔出来');}
   if(phase==='arrive'){clean('认识「白」');}
   if(phase==='rabbit'){decor.innerHTML=hint(75,63);clean('点点小白兔');}
   if(phase==='cabbage'){decor.innerHTML=hint(65,64);clean('帮小白兔抱起白菜');}
   if(phase==='sentence')clean('小白兔抱起了大白菜');
 }
 function quiz(){
   var q=final.state, prompt=fm.questions[q.round];
   el('sceneArt').innerHTML=fa.harbor(q.boarded,q.boarding,s.step==='onboard-party'||s.step==='onboard-wipe');
   if(!prompt||s.step==='onboard-party'||s.step==='onboard-wipe'){
     body.innerHTML='';if(s.step==='onboard-wipe')decor.innerHTML=starfield();
     clean('三个小伙伴都上船啦');return;
   }
   var label=prompt.label==='♫'?'<span class="bai-speaker" aria-hidden="true"></span>':
       '<span class="missing">'+(q.boarding?'白':'？')+'</span>'+prompt.label.slice(1);
   body.innerHTML='<button class="bai-quiz-cue" data-go="hear" type="button" aria-label="听题">'+label+'</button><div class="bai-answer-row">'+
     prompt.options.map(function(a){
       return '<button type="button" class="bai-answer" data-bai-answer="'+a+'" data-go="answer" '+(q.boarding?'disabled ':'')+
       'aria-current="'+String(q.boarding&&a==='白')+'">'+a+'</button>';}).join('')+'</div>';
   clean(q.boarding?'答对啦，小伙伴去登船':'选正确的字，帮小伙伴登船');
 }
 function drawPath(points){
   if(!points.length)return '';
   return points.map(function(q,j){return (j?'L':'M')+q[0].toFixed(2)+' '+q[1].toFixed(2);}).join('');
 }
 function write(){
   var stroke=final.state.stroke,finished=stroke===fm.paths.length;
   el('sceneArt').innerHTML=fa.pencilField(finished);
   var mark=finished?'':'<circle class="bai-trace-start" cx="'+fm.paths[stroke][0][0]+'" cy="'+fm.paths[stroke][0][1]+'" r="7"/>';
   body.innerHTML='<div class="bai-trace-board"><svg id="white-trace" viewBox="0 0 300 300" preserveAspectRatio="none" aria-label="白字五笔描红">'+
     '<path d="M150 0V300M0 150H300" stroke="#afa8cd" stroke-width="1" stroke-dasharray="5 6" fill="none"/>'+
     fm.paths.map(function(q,i){return '<path class="bai-trace-guide '+(i<stroke?'done':'')+'" data-stroke="'+i+'" d="'+drawPath(q)+'"/>';}).join('')+
     '<path class="bai-trace-drawn" id="white-drawn" d=""/>'+mark+'</svg></div>'+
     (finished?fa.mascots():'');
   if(finished){clean('「白」写好了！');if(s.step==='write-wipe')decor.innerHTML=starfield();}
   else clean('第 '+(stroke+1)+' / 5 笔 · '+fm.names[stroke]+'，从亮点开始');
 }
 function coords(board,e){var pt=board.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
   var matrix=board.getScreenCTM();if(!matrix)return null;var xy=pt.matrixTransform(matrix.inverse());return {x:xy.x,y:xy.y};}
 function render(){
   decor.innerHTML='';
   if(s.name==='know')recogn();
   else if(s.name==='quiz')quiz();
   else if(s.name==='write')write();
 }
 function finish(next){if(!stopped){dispose();events.done(next);}}
 function advance(){
   if(s.name==='know'&&s.step==='arrive')section('know','cabin');
   else if(s.name==='know'&&s.step==='sentence')finish('read');
   else if(s.name==='quiz'&&s.step==='boarding'){
     final.settled();
     if(final.state.boarded===fm.questions.length)section('quiz','onboard-party',2);
     else section('quiz','question');
   }else if(s.name==='quiz'&&s.step==='onboard-party')section('quiz','onboard-wipe',.8);
   else if(s.name==='quiz'&&s.step==='onboard-wipe')finish('write');
   else if(s.name==='write'&&s.step==='celebrate')section('write','write-wipe',.85);
   else if(s.name==='write'&&s.step==='write-wipe')finish('win');
 }
 function action(go,which){
   if(stopped||!s||events.hidden())return;
   if(go==='hear'&&s.name==='quiz'&&s.step==='question'){events.say(cue());return;}
   if(s.name==='know'){
     if(s.step==='cabin'&&go==='rabbit')section('know','rabbit');
     if(s.step==='rabbit'&&go==='show-cabbage')section('know','cabbage');
     if(s.step==='cabbage'&&go==='pull-cabbage')section('know','sentence',3.3);
     if(s.step==='sentence'&&go==='read')advance();
   }else if(s.name==='quiz'&&s.step==='question'&&go==='answer'){
     var result=final.answer(which);
     if(result==='retry')clean('再找一找，没有人上船');
     if(result==='board')section('quiz','boarding',.9);
   }
 }
 body.addEventListener('click',function(e){
   var node=e.target.closest('button[data-go]');
   if(!node)return;
   var go=node.getAttribute('data-go');
   if(go==='pull-cabbage'&&performance.now()<ignoreCabbageClickUntil)return;
   action(go,node.getAttribute('data-bai-answer'));
 });
 body.addEventListener('pointerdown',function(e){
   if(s&&s.name==='write'&&!events.hidden()&&s.step==='stroke'&&e.isPrimary&&e.button===0){
     var board=e.target.closest('#white-trace');
     if(!board)return;
     var xy=coords(board,e);
     if(xy&&final.begin(e.pointerId,xy.x,xy.y)){board.setPointerCapture(e.pointerId);e.preventDefault();}
     return;
   }
   if(!s||events.hidden()||s.step!=='cabbage'||!e.isPrimary||e.button!==0)return;
   var node=e.target.closest('[data-go="pull-cabbage"]');if(!node)return;
   s.pointer={id:e.pointerId,x:e.clientX,y:e.clientY,node:node,didMove:false};
   node.setPointerCapture(e.pointerId);
 });
 body.addEventListener('pointermove',function(e){
   if(s&&s.name==='write'&&final.state.trace&&!events.hidden()){
     var board=el('white-trace'),xy=coords(board,e);
     if(xy&&final.sample(e.pointerId,xy.x,xy.y))el('white-drawn').setAttribute('d',drawPath(final.state.trace.pts));
     return;
   }
   var a=s?s.pointer:null;if(!a||events.hidden()||a.id!==e.pointerId)return;
   var dx=e.clientX-a.x,dy=e.clientY-a.y;
   a.didMove=a.didMove||Math.abs(dx)+Math.abs(dy)>5;
   a.node.style.transform='translate('+Math.max(-80,Math.min(140,dx))+'px,'+Math.max(-70,Math.min(90,dy))+'px) rotate(12deg)';
   a.node.classList.add('held');
 });
 function pullUp(e,cancelled){
   if(s&&s.name==='write'&&final.state.trace&&final.state.trace.id===e.pointerId){
     var xy=coords(el('white-trace'),e);
     if(!xy){final.cancel();return;}
     if(final.end(e.pointerId,xy.x,xy.y,cancelled)){
       if(final.state.stroke>=fm.paths.length)section('write','celebrate',3.3);
       else render();
     }else{
       el('white-drawn').setAttribute('d','');
       if(!cancelled)clean('从亮点起笔，顺着灰线再试一次');
     }
     return;
   }
   var a=s?s.pointer:null;if(!a||a.id!==e.pointerId)return;
   s.pointer=null;a.node.style.transform='';a.node.classList.remove('held');
   if(a.didMove)ignoreCabbageClickUntil=performance.now()+320;
   if(!cancelled&&a.didMove&&e.clientX-a.x>Math.max(14,root.clientWidth*.036))action('pull-cabbage');
 }
 body.addEventListener('pointerup',function(e){pullUp(e,false);});
 body.addEventListener('pointercancel',function(e){pullUp(e,true);});

 body.addEventListener('lostpointercapture',function(e){pullUp(e,true);});
 function frame(now){
   if(stopped||!root.isConnected)return;
   var dt=last?Math.min(.08,(now-last)/1000):0;last=now;
   if(events.hidden()){
     if(final.state.trace){final.cancel();var ink=el('white-drawn');if(ink)ink.setAttribute('d','');}
     if(s.pointer){s.pointer.node.style.transform='';s.pointer.node.classList.remove('held');s.pointer=null;}
   }else if(s.due>0){
     s.elapsed+=dt;
     if(s.elapsed>=s.due-.0001){s.due=0;advance();}
   }
   if(!stopped)request=requestAnimationFrame(frame);
 }
 if(stage==='know')section('know','arrive',1.45);
 else if(stage==='quiz')section('quiz','question');
 else if(stage==='write')section('write','stroke');
 else throw new Error('Unsupported White scene');
 request=requestAnimationFrame(frame);
 function dispose(){stopped=true;cancelAnimationFrame(request);final.cancel();}
 return dispose;
 }
 window.BaiChapter=Object.freeze({mount:mount});
})();
