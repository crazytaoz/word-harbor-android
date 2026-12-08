/* Existing course mechanics, mounted into Android's game WebView. */
const ZhiCourseUi=(()=>{
 'use strict';
 const template="<svg id=\"wh-zhi-scene\" viewBox=\"0 0 900 410\" aria-label=\"只字渡船\">\n<defs>\n<linearGradient id=\"wh-zhi-sky\" x2=\"0\" y2=\"1\"><stop stop-color=\"#ace4fe\"/><stop offset=\"1\" stop-color=\"#fff5c3\"/></linearGradient>\n<linearGradient id=\"wh-zhi-water\" x2=\"0\" y2=\"1\"><stop stop-color=\"#78e0e6\"/><stop offset=\"1\" stop-color=\"#0d96b2\"/></linearGradient>\n<linearGradient id=\"wh-zhi-sand\" x2=\"0\" y2=\"1\"><stop stop-color=\"#f7cf81\"/><stop offset=\"1\" stop-color=\"#d89c59\"/></linearGradient>\n</defs>\n<rect width=\"900\" height=\"410\" fill=\"url(#wh-zhi-sky)\"/>\n<g fill=\"#f3fbff\"><path d=\"M0 75Q67 27 100 74Q194 50 215 107Q151 130 0 118Z\"/><path d=\"M570 126Q598 77 643 93Q659 31 720 34Q773 29 793 79Q873 63 900 127Z\"/><path d=\"M192 162Q218 109 268 131Q334 92 349 148Q383 142 395 167Z\"/></g>\n<path d=\"M0 262Q79 171 142 220Q233 155 313 263Q391 212 443 256Q521 206 612 258Q694 171 777 257Q837 199 900 244V300H0Z\" fill=\"#91dbc5\"/>\n<rect y=\"243\" width=\"900\" height=\"167\" fill=\"url(#wh-zhi-water)\"/>\n<g id=\"wh-zhi-waves\" fill=\"none\" stroke=\"#abf4ee\" stroke-linecap=\"round\"><path d=\"M15 325Q67 299 125 320T227 322T339 327T446 323T563 325T670 321T794 325T896 322\"/><path d=\"M1 377Q53 351 111 372T213 374T325 379T432 375T549 377T656 373T780 377T882 374\"/></g>\n<path d=\"M0 241Q104 199 213 251L236 375Q134 346 0 403Z M900 212Q721 187 636 242L594 368Q722 338 900 393Z\" fill=\"url(#wh-zhi-sand)\"/>\n<path id=\"wh-zhi-left-bank\" d=\"M0 229Q106 206 198 233Q225 241 212 259Q117 289 0 278Z\" fill=\"#aede57\"/>\n<path d=\"M900 209Q753 184 650 216Q624 230 636 249Q745 278 900 250Z M900 291Q746 264 621 293Q598 306 613 324Q744 351 900 326Z\" fill=\"#aede57\"/>\n<path d=\"M106 207v41 M681 183v55\" stroke=\"#805438\" stroke-width=\"5\"/><path d=\"M78 218l25 -19v10h26v18h-26v9Z\" fill=\"#ed8260\" stroke=\"#fff4dd\" stroke-width=\"3\"/><circle cx=\"681\" cy=\"177\" r=\"22\" fill=\"#cf5141\" stroke=\"#fff4da\" stroke-width=\"4\"/><text x=\"681\" y=\"185\" text-anchor=\"middle\" fill=\"#fff9dc\" font-size=\"25\">只</text>\n<g id=\"wh-zhi-boat\"></g><g id=\"wh-zhi-pieces\"></g><g id=\"wh-zhi-effects\" aria-hidden=\"true\"></g>\n<g id=\"wh-zhi-recognition\"><rect width=\"900\" height=\"410\" fill=\"#a5e5e9\"/><g id=\"wh-zhi-recognize-area\" role=\"button\" aria-label=\"点开船窗认识只\" tabindex=\"0\"><rect width=\"900\" height=\"410\" fill=\"transparent\"/><g id=\"wh-zhi-recognize-hint\"><circle cx=\"450\" cy=\"218\" r=\"40\" fill=\"none\" stroke=\"#fff6bb\" stroke-width=\"3\"/><text x=\"450\" y=\"233\" text-anchor=\"middle\" font-size=\"37\" fill=\"#286975\">点</text></g><g id=\"wh-zhi-recognize-boat\"><path d=\"M354 120H546L530 244H369Z\" fill=\"#f9d590\"/><path d=\"M341 119q89-15 218-15l-16 23H349Z\" fill=\"#ef6c43\"/><rect x=\"381\" y=\"132\" width=\"138\" height=\"78\" rx=\"13\" fill=\"#9ddced\" stroke=\"#d19349\" stroke-width=\"7\"/><path d=\"M390 197l90-57m-66 59 92-56\" stroke=\"#dcf7ff\" stroke-width=\"5\"/><path d=\"M357 230h187l-10 21H366Z\" fill=\"#8bc55c\"/><path d=\"M383 250l-13 34m139-34 11 34\" stroke=\"#e9a549\" stroke-width=\"12\"/><circle cx=\"452\" cy=\"243\" r=\"16\" stroke=\"#fff\" stroke-width=\"7\" fill=\"none\"/><text x=\"450\" y=\"276\" text-anchor=\"middle\" fill=\"#255866\" font-size=\"147\" font-weight=\"bold\">只</text></g></g></g>\n<g id=\"wh-zhi-follow\"></g></svg><div class=\"top\"><div id=\"wh-zhi-steps\" aria-label=\"关卡阶段\"></div><span id=\"wh-zhi-trip\"></span></div><p id=\"wh-zhi-prompt\" aria-live=\"polite\"></p>";
 const touchInput=()=>typeof TouchEvent==='function'&&typeof navigator==='object'&&navigator.maxTouchPoints>0;
 // Android 10 WebView can cancel PointerEvents mid-gesture but still deliver the native touchend.
 function bindMotion(node,begin,move,end){
  const touch=touchInput();
  let activeTouch=null,last=null;
  node.addEventListener('pointerdown',e=>{
   if(touch&&e.pointerType!=='mouse'&&e.pointerType!=='pen')return;
   if(begin(e)&&node.setPointerCapture){try{node.setPointerCapture(e.pointerId);}catch(_){}}
  });
  node.addEventListener('pointermove',move);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])node.addEventListener(name,end);
  if(!touch)return;
  const event=(t,e,type)=>({target:e.target,clientX:t.clientX,clientY:t.clientY,
    pointerId:'touch:'+t.identifier,button:0,type,preventDefault:()=>{if(e.cancelable)e.preventDefault();}});
  const find=e=>Array.from(e.changedTouches).find(t=>t.identifier===activeTouch);
  node.addEventListener('touchstart',e=>{
   if(activeTouch!==null||e.touches.length!==1)return;
   const t=e.changedTouches[0];if(!t)return;
   const v=event(t,e,'pointerdown');
   if(begin(v)){activeTouch=t.identifier;last=v;v.preventDefault();}
  },{passive:false});
  node.addEventListener('touchmove',e=>{
   const t=find(e);if(!t)return;
   last=event(t,e,'pointermove');last.preventDefault();move(last);
  },{passive:false});
  for(const name of ['touchend','touchcancel'])node.addEventListener(name,e=>{
   const t=find(e);
   if(activeTouch===null||!t&&name!=='touchcancel')return;
   const v=t?event(t,e,name==='touchend'?'pointerup':'pointercancel'):
     Object.assign({},last,{type:'pointercancel'});
   activeTouch=null;last=null;
   if(e.cancelable)e.preventDefault();
   end(v);
  },{passive:false});
 }
 function bindTap(node,target,activate){
  if(!touchInput())return;
  let tap=null;
  node.addEventListener('touchstart',e=>{
   const el=target(e.target),t=e.changedTouches[0];
   tap=el&&t&&e.touches.length===1?{el,id:t.identifier,x:t.clientX,y:t.clientY}:null;
  },{passive:true});
  node.addEventListener('touchmove',e=>{
   if(!tap)return;
   const t=Array.from(e.changedTouches).find(x=>x.identifier===tap.id);
   if(t&&Math.hypot(t.clientX-tap.x,t.clientY-tap.y)>14)tap=null;
  },{passive:true});
  node.addEventListener('touchcancel',()=>{tap=null;});
  node.addEventListener('touchend',e=>{
   if(!tap)return;
   const t=Array.from(e.changedTouches).find(x=>x.identifier===tap.id);
   if(!t)return;
   const saved=tap;tap=null;
   if(target(e.target)!==saved.el||Math.hypot(t.clientX-saved.x,t.clientY-saved.y)>14)return;
   if(!e.cancelable)return; // Let the browser provide its normal click if it owns this event.
   e.preventDefault(); // No second compatibility click for the same tap.
   activate(saved.el);
  },{passive:false});
 }
 function mount(host, options){
  options=options||{};
  host.innerHTML='<section class="wordharbor-zhi" aria-label="只字关卡">'+template+'</section>';
  const content=host.firstElementChild, timers=new Set(), frames=new Set();
  let active=true;
  const by=id=>content.querySelector('#wh-zhi-'+id);
  function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);if(active)fn();},ms);timers.add(id);return id;}
  function cancelLater(id){clearTimeout(id);timers.delete(id);}
  function nextFrame(fn){const id=requestAnimationFrame(t=>{frames.delete(id);if(active)fn(t);});frames.add(id);return id;}
