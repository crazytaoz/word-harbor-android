/* Two cars and four individual tires; pump taps drive the pressure gauge. */
const QiPump=(()=>{
 'use strict';
 const PUSHES=3, SHIFT=650, EXIT=900, END=950;
 const initial=()=>({car:0,tire:0,phase:'pump',pumps:0,age:0,filled:[0,0]});
 function push(s){
   if(s.phase!=='pump')return s;
   const count=s.pumps+1;
   if(count<PUSHES)return {...s,pumps:count};
   const filled=s.filled.slice();filled[s.car]|=1<<s.tire;
   return {...s,filled,pumps:PUSHES,phase:s.tire===0?'shift':'depart',age:0};
 }
 function tick(s,dt){
   if(!Number.isFinite(dt)||dt<=0)return s;
   const target={shift:SHIFT,depart:EXIT,finish:END}[s.phase];
   if(!target)return s;
   const age=s.age+Math.min(64,dt);
   if(age<target)return {...s,age};
   if(s.phase==='shift')return {...s,tire:1,phase:'pump',age:0,pumps:0};
   if(s.phase==='depart'&&s.car<1)return {...s,car:1,tire:0,phase:'pump',age:0,pumps:0};
   if(s.phase==='depart')return {...s,phase:'finish',age:0,pumps:0};
   return {...s,phase:'done',age:target};
 }
 const view=s=>({car:s.car,tire:s.tire,pressure:s.pumps/PUSHES,filled:s.filled.slice(),transition:s.age/({shift:SHIFT,depart:EXIT,finish:END}[s.phase]||1)});
 function mount(host,options){
   host.innerHTML=QiArt.garage()+'<div class="qi-controls">'+
     '<button class="qi-push" aria-label="按蓝色气筒给车胎打气"><span aria-hidden="true">按一按</span></button>'+
     '<p class="qi-hint" role="status"></p><div class="qi-pressure-label" aria-label="车胎压力"></div></div>';
   const q=selector=>host.querySelector(selector),drawArt=QiArt.attachGarage(q('.qi-garage'));
   const hint=q('.qi-hint'),control=q('.qi-push'),gauge=q('.qi-pressure-label');
   let state=initial(),cpu=0,flash=0,raf=0,alive=true,started=false,shown='';
   function paint(now){
     const pushed=flash>now;
     drawArt(state,pushed);
     const ready=state.phase==='pump';
     const nextText=ready?(state.car===0?'小卡车':'公交车')+'的'+(state.tire===0?'后轮':'前轮')+'：按蓝色气筒，把轮胎打圆。':
       state.phase==='shift'?'后轮打圆啦，换到前轮。':state.phase==='depart'?'两个轮胎都打圆啦！':'两辆车都修好啦！';
     const key=state.phase+':'+state.car+':'+state.tire+':'+state.pumps;
     if(key!==shown){
       shown=key;control.disabled=!ready;hint.textContent=nextText;
       gauge.textContent=['0','1','2','3'][state.pumps]+' / 3';
     }
   }
   function loop(now){
     raf=0;if(!alive)return;
     if(options.hidden()){cpu=0;flash=0;}
     else if(cpu&&state.phase!=='pump'){
       let remaining=Math.min(150,Math.max(0,now-cpu));
       while(remaining>0){const advance=Math.min(remaining,48);state=tick(state,advance);remaining-=advance;}
     }
     cpu=options.hidden()?0:now;paint(now);
     if(state.phase==='done'){options.next();return;}
     if(state.phase!=='pump'||flash>now)raf=requestAnimationFrame(loop);else cpu=0;
   }
   control.onclick=()=>{
     if(options.hidden()||!alive||state.phase!=='pump')return;
     if(!started){started=true;options.start();}
     state=push(state);flash=performance.now()+185;
     if(state.phase==='shift'||state.phase==='depart')options.filled();
     if(state.phase==='depart'&&state.car===1)options.celebrate();
     paint(performance.now());
     if(!raf)raf=requestAnimationFrame(loop);
   };
   paint(0);
   return ()=>{alive=false;cancelAnimationFrame(raf);control.onclick=null;};
 }
 return Object.freeze({initial,push,tick,view,mount});
})();
