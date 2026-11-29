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
  function mount(root,opts){
    const model=create();
    let stopped=false,timer=0;
    const delays={peck:400,reveal:670,catch:650,between:640};
    const guidance={ready:'点树干上的亮圈，看啄木鸟能找到什么。',peck:'笃！再仔细看看。',reveal:'树洞里有什么动静？',
      worm:'虫子探头了，点它一下。',catch:'找到啦！',between:'飞去看看下一个树洞。',done:'虫子都找到了，来认识「鸟」吧！'};
    function render(){
      const s=model.state(),target=s.step;
      const interactive=s.phase==='ready'||s.phase==='worm';
      const label=s.phase==='worm'?'点探出头的小虫':'点亮圈请啄木鸟啄树';
      root.innerHTML=BirdArt.forest(s)+
        (interactive?'<button class="bird-target" style="left:'+target.x/10+'%;top:'+target.y/5+'%;" type="button" aria-label="'+label+'"></button>':'')+
        '<p class="bird-guide" role="status">'+guidance[s.phase]+'</p>'+
        '<span class="bird-count" aria-label="找虫进度">'+s.index+' / 5</span>';
      const tap=root.querySelector('.bird-target');
      if(tap)tap.onclick=()=>{
        if(stopped||opts.hidden())return;
        const outcome=model.act().outcome;
        if(outcome!=='ignored'){opts.effect(outcome);render();advance(outcome);}
      };
    }
    function advance(phase){
      clearTimeout(timer);
      timer=setTimeout(()=>{
        if(stopped)return;
        if(opts.hidden()){advance(phase);return;}
        const result=model.settle();render();
        if(result==='between')advance(result);
        else if(result==='done'){opts.celebrate();finish();}
      },delays[phase]||650);
    }
    function finish(){timer=setTimeout(()=>{if(stopped)return;if(opts.hidden())finish();else opts.next();},950);}
    render();
    return ()=>{stopped=true;clearTimeout(timer);};
  }
  return {create,mount};
})();
if(typeof module==='object'&&module.exports)module.exports=BirdPlay;
