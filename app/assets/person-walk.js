/* EP11 feedback follows the observed journey; the step counts are game tuning. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.PersonWalk=factory();
})(typeof self==='object'?self:this,function(){
  'use strict';
  const sections=Object.freeze([
    Object.freeze({id:'road',steps:4}),
    Object.freeze({id:'pond',steps:4}),
    Object.freeze({id:'ice',steps:4}),
    Object.freeze({id:'peel',steps:4}),
    Object.freeze({id:'flags',steps:3})
  ]);
  const total=sections.reduce((n,part)=>n+part.steps,0);
  function fresh(){return {index:0,foot:'right',recovery:null,ended:false};}
  function sectionAt(index){
    for(let i=0;i<sections.length;i++){
      const part=sections[i];
      if(index<part.steps)return {id:part.id,step:index,length:part.steps};
      index-=part.steps;
    }
    const last=sections[sections.length-1];
    return {id:last.id,step:last.steps,length:last.steps};
  }
  function step(state,foot){
    if(state.ended||(foot!=='left'&&foot!=='right'))return {state,event:'ignored'};
    if(foot!==state.foot)return {state,event:'hint'};
    if(state.recovery)return {state:{index:state.index,foot:state.foot,recovery:null,ended:false},event:'stand'};
    const part=sectionAt(state.index), index=state.index+1;
    const recovery=(part.id==='ice'||part.id==='peel')&&part.step===1?part.id:null;
    const next={index,foot:foot==='left'?'right':'left',recovery,ended:index===total};
    return {state:next,event:next.ended?'finish':recovery?'slip':part.id==='pond'?'splash':'walk'};
  }
  return {fresh,step,sectionAt,total};
});
