'use strict';
// Verified content only; keep Moon out of the playable list until its read scene
// has evidence beyond the four blank mirrors or the user requests an adaptation.
const MoonRoute=(()=>{
  // Positions/timing are responsive control tuning. This is not a claim that
  // the source awards a fixed number of taps or requires this pull distance.
  const path=Object.freeze([[821,392],[740,311],[650,241],[544,195],[435,200],[331,229],[222,302],[135,381],[102,286]].map(Object.freeze));
  const switches=Object.freeze([3,5,7]);
  const initial=()=>({step:0,turn:0,finished:false});
  function advance(s){
    if(s.finished)return s;
    const step=s.step+1,finished=step===path.length-1;
    return {step,finished,turn:switches.includes(step)?s.turn+1:s.turn};
  }
  const know=Object.freeze(['月','月光','月亮','月亮就像一条小船。']);
  const quiz=Object.freeze([
    Object.freeze({prompt:'♫',choices:'田口火月',answer:3,reward:'red-helmet'}),
    Object.freeze({prompt:'？亮',choices:'口云月风',answer:2,reward:'green-square'}),
    Object.freeze({prompt:'？光',choices:'田雨月风',answer:2,reward:'pink-bow'})
  ]);
  const strokes=Object.freeze([
    [[126,71],[127,132],[119,180],[105,224],[78,260]],
    [[126,72],[172,68],[218,63],[228,68],[229,108],[229,178],[228,244],[224,261],[203,249]],
    [[126,123],[147,122],[171,120],[196,117]],
    [[121,173],[147,171],[170,169],[198,165]]
  ].map(row=>Object.freeze(row.map(Object.freeze))));
  return {path,switches,initial,advance,know,quiz,strokes};
})();
