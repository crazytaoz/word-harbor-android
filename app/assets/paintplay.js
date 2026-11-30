/* EP49. The exact coloring threshold is not shown in the source.
 * Use three distinct foreground characters as the completion gate; the remaining
 * regions are optional, and the player can use any crayon or repaint. */
const PaintColor=(()=>{
 'use strict';
 const crayons=Object.freeze([
  ['red','红色','#e88d80'],['orange','橙色','#e6a46c'],['yellow','黄色','#f4d86c'],
  ['green','绿色','#a8cc77'],['cyan','青色','#80c6d6'],['violet','紫色','#a595ca'],
  ['pink','粉色','#e8a7c7'],['tan','米棕色','#c6a575']
 ].map(([id,label,color])=>Object.freeze({id,label,color})));
 const regions=Object.freeze([
  ['cloud','远处云丛','land'],['field','田外地面','land'],['ridges','四格农田的田垄','land'],
  ['crop-nw','左上绿苗','land'],['crop-ne','右上绿苗','land'],
  ['crop-sw','左下绿苗','land'],['crop-se','右下绿苗','land'],
  ['hat','稻草人的帽子','scarecrow'],['face','稻草人的脸','scarecrow'],
  ['shirt','稻草人的衣服','scarecrow'],['ribbon','稻草人的袖口和绑带','scarecrow'],
  ['bird-body','小鸟的身体','bird'],['bird-feathers','小鸟的头羽和尾羽','bird'],
  ['sprite-body','小怪的身体','sprite'],['sprite-wings','小怪的翅膀','sprite']
 ].map(([id,label,group])=>Object.freeze({id,label,group})));
 const subjects=Object.freeze(['scarecrow','bird','sprite']);
 const initial=()=>({phase:'paint',active:null,ink:{},elapsed:0});
 function select(s,id){
  return s.phase==='paint'&&crayons.some(o=>o.id===id)&&s.active!==id?{...s,active:id}:s;
 }
 function fill(s,id){
  if(s.phase!=='paint'||!s.active||!regions.some(o=>o.id===id)||s.ink[id]===s.active)return s;
  return {...s,ink:{...s.ink,[id]:s.active}};
 }
 function ready(s){
  return s.phase==='paint'&&subjects.every(g=>regions.some(r=>r.group===g&&s.ink[r.id]));
 }
 function confirm(s){return ready(s)?{...s,phase:'animate',elapsed:0}:s;}
 function tick(s,dt){
  if((s.phase!=='animate'&&s.phase!=='reward')||!Number.isFinite(dt)||dt<=0)return s;
  const elapsed=s.elapsed+Math.min(85,dt);
  if(s.phase==='animate'&&elapsed>=3600)return {...s,phase:'reward',elapsed:0};
  if(s.phase==='reward'&&elapsed>=950)return {...s,phase:'done',elapsed:0};
  return {...s,elapsed};
 }
 function pigment(s,id){
  const found=crayons.find(o=>o.id===s.ink[id]);
  return found?found.color:'#fff9ef';
 }
 function mount(root,o){
  let s=initial(),raf=0,previous=null,alive=true,display='';
  root.classList.add('paint-color');
  function draw(focus){
   const key=s.phase+':'+s.active+':'+JSON.stringify(s.ink);
   if(key===display)return;
   display=key;root.dataset.paintPhase=s.phase;
   const complete=subjects.filter(g=>regions.some(r=>r.group===g&&s.ink[r.id])).length;
   root.dataset.paintSubjects=complete;
   const selected=crayons.find(c=>c.id===s.active);
   const intro=!selected?'先点右边的一支蜡笔。':complete<3?'用'+selected.label+'点画上的小伙伴。':'可以继续上色，画好后点绿色勾。';
   root.innerHTML=o.art(s)+(s.phase==='paint'?'<p class="paint-color-hint" role="status">'+intro+'</p>':'')+
    (ready(s)?'<button type="button" class="paint-confirm" data-paint-confirm aria-label="完成这一幅画">✓</button>':'')+
    (s.phase==='reward'?'<p class="eight-reward" data-stage-star="learn" role="status">★ +1</p>':'');
   if(focus){const elem=root.querySelector(focus);if(elem)elem.focus();}
  }
  function frame(t){
   if(!alive)return;
   const dt=previous===null?0:t-previous;previous=t;
   if(!o.hidden()){
    const n=tick(s,dt);
    if(n.phase==='done'){dispose();o.next();return;}
    s=n;draw();
   }
   if(s.phase!=='paint')raf=requestAnimationFrame(frame);
   else previous=null;
  }
  function interact(el,keyboard){
   if(!el||o.hidden()||!root.contains(el))return;
   const crayon=el.getAttribute('data-paint-crayon'), region=el.getAttribute('data-paint-region');
   if(crayon){s=select(s,crayon);draw(keyboard?'[data-paint-crayon="'+crayon+'"]':null);return;}
   if(region){
    const changed=fill(s,region);
    if(changed!==s){s=changed;o.stroke();draw(keyboard?'[data-paint-region="'+region+'"]':null);}
    return;
   }
   if(el.hasAttribute('data-paint-confirm')){
    const next=confirm(s);
    if(next!==s){s=next;o.finish();draw();raf=requestAnimationFrame(frame);}
   }
  }
  const lookup=e=>e.target.closest('[data-paint-region],[data-paint-crayon],[data-paint-confirm]');
  const click=e=>interact(lookup(e),e.detail===0);
  const key=e=>{
   if(e.key!=='Enter'&&e.key!==' ')return;
   const el=lookup(e);
   if(el&&!el.hasAttribute('data-paint-confirm')){e.preventDefault();interact(el,true);}
  };
  function dispose(){alive=false;cancelAnimationFrame(raf);root.removeEventListener('click',click);root.removeEventListener('keydown',key);}
  root.addEventListener('click',click);root.addEventListener('keydown',key);draw();
  return dispose;
 }
 return Object.freeze({crayons,regions,subjects,initial,select,fill,ready,confirm,tick,pigment,mount});
})();
const PaintLesson=(()=>{
 'use strict';
 const term=(word,pinyin,sound)=>Object.freeze({word,pinyin,sound});
 const base=term('画','huà','paint-hua'),painter=term('画家','huà jiā','paint-huajia'),
  draw=term('画画','huà huà','paint-huahua'),figure=term('画图','huà tú','paint-huatu'),
  paint=term('绘画','huì huà','paint-huihua');
 const words=Object.freeze([base,painter,draw]);
 const readWords=Object.freeze([base,figure,paint]);
 const paintings=Object.freeze(['wheat','turtle','window']);
 const actors=Object.freeze(['redhood','bluewhite','orangeeye','greentail']);
 const quiz=Object.freeze([
  ['♫',base.sound,'木','贝','画','小'],['♫',base.sound,'贝','画','木','八'],
  ['画？',draw.sound,'十','画','八','贝'],['？家',painter.sound,'画','禾','木','七']
 ].map(([prompt,sound,...choices])=>Object.freeze({prompt,sound,choices:Object.freeze(choices)})));
 const strokes=Object.freeze([
   [[116,55],[146,54],[174,49],[205,44],[233,40]],
   [[115,93],[115,116],[118,146],[121,175],[125,194]],
   [[115,99],[153,95],[194,90],[233,89],[250,89],[246,115],[240,143],[233,174],[230,185]],
   [[120,137],[151,132],[183,129],[216,127],[238,125]],
   [[179,94],[180,116],[182,141],[183,166],[185,186]],
   [[123,190],[155,187],[188,183],[220,179],[233,177]],
   [[79,156],[79,185],[78,215],[72,245],[92,242],[138,231],[191,221],[243,214],[272,211]],
   [[271,156],[273,182],[272,212],[270,240],[266,263]]
 ].map(points=>Object.freeze(points.map(Object.freeze))));
 const strokeNames=Object.freeze(['横','竖','横折','横','竖','横','竖折','竖']);
 const data=Object.freeze({han:'画',id:49,sound:base.sound,guide:'paint-guide',win:'paint-win',
  activity:'选蜡笔，给画里的小伙伴涂色',words,readWords,sentence:'画家画了一条龙。',
  knowSounds:Object.freeze(words.map(w=>w.sound).concat('paint-sentence')),quiz,strokes,strokeNames});
 return Object.freeze({data,paintings,actors});
})();
