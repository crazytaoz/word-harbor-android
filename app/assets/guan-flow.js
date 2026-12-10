/* A local design for the three recognition controls, not inferred video hitboxes. */
(function(root,factory){
 'use strict';
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./zuo-cue-window.js'));else root.GuanFlow=factory(root.ZuoCueWindow);
})(this,function(CueWindow){
 'use strict';
 const target=(key,label,bounds)=>Object.freeze({key,label,bounds:Object.freeze(bounds)});
 // 960 × 420 SVG. The rectangles keep >44px at a 640 CSS-pixel-wide frame.
 // The door is under the separate side-window area; the light stays left of the panda.
 const carTargets=Object.freeze([
  target('door','关上车门',[438,238,142,73]),
  target('window','关上侧窗',[488,160,119,70]),
  target('light','关上车灯',[667,211,77,74])
 ]);
 function car(){
  let step=0;
  return Object.freeze({
   view:()=>Object.freeze({step,target:carTargets[step]||null,line:step>=carTargets.length}),
   choose(key){
    if(!carTargets[step]||carTargets[step].key!==key)return false;
    step++;return true;
   }
  });
 }
 const cues=Object.freeze({doors:'guan-castle-doors-guide',door:'guan-car-door-guide',
  window:'guan-car-window-guide',light:'guan-car-headlight-guide',quiz:'guan-han',writing:'guan-write-guide'});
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
   quiet(){
    if(!owner||owner==='quiz'||status!=='pending'&&status!=='playing')return false;
    playback.clear();status='idle';emit();return true;
   },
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
 return Object.freeze({carTargets,car,cues,createGuide});
});
