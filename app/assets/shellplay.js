/* The order in the video is an observed path, not a rule. All six shells hide
 * and briefly peek; each uniquely found shell remains visible on the stage. */
const ShellHide=(()=>{
 'use strict';
 const shells=Object.freeze([
  {id:'pink-heart',x:847,y:162,sx:743,sy:367,palette:'#e790ad',heart:true,offset:80},
  {id:'red',x:865,y:383,sx:692,sy:285,palette:'#dd7b7d',heart:false,offset:510},
  {id:'green',x:153,y:349,sx:297,sy:356,palette:'#8ab999',heart:false,offset:990},
  {id:'violet',x:812,y:422,sx:362,sy:296,palette:'#bd81bf',heart:false,offset:1280},
  {id:'yellow-heart',x:767,y:126,sx:432,sy:366,palette:'#e7ce83',heart:true,offset:1670},
  {id:'blue',x:882,y:258,sx:573,sy:367,palette:'#8bbdd4',heart:false,offset:1900}
 ].map(Object.freeze));
 const initial=()=>({phase:'search',collected:[],elapsed:0,newest:null});
 const visible=(id,s)=>shells.find(o=>o.id===id)&&s.phase==='search'&&!s.collected.includes(id);
 const choose=(s,id)=>{
   if(!visible(id,s))return s;
   const collected=s.collected.concat(id);
   return {...s,collected,newest:id,phase:collected.length===shells.length?'dance':'search',elapsed:0};
 };
 const tick=(s,dt)=>{
   if(s.phase==='search'||s.phase==='done'||!Number.isFinite(dt)||dt<=0)return s;
   const elapsed=s.elapsed+Math.min(dt,85);
   if(s.phase==='dance'&&elapsed>=4400)return {...s,phase:'reward',elapsed:0};
   if(s.phase==='reward'&&elapsed>=1100)return {...s,phase:'done',elapsed:0};
   return {...s,elapsed};
 };
 function mount(root,o){
  let s=initial(),alive=true,raf=0,last=0,key='';
  function draw(){
   const k=[s.phase,s.collected.join(',')].join(':');
   if(k!==key){key=k;root.dataset.shellPhase=s.phase;root.dataset.shellFound=s.collected.length;root.innerHTML=o.art(s,shells);}
  }
  function frame(t){
   if(!alive)return;
   if(last&&!o.hidden())s=tick(s,t-last);
   last=t;if(s.phase==='done'){alive=false;o.next();return;}
   draw();raf=requestAnimationFrame(frame);
  }
  const click=e=>{
   const b=e.target.closest('[data-shell-pick]');
   if(!b||b.disabled||o.hidden())return;
   const n=choose(s,b.dataset.shellPick);
   if(n!==s){s=n;o.found();draw();}
  };
  root.addEventListener('click',click);draw();raf=requestAnimationFrame(frame);
  return ()=>{alive=false;cancelAnimationFrame(raf);root.removeEventListener('click',click);};
 }
 return Object.freeze({shells,initial,choose,tick,mount});
})();

/* Shared data for the later stages: preserve the observed word/card order, quiz
 * choices and each complete writing gesture. Do not infer a pronunciation score
 * from the preview's unscored timer. */
const ShellLesson=(()=>{
 'use strict';
 const word=(word,pinyin,sound)=>Object.freeze({word,pinyin,sound});
 const words=Object.freeze([word('贝','bèi','shell-bei'),word('贝壳','bèi ké','shell-beike'),word('扇贝','shàn bèi','shell-shanbei')]);
 const sentence='沙滩上有很多贝壳。';
 const quiz=Object.freeze([
  ['♫','shell-bei','八','小','贝','七'],
  ['♫','shell-bei','车','十','八','贝'],
  ['扇？','shell-shanbei','贝','九','八','车'],
  ['？壳','shell-beike','十','牙','贝','七']
 ].map(([prompt,sound,...choices])=>Object.freeze({prompt,sound,choices:Object.freeze(choices)})));
 // The shoreline positions go from the right foreground to the water at left.
 const digs=Object.freeze([{x:798,y:414,kind:'striped'},{x:583,y:384,kind:'spirals'},{x:309,y:445,kind:'pearl'}].map(Object.freeze));
 const strokes=Object.freeze([
  [[101,77],[100,122],[99,167],[98,215]],
  [[101,77],[153,74],[209,72],[258,70],[257,116],[255,164],[253,213]],
  [[179,109],[177,157],[164,199],[137,235],[97,269],[75,279]],
  [[195,210],[219,226],[241,243],[264,265]]
 ].map(points=>Object.freeze(points.map(Object.freeze))));
 const strokeNames=Object.freeze(['竖','横折','撇','点']);
 const stages=Object.freeze(['learn','know','read','quiz','write']);
 const data=Object.freeze({han:'贝',id:46,sound:'shell-bei',guide:'shell-guide',win:'shell-win',activity:'找出藏起来的六只贝',
   words,readWords:words,sentence,knowSounds:Object.freeze(words.map(w=>w.sound).concat('shell-sentence')),quiz,strokes,strokeNames});
 return Object.freeze({data,digs,stages});
})();
