const Test65Course=(()=>{
 'use strict';
 const words=Test65Core.rows.map(row=>row.choices[row.answer]);
 const template=`<section class="wh-test65" data-phase="intro" aria-label="测65热狗车">${Test65TruckArt}
 <header class="t65-bar"><button type="button" id="t65-home">返回地图</button><b>测65 · 森林热狗车</b><span id="t65-count">00/05</span><button type="button" id="t65-mute"></button></header>
 <section class="t65-intro" id="t65-intro">
 <h1>测65</h1><p>点喇叭听题，每题选一个字。一共五题。</p><p id="t65-history"></p>
 <button type="button" id="t65-begin">开始答题</button></section>
 <div class="t65-quiz" id="t65-quiz" hidden>
 <div class="t65-cue"><button type="button" id="t65-listen">🔊 听题</button><span id="t65-status" aria-live="polite"></span></div>
 <div class="t65-options" id="t65-options" role="group" aria-label="选字"></div></div>
 <section class="t65-results" id="t65-results" aria-label="测65成绩" hidden>
 <h1>测65完成</h1><p id="t65-score"></p><ol id="t65-marks"></ol>
 <p id="t65-result-note"></p><button type="button" id="t65-continue">继续学习（返回地图）</button><button type="button" id="t65-retry">再测一次</button></section></section>`;
 function mount(host,{hidden,muted,changeMute,bindTap,previous,record,leave}){
  host.innerHTML=template;
  const root=host.firstElementChild, by=id=>root.querySelector('#t65-'+id), ns='http://www.w3.org/2000/svg';
  let active=true, session=null, shown=null, phase='intro', panes=0, marks=[], timer=null;
  const ledger=Test65Core.createLedger(previous);
  let persisted=null;
  function setPhase(next){phase=next;root.dataset.phase=next;}
  function visible(id,show){by(id).hidden=!show;}
  function clearTimer(){if(timer!==null)clearTimeout(timer);timer=null;}
  function later(fn,ms){clearTimer();timer=setTimeout(()=>{timer=null;if(active)fn();},ms);}
  for(let row=0;row<2;row++)for(let col=0;col<5;col++){
   const rect=document.createElementNS(ns,'rect');
   const x=230+71*col,y=191+57*row;
   Object.entries({x,y,width:48,height:36,rx:4,class:'t65-window'}).forEach(([k,v])=>rect.setAttribute(k,v));
   rect.dataset.row=row?'bottom':'top';rect.dataset.index=String(col);rect.dataset.lit='no';
   by('windows').appendChild(rect);
  }
  function showPanes(){
   by('windows').querySelectorAll('rect').forEach(rect=>{
    rect.dataset.lit=rect.dataset.row==='top'&&Number(rect.dataset.index)<panes?'yes':'no';
   });
  }
  function paintMute(){
   by('mute').textContent=muted()?'打开声音':'关闭声音';
   if(session)session.mute(muted());
  }
  function makeAudio(key,signal){
   const audio=new Audio('audio/'+key+'.mp3');
   audio.preload='auto';
   let ended=false, watch=null;
   const handlers={};
   for(const name of ['playing','ended','error','abort','emptied','seeking','volumechange','pause']){
    handlers[name]=e=>{
     if(ended||!e.isTrusted)return;
     // Pause/background and mute never count as heard; the view requires an explicit replay.
     if(hidden()||muted()){session.interrupt();}else signal(name);
     if(active)paintQuestion();
    };
    audio.addEventListener(name,handlers[name]);
   }
   return {
    get muted(){return audio.muted;},get volume(){return audio.volume;},
    get seeking(){return audio.seeking;},get paused(){return audio.paused;},get ended(){return audio.ended;},
    play(){
     watch=setTimeout(()=>{if(!ended){signal('error');if(active)paintQuestion();}},20000);
     const result=audio.play();
     if(!result||typeof result.then!=='function')return result;
     // Older WebViews can reject play() with no media event.
     return result.catch(()=>{if(!ended){signal('error');if(active)paintQuestion();}});
    },
    stop(){
     if(ended)return;
     ended=true;clearTimeout(watch);
     Object.keys(handlers).forEach(name=>audio.removeEventListener(name,handlers[name]));
     audio.pause();audio.removeAttribute('src');audio.load();
    }
   };
  }
  function paintHistory(){
   const attempted=ledger.describe();
   by('history').textContent=attempted?'上次 '+attempted.last+'/5，最佳 '+attempted.best+'/5。':'还没有实考成绩。';
  }
  function start(){
   if(session)session.dispose();
   session=ledger.start(makeAudio);
   if(!session)return;
   setPhase('question');shown=null;panes=0;marks=[];showPanes();persisted=null;
   by('truck').removeAttribute('class');
   visible('intro',false);visible('results',false);visible('quiz',true);
   paintMute();paintQuestion();
  }
  function paintQuestion(){
   if(phase!=='question'||!session)return;
   const view=session.view();if(!view)return;
   if(shown!==view.token){
    shown=view.token;by('options').textContent='';
    by('count').textContent='0'+view.number+'/05';
    view.choices.forEach((text,i)=>{
     const button=document.createElement('button');
     button.type='button';button.textContent=text;button.dataset.choice=String(i);
     by('options').appendChild(button);
    });
   }
   const statuses={starting:'正在打开配音…',playing:'正在播放，请听完。',heard:'请选择听到的字。',
    muted:'声音已关闭。打开声音后点听题。',unavailable:'配音暂不可用。可重听或返回。',
    interrupted:'声音已中断。请重新听题。'};
   by('status').textContent=statuses[view.status]||'请点喇叭听题。';
   by('listen').textContent=view.status==='heard'||view.status==='playing'?'🔊 再听一次':'🔊 听题';
   by('listen').disabled=muted()||hidden();
   by('options').querySelectorAll('button').forEach(b=>{b.disabled=!view.canChoose||hidden();});
  }
  function result(){
   setPhase('result');visible('results',true);
   const count=marks.filter(Boolean).length;
   by('score').textContent='本次正确率：'+count*20+'%';
   by('result-note').textContent=persisted?
    '上次 '+persisted.last+'/5，最佳 '+persisted.best+'/5。':'本次 '+count+'/5，成绩暂未能保存。';
   by('marks').textContent='';
   words.forEach((word,i)=>{
    const li=document.createElement('li'), mark=document.createElement('span');
    li.dataset.correct=marks[i]?'yes':'no';li.textContent=word;
    mark.textContent=marks[i]?'✓':'未选对';
    if(marks[i])mark.setAttribute('aria-label','正确');
    li.appendChild(mark);by('marks').appendChild(li);
   });
  }
  function depart(){
   setPhase('depart');visible('quiz',false);by('truck').setAttribute('class','t65-exit');
   later(result,800);
  }
  function activate(button){
   if(!active||button.disabled||hidden())return;
   const id=button.id;
   if(id==='t65-home'||(id==='t65-continue'&&phase==='result')){leave();return;}
   if(id==='t65-mute'){changeMute();paintMute();paintQuestion();return;}
   if((id==='t65-begin'&&phase==='intro')||(id==='t65-retry'&&phase==='result')){start();return;}
   const view=session&&session.view();
   if(phase!=='question'||!view)return;
   if(id==='t65-listen'){session.request(view.token);paintQuestion();return;}
   if(button.dataset.choice===undefined||!session.select(view.token,Number(button.dataset.choice)))return;
   marks.push(session.matched());setPhase('feedback');
   button.dataset.answer=session.matched()?'correct':'wrong';
   if(session.matched()){panes++;showPanes();}
   by('options').querySelectorAll('button').forEach(b=>{b.disabled=true;});
   by('listen').disabled=true;
   by('status').textContent=session.matched()?'选对了！':'这题未选对。';
   const receipt=session.receipt(), complete=receipt&&ledger.record(receipt);
   if(complete){
    const value=record(complete);
    if(Test65Core.validResult(value))persisted=value;
   }
   later(()=>{if(complete)depart();else{setPhase('question');paintQuestion();}},450);
  }
  // Existing drag/cancel handling, but grade only an actual trusted browser gesture.
  // Some Android WebViews do not emit a compatibility click after a native touch end.
  const buttonTarget=target=>target.closest&&target.closest('button:not(:disabled)');
  let trustedTouch=false;
  root.addEventListener('touchend',event=>{
   trustedTouch=event.isTrusted;
   setTimeout(()=>{trustedTouch=false;},0);
  },{capture:true,passive:true});
  bindTap(root,buttonTarget,button=>{if(trustedTouch)activate(button);});
  root.addEventListener('click',event=>{const button=buttonTarget(event.target);if(button&&event.isTrusted)activate(button);});
  paintMute();paintHistory();
  return {
   sync(){if(active&&session&&phase==='question'){if(hidden())session.interrupt();paintQuestion();}},
   dispose(){active=false;clearTimer();if(session)session.dispose();}
  };
 }
 return Object.freeze({mount});
})();
