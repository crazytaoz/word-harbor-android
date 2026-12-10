/* Android port of the repository's offline Pian R2 reference. No device camera or recording. */
const PianCourseUi=(()=>{
 'use strict';
 const template="\n<svg id=\"wh-pian-stage\" viewBox=\"0 0 900 410\" aria-label=\"片字照相馆\">\n<defs><linearGradient id=\"wh-pian-frame\" x2=\"0\" y2=\"1\"><stop stop-color=\"#ca86fa\"/><stop offset=\"1\" stop-color=\"#a35ad6\"/></linearGradient><linearGradient id=\"wh-pian-wall\" x2=\"0\" y2=\"1\"><stop stop-color=\"#a8e8f4\"/><stop offset=\"1\" stop-color=\"#7bc6dc\"/></linearGradient><linearGradient id=\"wh-pian-shelf\" x2=\"0\" y2=\"1\"><stop stop-color=\"#ffacc8\"/><stop offset=\"1\" stop-color=\"#d96d96\"/></linearGradient><radialGradient id=\"wh-pian-portrait\"><stop stop-color=\"#fffbc0\"/><stop offset=\"1\" stop-color=\"#f8e98c\"/></radialGradient><clipPath id=\"wh-pian-window\"><rect x=\"297\" y=\"52\" width=\"216\" height=\"264\" rx=\"18\"/></clipPath></defs>\n<g id=\"wh-pian-room\">\n<rect width=\"900\" height=\"410\" fill=\"url(#wh-pian-wall)\"/><path d=\"M37 0v286M137 0v286M237 0v286M567 0v286M880 0v286\" stroke=\"#dcfbff\" stroke-width=\"4\" opacity=\".7\"/><path d=\"M64 209q-37-24-21-46q12-14 21 3q16-14 26 0q8 20-26 43zM849 126q-32-22-17-40q10-11 17 2q13-13 22 0q10 16-22 38z\" fill=\"none\" stroke=\"#e4fcff\" stroke-width=\"4\"/>\n<path d=\"M0 308Q450 284 900 306V410H0Z\" fill=\"#68b3d8\"/><path d=\"M0 311Q450 276 900 309\" fill=\"none\" stroke=\"#edbacf\" stroke-width=\"13\"/><path d=\"M0 365Q435 264 870 410H0Z\" fill=\"#8bd3e9\"/><path d=\"M29 385q398-98 804 12\" fill=\"none\" stroke=\"#a9e3ef\" stroke-width=\"5\"/><g fill=\"#e1f7f6\" opacity=\".45\"><ellipse cx=\"92\" cy=\"359\" rx=\"28\" ry=\"9\"/><ellipse cx=\"525\" cy=\"357\" rx=\"26\" ry=\"8\"/><ellipse cx=\"226\" cy=\"376\" rx=\"27\" ry=\"9\"/><ellipse cx=\"605\" cy=\"342\" rx=\"24\" ry=\"7\"/></g>\n<path d=\"M0 243q94-20 99 41v77H0Z\" fill=\"#efb44a\" stroke=\"#d9962f\" stroke-width=\"5\"/><path d=\"M0 302h98m-67-26v6m4 41v6\" stroke=\"#ffd679\" stroke-width=\"8\" stroke-linecap=\"round\"/>\n<path d=\"M281 47l25-36 29 44m113-2 23-39 33 37\" fill=\"#b874e3\" stroke=\"#995acc\" stroke-width=\"7\"/><rect x=\"266\" y=\"22\" width=\"278\" height=\"324\" rx=\"30\" fill=\"url(#wh-pian-frame)\" stroke=\"#a45ccc\" stroke-width=\"4\"/>\n<rect x=\"297\" y=\"52\" width=\"216\" height=\"264\" rx=\"18\" fill=\"url(#wh-pian-portrait)\"/><g id=\"wh-pian-outline\" stroke=\"#ca9f57\" stroke-dasharray=\"7 7\" stroke-width=\"2\" fill=\"none\"><circle cx=\"405\" cy=\"153\" r=\"44\"/><path d=\"M332 297v-16a73 73 0 0 1 146 0v16\"/></g>\n<g id=\"wh-pian-shelf-body\"><rect x=\"617\" y=\"22\" width=\"225\" height=\"350\" rx=\"28\" fill=\"url(#wh-pian-shelf)\" stroke=\"#c66b90\" stroke-width=\"5\"/><rect x=\"641\" y=\"54\" width=\"176\" height=\"297\" rx=\"15\" fill=\"#b65379\"/><path d=\"M729 55v295m-88-222h175m-175 74h175m-175 74h175\" stroke=\"#ed88ac\" stroke-width=\"10\"/><circle cx=\"713\" cy=\"41\" r=\"4\" fill=\"#623549\"/><circle cx=\"742\" cy=\"41\" r=\"4\" fill=\"#623549\"/><path d=\"M722 45q5 9 10 0\" fill=\"none\" stroke=\"#623549\" stroke-width=\"2\"/></g>\n<g id=\"wh-pian-person-layer\" clip-path=\"url(#wh-pian-window)\"></g><g id=\"wh-pian-shelf-items\"></g>\n<g id=\"wh-pian-photo-host\" transform=\"translate(169 264)\"></g></g>\n<g id=\"wh-pian-actions\"></g><g id=\"wh-pian-drag-layer\"></g><g id=\"wh-pian-overlay\"></g><g id=\"wh-pian-recognition\"></g>\n</svg><div id=\"wh-pian-steps\" aria-label=\"关卡阶段\"></div><p id=\"wh-pian-prompt\" aria-live=\"polite\"></p>";
 function mount(host,options){
  host.innerHTML='<section class="wordharbor-pian" aria-label="片字关卡">'+template+'</section>';
  const content=host.firstElementChild, timers=new Set();
  const by=id=>content.querySelector('#wh-pian-'+id);
  let active=true,writingCleanup=null;
  function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);if(active)fn();},ms);timers.add(id);return id;}
  function guide(key,text){options.cueVoice.show({kind:'guide',key,text});}
  function stopGuide(){options.cueVoice.stop();}
  function bindAction(node,fn){
   ZhiCourseUi.bindTap(node,()=>node,fn);
   node.addEventListener('click',fn);
   node.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();fn();}});
  }
  (function studio(){
var svg=by('stage'), room=by('room'),
 people=by('person-layer'), stock=by('shelf-items'),
 host=by('photo-host'), outline=by('outline'),
 actions=by('actions'), overlay=by('overlay'),
 carry=by('drag-layer'), recogn=by('recognition'),
 prompt=by('prompt'), steps=by('steps');
var phase='intro', props=[], drag=null, worn=Object.create(null), everPlaced=false, clicked=false;
var saved=null, N=svg.namespaceURI;
var outfit=[['blueHair'],['purpleHair','pinkHair'],['blueCap','bowler'],['sunHat'],['darkMoustache','goldMoustache'],['earrings'],['heartGlasses','frameGlasses'],['bow']];
var attrs={
  blueHair:['蓝色假发','hair'],purpleHair:['紫色卷发','hair'],pinkHair:['粉色双髻','hair'],
  blueCap:['蓝色徽章帽','hat'],bowler:['紫礼帽','hat'],sunHat:['黄色帽子','hat'],
  darkMoustache:['深色胡子','mouth'],goldMoustache:['金色胡子','mouth'],
  earrings:['耳坠','ears'],heartGlasses:['金边心形眼镜','eyes'],frameGlasses:['圆角眼镜','eyes'],bow:['红色蝴蝶结','neck']
};
var placements={hair:[405,113,60,30],hat:[406,105,63,27],mouth:[407,211,36,19],ears:[405,192,87,25],eyes:[406,179,35,17],neck:[406,259,42,20]};
var zorder=['hair','hat','ears','eyes','mouth','neck'];
var photographer='<ellipse cx="-3" cy="96" rx="78" ry="13" fill="#446d94" opacity=".23"/><path d="M-31 13q6 28-8 43l-38 33 13 13 54-35 17-28 25-2 5 54h18l3-73q1-13-22-15Z" fill="#63599e"/><path d="M-76 88l17 11-2 9h-18q-12-9 3-20m108-2h22l14 8v8H34Z" fill="#f3f5e4"/><path d="M-45-31q29-13 46 10l-13 40-35 1Z" fill="#34a996"/><path d="M-38-33q-10-19-7-40l29-18q20 13 16 35l8 13-9 3q-2 16-20 16Z" fill="#f8b5a0"/><path d="M-45-68l-10-20 12 3 6-16 13 4 12-10 6 8 10-4-4 19-16 4-16 19Z" fill="#573628"/><ellipse cx="-6" cy="-56" rx="5" ry="7" fill="#fff"/><circle cx="-4" cy="-55" r="2" fill="#1d3d4c"/><path d="M-27-15l29-13 31-4" stroke="#f8b5a0" stroke-width="11" stroke-linecap="round" fill="none"/><rect x="32" y="-49" width="22" height="31" rx="4" fill="#44536b"/><path d="M52-43l14-7v30l-14-6Zm-15-16v-10h12v10Z" fill="#33465c"/><circle cx="45" cy="-35" r="5" fill="#a8e1de"/>';
var girl='<ellipse cx="407" cy="320" rx="75" ry="12" fill="#b58d57" opacity=".24"/><path d="M382 263l-26 54h100l-30-56Z" fill="#efa143" stroke="#d7863b" stroke-width="4"/><path d="M362 275q44 17 86 0l-25-28h-34Z" fill="#f9cf5a" stroke="#ffe8aa" stroke-width="4"/><path d="M388 277l21 32m16-32-15 28" stroke="#ffc2a7" stroke-width="9" stroke-linecap="round"/><ellipse cx="405" cy="83" rx="24" ry="29" fill="#5b372b"/><path d="M383 95q21 9 43 0" stroke="#db7394" stroke-width="7" fill="none"/><circle cx="341" cy="193" r="14" fill="#f6aa91"/><circle cx="471" cy="193" r="14" fill="#f6aa91"/><ellipse cx="405" cy="170" rx="70" ry="77" fill="#ffceb2"/><path d="M337 168q-13-74 61-80q85-6 79 80l-14-21q-47 8-77-36q-12 42-49 57Z" fill="#59392e"/><path d="M370 151q12-6 22 0m35 0q10-7 22-1" fill="none" stroke="#6b443c" stroke-width="3" stroke-linecap="round"/><ellipse cx="374" cy="175" rx="20" ry="24" fill="#fff8ef"/><ellipse cx="442" cy="175" rx="20" ry="24" fill="#fff8ef"/><circle cx="375" cy="176" r="14" fill="#46332e"/><circle cx="443" cy="176" r="14" fill="#46332e"/><circle cx="379" cy="170" r="4" fill="#fff"/><circle cx="447" cy="170" r="4" fill="#fff"/><ellipse cx="358" cy="202" rx="12" ry="6" fill="#ed8b88" opacity=".7"/><ellipse cx="455" cy="202" rx="12" ry="6" fill="#ed8b88" opacity=".7"/><path d="M393 210q13 13 27 0" stroke="#a85a52" stroke-width="3" stroke-linecap="round" fill="none"/>';
var art={
 blueHair:'<path d="M-32 19l-4-24 13 5-12-19 20 7-5-23 23 14 9-16 4 21 16-6-4 16 13 4-14 17-8-9-12 7-9-9-11 10-7-7Z" fill="#35b6df" stroke="#278fbc" stroke-width="3"/>',
 purpleHair:'<path d="M-26 20q-16-26-6-44q8-11 23-13q34-4 45 13q7 13-3 32q-9 16-1 24q-20-4-13-31q4-11-3-18q-14 17-29 9q-8 10-9 30q-5 9-15 8Z" fill="#8972d4" stroke="#6951bd" stroke-width="3"/>',
 pinkHair:'<path d="M-30 21Q-47-21-13-27H11Q37-25 34 22l-10-3-12-27q-11 17-23 4l-10 24z" fill="#b94a96"/><circle cx="-28" cy="-23" r="13" fill="#db6099"/><circle cx="29" cy="-22" r="13" fill="#d55a9d"/>',
 blueCap:'<path d="M-31 10q0-42 31-42q32 0 32 41q-31-13-63 1z" fill="#276db3" stroke="#195b98" stroke-width="3"/><path d="M-34 11q29-11 58-2l10 9q-24-7-57 2Z" fill="#16447f"/><rect x="-9" y="-20" width="17" height="18" rx="4" fill="#c6e7ef"/><text x="0" y="-6" text-anchor="middle" fill="#24689d" font-size="12">片</text>',
 bowler:'<ellipse cy="10" rx="38" ry="11" fill="#773278"/><path d="M-27 5q0-32 27-32q25 0 27 32q-28 12-54 0z" fill="#98569e"/><path d="M-26 0q26 10 53 0" fill="none" stroke="#95b134" stroke-width="5"/>',
 sunHat:'<ellipse cy="13" rx="39" ry="12" fill="#f9c347"/><path d="M-19 8q1-29 20-29q20 0 21 29" fill="#ffe063"/><path d="M-20 7q21 10 43 0" fill="none" stroke="#e6744a" stroke-width="7"/>',
 darkMoustache:'<path d="M-27-5q10 12 21 1q7-7 12 0q12 11 21-1q-2 20-17 16q-7-2-10-5q-5 4-12 6q-14 3-15-17Z" fill="#693037"/>',
 goldMoustache:'<path d="M-31-3q4 12 15 4q16-16 32 0q11 8 15-4q4 12-9 14q-10 2-22-8q-13 10-23 8q-11-2-8-14Z" fill="#a5723f"/>',
 earrings:'<g fill="#b979c5" stroke="#844b90" stroke-width="2"><circle cx="-24" cy="-10" r="5"/><path d="M-24-5l-7 16h14z"/><circle cx="24" cy="-10" r="5"/><path d="M24-5l-7 16h14z"/></g>',
 heartGlasses:'<path d="M-32-4q4-12 15-6q10-5 15 6q2 8-15 17q-18-8-15-17Zm64 0q-4-12-15-6q-10-5-15 6q-2 8 15 17q18-8 15-17Z" fill="#547d63" stroke="#efa745" stroke-width="4"/><path d="M-2-2q2-4 4 0" fill="none" stroke="#efa745" stroke-width="4"/>',
 frameGlasses:'<path d="M-35-9h29v11q0 12-14 12q-14 0-15-23Zm70 0H6v11q0 12 14 12q14 0 15-23ZM-5-7h10" stroke="#852c54" stroke-width="4" fill="#91d2dd"/>',
 bow:'<path d="M-24-13Q-10-16 0-4Q10-16 24-13l-2 26Q8 16 0 5q-12 10-23 7Z" fill="#d34469" stroke="#a93755" stroke-width="2"/><circle r="7" fill="#ec6e86"/><circle cx="-15" cy="-5" r="2" fill="#fff2db"/><circle cx="16" cy="7" r="2" fill="#fff2db"/>'
};
function node(tag,a,parent){var p=document.createElementNS(N,tag);Object.keys(a).forEach(function(k){p.setAttribute(k,a[k]);});(parent||svg).appendChild(p);return p;}
function artAt(html,x,y,scale,parent){var p=node('g',{transform:'translate('+x+' '+y+') scale('+scale+')'},parent);p.innerHTML=html;return p;}
function propAt(id,x,y,scale,parent,source){
 var p=artAt(art[id],x,y,scale,parent);
 if(source==='person'&&attrs[id][1]==='ears'){
  p.textContent='';
  [-64,64].forEach(function(at){artAt('<circle cy="-10" r="5" fill="#b979c5" stroke="#844b90" stroke-width="2"/><path d="M0-5l-7 16h14z" fill="#b979c5" stroke="#844b90" stroke-width="2"/>',at,0,1,p);});
 }
 if(!source)return p;
 p.classList.add('prop');p.dataset.prop=id;p.dataset.where=source;p.setAttribute('aria-label',attrs[id][0]);
 var k=attrs[id][1];
 if(source==='person'&&k==='ears'){
  [-64,64].forEach(function(at){node('rect',{x:at-12,y:-14,width:24,height:28,fill:'transparent'},p);});
 }else{
  var h=source==='shelf'?35:k==='mouth'||k==='eyes'||k==='neck'?14:30;
  node('rect',{x:-42,y:-h,width:84,height:h*2,fill:'transparent'},p);
 }
 return p;
}
function stepText(label){steps.innerHTML=label==='know'?'学　<b>认</b>　读　练　写':'<b>学</b>　认　读　练　写';}
function say(t){prompt.textContent=t;svg.dataset.phase=phase;}
function button(group,key,label,x,y,r,body,cb) {
 var p=node('g',{'data-action':key,role:'button',tabindex:'0','aria-label':label,transform:'translate('+x+' '+y+')'},group);
 p.innerHTML=body;
 node('circle',{r:r,fill:'transparent'},p);
 bindAction(p,cb);
 return p;
}
function cameraIcon(){return '<rect x="-21" y="-14" width="42" height="29" rx="5" fill="#626bc0"/><path d="M-13-14l5-6H6l5 6" fill="#c5eef0"/><circle r="10" fill="#eaf7ed"/><circle r="7" fill="#334563"/><circle cx="2" cy="-3" r="2" fill="#f7fcff"/>';}
function attraction(){return '<circle class="cue" r="41" fill="none" stroke="#ffefb0" stroke-width="5"/>';}
function openStudio(){
 if(phase!=='intro')return;
 phase='dress';outline.remove();props=outfit.map(function(a,i){return {list:a,slot:i,version:0};});
 renderDress();say('拖一件配饰给女孩试戴。');
 guide('pian-dress-guide','从右边挑一件配饰，拖到女孩身上。');
}
function renderDress(){
 people.textContent='';stock.textContent='';actions.textContent='';
 artAt(girl,0,0,1,people);
 props.forEach(function(a){var id=a.list[a.version%a.list.length],x=685+a.slot%2*89,y=96+Math.floor(a.slot/2)*73;
  if((!drag||drag.origin!=='shelf'||drag.slot!==a.slot)&&!zorder.some(function(k){return worn[k]&&worn[k].id===id;}))propAt(id,x,y,.79,stock,'shelf').dataset.slot=String(a.slot);
 });
 zorder.forEach(function(k){var a=worn[k];if(a&&(!drag||drag.origin!=='person'||drag.id!==a.id))propAt(a.id,a.x,a.y,1,people,'person');});
 if(everPlaced){
  node('path',{d:'M171 16v61',stroke:'#c99953','stroke-width':6},actions);
  button(actions,'shutter','按快门拍一张',171,105,40,'<circle r="37" fill="#9adfbd" stroke="#fff4dd" stroke-width="7"/>'+cameraIcon(),photo);
 }
}
function point(e){var p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());}
function dragDown(e){
 if(phase!=='dress'||drag||e.button!==0)return;
 var src=e.target.closest('.prop');if(!src)return;
 var p=point(e),id=src.dataset.prop,k=attrs[id][1];drag={pid:e.pointerId,x:p.x,y:p.y,id:id,k:k,origin:src.dataset.where,slot:Number(src.dataset.slot),source:src};
 e.preventDefault();return true;
}
function dragMove(e){
 if(!drag||drag.pid!==e.pointerId)return;var d=drag,p=point(e);
 if(!d.started&&Math.hypot(p.x-d.x,p.y-d.y)<10)return;
 // Keep the touched node attached until touchend so native WebViews keep bubbling the active touch.
 if(!d.started){d.started=true;d.source.setAttribute('visibility','hidden');}
 carry.textContent='';propAt(d.id,p.x,p.y,1,carry,null);
}
function dragEnd(e){
 if(!drag||drag.pid!==e.pointerId)return;var d=drag,p=point(e);drag=null;carry.textContent='';
 if(e.type==='pointercancel'||!d.started){renderDress();return;}
 var firstFit=false,b=placements[d.k], fit=Math.abs(p.x-b[0])<=b[2]&&Math.abs(p.y-b[1])<=b[3];
 if(fit){worn[d.k]={id:d.id,x:d.k==='ears'?b[0]:Math.max(b[0]-19,Math.min(p.x,b[0]+19)),y:b[1]+Math.max(-10,Math.min(10,p.y-b[1]))};
  if(d.origin==='shelf'){var a=props[d.slot];if(a.list.length>1)a.version++;}
  firstFit=!everPlaced;everPlaced=true;say('试戴好啦！可以换配饰，也可以按左边快门。');
 }else if(d.origin==='person'&&(p.x<294||p.x>515||p.y<53||p.y>318)){
  delete worn[d.k];say('拿下来了。可以再挑一件，或按快门。');
 }else say('把配饰拖到相应的位置，或把已戴的拖出画框。');
 renderDress();
 if(firstFit)guide('pian-shutter-guide','戴好啦！点左上角的相机拍照。');
}
function photo(){
 if(phase!=='dress'||!everPlaced||drag)return;
 phase='photo';stopGuide();say('咔嚓！这是刚刚拍下的照片。');
 saved=zorder.filter(function(k){return worn[k];}).map(function(k){return worn[k].id;});
 actions.textContent='';
 var root=node('g',{class:'photo-in'},overlay),p=node('g',{transform:'translate(456 199) rotate(-17)','data-shot':'1','data-outfit':saved.join(',')},root);
 node('rect',{x:-250,y:-132,width:500,height:271,rx:9,fill:'#fff8eb',stroke:'#dacec3','stroke-width':3},p);
 var mini=node('g',{transform:'translate(-234 -118) scale(.52)'},p),copy=room.cloneNode(true);
 copy.removeAttribute('id');
 copy.querySelectorAll('[id]').forEach(function(e){e.removeAttribute('id');});
 copy.querySelectorAll('[data-prop]').forEach(function(e){e.removeAttribute('data-prop');e.removeAttribute('data-where');});
 mini.appendChild(copy);
 node('path',{d:'M235 50l-15 24q-8 10-13 7q-6-4 0-14l10-17',stroke:'#c3b4ab','stroke-width':4,fill:'none'},p);
 for(var i=0;i<16;i++){var c=node('rect',{x:5+(i*83)%875,y:30+(i*37)%360,width:10,height:6,rx:2,fill:['#ffe18b','#e593bc','#dcc3f7','#a1e5d6'][i%4],class:'confetti'},overlay);c.setAttribute('transform','rotate('+(i*43%360)+' '+(10+(i*83)%875)+' '+(34+(i*37)%360)+')');}
 node('rect',{width:900,height:410,fill:'#fff',class:'flash'},overlay);
 later(function(){phase='transition';say('照片拍好了，接着认一认「片」。');var wipe=node('g',{class:'star-wipe'},overlay);
 node('rect',{width:900,height:410,fill:'#f7a18d'},wipe);
 for(var j=0;j<20;j++){var s=node('text',{x:(j%7)*150-25,y:90+Math.floor(j/7)*160,fontSize:130,'font-size':130,fill:j%2?'#ffcd97':'#ffdba2'},wipe);s.textContent='★';}
 later(know,780);
 },1850);
}
function know() {
 phase='know';stepText('know');say('点摄影师，看看他拍出什么。');
 overlay.textContent='';room.setAttribute('display','none');
 node('rect',{width:900,height:410,fill:'#a2e3eb'},recogn);
 artAt(photographer,359,206,.96,recogn);
 artAt(girl,297,120,.58,recogn);
 button(recogn,'know-photographer','点摄影师看照片',342,182,74,attraction(),function(){
  if(clicked)return;clicked=true;stopGuide();
  node('rect',{x:456,y:169,width:126,height:80,rx:4,fill:'#fff8ee',stroke:'#d8e8e5','stroke-width':3},recogn);
  artAt(girl,410,154,.27,recogn);
  var glyph=node('text',{x:351,y:290,'text-anchor':'middle',fill:'#285766','font-size':170,'data-glyph':'片'},recogn);glyph.textContent='片';
  say('片，照出来的一张照片。');
  svg.dispatchEvent(new CustomEvent('pian:glyph',{detail:{girl:girl}}));
 });
 guide('pian-know-photographer-guide','点一下摄影师，看看他拍的照片。');
}
artAt(photographer,0,0,1,host);
button(actions,'photographer','点摄影师进入照相馆',165,237,67,attraction(),openStudio);
ZhiCourseUi.bindMotion(svg,dragDown,dragMove,dragEnd);
stepText('intro');say('点左边的摄影师，请客人来拍照。');
guide('pian-studio-guide','点左边的摄影师，我们来拍张照片。');

  })();
  (function follow(){
var svg=by('stage'), root=by('recognition');
var prompt=by('prompt'), steps=by('steps'), NS=svg.namespaceURI;
var mode='', words=0, question=0, busy=false, prettyGirl='';
var traces=[
 [[401,111],[400,142],[395,178],[389,220],[376,255],[348,285]],
 [[479,87],[476,109],[474,142]],
 [[404,150],[433,149],[461,144],[499,141]],
 [[397,204],[444,200],[481,193],[493,199],[487,231],[484,281]]
].map(path=>path.map(([x,y])=>[x-275,y-47])), names=['撇','竖','横','横折'];
var passengers=['goose','pig','cow'],animalNames=['白鹅','小猪','奶牛'];
var qs=[['片','头','白','男'],['厂','片','皮','头'],['片','飞','厂','白']];
function stage(m,index,tip){
 mode=m; root.dataset.stage=m;content.dataset.stage=m;
 steps.innerHTML=['学','认','读','练','写'].map(function(s,i){return index===i?'<b>'+s+'</b>':s;}).join('　');
 prompt.textContent=tip||'';
}
function el(tag, attrs, parent){var e=document.createElementNS(NS,tag);Object.keys(attrs).forEach(function(k){e.setAttribute(k,attrs[k]);});(parent||root).appendChild(e);return e;}
function label(x,y,t,size,fill,parent){var e=el('text',{x:x,y:y,'text-anchor':'middle','font-size':size,fill:fill||'#245461'},parent);e.textContent=t;return e;}
function bg(fill){root.textContent='';el('rect',{width:900,height:410,fill:fill});}
function card(x,y,w,h,t,size,parent){parent=parent||root;el('rect',{x:x,y:y,width:w,height:h,rx:14,fill:'#fffaf3',stroke:'#c3e9e9','stroke-width':2},parent);if(t)label(x+w/2,y+h/2+size*.35,t,size,'#245461',parent);}
function activate(g,fn,repeat){
 var used=false;
 bindAction(g,function(){if(used&&!repeat)return;used=true;fn();});
}
function hot(id,t,x,y,w,h,fn,draw,repeat){
 var g=el('g',{'class':'follow-action',role:'button',tabindex:'0','aria-label':t,'data-follow':id,transform:'translate('+x+' '+y+')'});
 if(draw)draw(g);else card(-w/2,-h/2,w,h,t,32,g);
 el('rect',{x:-w/2,y:-h/2,width:w,height:h,fill:'transparent'},g);
 activate(g,fn,repeat);
 return g;
}
function art(html,parent,transform){var g=el('g',transform?{transform:transform}:{},parent);g.innerHTML=html;return g;}
var envelope='<rect x="-111" y="-56" width="222" height="112" rx="14" fill="#f3c653" stroke="#dc9b3b" stroke-width="4"/><path d="M-104-52L0 13 103-52" fill="#f3aa45" stroke="#e39637" stroke-width="3"/><path d="M0 22Q-42 2-36-16Q-31-31-15-23L0-16 14-24Q35-29 37-12Q42 3 0 22Z" fill="#ee5b61" stroke="#d54a52" stroke-width="4"/><circle cx="80" cy="24" r="13" fill="none" stroke="#a66432" stroke-width="2"/>';
function postBird(parent){art('<path d="M-67 22q-41 2-56-20q28-6 55 5m-6 26q-44 15-49-9q18-17 52-6" fill="#428ebc"/><ellipse cx="-18" cy="24" rx="68" ry="38" fill="#45acd2"/><ellipse cx="22" cy="-13" rx="44" ry="49" fill="#3ba5c8"/><path d="M48-17l36 12-36 11Z" fill="#eead4c"/><ellipse cx="35" cy="-17" rx="15" ry="18" fill="#f7fcf0"/><circle cx="40" cy="-18" r="8" fill="#223759"/><path d="M-20 11q-34-18-32-53q6-22 12-5l11-12 9 23 14-4q16 26 11 43Z" fill="#238bbd"/><path d="M-23-50q16-30 56-23q22 2 14 18l16 9q-42 10-86-4Z" fill="#334eb2"/><circle cx="40" cy="-63" r="6" fill="#f9da62"/><path d="M-16 50v22l-14 3m40-23 4 25 14-2" stroke="#da7549" stroke-width="5" fill="none"/>',parent,'translate(602 176)');
 art(envelope,parent,'translate(594 268) scale(.43)');}
function postcards(){
 stopGuide();stage('words',1,'');bg('#a5e5e9');root.dataset.words=String(words);
 ['M55 84q70-110 172-45','M379 365q181-88 406-5','M448 52q167 7 267-35'].forEach(function(d){el('path',{d:d,stroke:'#e8fbfa','stroke-width':3,opacity:.35,fill:'none'});});
 card(193,62,92,96,'片',62);
 if(words>=1)card(116,177,121,55,'照片',32);
 if(words>=2)card(252,177,121,55,'卡片',32);
 if(words>=3)card(116,256,257,58,'我把照片寄给奶奶。',24);
 if(words<2){
  var scale=words===0?.70:1, x=words===0?550:612, y=words===0?212:177;
  const postcard=hot('postcard',words===0?'点小照片':'点照片装进信封',x,y,231*scale,126*scale,function(){if(mode!=='words')return;words++;postcards();},function(g){
   var p=art('',g,'rotate(-12) scale('+scale+')');
   el('rect',{x:-107,y:-59,width:214,height:117,rx:4,fill:'#f0e2e8',stroke:'#fff8eb','stroke-width':7},p);
   art(prettyGirl,p,'translate(-164 -83) scale(.40)');
  });
  el('rect',{x:-119*scale,y:-65*scale,width:238*scale,height:130*scale,rx:14,class:'cue pian-control-cue'},postcard);
  guide(words===0?'pian-small-photo-guide':'pian-envelope-guide',words===0?'点一下小照片。':'再点一下照片，把它装进信封。');
 }else if(words===2){
  const seal=hot('seal','点心形封口寄信',611,180,223,116,function(){if(mode!=='words')return;words++;postcards();},function(g){art(envelope,g,'rotate(-12)');});
  el('circle',{r:23,class:'cue pian-control-cue'},seal);
  guide('pian-send-guide','点一下红色爱心。');
 }else{
  postBird(root);prompt.textContent='我把照片寄给奶奶。';
  for(var i=0;i<13;i++)el('circle',{cx:32+i*66,cy:35+(i*69)%290,r:5,fill:i%2?'#f493a3':'#f6d772',class:'confetti'});
  later(function(){wipe(reading);},1700);
 }
}
function wipe(next){
 var g=el('g',{class:'star-wipe'});
 el('rect',{width:900,height:410,fill:'#f8a18e'},g);
 for(var i=0;i<15;i++)label(28+(i%6)*170,100+Math.floor(i/6)*157,'★',133,i%2?'#ffcd97':'#ffe0a6',g);
 later(next,620);
}
function reading(){
 stopGuide();stage('read',2,'可以先读一读。不会录音，也不判音。');bg('#eec19e');
 art('<path d="M0 181L900 170v240H0Z" fill="#dc9883"/><path d="M270 0h386v239q8 37 61 91H207q62-44 63-91Z" fill="#fffbf6"/><path d="M251 0v292M673 0v291" stroke="#5d4a47" stroke-width="7"/><path d="M77 1h82v178H77Z" fill="#77c5d8" stroke="#b37c55" stroke-width="10"/><path d="M132 221q-36-116 108-128q-41 48-31 139q-45-21-77-11Z" fill="#554951"/><path d="M183 209v130l-55 58m55-58 52 45" stroke="#686479" stroke-width="8" fill="none"/><path d="M735 168h73l-9-33h-49Z" fill="#e1e4dc" stroke="#b4a9a0" stroke-width="5"/><path d="M772 166v164l-66 63m66-63 56 60" fill="none" stroke="#6b6d7e" stroke-width="7"/><path d="M838 249l42-46 17 58-62 27Z" fill="#e891aa"/>');
 label(758,44,'♥ ♥ ♥',25,'#b95869');
 hot('optional','自己读一读',112,331,146,42,function(){
  if(mode!=='read')return;
  root.querySelector('[data-follow="optional"]').remove();
  card(295,66,306,202,'',20);label(448,103,'自己读一读 · 不录音',20);
  label(448,155,'照片　　卡片',31);label(448,210,'我把照片寄给奶奶。',25);
 });
 hot('leave-read','继续练习',689,330,146,48,quiz);
}
var animals={
 goose:'<path d="M-17 14q-1-24 18-21q-12-34 10-39q18-1 18 11q-2 12-15 11q2 18 14 34q-3 23-25 23q-19 0-27-13l-12-7Z" fill="#fff5df"/><path d="M25-35l13 6-14 4M-2 32v10m13-10v10" stroke="#eea453" stroke-width="5"/><circle cx="20" cy="-35" r="3" fill="#35414b"/>',
 pig:'<path d="M-25-4q-15-6-10-19l15 4m43 2 13-6q4 13-8 22" fill="#ed92a2"/><ellipse rx="29" ry="28" fill="#f6adba"/><ellipse cx="1" cy="6" rx="12" ry="8" fill="#e584a0"/><path d="M-9 24v9m18-9v9" stroke="#cf748f" stroke-width="5"/><g fill="#743f59"><circle cx="-10" cy="-5" r="3"/><circle cx="12" cy="-5" r="3"/><circle cx="-3" cy="6" r="2"/><circle cx="5" cy="6" r="2"/></g>',
 cow:'<ellipse cy="15" rx="33" ry="32" fill="#f3e8d8"/><path d="M-26 11q20 13 11 26q-21-9-22-27Zm32 2q23-10 23 17q-16 15-24-3Z" fill="#384752"/><path d="M-18 37v11m33-11v11" stroke="#384752" stroke-width="10"/><path d="M-19-24l-8-18 17 10m24-1 16-9-5 18" fill="#e9b38e"/><ellipse cy="-15" rx="31" ry="28" fill="#fff4e3"/><path d="M-28-30q19-7 22 17q-14 20-28-2Z" fill="#384752"/><ellipse cx="3" cy="0" rx="20" ry="13" fill="#efa98e"/><circle cx="-14" cy="-19" r="5" fill="#e9e4dc"/><circle cx="-14" cy="-19" r="2" fill="#2c3a45"/><circle cx="13" cy="-19" r="3" fill="#2c3a45"/><circle cx="-4" cy="-1" r="2" fill="#965a54"/><circle cx="9" cy="-1" r="2" fill="#965a54"/>'
};
function animal(id,x,y,scale,hop,parent){
 var p=el('g',{transform:'translate('+x+' '+y+') scale('+scale+')','data-animal':id},parent);
 var g=art(animals[id],p);if(hop)g.classList.add('passenger-hop');
}
function tractor(parent){
 art('<path d="M433 206h73l13-84h92l24 72h56v85H515Z" fill="#e9544c" stroke="#bf403b" stroke-width="5"/><path d="M526 143h63l19 58h-94Z" fill="#ffe999"/><path d="M662 194v-73l-9-17" stroke="#aebdb6" stroke-width="9" fill="none"/><circle cx="556" cy="174" r="20" fill="#f0bd85"/><path d="M538 167q-4-25 25-21l17 11-27-1Z" fill="#376b85"/><path d="M561 181l13 3" stroke="#74462f" stroke-width="4"/><path d="M536 189q19 0 20 18h-27Z" fill="#65854f"/><path d="M288 231h176v51H286Z" fill="#9b5638" stroke="#743e2b" stroke-width="5"/><path d="M291 238v-22m169 21v-21m-172 35h175m-175 14h175" stroke="#c58857" stroke-width="6"/><path d="M525 236q10-43 50-40q54 0 58 45" stroke="#fd8e69" stroke-width="10" fill="none"/>',parent);
 [[330,293,33],[420,293,33],[570,273,45],[656,285,31]].forEach(function(w){var x=w[0],y=w[1],r=w[2];el('circle',{cx:x,cy:y,r:r,fill:r===33?'#694539':'#394957'},parent);el('circle',{cx:x,cy:y,r:r*.54,fill:'#c09552',stroke:'#e3bb63','stroke-width':4},parent);el('path',{d:'M'+(x-r*.7)+' '+y+'h'+r*1.4+'M'+x+' '+(y-r*.7)+'v'+r*1.4,stroke:'#9d7347','stroke-width':4},parent);el('circle',{cx:x,cy:y,r:8,fill:'#d7c68e'},parent);});
}
function logs(x,y,parent){
 var g=el('g',{transform:'translate('+x+' '+y+')','data-logs':'1'},parent);
 for(var i=0;i<4;i++){var dx=i%2*21,dy=Math.floor(i/2)*14;el('rect',{x:dx,y:dy,width:80,height:15,rx:8,fill:'#a9673d'},g);el('ellipse',{cx:dx+5,cy:dy+7,rx:7,ry:9,fill:'#deb276'},g);}
}
function quiz(){
 stopGuide();stage('quiz',3,'');bg('#b2edf3');root.dataset.question=String(question);
 art('<circle cx="282" cy="61" r="41" fill="#ffd867"/><path d="M0 193q85-82 223-50q207 76 447-55q111 11 230 84v212H0Z" fill="#f6d66b"/><path d="M0 226q145-108 322-93q118-105 274-57q82 15 104 98q101-45 200 44v116H0Z" fill="#8bd389"/><path d="M0 243q339-39 900 0v163H0Z" fill="#f8e689"/><path d="M0 361q234 13 524-7t376 0v56H0Z" fill="#ab774c"/><path d="M189 355h210l12 24H178Z" fill="#c79057" stroke="#9e6843" stroke-width="3"/>');
 if(question<3){
 art('<path d="M633 210l31-127h27l40 127z" fill="#9a6547" stroke="#855335" stroke-width="6"/><path d="M654 142l55 58m-4-60-62 56" stroke="#e4b776" stroke-width="7"/><g class="rotor" fill="#fff7db"><rect x="614" y="58" width="126" height="14" rx="4"/><rect x="670" y="2" width="14" height="126" rx="4"/></g><circle cx="677" cy="65" r="12" fill="#b48753"/>');
 for(var i=0;i<7;i++)art('<path d="M0 44V-19m0 51Q-23 8-24-3q18 5 24 22m0 5Q17 4 25-1q-2 17-25 30" fill="#6ba94f" stroke="#5a933e" stroke-width="3"/><ellipse cy="-18" rx="8" ry="16" fill="#f6d45c"/>',root,'translate('+(24+i*29)+' 197)');
 }else {
 art('<path d="M700 182l93-77 107 89v113H700Z" fill="#fff0b6" stroke="#e89661" stroke-width="8"/><path d="M687 188l106-94 107 81v16l-107-79-93 89Z" fill="#da5b54"/><path d="M746 219h106v88H746Z" fill="#cc764d" stroke="#ebac6c" stroke-width="7"/><path d="M749 223l100 80m0-80-100 80" stroke="#f1bc72" stroke-width="5"/>');
 logs(211,219,root);
 }
 var truck=el('g',{'data-truck':'1',class:question===3?'farm-drive':''});
 if(question<3)logs(337,181,truck);
 tractor(truck);
 var spots=[[379,196,.73],[417,216,.7],[333,178,.79]];
 for(var r=0;r<question;r++)animal(passengers[r],spots[r][0],spots[r][1],spots[r][2],false,truck);
 if(question===3){prompt.textContent='三位乘客都到农舍啦！';later(function(){wipe(writeStage);},1500);return;}
 animal(passengers[question],203,271,question===2?.86:.72,false,root);
 var reasons=['听音选字','卡 ？','照 ？'];
 card(105,83,151,64,reasons[question],32);
 prompt.textContent=question===0?'听一听，再选字。':'选对字，帮'+animalNames[question]+'跳上车。';
 const cards=qs[question].map(function(c,i){
  return hot('choice-'+i,c,287+i*110,331,83,62,function(){pick(c,spots);},null,true);
 });
 if(question===0)options.cueVoice.show({kind:'target',key:'pian-han',text:'片',
  update:ready=>cards.forEach(card=>card.setAttribute('aria-disabled',String(!ready)))});

}
function pick(c,spots){
 if(mode!=='quiz'||busy||question>2||question===0&&!options.cueVoice.mayChoose())return;
 if(c!=='片'){prompt.textContent='再看看题目。答对了，乘客才会上车。';return;}
 busy=true;var q=question;
 if(q===0)stopGuide();
 root.querySelectorAll('[data-follow^="choice-"]').forEach(function(g){g.remove();});
 var waiters=root.querySelectorAll('[data-animal="'+passengers[q]+'"]');
 if(waiters.length)waiters[waiters.length-1].remove();
 if(q>0)card(105,83,151,64,q===1?'卡片':'照片',32);
 var s=spots[q];animal(passengers[q],s[0],s[1],s[2],true,root.querySelector('[data-truck]'));
 prompt.textContent=animalNames[q]+'跳进拖斗啦！';
 later(function(){question++;busy=false;quiz();},1040);
}
function writeStage(){
 stage('write',4,'');bg('#ed9aae');
 art('<path d="M166 300q5-40 42-20q28-43 57 2q20 41-15 48h-78Z" fill="#c87470"/><path d="M672 330q13-49 61-41q33 6 42 46Z" fill="#93cc9a"/>');
 const writing=document.createElement('div');
 writing.className='shared-writing-host';
 content.appendChild(writing);
 writingCleanup=options.writing(writing,'片',traces,names,()=>{
  if(!active||mode!=='write')return;
  later(()=>{writingCleanup();writingCleanup=null;writing.remove();winner();},750);
 });
}
function winner(){
 stage('reward',4,'四笔都写完啦！');bg('#805e60');
 art('<path d="M218 268q217 52 467-16" stroke="#f2faff" stroke-width="26" fill="none"/><rect x="276" y="186" width="154" height="86" rx="27" fill="#ec7959"/><rect x="427" y="200" width="89" height="71" rx="16" fill="#ce9bd0"/><rect x="521" y="193" width="93" height="76" rx="16" fill="#ce9bd0"/><path d="M436 211h71m22-7h77" stroke="#ffcae5" stroke-width="13"/><g fill="#7271a8"><circle cx="304" cy="268" r="17"/><circle cx="379" cy="268" r="17"/><circle cx="466" cy="268" r="14"/><circle cx="564" cy="267" r="14"/></g>');
 label(450,103,'★　★　★',53,'#ffde72'); label(450,153,'胜利过关',33,'#fff0c8');
 hot('continue','继续学习',450,334,186,53,()=>{if(active&&mode==='reward')options.complete();});
}
svg.addEventListener('pian:glyph',function(e){prettyGirl=e.detail.girl;later(postcards,1050);},{once:true});

  })();
  return ()=>{
   if(!active)return;
   active=false;timers.forEach(id=>clearTimeout(id));timers.clear();
   if(writingCleanup)writingCleanup();
   content.remove();
  };
 }
 return Object.freeze({mount});
})();
