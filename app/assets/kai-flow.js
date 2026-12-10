/* Isolated Kai prototype contract. No route, storage, media construction or rewards. */
(function(root,factory){
 'use strict';
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./zuo-cue-window.js'));
 else root.KaiFlow=factory(root.ZuoCueWindow);
})(this,function(CueWindow){
 'use strict';
 const names=Object.freeze(['第一横','第二横','撇','右竖']);
 const row=(options,hit,prompt,word,toy,label)=>Object.freeze({
  options:Object.freeze(options),hit,prompt,word,toy,label
 });
 const questions=Object.freeze([
  row(['坐','多','站','开'],3,'听音选字','开','blue','蓝黄玩具'),
  row(['开','白','男','只'],0,'？心','开心','bear','浅棕玩具熊'),
  row(['打','男','鱼','开'],3,'？门','开门','yellow','黄色圆脸公仔')
 ]);
 const cues=Object.freeze({stone:'kai-stone-guide',board:'kai-board-guide',latch:'kai-latch-guide',quiz:'kai-han',writing:'kai-write-guide'});
 function doors(){
  let door=1,index=0,total=0,finished=false;
  return Object.freeze({
   view:()=>Object.freeze({door,index,total,finished}),
   accept(target,position,verified){
    if(finished||verified!==true||target!==door||position!==index||index>=names.length)return false;
    index++;total++;return true;
   },
   beginBoard(){
    if(finished||door!==1||index!==names.length)return false;
    door=2;index=0;return true;
   },
   finish(){
    if(finished||door!==2||index!==names.length)return false;
    finished=true;return true;
   }
  });
 }
 function createGuide({prepare,eligible,publish=()=>{}}={}){
  let owner=null,status='idle',heard=false,text=false;
  const view=()=>Object.freeze({owner,status,heard,text,canReplay:!!owner&&typeof prepare==='function',
    canChoose:owner==='quiz'&&(heard||text)});
  const emit=()=>publish(view());
  const playback=CueWindow.create({prepare,eligible,publish:s=>{
   status=s;if(owner==='quiz'&&s==='heard')heard=true;emit();
  }});
  function clear(){
   playback.clear();owner=null;status='idle';heard=false;text=false;emit();
  }
  function play(){
   if(!owner)return false;
   heard=false;text=false;status='idle';emit();playback.request(cues[owner]);return true;
  }
  return Object.freeze({
   view,
   enter(next){
    if(!Object.prototype.hasOwnProperty.call(cues,next)){clear();return false;}
    if(owner===next)return false;
    clear();owner=next;play();return true;
   },
   replay:play,
   help(){
    if(owner!=='quiz')return false;
    playback.clear();
    heard=false;text=!text;status='idle';emit();return true;
   },
   tick:playback.tick,
   pause:playback.interrupt,
   clear
  });
 }
 return Object.freeze({names,questions,cues,doors,createGuide});
});