(function(){
var svg=by('scene'), ship=by('boat'),
    pieces=by('pieces'), effects=by('effects'),
    recognition=by('recognition'), area=by('recognize-area'),
    prompt=by('prompt'), steps=by('steps'), tripLabel=by('trip');
var n='http://www.w3.org/2000/svg', cell=75, gy=107, start=383, west=226, gx=start;
var current=0, phase='load', items=[], drag=null, preview=null, message='', ack=false;
function el(tag, attrs, parent) {var e=document.createElementNS(n,tag); Object.keys(attrs).forEach(function(k){e.setAttribute(k,attrs[k]);}); if(parent)parent.appendChild(e); return e;}
var rounds=[
 [['giraffe','长颈鹿',[[0,0],[0,1]],805,98],['elephant','大象',[[0,0],[1,0]],731,244],['rabbit','小兔',[[0,0]],766,159],['frog','青蛙',[[0,0]],819,263]],
 [['tiger','小老虎',[[0,0]],714,159],['frog','青蛙',[[0,0]],755,264],['bird','小鸟',[[0,0]],830,273],['dino','恐龙',[[0,0],[0,1],[1,1]],791,99]]
];
function art(k) {
 var face='<circle cx="26" cy="32" r="3" fill="#213740"/><circle cx="47" cy="32" r="3" fill="#213740"/><path d="M31 43q6 6 13 0" fill="none" stroke="#543c34" stroke-width="2"/>';
 var round={
 rabbit:'<path d="M19 30Q11-4 23 5q9 7 11 20M41 25Q44-1 53 5q9 4 1 27" fill="#f6e5bb" stroke="#d1aa8d" stroke-width="4"/><ellipse cx="37" cy="54" rx="26" ry="17" fill="#f2dfa9"/><ellipse cx="37" cy="35" rx="24" ry="19" fill="#fff1cd"/>'+face,
 frog:'<ellipse cx="37" cy="56" rx="30" ry="14" fill="#58a641"/><ellipse cx="37" cy="46" rx="28" ry="24" fill="#9cdb56"/><circle cx="23" cy="25" r="10" fill="#b9e57b"/><circle cx="52" cy="25" r="10" fill="#b9e57b"/><circle cx="23" cy="25" r="3" fill="#174446"/><circle cx="52" cy="25" r="3" fill="#174446"/><path d="M24 39q13 13 26 0" stroke="#2f7841" stroke-width="2" fill="none"/>',
 tiger:'<path d="M12 47Q7 38 6 27l15-11 38 1 9 12-6 28-23 11Z" fill="#edaa51"/><path d="M24 18l7 10m8-12-1 11m14-8-4 10M13 44l9-2m30 7 10-5" stroke="#855032" stroke-width="4"/><ellipse cx="38" cy="52" rx="16" ry="10" fill="#f7cb81"/>'+face,
 bird:'<path d="M21 25l-14 8 15 7" fill="#e68142"/><ellipse cx="39" cy="49" rx="25" ry="21" fill="#f68d8f"/><circle cx="28" cy="30" r="14" fill="#ffb193"/><ellipse cx="48" cy="49" rx="14" ry="14" fill="#c781c2"/><circle cx="25" cy="29" r="3" fill="#343951"/><path d="M34 67v6m12-6v6" stroke="#946061" stroke-width="3"/>'
 };
 if(round[k])return round[k];
 if(k==='giraffe')return '<path d="M22 98Q12 67 19 40h29l8 47q18 5 15 34l-6 19H22l-5-16Z" fill="#f2ab4d"/><path d="M23 127v16m10-15v15m20-15v15m10-16v16" stroke="#81562f" stroke-width="6"/><circle cx="34" cy="79" r="7" fill="#bd7136"/><circle cx="46" cy="106" r="8" fill="#bd7136"/><circle cx="25" cy="114" r="6" fill="#bd7136"/><path d="M24 21l-5-12m27 10 5-12" stroke="#885535" stroke-width="5"/><ellipse cx="34" cy="35" rx="27" ry="24" fill="#ffc364"/><ellipse cx="34" cy="48" rx="20" ry="11" fill="#edac55"/>'+face;
 if(k==='elephant')return '<rect x="27" y="12" width="113" height="47" rx="23" fill="#8e94ce"/><path d="M56 52v13m28-13v13m27-13v13m19-13v13" stroke="#7079b3" stroke-width="10" stroke-linecap="round"/><ellipse cx="37" cy="32" rx="29" ry="24" fill="#a4a9df"/><path d="M17 37v20q3 10 16 6" fill="none" stroke="#a4a9df" stroke-width="15" stroke-linecap="round"/><ellipse cx="54" cy="34" rx="14" ry="20" fill="#b3a5db"/><circle cx="23" cy="30" r="4" fill="#293653"/><path d="M27 48l18-6q-4 10-15 10" fill="#fff8d8"/>';
 return '<path d="M18 127Q9 91 23 63L20 43l29-10 16 46q43 8 71-7v56l-13 12H27Z" fill="#55beb5"/><rect x="9" y="14" width="57" height="42" rx="19" fill="#79d6c6"/><circle cx="49" cy="28" r="5" fill="#194850"/><path d="M13 42l18-2" stroke="#fff2cb" stroke-width="4" stroke-dasharray="3 4"/><path d="M32 117v22m84-22v22" stroke="#419d9e" stroke-width="13" stroke-linecap="round"/><path d="M74 90h50" stroke="#328c9c" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/>';
}
function setTransform(e,x,y){e.setAttribute('transform','translate('+x+' '+y+')');}
function say(s){message=s; render();}
function render(){
 svg.dataset.phase=phase; svg.dataset.trip=String(current+1);
 steps.innerHTML=phase==='recognize'?'学　<b>认</b>　读　练　写':'<b>学</b>　认　读　练　写';
 tripLabel.textContent=phase==='recognize'?'只 · 认字': '第 '+(current+1)+' / 2 趟';
 prompt.textContent=message;
 setTransform(ship,gx,gy);
 for(var i=0;i<6;i++) ship.children[i].setAttribute('fill',preview&&preview.cells.indexOf(i)>=0?(preview.ok?'#ddf5ac':'#f9b9a2'):'#fff6d8');
 items.forEach(function(a) {
  var pos=a.place?[gx+a.place.c*cell,gy+a.place.r*cell]:a.home;
  if(a.status==='delivered') pos=[24+((current*2+a.idx)%3)*45,210];
  if(drag&&drag.a===a) pos=[drag.x,drag.y];
  setTransform(a.g,pos[0],pos[1]);
  a.g.dataset.status=a.status;
  a.g.dataset.place=a.place?a.place.c+','+a.place.r:'';
 });
}
function makeShip(){
 for(var i=0;i<6;i++)el('rect',{x:(i%3)*cell,y:Math.floor(i/3)*cell,width:cell,height:cell,rx:4,stroke:'#e9a34d','stroke-width':4},ship);
 el('path',{d:'M-7 148h239q-3 35-45 36H42q-42 0-49-36Z',fill:'#e45446'},ship);
 el('path',{d:'M-2 151h230',stroke:'#fff8d9','stroke-width':8},ship);
 el('path',{d:'M8 0v-24l20 7-20 8',fill:'#e35a43',stroke:'#e35a43','stroke-width':2},ship);
 el('circle',{cx:23,cy:158,r:9,fill:'none',stroke:'#fff4d6','stroke-width':4},ship);
}
function makeRound() {
 pieces.textContent='';
 items=rounds[current].map(function(info,i) {
  var g=el('g',{'class':'piece','data-id':info[0],'aria-label':info[1]},pieces);
  info[2].forEach(function(c){el('rect',{x:c[0]*cell,y:c[1]*cell,width:cell,height:cell,fill:'transparent'},g);});
  var artLayer=el('g',{'pointer-events':'none'},g); artLayer.innerHTML=art(info[0]);
  return {id:info[0],name:info[1],shape:info[2],home:[info[3],info[4]],g:g,idx:i,status:'shore',place:null};
 });
 phase='load'; say('把动物拖进船舱，六格都拼满就出发。');
}
function point(e) {var p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());}
function candidate(a,x,y){var c=Math.round((x-gx)/cell),r=Math.round((y-gy)/cell);var b=a.shape.map(function(p){return [c+p[0],r+p[1]];});
 var near=Math.abs(x-(gx+c*cell))<=37&&Math.abs(y-(gy+r*cell))<=36;
 var fit=near&&b.every(function(p){return p[0]>=0&&p[0]<3&&p[1]>=0&&p[1]<2;});
 var cells=b.filter(function(p){return p[0]>=0&&p[0]<3&&p[1]>=0&&p[1]<2;}).map(function(p){return p[1]*3+p[0];});
 var occupied=[];
 items.forEach(function(o){if(o!==a&&o.place)o.shape.forEach(function(p){occupied.push((o.place.r+p[1])*3+o.place.c+p[0]);});});
 return {c:c,r:r,cells:cells,ok:fit&&cells.every(function(i){return occupied.indexOf(i)<0;})};
}
function begin(e){
 if(drag||!(phase==='load'||phase==='unload')||e.button!==0) return;
 var g=e.target.closest('.piece'), a=items.filter(function(p){return p.g===g;})[0];
 if(!a||a.status==='delivered'||(phase==='unload'&&a.status!=='board'))return;
 var p=point(e), pos=a.place?[gx+a.place.c*cell,gy+a.place.r*cell]:a.home;
 drag={a:a,id:e.pointerId,x:pos[0],y:pos[1],dx:p.x-pos[0],dy:p.y-pos[1],sx:p.x,sy:p.y};
 pieces.appendChild(g); g.classList.add('held'); e.preventDefault();return true;
}
function move(e){
 if(!drag||e.pointerId!==drag.id)return;
 var p=point(e);drag.x=p.x-drag.dx;drag.y=p.y-drag.dy;
 preview=phase==='load'?candidate(drag.a,drag.x,drag.y):null;render();
}
function end(e){
 if(!drag||e.pointerId!==drag.id)return;
 var d=drag, a=d.a,p=point(e), moved=Math.hypot(p.x-d.sx,p.y-d.sy)>9;
 drag=null;preview=null;a.g.classList.remove('held');
 if(e.type!=='pointerup'||!moved){render();return;}
 if(phase==='load'){
  var spot=candidate(a,p.x-d.dx,p.y-d.dy);
  if(spot.ok){a.place={c:spot.c,r:spot.r};a.status='board';}
  else if(a.place&&p.x>=636&&p.y>=95&&p.y<=331){a.place=null;a.status='shore';}
  else {say('这里放不下，换个位置，或先挪开挡住的动物。');return;}
  if(items.every(function(o){return o.status==='board';})){depart();return;}
  say('把动物拖进船舱，六格都拼满就出发。');
 }else{
  if(p.x>=14&&p.x<=212&&p.y>=110&&p.y<=278){
   a.status='delivered';a.place=null;
   say('还有 '+items.filter(function(o){return o.status==='board';}).length+' 只在船上。');
   if(items.every(function(o){return o.status==='delivered';}))finishTrip();
  } else say('把动物拖到左岸的草地上。');
 }
}
function sail(to, duration, then){
 var from=gx,t=performance.now(); function tick(now){var f=Math.min(1,(now-t)/duration);gx=from+(to-from)*(f*f*(3-2*f));render();if(f<1)nextFrame(tick);else then();}nextFrame(tick);
}
function flair(symbol,x,y,fill,size){
 var t=el('text',{x:x,y:y,fill:fill,'class':'twinkle','font-size':size,'font-weight':'bold','text-anchor':'middle'},effects);
 t.textContent=symbol;later(function(){t.remove();},760);
}
function depart(){
 phase='sailing';say('拼满啦，船开往左岸。');flair('只',gx+112,235,'#245aab',112);
 later(function(){sail(west,840,function(){phase='unload';say('靠岸了，把动物一只一只拖到左岸。');});},720);
}
function finishTrip(){
 phase='celebrate'; say(current===0?'第一趟送到了！':'两趟都送到了！');
 flair('只',gx+110,245,'#245aab',105);
 if(current===0){
  later(function(){pieces.textContent='';items=[];sail(start,800,function(){current++;makeRound();});},830);
 }else{
  for(var i=0;i<11;i++)flair('★',60+i*77,70+(i*53)%260,i%2?'#ff8b82':'#ffd472',35+(i%3)*18);
  later(function(){phase='recognize';recognition.classList.add('active');say('点一下水面，看看船窗和船桨像什么。');},1150);
 }
}
function recognize(){
 if(phase!=='recognize'||ack)return;ack=true;
 by('recognize-hint').remove();by('recognize-boat').classList.add('active');
 say('船窗像「口」，两支船桨像下面的两笔。');
 svg.dispatchEvent(new CustomEvent('zhi:recognized'));
}
area.addEventListener('click',recognize);
bindTap(area,()=>area,recognize);
area.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();recognize();}});
bindMotion(svg,begin,move,end);
makeShip();makeRound();

})();
(function(){
var svg=by('scene'), root=by('follow');
var prompt=by('prompt'), steps=by('steps'), trip=by('trip');
var NS=svg.namespaceURI, mode='', know=0, question=0, busy=false, stroke=0, ink=null, completed=[], written=null;
var colors=['#ee8791','#f5c950','#ef8650'], fruitNames=['桃子','梨','柿子'];
var qs=[['皮','伞','只','男'],['白','厂','只','伞'],['只','厂','鱼','中']];
var traces=[
 [[401,113],[405,133],[410,158],[415,179]],
 [[403,112],[445,107],[489,103],[481,129],[472,167]],
 [[415,176],[444,172],[474,168]],
 [[421,216],[398,239],[372,260],[346,278]],
 [[475,213],[492,233],[508,254],[526,279]]
], names=['竖','横折','横','撇','点'];
function stage(m,label,tip){
 mode=m; root.dataset.stage=m;
 steps.innerHTML=['学','认','读','练','写'].map(function(s,i){return label===i?'<b>'+s+'</b>':s;}).join('　');
 trip.textContent='只 · '+['渡船','认字','读','练习','描写'][label]; prompt.textContent=tip||'';
}
function el(tag, attrs, parent){var e=document.createElementNS(NS,tag);Object.keys(attrs).forEach(function(k){e.setAttribute(k,attrs[k]);});(parent||root).appendChild(e);return e;}
function label(x,y,t,size,fill,parent){var e=el('text',{x:x,y:y,'text-anchor':'middle','font-size':size,fill:fill||'#245461'},parent);e.textContent=t;return e;}
function card(x,y,w,h,t,size,parent){parent=parent||root;el('rect',{x:x,y:y,width:w,height:h,rx:14,fill:'#fffaf3',stroke:'#c3e9e9','stroke-width':2},parent);if(t)label(x+w/2,y+h/2+size*.35,t,size,'#245461',parent);}
function button(x,y,w,h,t,action,size,id){
 var g=el('g',{'class':'follow-action',role:'button',tabindex:'0','aria-label':t,'data-action':id||''}); card(x,y,w,h,t,size||28,g);
 function run(e){if(e.type==='keydown'&&e.key!==' '&&e.key!=='Enter')return;e.preventDefault();action();}
 g.addEventListener('keydown',run);g.addEventListener('click',run);bindTap(g,()=>g,action);
 return g;
}
function bg(fill){root.textContent='';el('rect',{width:900,height:410,fill:fill});}
function deco(html,parent){var g=el('g',{},parent);g.innerHTML=html;return g;}
function bird(x,y,kind,size,parent){
 var chick=kind==='chick',g=el('g',{transform:'translate('+x+' '+y+') scale('+(size||1)+')'},parent);
 g.innerHTML='<ellipse cx="9" cy="11" rx="14" ry="10" fill="#ffdb52"/><ellipse cx="15" cy="10" rx="8" ry="5" fill="#f3b935"/><circle cx="2" cy="1" r="8" fill="#ffe875"/><circle cx="-1" cy="-1" r="1.7" fill="#314754"/><path d="M-5-1l-9 3 9 2" fill="#ee8835"/>'+(chick?'<path d="M-2-5q-5-11 0-7q3-5 5 5" fill="#ef7350"/>':'<path d="M0 4q-3 5-1 11" stroke="#ffe875" fill="none" stroke-width="6"/>');
}
function recognize(){stage('words',1,'点船窗，看谁上船。');bg('#a5e5e9');
 root.dataset.words=String(know);
 for(var i=0;i<5;i++) el('ellipse',{cx:360+i*115,cy:35+(i*91)%275,rx:25,ry:4,fill:'none',stroke:'#e9ffff','stroke-width':2,opacity:.6});
 card(196,67,92,87,'只',58);if(know>=1)card(122,171,115,53,'一只',32);
 if(know>=2)card(254,171,115,53,'三只',32);
 if(know>=3)card(122,246,247,57,'一只小鸡落水啦！',27);
 var g=deco('<path d="M505 120h161l-13 100H523Z" fill="#f8d48d"/><path d="M491 122q87-13 190-14l-20 23H495Z" fill="#ef6c43"/><rect x="532" y="133" width="103" height="62" rx="11" fill="#9ddced" stroke="#d19349" stroke-width="7"/><path d="M538 180l71-42m-54 44 66-40" stroke="#ecfaff" stroke-width="5"/><path d="M505 204h160l-9 18H514Z" fill="#8bc55c"/><path d="M524 216l-15 33m136-33 10 33" stroke="#e9a549" stroke-width="9"/><path d="M686 198h222v17H691Z M706 214v31m75-31v31m79-31v31" fill="#deab59" stroke="#a97a3d" stroke-width="5"/>');
 if(know===0)bird(767,182,'duck',.92,g);
 if(know>=1)bird(541,190,'duck',.88,g);
 if(know===1){bird(728,180,'chick',.83,g);bird(769,179,'chick',.83,g);bird(810,177,'chick',.83,g);}
 if(know>=2){bird(576,192,'chick',.84,g);bird(617,193,'chick',.84,g);bird(677,237,'chick',.84,g);el('ellipse',{cx:688,cy:254,rx:23,ry:5,stroke:'#e4ffff',fill:'none','stroke-width':2},g);}
 if(know>=3)el('path',{d:'M584 215Q610 253 679 251',stroke:'#946155','stroke-width':2,fill:'none'},g);
 el('circle',{cx:know>=3?684:581,cy:know>=3?249:219,r:12,fill:'none',stroke:'#fff8e6','stroke-width':7},g);
 el('path',{d:know>=3?'M675 241l5 4m9 8 4 4':'M571 227l5-4m9-9 5-4',stroke:'#e96552','stroke-width':6},g);
 if(know<3) {
  var hit=el('g',{'class':'follow-action',role:'button',tabindex:'0','data-action':'boat-window','aria-label':know===2?'点船窗抛救生圈':'点船窗看动物'});
  el('rect',{x:523,y:131,width:131,height:100,fill:'transparent'},hit);
  el('circle',{cx:585,cy:171,r:36,stroke:'#fff5c3','stroke-width':3,fill:'none','pointer-events':'none'},hit);
  hit.addEventListener('click',onKnow);bindTap(hit,()=>hit,onKnow);hit.addEventListener('keydown',function(e){if(e.key===' '||e.key==='Enter'){e.preventDefault();onKnow();}});
 }
 if(know===1)prompt.textContent='一只小鸭上船啦。再点船窗。';
 if(know===2)prompt.textContent='三只在船上，还有一只小鸡落水了。点船窗抛救生圈。';
 if(know===3){prompt.textContent='一只小鸡落水啦！救生圈接住了它。';later(reading,2200);}
}
function onKnow(){if(mode!=='words'||know>2)return;know++;recognize();}
function reading(){
 stage('read',2,'海面正在转场。');bg('#7edfed');
 deco('<path d="M0 246Q103 167 217 239T396 246Q565 177 691 230T900 239V345H0Z" fill="#8edacd"/><rect y="250" width="900" height="160" fill="#50cbd6"/><path d="M0 297Q69 278 143 296T290 296T437 296T584 296T731 296T900 296 M0 363Q69 343 143 362T290 362T437 362T584 362T731 362T900 362" stroke="#9df1e8" fill="none" stroke-width="3"/><g class="floaty"><path d="M167 204q10 112 121 97q47-9 55-100Z" fill="#8597a8"/><ellipse cx="254" cy="200" rx="71" ry="29" fill="#666e77"/><ellipse cx="244" cy="187" rx="40" ry="31" fill="#baebec"/><path d="M168 204q45 28 158-15" stroke="#ee775e" stroke-width="15" fill="none"/><circle cx="217" cy="249" r="10" fill="#bdd5e0"/><circle cx="257" cy="252" r="10" fill="#bdd5e0"/><ellipse cx="654" cy="274" rx="66" ry="36" fill="#8ac65d"/><path d="M629 276Q598 238 645 135" fill="none" stroke="#a4d168" stroke-width="30"/><ellipse cx="640" cy="133" rx="42" ry="24" fill="#92ce61"/><circle cx="657" cy="123" r="5" fill="#314f45"/></g>');
 label(739,42,'♥ ♥ ♥',25,'#b95869');
 button(35,329,139,41,'补编自读',optional,22,'optional-read');
 readTimer=later(orchard,7800);
}
var readTimer;
function optional(){if(mode!=='read')return;cancelLater(readTimer);root.querySelector('[data-action="optional-read"]').remove();
 card(301,87,278,139,'',20);label(440,121,'补编自读 · 不录音',20);
 label(440,156,'一只　　三只',30);label(440,201,'一只小鸡落水啦！',26);
 button(359,244,163,49,'继续',orchard,23,'read-next');
}
function fruit(x,y,i,cls,target){var group=el('g',{transform:'translate('+x+' '+y+')'},target);
 var f=el('g',{class:cls||'',fill:colors[i]},group);
 if(i===1)el('path',{d:'M-10 5Q-10-2-5-6Q-3-15 2-13Q5-12 5-6Q12-2 11 5Q9 11 1 11Q-9 12-10 5Z'},f);
 else el('ellipse',{rx:11,ry:9},f);
 el('path',{d:'M-2-6q1-8 9-7q-2 6-9 7Z',fill:'#5ea052'},f);
}
function orchard(){
 cancelLater(readTimer);stage('quiz',3,'');bg('#7ec9f3');
 root.dataset.question=String(question);
 deco('<path d="M0 197Q172 71 306 180Q519 216 700 100Q804 55 900 124V410H0Z" fill="#a5da66"/><path d="M0 254Q370 214 650 254T900 261V410H0Z" fill="#f5bc76"/><path d="M0 358q223 22 357 0t543-4" fill="none" stroke="#f1ad6e" stroke-width="7"/>');
 if(question<3){
  var tree=deco('<path d="M463 42Q434 106 452 244h49q-30-69-8-145l34-53" fill="#936446"/><path d="M407 105q-56-48-2-74q27-18 65-10q40-43 96 1q48-4 60 41q15 43-64 56q-30 52-94 21q-47 20-61-35Z" fill="'+['#f5c4a4','#f3a185','#9aca60'][question]+'"/>');
  tree.classList.add('orchard-drive');
  for(var i=0;i<7;i++)fruit(414+(i*31)%176,42+(i*48)%102,question,'',tree);
 }else deco('<path d="M707 123l91-69 99 71V254H707Z" fill="#cc5349" stroke="#f9dea1" stroke-width="9"/><path d="M768 168h59v82h-59Z" fill="#863c33" stroke="#f9dea1" stroke-width="5"/>');
 var truck=deco('<g><path d="M322 269h144v60H332Z" fill="#674b48"/><path d="M316 254h154l-5 22H326Z" fill="#d84f42"/><path d="M446 251h43l13 16h65l39 23v31H435Z" fill="#e55748"/><path d="M553 268v-46q0-12 14-13" stroke="#4d4b4d" stroke-width="12" fill="none"/><circle cx="489" cy="251" r="30" fill="#eaa766"/><circle cx="492" cy="248" r="21" fill="#ffe5aa"/><circle cx="500" cy="245" r="4" fill="#513b3d"/><path d="M477 264q14 6 28-2l14 24h-53Z" fill="#4a8cc7"/><path d="M492 250q-5 8-11 7" fill="none" stroke="#685148" stroke-width="2"/><g fill="#364b53" stroke="#f0ba66" stroke-width="5"><circle cx="361" cy="318" r="25"/><circle cx="480" cy="318" r="25"/><circle cx="555" cy="318" r="25"/></g><g fill="#819098"><circle cx="361" cy="318" r="11"/><circle cx="480" cy="318" r="11"/><circle cx="555" cy="318" r="11"/></g></g>');
 for(var prev=0;prev<question;prev++)for(var k=0;k<4;k++)fruit(333+k*25+prev*7,250-prev*6+k%2*4,prev,'',truck);
 if(question===3){prompt.textContent='三种果子都运到仓房啦！';later(writeStage,1750);return;}
 if(question===0){
  card(105,107,153,59,'听音选字',27);
  if(!options.listen){prompt.textContent='题目配音尚未就绪。';return;}
  button(112,177,140,52,'播放题目读音',function(){options.listen();},19,'play-listening');
  prompt.textContent='先点喇叭，再选正确的字。';
 }
 else {card(105,107,153,59,question===1?'三 ？':'一 ？',34);prompt.textContent='点正确的字，让果子落进车斗。';}
 qs[question].forEach(function(c,i){button(218+i*121,337,86,58,c,function(){pick(c);},41,'choice-'+i);});
}
function pick(c){
 if(mode!=='quiz'||busy||question>2)return;
 if(c!=='只'){prompt.textContent='再看看题目，选对了果子才会落下。';return;}
 busy=true; var q=question;
 root.querySelectorAll('[data-action^="choice-"]').forEach(function(g){g.remove();});
 if(q>0)card(105,107,153,59,q===1?'三只':'一只',34);
 for(var i=0;i<5;i++)fruit(336+i*23,245-i%2*12-q*3,q,'falling');
 prompt.textContent=fruitNames[q]+'落进车斗啦！';
 later(function(){question++;busy=false;orchard();},1100);
}
function linePath(p){return 'M'+p.map(function(v){return v[0]+' '+v[1];}).join('L');}
function writeStage(){
 stage('write',4,'按顺序描五笔。第 '+(stroke+1)+' 笔：'+names[stroke]+'。');bg('#ed9e93');root.dataset.stroke=String(stroke);
 deco('<path d="M166 300q5-40 42-20q28-43 57 2q20 41-15 48h-78Z" fill="#c87470"/><path d="M672 330q13-49 61-41q33 6 42 46Z" fill="#93cc9a"/><circle cx="181" cy="326" r="13" fill="#9f89c8"/><circle cx="752" cy="309" r="6" fill="#9187c7"/>');
 el('rect',{x:290,y:52,width:320,height:304,rx:28,fill:'#fdf3ed'});
 el('path',{d:'M290 202h320M450 52v304',stroke:'#dcbcb3','stroke-width':2,'stroke-dasharray':'7 8'});
 traces.forEach(function(p){el('path',{d:linePath(p),stroke:'#8f9792','stroke-width':16,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'});});
 completed.forEach(function(p){el('path',{d:linePath(p),stroke:'#44bcb1','stroke-width':16,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'});});
 written=el('path',{stroke:'#44bcb1','stroke-width':12,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'});
 if(stroke<5)el('circle',{cx:traces[stroke][0][0],cy:traces[stroke][0][1],r:12,fill:'none',stroke:'#f9ba54','stroke-width':4});
 if(stroke===5){root.dataset.stroke='5';prompt.textContent='五笔都写完啦！';later(winner,750);}
}
function p(e){var a=svg.createSVGPoint();a.x=e.clientX;a.y=e.clientY;a=a.matrixTransform(svg.getScreenCTM().inverse());return [a.x,a.y];}
function dist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1]);}
function sample(path){
 var result=[path[0]];
 for(var i=1;i<path.length;i++){var a=path[i-1],b=path[i],n=Math.ceil(dist(a,b)/10);
 for(var j=1;j<=n;j++)result.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);}
 return result;
}
function down(e){if(mode!=='write'||ink||stroke===5||e.button!==0)return;var xy=p(e), targets=sample(traces[stroke]);if(dist(xy,targets[0])>23){prompt.textContent='从亮圈起笔，再跟着灰线走。';return;}
 ink={id:e.pointerId,targets:targets,at:0,pts:[xy],length:0,steps:0,bad:false};return true;}
function draw(e){if(!ink||e.pointerId!==ink.id)return;
 var xy=p(e), old=ink.pts[ink.pts.length-1], d=dist(old,xy);
 if(d<1)return;
 ink.pts.push(xy);ink.length+=d;ink.steps++;written.setAttribute('d',linePath(ink.pts));
 var t=ink.targets, chunks=Math.ceil(d/6);
 for(var n=1;n<=chunks;n++){var a=[old[0]+(xy[0]-old[0])*n/chunks,old[1]+(xy[1]-old[1])*n/chunks];
  while(ink.at+1<t.length&&dist(a,t[ink.at+1])<dist(a,t[ink.at])&&dist(a,t[ink.at+1])<=21)ink.at++;
  if(dist(a,t[ink.at])>26)ink.bad=true;
 }
}
function up(e){
 if(!ink||e.pointerId!==ink.id)return; if(e.type==='pointerup')draw(e);var a=ink;ink=null;
 if(e.type==='pointerup'&&!a.bad&&a.steps>=2&&a.length>=24&&a.at>=a.targets.length-2&&dist(p(e),a.targets[a.targets.length-1])<=23){
  completed.push(traces[stroke]);stroke++;writeStage();
 }else {written.removeAttribute('d');prompt.textContent='这一笔还没描完，从亮圈再试一次。';}
}
function winner(){
 stage('reward',4,'原片的奖励页之后回到地图。');bg('#805e60');
 deco('<path d="M218 268q217 52 467-16" stroke="#f2faff" stroke-width="26" fill="none"/><rect x="276" y="186" width="154" height="86" rx="27" fill="#ec7959"/><rect x="427" y="200" width="89" height="71" rx="16" fill="#ce9bd0"/><rect x="521" y="193" width="93" height="76" rx="16" fill="#ce9bd0"/><path d="M436 211h71m22-7h77" stroke="#ffcae5" stroke-width="13"/><g fill="#7271a8"><circle cx="304" cy="268" r="17"/><circle cx="379" cy="268" r="17"/><circle cx="466" cy="268" r="14"/><circle cx="564" cy="267" r="14"/></g>');
 label(450,103,'★　★　★',53,'#ffde72'); label(450,153,'胜利过关',33,'#fff0c8');
 button(357,308,186,53,'继续学习',map,24,'continue');
}
function map(){
 if(mode!=='reward'||stroke!==5)return;
 mode='complete';
 if(typeof options.complete==='function')options.complete();
}
svg.addEventListener('zhi:recognized',function(){later(recognize,1550);},{once:true});
bindMotion(svg,down,draw,up);

})();

  return function dispose(){
   if(!active)return;
   active=false;timers.forEach(id=>clearTimeout(id));frames.forEach(id=>cancelAnimationFrame(id));
   timers.clear();frames.clear();content.remove();
  };
 }
 return Object.freeze({mount,bindTap});
})();
