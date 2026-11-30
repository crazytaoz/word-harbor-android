/* EP23: match the exact pictured object, never any merely similar long shape. */
const OneShop=(()=>{
 'use strict';
 const requests=Object.freeze([{row:0,item:4,kind:'tan rod'},{row:2,item:5,kind:'dark cucumber'},{row:1,item:0,kind:'purple eggplant'}].map(Object.freeze));
 const times={pickup:850,depart:740,arrive:560,finish:1300,miss:500};
 const initial=()=>({round:0,phase:'choose',row:null,item:null,time:0});
 function choose(s,row,item){
   if(s.phase!=='choose'||!Number.isInteger(row)||!Number.isInteger(item)||row<0||row>2||item<0||item>5)return s;
   const t=requests[s.round];
   return {...s,row,item,time:0,phase:t.row===row&&t.item===item?'pickup':'miss'};
 }
 function tick(s,dt){
   if(!Number.isFinite(dt)||dt<=0||!times[s.phase])return s;
   const time=s.time+Math.min(72,dt);
   if(time<times[s.phase])return {...s,time};
   if(s.phase==='miss')return {...s,phase:'choose',row:null,item:null,time:0};
   if(s.phase==='pickup')return {...s,phase:'depart',time:0};
   if(s.phase==='depart')return s.round===2?{...s,phase:'finish',time:0}:{...s,round:s.round+1,phase:'arrive',row:null,item:null,time:0};
   if(s.phase==='arrive')return {...s,phase:'choose',time:0};
   return {...s,phase:'done',time:times.finish};
 }
 const view=s=>({target:requests[s.round],travel:times[s.phase]?s.time/times[s.phase]:0,cartHasItem:s.phase==='depart'});
 function mount(root,opts){
   let state=initial(), seg='', frame=0, last=0, live=true;
   root.innerHTML=OneArt.shop()+'<div class="one-controls" aria-label="超市货架">'+
     OneArt.labels.map((row,j)=>row.map((name,i)=>`<button class="one-stock" data-one-stock="${j*6+i}" style="left:${OneArt.x(i)/10}%;top:${OneArt.y(j)/5}%" aria-label="${name}"></button>`).join('')).join('')+
     '<p class="one-shop-hint" role="status"></p></div>';
   const customer=root.querySelector('[data-one-customer]'),floating=root.querySelector('[data-one-floating]'),
         stock=Array.from(root.querySelectorAll('[data-stock]')),buttons=Array.from(root.querySelectorAll('[data-one-stock]')),
         hint=root.querySelector('.one-shop-hint'),confetti=root.querySelector('[data-one-confetti]');
   function paint(){
     const {round,phase,row,item}=state, value=view(state), moving=value.travel, id=row===null?-1:row*6+item;
     const key=round+':'+phase+':'+id;
     if(seg!==key){
       seg=key; root.dataset.onePhase=phase;root.dataset.oneRound=round;
       confetti.setAttribute('visibility',phase==='finish'?'visible':'hidden');
       customer.innerHTML=OneArt.customer(round,phase==='choose'||phase==='miss',value.cartHasItem||phase==='pickup');
       floating.innerHTML=phase==='pickup'?OneArt.prop(OneArt.grid[row][item]):'';
       if(phase==='pickup')customer.querySelector('[data-cart-item]').setAttribute('visibility','hidden');
       stock.forEach((g,i)=>g.style.visibility=i===id&&phase==='pickup'?'hidden':'');
       buttons.forEach((b,i)=>{b.disabled=phase!=='choose';b.classList.toggle('wrong',phase==='miss'&&i===id);});
       hint.textContent=phase==='miss'?'再看看车上的图，要一模一样。':phase==='pickup'?'找对啦！它上车了。':
         phase==='finish'?'三位顾客都买齐啦！':'看看车上的图，点货架上一模一样的东西。';
     }
     const ease=t=>1-Math.pow(1-t,3);
     const off=phase==='arrive'?-565*(1-ease(moving)):phase==='depart'?760*moving:
       phase==='finish'||phase==='done'?760:0;
     customer.setAttribute('transform','translate('+(410+off)+' 417)');
     if(phase==='pickup'){
       const pos=ease(moving),xx=OneArt.x(item),yy=OneArt.y(row);
       const fx=xx+(558-xx)*pos,fy=yy+(430-yy)*pos-Math.sin(Math.PI*pos)*32;
       floating.setAttribute('transform','translate('+fx+' '+fy+')');
     }
   }
   function step(now){
     if(!live)return;
     if(last&&!opts.hidden())state=tick(state,now-last);
     last=now;paint();
     if(state.phase==='done'){opts.next();return;}
     frame=requestAnimationFrame(step);
   }
   function click(e){
     const b=e.target.closest('[data-one-stock]');
     if(!b||b.disabled||opts.hidden())return;
     const n=Number(b.dataset.oneStock),next=choose(state,Math.floor(n/6),n%6);
     if(next===state)return;
     state=next;paint();
     if(state.phase==='pickup')opts.found();
   }
   root.addEventListener('click',click);paint();frame=requestAnimationFrame(step);
   return ()=>{live=false;cancelAnimationFrame(frame);root.removeEventListener('click',click);};
 }
 return Object.freeze({initial,choose,tick,view,requests,mount});
})();
