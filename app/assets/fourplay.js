/* EP30: a hand-drawn, connected 四-like rail network; taps guide the train to boxes. */
const FourRail=(()=>{
 'use strict';
 const pts=[[261,146],[348,124],[443,124],[584,124],[722,124],[776,163],[776,259],[776,343],[726,385],[637,385],[440,385],[318,385],[261,355],[261,245],
   [443,181],[426,238],[386,272],[584,191],[589,245],[617,265],[680,265]];
 const tracks=[[0,1,2,3,4,5,6,7,8,9,10,11,12,13,0],[2,14,15,16],[3,17,18,19,20]];
 const boxes=[{node:13,x:211,y:249},{node:16,x:456,y:274},{node:6,x:841,y:241},{node:20,x:673,y:215}];
 const target=9, edges=pts.map(()=>[]);
 tracks.forEach(t=>t.slice(1).forEach((b,i)=>{const a=t[i]; edges[a].push(b);edges[b].push(a);}));
 const dist=(a,b)=>Math.hypot(pts[a][0]-pts[b][0],pts[a][1]-pts[b][1]);
 function route(a,b){
   const remaining=new Set(pts.map((_,i)=>i)),d=pts.map(()=>Infinity),previous=pts.map(()=>-1);
   d[a]=0;
   while(remaining.size){
     const v=Array.from(remaining).reduce((x,y)=>d[x]<d[y]?x:y);
     remaining.delete(v);if(v===b)break;
     for(const w of edges[v]){const z=d[v]+dist(v,w);if(z<d[w]){d[w]=z;previous[w]=v;}}
   }
   const list=[b];while(list[0]!==a){const p=previous[list[0]];if(p<0)throw Error('unconnected rail');list.unshift(p);}
   return list;
 }
 const initial=()=>({node:1,mask:0,phase:'load',time:0,job:null,lastAngle:0});
 function start(s,to,idx){
   const path=route(s.node,to),leg=path.slice(1).map((v,i)=>dist(path[i],v)),total=leg.reduce((a,b)=>a+b,0);
   return {...s,phase:'ride',time:0,job:{path,leg,total,to,idx,ms:Math.max(380,Math.min(2240,total*3.05))}};
 }
 function collect(s,i){return s.phase==='load'&&boxes[i]&&!(s.mask&(1<<i))?start(s,boxes[i].node,i):s;}
 function deliver(s){return s.phase==='deposit'?start(s,target,-1):s;}
 function count(m){let n=0;for(let j=0;j<boxes.length;j++)if(m&(1<<j))n++;return n;}
 function tick(s,dt){
   if(!['ride','lift','finish'].includes(s.phase)||!Number.isFinite(dt)||dt<=0)return s;
   const time=s.time+Math.min(74,dt);
   if(s.phase==='ride'){
     if(time<s.job.ms)return {...s,time};
     const pos=pose({...s,time:s.job.ms});
     return {...s,node:s.job.to,lastAngle:pos.angle,time:0,phase:s.job.idx<0?'finish':'lift'};
   }
   if(s.phase==='lift'){
     if(time<540)return {...s,time};
     const mask=s.mask|(1<<s.job.idx);
     return {...s,mask,time:0,job:null,phase:count(mask)===4?'deposit':'load'};
   }
   return {...s,time,phase:time>=1380?'done':'finish'};
 }
 function pose(s){
   let [x,y]=pts[s.node],angle=s.lastAngle;
   if(s.phase!=='ride'||!s.job.leg.length)return {x,y,angle};
   let remaining=s.job.total*Math.min(1,s.time/s.job.ms);
   const {path,leg}=s.job;
   for(let i=0;i<leg.length;i++){
     if(remaining<=leg[i]||i===leg.length-1){
       const t=Math.min(1,remaining/leg[i]),[a,b]=pts[path[i]],[c,d]=pts[path[i+1]];
       return {x:a+(c-a)*t,y:b+(d-b)*t,angle:Math.atan2(d-b,c-a)*180/Math.PI};
     }
     remaining-=leg[i];
   }
   return {x,y,angle};
 }
 function mount(root,options){
   let state=initial(),key='',frame=0,last=0,live=true;
   root.innerHTML=FourArt.learn()+'<div class="four-controls">'+boxes.map((v,i)=>'<button class="four-pick" data-four-pick="'+i+'" style="left:'+v.x/10+'%;top:'+v.y/5+'%" aria-label="收起第 '+(i+1)+' 只木箱"></button>').join('')+
     '<button class="four-deposit" data-four-deposit aria-label="把四箱送到收货台">送到收货台</button><p class="four-count" role="status"></p><p class="four-hint"></p></div>';
   const get=n=>root.querySelector('[data-four-'+n+']'),train=get('train'),pad=get('pad'),lift=get('lift'),smoke=get('smoke'),win=get('win'),targetBtn=get('deposit'),
     hint=root.querySelector('.four-hint'),countEl=root.querySelector('.four-count'),pickBtns=Array.from(root.querySelectorAll('[data-four-pick]')),
     boxEls=Array.from(root.querySelectorAll('[data-four-box]'));
   function paint(){
     const {x,y,angle}=pose(state),{phase,mask,job,time}=state;
     const n=count(mask),k=phase+':'+mask+':'+(job?job.idx:'');
     if(k!==key){
       key=k;root.dataset.fourPhase=phase;root.dataset.fourCargo=n;
       train.innerHTML=FourArt.engine(false,phase==='finish'?0:n);
       smoke.innerHTML=phase==='ride'?FourArt.puff():'';
       lift.innerHTML=phase==='lift'?FourArt.crate():'';
       win.innerHTML=phase==='finish'?TwoArt.confetti():'';
       pad.setAttribute('visibility',n===4?'visible':'hidden');
       targetBtn.hidden=n!==4;targetBtn.disabled=phase!=='deposit';
       const guided=[0,1,2,3].find(i=>!(mask&(1<<i)));
       pickBtns.forEach((b,i)=>{
         b.disabled=phase!=='load'||Boolean(mask&(1<<i));
         b.classList.toggle('four-guided',phase==='load'&&guided===i);
         boxEls[i].setAttribute('visibility',(mask&(1<<i))||phase==='lift'&&job.idx===i?'hidden':'visible');
       });
       countEl.textContent=n+' / 4';
       hint.textContent=phase==='load'?'点木箱，让小火车开过去收货。':phase==='deposit'?'四只箱子都收齐了，送到蓝色台子吧！':
         phase==='finish'?'四只箱子送到了！':'小火车沿着「四」字的轨道开。';
     }
     train.setAttribute('transform','translate('+x+' '+y+') rotate('+angle+')');
     const theta=angle*Math.PI/180,drift=22+((time%220)/220)*24;
     smoke.setAttribute('transform','translate('+(x-drift*Math.cos(theta))+' '+(y-drift*Math.sin(theta)-11)+') scale(.73)');
     smoke.setAttribute('opacity',.8-(time%220)/330);
     if(phase==='lift'){
       const v=boxes[job.idx],f=Math.min(1,time/540);
       lift.setAttribute('transform','translate('+(v.x+(x-v.x)*f)+' '+(v.y+(y-v.y)*f-25*Math.sin(Math.PI*f))+') scale('+(1-f*.7)+')');
       lift.setAttribute('opacity',1-f*.65);
     }
   }
   function handle(e){
     if(options.hidden())return;
     const b=e.target.closest('button');if(!b||b.disabled)return;
     if(b.hasAttribute('data-four-pick'))state=collect(state,Number(b.dataset.fourPick));
     else if(b.hasAttribute('data-four-deposit'))state=deliver(state);
     paint();
   }
   function run(now){
     if(!live)return;
     if(last&&!options.hidden()&&['ride','lift','finish'].includes(state.phase)){
       const before=state.mask;state=tick(state,now-last);paint();
       if(before!==state.mask)options.picked();
       if(state.phase==='done'){options.next();return;}
     }
     last=now;frame=requestAnimationFrame(run);
   }
   root.addEventListener('click',handle);
   paint();frame=requestAnimationFrame(run);
   return ()=>{live=false;root.removeEventListener('click',handle);cancelAnimationFrame(frame);};
 }
 return Object.freeze({pts,tracks,boxes,target,route,initial,collect,deliver,count,tick,pose,mount});
})();
