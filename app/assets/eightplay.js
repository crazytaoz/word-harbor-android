/* EP42. A single choice per category is enough to reproduce the filmed order.
 * Which variants the original requires is not observable from its recording. */
const EightDress=(()=>{
 'use strict';
 const items=Object.freeze([
  ['黑色上衣','粉色上衣','棕灰上衣','橙色上衣'],
  ['短弯胡须','卷曲胡须','尖角胡须','红色饰件'],
  ['短弯发束','两条辫子','外伸发束','长卷发束'],
  ['白色手套']
 ].map(Object.freeze));
 const names=Object.freeze(['上衣','胡须','头发','手套']);
 const initial=()=>({step:0,selected:[],phase:'pick',ms:0});
 const choose=(s,i)=>s.phase==='pick'&&Number.isInteger(i)&&i>=0&&i<items[s.step].length?
   {...s,selected:s.selected.concat(i),phase:'fit',ms:0}:s;
 function tick(s,dt){
  if(s.phase==='pick'||s.phase==='shutter'||s.phase==='done'||!Number.isFinite(dt)||dt<=0)return s;
  const ms=s.ms+Math.min(85,dt);
  if(s.phase==='fit'&&ms>=760)return s.step<3?{...s,step:s.step+1,phase:'pick',ms:0}:{...s,phase:'shutter',ms:0};
  if(s.phase==='pose'&&ms>=1100)return {...s,phase:'photo',ms:0};
  if(s.phase==='photo'&&ms>=2080)return {...s,phase:'done',ms:0};
  return {...s,ms};
 }
 const shutter=s=>s.phase==='shutter'?{...s,phase:'pose',ms:0}:s;
 function mount(root,o){
  let s=initial(),alive=true,frameId=0,last=0,key='';
  function draw(){
   const k=[s.step,s.phase,s.selected.join(',')].join(':');
   if(key===k)return;
   key=k;root.dataset.eightPhase=s.phase;root.dataset.eightCategory=s.step;
   root.innerHTML=o.art(s,items[s.step],names[s.step]);
  }
  function next(t){
   if(!alive)return;
   if(last&&!o.hidden())s=tick(s,t-last);
   last=t;if(s.phase==='done'){alive=false;o.next();return;}
   draw();frameId=requestAnimationFrame(next);
  }
  const onClick=e=>{
   if(o.hidden())return;
   if(e.target.closest('[data-eight-shutter]')){
    const n=shutter(s);if(n!==s){s=n;o.fit();draw();}return;
   }
   const b=e.target.closest('[data-eight-item]');
   if(!b||b.disabled||o.hidden())return;
   const n=choose(s,Number(b.dataset.eightItem));
   if(n!==s){s=n;o.fit();draw();}
  };
  draw();root.addEventListener('click',onClick);frameId=requestAnimationFrame(next);
  return ()=>{alive=false;cancelAnimationFrame(frameId);root.removeEventListener('click',onClick);};
 }
 return Object.freeze({items,names,initial,choose,tick,shutter,mount});
})();
