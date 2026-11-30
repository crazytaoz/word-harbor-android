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
