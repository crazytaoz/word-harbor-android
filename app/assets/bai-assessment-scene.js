(function(){
 'use strict';
 var m=window.BaiAssessmentModel,a=window.BaiAssessmentArt;
 function mount(root,events){
  root.classList.add('bai-assessment-host');
  root.innerHTML='<div class="t60-world" aria-hidden="true"></div><div class="t60-content"></div><p class="t60-status" role="status"></p><button class="t60-back" type="button" aria-label="回到地图" data-go="leave60">‹</button>';
  var body=root.querySelector('.t60-content'),sceneArt=root.querySelector('.t60-world'),notice=root.querySelector('.t60-status');
  var run=null,step='',timer=0,last=0,request=0;
  function status(s){notice.textContent=s;}
  function stop(){events.stop();}
  function say(){
   if(events.hidden()||!run||run.state.stage!=='question')return;
   events.say(m.questions[run.state.index].voice);
  }
  function section(_world,next,seconds){step=next;timer=1000*(seconds||0);last=0;render(next);}
  function start(){stop();run=m.create();section('assessment','intro',1.45);}
  function render(step){
   if(step==='test-wipe'){
    var stars=['#ffaf92','#ffd67f','#f79bbe','#ffcb97','#ff9e7d'];
    body.innerHTML='<div class="t60-exit-stars" aria-hidden="true">'+Array.from({length:12},function(_,i){
     return '<i style="left:'+((i%5)*24-12)+'%;top:'+(Math.floor(i/5)*42-24)+'%;background:'+stars[(i*3)%stars.length]+'"></i>';}).join('')+'</div>';
    status('');return;
   }
   var s=run.state,i=s.index,result=step==='result',intro=step==='intro',question=step==='question',boarding=step==='board',ride=step==='ride';
   var n=Math.min(i,4),q=m.questions[n], html='';
   sceneArt.innerHTML=a.landscape();
   html+='<div class="t60-progress" role="status">'+(intro?'00':String('0'+Math.min(5,i+1)))+'/05</div>';
   html+='<div class="t60-belt '+(ride?'t60-moving':'')+'" aria-hidden="true">'+a.car('#f58744','c0')+a.car('#dc68a2','c1')+
    a.car(q.car,'c2 '+(boarding?'t60-open':''),boarding||ride?4-n:null)+a.car('#f3ca49','c3')+'</div>';
   if(!result){
    var remaining=5-n;
    if(ride)remaining--;
    for(var k=0;k<remaining;k++)html+='<div class="t60-passenger '+(boarding&&k===remaining-1?'t60-boarding':'')+
     '" data-passenger="'+k+'" style="left:'+(20+13*(n+k))+'%">'+a.passenger(k)+'</div>';
   }
   if(question){
    html+='<button type="button" data-go="hear60" class="t60-speaker" aria-label="再听题目"><svg viewBox="0 0 56 56" aria-hidden="true"><path d="M10 24q0-9 13-9l18-7v35l-18-8q-13 0-13-11" fill="#42c6a9"/><path d="M20 33l5 13h8l-4-12" fill="#328793"/><ellipse cx="41" cy="25" rx="8" ry="17" fill="#ffdf81"/><ellipse cx="42" cy="25" rx="4" ry="10" fill="#4aab99"/></svg></button>';
    html+='<div class="t60-choices">'+q.tiles.map(function(ch){return '<button type="button" data-go="guess60" data-answer="'+ch+'">'+ch+'</button>';}).join('')+'</div>';
   }
   if(result){
    html+='<div class="t60-scrim"></div><section class="t60-result" aria-label="测60结果"><div class="t60-balloons left"><i></i><i></i><i></i></div>'+
     '<div class="t60-balloons right"><i></i><i></i><i></i></div><div class="t60-ribbon-dog"><svg viewBox="0 0 100 130" aria-hidden="true"><path d="M22 33Q-4 36 4 77q14 6 22-24m49-19q28-12 22 33q-10 15-24-9" fill="#387dc4"/><ellipse cx="53" cy="51" rx="34" ry="33" fill="#60b6f1"/><path d="M47 24l10 0 4 37q16-10 23 10q-2 18-31 16Q24 82 24 68q6-15 19-9z" fill="#fffcf0"/><circle cx="35" cy="52" r="9" fill="#fff"/><circle cx="68" cy="52" r="9" fill="#fff"/><circle cx="37" cy="53" r="5" fill="#314b62"/><circle cx="67" cy="53" r="5" fill="#314b62"/><path d="M48 62q6-7 12 0l-6 7z" fill="#463543"/><path d="M47 74q8 11 16-1" stroke="#674653" stroke-width="3" fill="none"/><path d="M35 88h38l-9 24H46z" fill="#f58953"/><path d="M44 109h23v10H44m-6-28q-16 0-16 9m47-10q18 5 18 17" stroke="#69b7f5" stroke-width="6" fill="none"/></svg></div>'+
     '<h2>正确率： <strong>'+run.percent()+'%</strong></h2><ul>'+m.questions.map(function(x,j){return '<li><span>'+x.han+'</span><span class="t60-indicator '+(s.first[j]?'correct':'retry')+'" aria-label="'+(s.first[j]?'首次答对':'重选后答对')+'">'+(s.first[j]?'✓':'↻')+'</span></li>';}).join('')+
     '</ul><button type="button" data-go="continue60">继续学习</button><button type="button" data-go="retest60">再测一次</button></section>';
   }
   body.innerHTML=html;
   if(question){status('听一听，选字让小伙伴坐上缆车');say();}
   else status(intro?'五位小伙伴等着坐缆车':boarding?'车门开啦，小伙伴跳上去':ride?'缆车出发':result?'五题完成':'');
  }
  function action(go,answer){
   if(go==='retest60'){if(run.state.stage==='result')start();return;}
   if(go==='leave60'){events.leave();return;}
   if(go==='continue60'&&step==='result'){stop();section('assessment','test-wipe',.7);return;}
   if(go==='hear60'){say();return;}
   if(go==='guess60'&&run){
    var next=run.choose(answer);
    if(next==='retry')status('再听一次，重新选字');
    if(next==='board'){stop();section('assessment','board',1.19);}
   }
  }
  function advance(step){
   if(step==='test-wipe'){events.leave();return;}
   if(step==='intro'){run.ask();section('assessment','question');}
   if(step==='board'){run.ride();section('assessment','ride',.95);}
   if(step==='ride'){if(run.ask())section('assessment','question');else {events.record(run.state.first.filter(Boolean).length);section('assessment','result');}}
  }
  function click(e){var button=e.target.closest('button[data-go]');
   if(button&&root.contains(button)&&!events.hidden())action(button.dataset.go,button.dataset.answer);
  }
  function frame(now){
   if(!root.isConnected){dispose();return;}
   if(last&&!events.hidden()&&timer>0){timer-=Math.min(80,now-last);if(timer<=0)advance(step);}
   last=now;request=requestAnimationFrame(frame);
  }
  function dispose(){cancelAnimationFrame(request);root.removeEventListener('click',click);stop();}
  root.addEventListener('click',click);start();request=requestAnimationFrame(frame);
  return dispose;
 }
 window.BaiAssessmentUi=Object.freeze({mount:mount});
})();
