/* Episode 18 data and interaction state. Source shows five holes, not touch thresholds. */
const BirdPlay=(()=>{
  'use strict';
  const steps=Object.freeze([
    {scene:0,side:1,x:476,y:270,worm:'yellow',companions:0},
    {scene:1,side:-1,x:568,y:249,worm:'green',companions:0},
    {scene:2,side:-1,x:570,y:329,worm:'blue',companions:0},
    {scene:2,side:-1,x:570,y:205,worm:'green',companions:0},
    {scene:3,side:1,x:493,y:276,worm:'green',companions:3}
  ].map(Object.freeze));
  // Complete one beat at a time. Animation must settle before another active move.
  function create(){
    let index=0, strikes=0, moved=false, phase='ready';
    const completed=[];
    function act(){
      if(phase==='ready'){
        strikes++;
        phase=strikes===2?'reveal':'peck';
        return {outcome:phase,index,strikes};
      }
      if(phase==='worm'){phase='catch';return {outcome:phase,index,strikes};}
      return {outcome:'ignored',index,strikes};
    }
    function settle(){
      if(phase==='peck'){phase='ready';return 'ready';}
      if(phase==='reveal'){phase='worm';return 'worm';}
      if(phase==='catch'){
        completed.push(index);strikes=0;index++;
        phase=index===steps.length?'done':'between';
        moved=phase==='between'&&steps[index].scene!==steps[index-1].scene;
        return phase;
      }
      if(phase==='between'){phase='ready';moved=false;return phase;}
      return phase;
    }
    function state(){
      const current=steps[Math.min(index,steps.length-1)];
      return {step:current,index,strikes,phase,moved,
        visibleHoles:completed.filter(i=>steps[i].scene===current.scene).map(i=>steps[i])};
    }
    return {act,settle,state};
  }
  return {create};
})();
if(typeof module==='object'&&module.exports)module.exports=BirdPlay;
