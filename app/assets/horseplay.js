/* EP31: sideways right-to-left horse run; tap timing/heart fallback is our adaptation. */
const HorseRun=(()=>{
 'use strict';
 const obstacle=Object.freeze([
   {d:426,kind:'stone',h:27},{d:890,kind:'fence',h:44},{d:1350,kind:'ring',h:35},
   {d:1780,kind:'stump',h:37},{d:2160,kind:'letter',h:22},{d:2530,kind:'stone',h:27},
   {d:2950,kind:'fence',h:46},{d:3350,kind:'ring',h:35},{d:3770,kind:'stone',h:28}
 ].map(Object.freeze));
 const SPEED=.203,FINISH=4215,JUMP=1030;
 const initial=()=>({phase:'idle',distance:0,hearts:5,next:0,jump:0,wait:0,flash:0,points:0,time:0,hit:0});
 function act(s){
   if(s.phase==='idle'||s.phase==='retry')return {...initial(),phase:'run'};
   if(s.phase==='run'&&!s.jump&&!s.wait)return {...s,jump:1};
   return s;
 }
 function height(t){return t>0&&t<JUMP?105*Math.sin(Math.PI*t/JUMP):0;}
 function tick(s,delta){
   if(!Number.isFinite(delta)||delta<=0)return s;
   const ms=Math.min(76,delta);
   if(s.phase==='finish'){const time=s.time+ms;return {...s,time,phase:time>=1530?'done':'finish'};}
   if(s.phase!=='run')return s;
   const wait=Math.max(0,s.wait-ms),progress=s.distance+Math.max(0,ms-s.wait)*SPEED;
   const jt=s.jump&&s.jump+ms<JUMP?s.jump+ms:0,flash=Math.max(0,s.flash-ms);
   let next=s.next,hearts=s.hearts,points=s.points,hit=s.hit,freeze=wait,glow=flash;
   while(obstacle[next]&&obstacle[next].d<=progress){
     const o=obstacle[next];
     const when=Math.max(0,(o.d-s.distance)/SPEED);
     const altitude=height(s.jump?s.jump+when:0);
     if(o.kind==='letter'){
       if(altitude>=o.h){points++;glow=640;}
     }else if(altitude<o.h){
       hearts--;freeze=470;hit++;glow=430;
     }
     next++;
   }
   const phase=hearts===0?'retry':progress>=FINISH?'finish':'run';
   return {...s,phase,distance:phase==='finish'?FINISH:progress,hearts,jump:jt,wait:freeze,flash:glow,points,next,time:0,hit};
 }
 function mount(root,o){
   let state=initial(),last=0,frame=0,live=true,key='',oldMode='';
   root.innerHTML=HorseArt.track()+'<div class="horse-controls"><div class="horse-lives" aria-label="爱心"></div>'+
     '<button class="horse-jump" data-horse-jump aria-label="开始跑马">开始</button><p class="horse-hint" role="status"></p></div>';
   const get=n=>root.querySelector('[data-horse-'+n+']'),ob=get('obstacles'),ground=get('terrain'),
     shadow=get('shadow'),runner=get('runner'),effect=get('effect'),button=get('jump'),
     lives=root.querySelector('.horse-lives'),hint=root.querySelector('.horse-hint');
   const set=[...obstacle,{d:FINISH,kind:'finish'}];
   ob.innerHTML=set.map((v,i)=>HorseArt.a(0,398,1,HorseArt.stageObject(v.kind),'data-horse-ob="'+i+'"')).join('');
   shadow.innerHTML=HorseArt.e(0,0,75,14,'#a1807859');
   const nodes=Array.from(ob.querySelectorAll('[data-horse-ob]'));
   function paint(){
     const {phase,distance,hearts,jump,wait,flash,next,hit,points,time}=state,current=obstacle[next],remaining=current?current.d-distance:FINISH-distance;
     const alt=height(jump),mode=phase==='run'&&!wait?(jump?'jump':'run'):'rest',
       k=phase+':'+hearts+':'+(wait>0)+':'+(flash>0)+':'+(remaining<150)+':'+(current&&current.kind);
     if(mode!==oldMode){oldMode=mode;runner.innerHTML=HorseArt.whiteHorse(mode);}
     if(k!==key){
       key=k;root.dataset.horsePhase=phase;root.dataset.horseHearts=hearts;root.dataset.horseHits=hit;
       lives.textContent='♥'.repeat(hearts)+'♡'.repeat(5-hearts);
       lives.setAttribute('aria-label','还剩 '+hearts+' 颗爱心');
       button.hidden=phase==='finish'||phase==='done';
       button.textContent=phase==='idle'?'开始':phase==='retry'?'再试一次':'跳';
       button.setAttribute('aria-label',phase==='idle'?'开始跑马':phase==='retry'?'重新跑马':'让小马跳');
       hint.textContent=phase==='idle'?'准备好了吗？开始后，看到障碍就让小马跳。':phase==='retry'?'我们再跑一次，慢慢看准再跳。':
         phase==='finish'?'小马到终点啦！':wait?'没关系，下一道再试试看。':remaining<150?'准备跳！':'留意从左边来的障碍。';
       effect.innerHTML=phase==='finish'?(TwoArt.confetti()+HorseArt.a(569,253,1.1,HorseArt.glyph())):flash>0?HorseArt.a(738,270,1.12,HorseArt.glyph()):'';
     }
     const x=phase==='finish'?730-Math.min(1,time/950)*210:735;
     const bounce=mode==='run'?Math.sin(distance*.22)*2:0;
     runner.setAttribute('transform','translate('+x+' '+(379-alt+bounce)+') scale(1.14)');
     shadow.setAttribute('transform','translate('+x+' 409) scale('+(1-alt/230)+')');
     ground.setAttribute('transform','translate('+((distance*.61)%1062)+' 0)');
     nodes.forEach((el,i)=>{
       const ox=735+distance-set[i].d;
       el.setAttribute('transform','translate('+ox+' 398)');
       el.setAttribute('visibility',ox>-91&&ox<1100&&!(set[i].kind==='letter'&&points>0)?'visible':'hidden');
     });
     root.dataset.horseDistance=distance.toFixed(1);root.dataset.horseNext=next;root.dataset.horseGap=remaining.toFixed(1);
   }
   function jump(){
     if(o.hidden())return;
     const next=act(state);if(next===state)return;
     state=next;paint();if(state.jump)o.jump();
   }
   function run(now){
     if(!live)return;
     if(last&&!o.hidden()&&(state.phase==='run'||state.phase==='finish')){
       const previous=state.hit;
       state=tick(state,now-last);paint();
       if(previous!==state.hit)o.bump();
       if(state.phase==='done'){o.next();return;}
     }
     last=now;frame=requestAnimationFrame(run);
   }
   button.addEventListener('click',jump);
   paint();frame=requestAnimationFrame(run);
   return ()=>{live=false;button.removeEventListener('click',jump);cancelAnimationFrame(frame);};
 }
 return Object.freeze({obstacle,SPEED,FINISH,JUMP,initial,act,tick,height,mount});
})();
