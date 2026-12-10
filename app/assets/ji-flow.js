/* Local island choreography, not a reconstruction of the original touch contract. */
(function(root,factory){
 'use strict';
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./zuo-cue-window.js'));else root.JiFlow=factory(root.ZuoCueWindow);
})(this,function(CueWindow){
 'use strict';
 const eggRise=54;
 const ledges=Object.freeze({
  low:Object.freeze({x:477,y:277,w:142,birdX:650,ground:320,need:1}),
  high:Object.freeze({x:446,y:169,w:181,birdX:650,ground:320,need:3})
 });
 function support(ledge){
  let count=0;
  const view=()=>Object.freeze({count,x:ledge.birdX,y:ledge.ground-count*eggRise,onTop:count===ledge.need});
  return Object.freeze({view,tap(){
   if(count===ledge.need)return null;
   count++;return view();
  }});
 }
 const cues=Object.freeze({low:'ji-egg-stack-guide',high:'ji-egg-stack-guide',
  rooster:'ji-rooster-guide',nest:'ji-nest-guide',quiz:'ji-han',writing:'ji-write-guide'});
 // Project touch surfaces inferred only as a usable design around filmed hand highlights.
 const bounds=Object.freeze({
  rooster:Object.freeze([570,190,173,126]),
  nest:Object.freeze([391,271,162,94])
 });
 function recognition(){
  let index=0;
  const targets=['rooster','nest'];
  return Object.freeze({
   view:()=>Object.freeze({index,target:targets[index]||null}),
   choose(target){
    if(index>=targets.length||targets[index]!==target)return false;
    index++;return true;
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
   enter(next,autoplay=true){
    if(!Object.prototype.hasOwnProperty.call(cues,next)){clear();return false;}
    if(owner===next)return false;
    clear();owner=next;if(autoplay)play();else emit();return true;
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
 return Object.freeze({eggRise,ledges,support,bounds,recognition,cues,createGuide});
});
