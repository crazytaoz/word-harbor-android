(function(root,factory){
 'use strict';
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./test70-contract.js'));
 else root.Test70Course=factory(root.Test70Core);
})(typeof window==='undefined'?null:window,function(Core){
 'use strict';
 const colors=['teal','lime','lime','lime','pink'];
 const guideKey='assessment-listen-guide';
 function mount(root,{transport,guideTransport,visible=()=>true,clock={setTimeout:(fn,ms)=>setTimeout(fn,ms),clearTimeout:id=>clearTimeout(id)},book,manualMarked=false,initialMuted=false,changeMute,leave}={}){
  const doc=root.ownerDocument;
  if(!book)throw Error('Missing Test70 ledger');
  let phase='intro',session=null,shown=null,buttons=[],marks=[],press=null,
   live=true,timer=null,muted=initialMuted===true,touchBlockUntil=0,usedTouch=false;
  let status,listen,muteButton,options,count,history,lastControlTouch=null;
  let guide=null,invited=false,touchEpoch=0,speakerRequiresSeparateInput=false;
  const make=(tag,text='',name='')=>{
   const n=doc.createElement(tag);n.textContent=text;
   if(name)n.className=name;
   return n;
  };
  function button(text,fn,name=''){
   const n=make('button',text,name);n.type='button';
   const nativePointers=!!(doc.defaultView&&doc.defaultView.PointerEvent);
   let held=null;
   const allowed=e=>live&&!n.disabled&&!n.hidden&&n.isConnected!==false&&visible()&&e.isTrusted===true;
   const fromTouch=e=>e.pointerType==='touch'||!!(e.sourceCapabilities&&e.sourceCapabilities.firesTouchEvents);
   const moves=(x,y)=>!inside(n,x,y)||Math.hypot(x-held.x,y-held.y)>18;
   function arm(e,kind,id,x,y){
    held=allowed(e)&&(kind==='key'||inside(n,x,y))?{kind,id,x,y,epoch:touchEpoch}:null;
   }
   function release(e,kind,id,x,y){
    if(!held||held.kind!==kind||held.id!==id)return;
    const valid=held.epoch===touchEpoch&&allowed(e)&&(kind==='key'||!moves(x,y));
    held=null;if(!valid)return;
    // Remove the browser's compatibility click before a synchronous pane replacement.
    if(e.cancelable)e.preventDefault();
    if(kind==='touch')lastControlTouch={at:Date.now(),x,y};
    fn(kind);
   }
   n.addEventListener('touchstart',e=>{
    if(e.isTrusted!==true)return;
    usedTouch=true;
    const t=e.touches.length===1&&e.changedTouches[0];
    if(t)arm(e,'touch',t.identifier,t.clientX,t.clientY);else held=null;
   },{passive:true});
   n.addEventListener('touchmove',e=>{
    const t=held&&held.kind==='touch'&&Array.from(e.changedTouches).find(a=>a.identifier===held.id);
    if(e.touches.length!==1||t&&moves(t.clientX,t.clientY))held=null;
   },{passive:true});
   n.addEventListener('touchcancel',()=>{held=null;});
   n.addEventListener('touchend',e=>{
    if(e.touches.length!==0){held=null;return;}
    const t=held&&held.kind==='touch'&&Array.from(e.changedTouches).find(a=>a.identifier===held.id);
    if(t)release(e,'touch',t.identifier,t.clientX,t.clientY);
   },{passive:false});
   // Real mouse/pen input is handled on its own original DOWN/UP. The synthetic
   // MouseEvent sequence after touch never contains a new mouse/pen PointerEvent.
   const validPointer=e=>e.isPrimary===true&&e.button===0&&(e.pointerType==='mouse'||e.pointerType==='pen')&&!fromTouch(e);
   n.addEventListener('pointerdown',e=>{if(validPointer(e))arm(e,'pointer',e.pointerId,e.clientX,e.clientY);});
   n.addEventListener('pointermove',e=>{if(held&&held.kind==='pointer'&&e.pointerId===held.id&&moves(e.clientX,e.clientY))held=null;});
   n.addEventListener('pointerup',e=>{if(validPointer(e))release(e,'pointer',e.pointerId,e.clientX,e.clientY);});
   n.addEventListener('pointercancel',()=>{if(held&&held.kind==='pointer')held=null;});
   const legacyMouse=e=>!nativePointers&&!fromTouch(e)&&(!usedTouch||e.sourceCapabilities&&e.sourceCapabilities.firesTouchEvents===false);
   n.addEventListener('mousedown',e=>{if(e.button===0&&legacyMouse(e))arm(e,'mouse',0,e.clientX,e.clientY);});
   n.addEventListener('mousemove',e=>{if(held&&held.kind==='mouse'&&moves(e.clientX,e.clientY))held=null;});
   n.addEventListener('mouseup',e=>{if(e.button===0&&legacyMouse(e))release(e,'mouse',0,e.clientX,e.clientY);});
   n.addEventListener('mouseleave',()=>{if(held&&(held.kind==='mouse'||held.kind==='pointer'))held=null;});
   const key=e=>e.key==='Enter'||e.key===' ';
   n.addEventListener('keydown',e=>{
    if(!key(e)||!allowed(e))return;
    e.preventDefault();if(!e.repeat)arm(e,'key',e.key);
   });
   n.addEventListener('keyup',e=>{if(key(e))release(e,'key',e.key);});
   n.addEventListener('blur',()=>{if(held&&held.kind==='key')held=null;});
   n.addEventListener('click',e=>{
    // Only the conventional coordinate-free accessible activation is a raw
    // click. A delayed touch click with no source metadata cannot start a word.
    if(!allowed(e)||fromTouch(e)||e.detail!==0||e.clientX!==0||e.clientY!==0)return;
    if(lastControlTouch&&Date.now()-lastControlTouch.at<850)return;
    // If a physical touch opened this pane, the first speaker needs its own
    // original input; even a zero-detail, coordinate-free delayed click is
    // indistinguishable from a retargeted activation in that single case.
    if(name==='listen'&&speakerRequiresSeparateInput&&!invited)return;
    fn('access');
   });
   return n;
  }
  function cancel(){
   if(press&&session)session.cancel(press.permit);
   press=null;
  }
  function clear(){
   if(timer!==null)clock.clearTimeout(timer);
   timer=null;
  }
  function setPhase(next){
   touchEpoch++;clear();cancel();stopGuide();phase=next;root.dataset.phase=next;
  }
  function stopGuide(){
   const old=guide;guide=null; // Invalidate before stop and any synchronous media event.
   if(old&&old.media){try{old.media.stop();}catch(_){}}
  }
  function offerGuide(){
   // The control must already be bound, appended and enabled. No cue fallback/key lookup.
   if(typeof guideTransport!=='function'||listen.disabled||!visible()||invited)return;
   const owner={media:null};guide=owner;
   function fail(){if(guide===owner)stopGuide();}
   try{
    owner.media=guideTransport(guideKey,e=>{
     if(guide!==owner||e.isTrusted!==true)return;
     if(!visible()||muted||['ended','error','abort','emptied','seeking','pause','ratechange'].includes(e.type))fail();
    });
    if(!owner.media){fail();return;}
    const result=owner.media.play();
    if(result&&typeof result.catch==='function')result.catch(fail);
   }catch(_){fail();}
  }
  function historyText(){
   const real=book.describe();
   return real?'上次 '+real.last+'/5，最佳 '+real.best+'/5。':'还没有实考成绩。';
  }
  function header(){
   const bar=make('header');history=make('p',historyText(),'history');
   bar.append(make('h1','测70 · 书桌听音'),history);
   if(manualMarked)bar.append(make('p','已手动标记（不计分）','manual'));
   return bar;
  }
  function intro(){
   if(session)session.dispose();
   session=null;shown=null;setPhase('intro');root.textContent='';root.dataset.color='teal';
   root.append(header(),make('p','点喇叭听完，再选你听到的字。','instruction'),
    button('▶ 开始答题',start,'begin'),button('返回地图',leave,'back'));
  }
  function start(entryKind){
   speakerRequiresSeparateInput=entryKind==='touch';
   if(session)session.dispose();
   session=book.start({transport:routeAudio,visible});
   if(!session)return;
   setPhase('question');session.mute(muted);
   shown=null;marks=[];invited=false;root.textContent='';
   count=make('p','','count');
   status=make('p','','status');
   status.setAttribute('aria-live','polite');
   listen=button('🔊 听题',()=>{
    if(phase!=='question')return;
    const view=session.view();if(!view)return;
    invited=true;stopGuide();cancel();session.request(view.token,true);paint();
   },'listen');
   muteButton=button('',()=>{
    if(phase!=='question')return;
    stopGuide();cancel();muted=!muted;if(changeMute)changeMute(muted);session.mute(muted);paint();
   },'mute');
   options=make('div','','tiles');
   options.setAttribute('role','group');options.setAttribute('aria-label','选字');
   root.append(header(),count,listen,muteButton,status,options,button('取消作答，返回地图',leave,'back'));
   paint();offerGuide();
  }
  function down(e,node,v,i,kind,id,x,y){
   if(!live||e.isTrusted!==true||phase!=='question'||!visible()||node.disabled)return;
   cancel();
   const permit=session.beginAnswer(v.token,true);
   if(permit)press={permit,node,token:v.token,i,kind,id,x,y};
  }
  function inside(node,x,y){
   const r=node.getBoundingClientRect();
   return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;
  }
  function drift(kind,id,x,y){
   if(!press||press.kind!==kind||press.id!==id)return;
   if(!inside(press.node,x,y)||Math.hypot(x-press.x,y-press.y)>18)cancel();
  }
  function up(e,node,kind,id,x,y){
   const p=press;
   if(!p||p.node!==node||p.kind!==kind||p.id!==id)return;
   if(kind!=='key')drift(kind,id,x,y);
   if(!press||e.isTrusted!==true||!visible()||phase!=='question'){cancel();return;}
   press=null;
   if(!session.choose(p.token,p.permit,p.i,true))return;
   const right=p.i===Core.rows[marks.length].answer;
   marks.push(right);
   setPhase('feedback');buttons.forEach(b=>{b.disabled=true;});
   listen.disabled=true;muteButton.disabled=true;
   node.dataset.answer=right?'correct':'wrong';
   status.textContent=right?'选对了。':'这题未选对。';
   const receipt=session.receipt();
   timer=clock.setTimeout(()=>{
    timer=null;if(!live)return;
    if(receipt)result(receipt);
    else{setPhase('question');paint();}
   },450);
  }
  function choice(text,view,i){
   const n=make('button',text,'tile');n.type='button';
   // With touch hardware rely on the original trusted gesture, never its synthetic click.
   n.addEventListener('touchstart',e=>{
    if(e.isTrusted!==true)return;
    touchBlockUntil=Date.now()+800;
    if(e.touches.length!==1){cancel();return;}
    const a=e.changedTouches[0];if(a)down(e,n,view,i,'touch',a.identifier,a.clientX,a.clientY);
   },{passive:true});
   n.addEventListener('touchmove',e=>{
    if(e.isTrusted!==true)return;
    if(e.touches.length!==1){cancel();return;}
    Array.from(e.changedTouches).forEach(a=>drift('touch',a.identifier,a.clientX,a.clientY));
   },{passive:true});
   n.addEventListener('touchend',e=>{
    if(e.isTrusted===true){
     touchBlockUntil=Date.now()+800;
     if(press&&press.node===n&&e.cancelable)e.preventDefault();
    }
    Array.from(e.changedTouches).forEach(a=>up(e,n,'touch',a.identifier,a.clientX,a.clientY));
   },{passive:false});
   n.addEventListener('touchcancel',()=>{if(press&&press.node===n)cancel();});
   n.addEventListener('mousedown',e=>{if(Date.now()>touchBlockUntil&&!(e.sourceCapabilities&&e.sourceCapabilities.firesTouchEvents)&&e.button===0)down(e,n,view,i,'mouse',0,e.clientX,e.clientY);});
   n.addEventListener('mousemove',e=>drift('mouse',0,e.clientX,e.clientY));
   n.addEventListener('mouseleave',()=>{if(press&&press.kind==='mouse')cancel();});
   n.addEventListener('mouseup',e=>{if(e.button===0)up(e,n,'mouse',0,e.clientX,e.clientY);});
   n.addEventListener('keydown',e=>{
    if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();down(e,n,view,i,'key',e.key);}
   });
   n.addEventListener('keyup',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();up(e,n,'key',e.key);}
   });
   n.addEventListener('blur',()=>{if(press&&press.node===n&&press.kind==='key')cancel();});
   return n;
  }
  function paint(){
    if(!live||phase!=='question')return;
    const v=session.view();if(!v)return;
    if(shown!==v.token){
     shown=v.token;options.textContent='';
     buttons=v.choices.map((word,i)=>choice(word,v,i));
     options.append(...buttons);
    }
    root.dataset.color=colors[v.number-1];count.textContent='0'+v.number+'/05';
    buttons.forEach(b=>{b.disabled=!v.canChoose;});
    const messages={starting:'正在打开声音…',playing:'正在播放，请听完。',heard:'请选择听到的字。',
     muted:'声音已关闭。打开后再点喇叭。',unavailable:'声音暂不可用，可重听或结束作答。',interrupted:'播放中断，请再听一次。'};
    status.textContent=messages[v.status]||'请点喇叭听题。';
    listen.disabled=muted||!visible();
    listen.textContent='';
    const speaker=make('span','🔊','sound-icon');
    speaker.setAttribute('aria-hidden','true');listen.append(speaker);
    const label=v.status==='heard'||v.status==='playing'?'再听一次':'听题';
    listen.setAttribute('aria-label',label);
    listen.append(make('span',label,'sound-label'));
    if(v.number===1&&!invited&&!listen.disabled){
     const hand=make('span','👆','listen-hand');hand.setAttribute('aria-hidden','true');listen.append(hand);
     listen.dataset.invite='yes';
    }else delete listen.dataset.invite;
    muteButton.disabled=!visible();muteButton.textContent=muted?'打开声音':'关闭声音';
  }
  function result(receipt){
   setPhase('result');root.dataset.color='result';root.textContent='';
   const list=make('ol','','results'),correct=marks.filter(Boolean).length;
   Core.rows.forEach((r,i)=>{
    const item=make('li',r.choices[r.answer]+(marks[i]?' ✓':' 未选对'));
    item.dataset.right=marks[i]?'yes':'no';list.append(item);
   });
   const note=make('p','点完成才会保存本次成绩。','save-status');
   note.setAttribute('aria-live','polite');
   const finish=button('完成并保存成绩',()=>{
    if(phase!=='result'||session.receipt()!==receipt)return;
    const saved=book.record(receipt);
    if(!saved){note.textContent='没能保存成绩，可再试。';return;}
    history.textContent=historyText();note.textContent='本次成绩已保存。';
    retry.textContent='再测一次';exit.textContent='返回地图';
    finish.hidden=true;
   },'finish');
   const retry=button('不保存，再测一次',start,'retry');
   const exit=button('不保存，返回地图',leave,'back');
   root.append(header(),make('p','本次正确率：'+correct*20+'%','summary'),list,note,finish,retry,exit);
  }
  const sync=()=>{
   if(!visible())touchEpoch++;
   if(session&&phase==='question'){
    if(!visible()){stopGuide();cancel();session.interrupt();}
    paint();
   }
  };
  const interrupt=()=>{
   touchEpoch++;
   if(session&&phase==='question'){stopGuide();cancel();session.interrupt();paint();}
  };
  function routeAudio(key,signal){
   const t=typeof transport==='function'&&transport(key,e=>{signal(e);paint();});
   if(!t)return null;
   return {get muted(){return t.muted;},get volume(){return t.volume;},get seeking(){return t.seeking;},
    get paused(){return t.paused;},get ended(){return t.ended;},get playbackRate(){return t.playbackRate;},
    stop:()=>t.stop(),
    play(){
     try{
      const p=t.play();
      if(p&&typeof p.catch==='function')return p.catch(error=>{clock.setTimeout(paint,0);throw error;});
      return p;
     }catch(error){clock.setTimeout(paint,0);throw error;}
    }};
  }
  // The model receives only this wrapped transport so actual media updates the current UI;
  // app storage/navigation stay behind explicit host callbacks.
  function rejectMulti(e){if(e.isTrusted===true&&e.touches.length!==1){touchEpoch++;cancel();}}
  root.addEventListener('touchstart',rejectMulti,true);
  intro();
  return Object.freeze({sync,interrupt,close:()=>{
   if(!live)return;
   live=false;root.removeEventListener('touchstart',rejectMulti,true);clear();stopGuide();cancel();if(session)session.dispose();
   session=null;root.textContent='';delete root.dataset.phase;delete root.dataset.color;
  }});
 }
 return Object.freeze({mount,colors:Object.freeze(colors)});
});
