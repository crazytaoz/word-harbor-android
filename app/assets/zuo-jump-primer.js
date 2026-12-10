/* One optional, stationary practice jump before the actual Zuo route starts. */
(function(root,factory){
 'use strict';
 if(typeof module==='object'&&module.exports)module.exports=factory();else root.ZuoJumpPrimer=factory();
})(this,function(){
 'use strict';
 const fallback=new Set(['unavailable','interrupted','timeout']);
 function create({reduced=false,publish=()=>{}}={}){
  const duration=reduced?420:940;
  let phase='idle', reason='', elapsed=0;
  const view=()=>Object.freeze({phase,reason,reduced,
    fraction:phase==='practice-jump'?Math.min(1,elapsed/duration):0});
  function change(next,why){
   phase=next;reason=why;publish(view());return true;
  }
  return Object.freeze({
   view,
   open:()=>phase==='idle'&&change('waiting',''),
   signal(state){
    if(phase!=='waiting')return false;
    if(state==='heard')return change('heard','heard');
    return fallback.has(state)&&change('practice-ready',state);
   },
   begin(foreground){
    if(foreground!==true)return false;
    if(phase==='heard')return change('run','heard');
    if(phase==='waiting')return change('practice-ready','skipped');
    return false;
   },
   jump(foreground){
    if(foreground!==true||phase!=='practice-ready')return false;
    elapsed=0;return change('practice-jump',reason);
   },
   jumpWhileListening(foreground){
    if(foreground!==true||phase!=='waiting'&&phase!=='heard')return false;
    elapsed=0;return change('practice-jump','arrow');
   },
   replay(foreground){
    if(foreground!==true||phase!=='waiting'&&phase!=='heard')return false;
    return change('waiting','');
   },
   tick(ms,foreground){
    if(phase!=='practice-jump'||foreground!==true||!Number.isFinite(ms)||ms<=0)return false;
    elapsed+=ms;
    return elapsed>=duration&&change('run','landed');
   },
   close(){phase='closed';reason='';elapsed=0;}
  });
 }
 return Object.freeze({create});
});
