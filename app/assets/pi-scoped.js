/* Scoped lesson preview. The formal listening cue is approved separately. */
const PiLessonUi=(()=>{
'use strict';
const template="<main id=\"pi-stage\" data-stage=\"learn\"><canvas id=\"pi-field\" width=\"1000\" height=\"500\" aria-label=\"按住画面拖动手电筒，找到五只披羊皮的狼\"></canvas>\n<header><button id=\"pi-restart\" type=\"button\" aria-label=\"重玩搜寻\">↶</button><nav aria-label=\"课程阶段\"><b id=\"pi-learn\">学</b> <b id=\"pi-know\">认</b> <b id=\"pi-read-nav\">读</b> <b id=\"pi-quiz-nav\">练</b> <b id=\"pi-write-nav\">写</b></nav><div id=\"pi-count\" role=\"progressbar\" aria-label=\"找到的羊皮狼\" aria-valuemin=\"0\" aria-valuemax=\"5\" aria-valuenow=\"0\"></div><button id=\"pi-pause\" type=\"button\" aria-label=\"暂停\"><span aria-hidden=\"true\"></span></button></header>\n<p id=\"pi-hint\" role=\"status\">按住画面拖动手电筒，找出披羊皮的狼</p>\n<button type=\"button\" id=\"pi-resume\" hidden>继续搜寻</button>\n<section id=\"pi-recognition\" aria-label=\"皮字认字开场\" hidden><button type=\"button\" id=\"pi-reveal\" aria-label=\"点一点小狼\">☝</button>\n<div id=\"pi-glyph\" hidden>皮</div><div id=\"pi-vocab\" hidden><span>皮毛</span><span>皮球</span><p>小狼真顽皮。</p></div>\n<div class=\"know-sheep\" aria-hidden=\"true\" hidden><i></i><i></i></div>\n<button type=\"button\" id=\"pi-recognize-next\" aria-label=\"继续读字\" hidden>›</button></section>\n<section id=\"pi-reading\" class=\"view kitchen\" aria-label=\"厨房读字\" hidden>\n<div class=\"robot\" aria-hidden=\"true\"><div class=\"robot-eyes\">● ●</div><i></i></div><div class=\"purple\" aria-hidden=\"true\"><span>• •</span></div><div class=\"kitchen-bin\" aria-hidden=\"true\"></div><div class=\"kitchen-machine\" aria-hidden=\"true\"><i></i><i></i></div>\n<div class=\"scene-hearts\" aria-hidden=\"true\">♥ ♥ ♥</div><button id=\"pi-extra-reading\" type=\"button\">查看补编自读卡</button><div class=\"read-panel\" hidden><p id=\"pi-read-card\">皮</p><p id=\"pi-read-note\">自读预览 · 补编词卡 · 不录音、不判音</p>\n<button type=\"button\" id=\"pi-read-next\">下一张</button><button type=\"button\" id=\"pi-read-skip\">跳过自读</button></div>\n</section>\n<section id=\"pi-practice\" class=\"view city\" aria-label=\"城市旋翼礼盒\" hidden>\n<div class=\"cityscape\" aria-hidden=\"true\"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class=\"city-cafe\" aria-hidden=\"true\"></div><div class=\"city-tree\" aria-hidden=\"true\"></div><div class=\"city-back-van\" aria-hidden=\"true\"><i></i></div><div class=\"city-fence\" aria-hidden=\"true\"></div>\n<p id=\"pi-quiz-prompt\" role=\"status\"></p><button id=\"pi-quiz-listen\" type=\"button\" hidden aria-label=\"播放题目读音\"><span aria-hidden=\"true\">♫</span></button><div id=\"pi-gifts\"></div>\n<div class=\"receivers\" aria-label=\"礼物收件人\"><span><svg viewBox=\"0 0 90 132\" role=\"img\" aria-label=\"兔\"><ellipse cx=\"46\" cy=\"125\" rx=\"33\" ry=\"5\" fill=\"#6e76644c\"/><ellipse cx=\"33\" cy=\"23\" rx=\"8\" ry=\"21\" fill=\"#f3ddd4\" transform=\"rotate(-13 33 23)\"/><ellipse cx=\"58\" cy=\"21\" rx=\"7\" ry=\"21\" fill=\"#f3ddd4\" transform=\"rotate(13 58 21)\"/><ellipse cx=\"32\" cy=\"18\" rx=\"3.5\" ry=\"13\" fill=\"#e69f9f\" transform=\"rotate(-13 32 18)\"/><ellipse cx=\"59\" cy=\"18\" rx=\"3.5\" ry=\"13\" fill=\"#e69f9f\" transform=\"rotate(13 59 18)\"/><path d=\"M25 92V119q8 8 18 2v-18h7v17q9 8 19 0l-2-29z\" fill=\"#576e78\"/><path d=\"M27 67Q46 61 64 68L76 106Q48 118 18 106z\" fill=\"#ee7894\"/><path d=\"M27 75q-9 3-13 13t9 11l9-15m28-8q11 1 17 13t-9 12l-9-17\" fill=\"#f3d9d3\"/><path d=\"M30 78 Q45 92 62 77\" stroke=\"#fff1d8\" stroke-opacity=\".6\" stroke-width=\"4\" fill=\"none\"/><ellipse cx=\"46\" cy=\"53\" rx=\"27\" ry=\"26\" fill=\"#f3d9d3\"/><ellipse cx=\"47\" cy=\"63\" rx=\"19\" ry=\"13\" fill=\"#ffe2b7\"/><path d=\"M32 52h.1 M57 52h.1\" stroke=\"#36434d\" stroke-width=\"7\" stroke-linecap=\"round\"/><path d=\"M45 62q4 6 8-.5\" stroke=\"#816052\" fill=\"none\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M31 86l14 5-13 7zm28 0l-14 5 13 7z\" fill=\"#f7c4c6\"/></svg></span><span><svg viewBox=\"0 0 90 132\" role=\"img\" aria-label=\"狐\"><ellipse cx=\"46\" cy=\"125\" rx=\"33\" ry=\"5\" fill=\"#6e76644c\"/><path d=\"M60 106q34 9 29-19-10 14-29 8z\" fill=\"#d87955\"/><path d=\"M22 51L19 19 41 35H52L75 18 72 49z\" fill=\"#d87955\"/><path d=\"M23 27l14 11H25zm47-1L56 38h12z\" fill=\"#f7cca6\"/><path d=\"M25 92V119q8 8 18 2v-18h7v17q9 8 19 0l-2-29z\" fill=\"#576e78\"/><path d=\"M27 67Q46 61 64 68L76 106Q48 118 18 106z\" fill=\"#735daf\"/><path d=\"M27 75q-9 3-13 13t9 11l9-15m28-8q11 1 17 13t-9 12l-9-17\" fill=\"#dc865f\"/><path d=\"M30 78 Q45 92 62 77\" stroke=\"#fff1d8\" stroke-opacity=\".6\" stroke-width=\"4\" fill=\"none\"/><ellipse cx=\"46\" cy=\"53\" rx=\"27\" ry=\"26\" fill=\"#dc865f\"/><ellipse cx=\"47\" cy=\"63\" rx=\"19\" ry=\"13\" fill=\"#ffe2b7\"/><path d=\"M32 52h.1 M57 52h.1\" stroke=\"#36434d\" stroke-width=\"7\" stroke-linecap=\"round\"/><path d=\"M45 62q4 6 8-.5\" stroke=\"#816052\" fill=\"none\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M25 73L17 58q15 9 27-1l-2 17zm45 1l8-16q-15 9-26-1l3 17z\" fill=\"#ffe2b7\"/></svg></span><span><svg viewBox=\"0 0 90 132\" role=\"img\" aria-label=\"熊\"><ellipse cx=\"46\" cy=\"125\" rx=\"33\" ry=\"5\" fill=\"#6e76644c\"/><circle cx=\"23\" cy=\"31\" r=\"13\" fill=\"#d89456\"/><circle cx=\"69\" cy=\"31\" r=\"13\" fill=\"#d89456\"/><circle cx=\"23\" cy=\"31\" r=\"6\" fill=\"#f2bc79\"/><circle cx=\"69\" cy=\"31\" r=\"6\" fill=\"#f2bc79\"/><path d=\"M25 92V119q8 8 18 2v-18h7v17q9 8 19 0l-2-29z\" fill=\"#576e78\"/><path d=\"M27 67Q46 61 64 68L76 106Q48 118 18 106z\" fill=\"#89be90\"/><path d=\"M27 75q-9 3-13 13t9 11l9-15m28-8q11 1 17 13t-9 12l-9-17\" fill=\"#e7a762\"/><path d=\"M30 78 Q45 92 62 77\" stroke=\"#fff1d8\" stroke-opacity=\".6\" stroke-width=\"4\" fill=\"none\"/><ellipse cx=\"46\" cy=\"53\" rx=\"27\" ry=\"26\" fill=\"#e7a762\"/><ellipse cx=\"47\" cy=\"63\" rx=\"19\" ry=\"13\" fill=\"#ffe2b7\"/><path d=\"M32 52h.1 M57 52h.1\" stroke=\"#36434d\" stroke-width=\"7\" stroke-linecap=\"round\"/><path d=\"M45 62q4 6 8-.5\" stroke=\"#816052\" fill=\"none\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M31 78Q45 88 61 76l2 9Q48 94 32 85l2 12H27z\" fill=\"#e98579\"/></svg></span><span><svg viewBox=\"0 0 90 132\" role=\"img\" aria-label=\"鹿\"><ellipse cx=\"46\" cy=\"125\" rx=\"33\" ry=\"5\" fill=\"#6e76644c\"/><path d=\"M31 39L23 10m45 29L75 8\" stroke=\"#996950\" stroke-width=\"7\" stroke-linecap=\"round\"/><path d=\"M30 27L16 19m55 8l12-11\" stroke=\"#996950\" stroke-width=\"5\"/><path d=\"M25 40L8 31q2 15 16 17m43-8l15-10q0 17-15 18\" fill=\"#d99a69\"/><path d=\"M25 92V119q8 8 18 2v-18h7v17q9 8 19 0l-2-29z\" fill=\"#576e78\"/><path d=\"M27 67Q46 61 64 68L76 106Q48 118 18 106z\" fill=\"#bf80ad\"/><path d=\"M27 75q-9 3-13 13t9 11l9-15m28-8q11 1 17 13t-9 12l-9-17\" fill=\"#d99a69\"/><path d=\"M30 78 Q45 92 62 77\" stroke=\"#fff1d8\" stroke-opacity=\".6\" stroke-width=\"4\" fill=\"none\"/><ellipse cx=\"46\" cy=\"53\" rx=\"27\" ry=\"26\" fill=\"#d99a69\"/><ellipse cx=\"47\" cy=\"63\" rx=\"19\" ry=\"13\" fill=\"#ffe2b7\"/><path d=\"M32 52h.1 M57 52h.1\" stroke=\"#36434d\" stroke-width=\"7\" stroke-linecap=\"round\"/><path d=\"M45 62q4 6 8-.5\" stroke=\"#816052\" fill=\"none\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M29 77l15 18 17-18-6 22H37z\" fill=\"#fff2d6\"/></svg></span></div>\n<p id=\"pi-quiz-feedback\" role=\"status\"></p><div id=\"pi-parcel\" aria-hidden=\"true\" hidden></div></section>\n<section id=\"pi-writing\" class=\"view desert\" aria-label=\"沙漠写皮字\" hidden>\n<div class=\"cactus left\" aria-hidden=\"true\"></div><div class=\"cactus right\" aria-hidden=\"true\"></div>\n<svg id=\"pi-board\" viewBox=\"0 0 300 300\" role=\"img\" aria-label=\"皮字田字格，按顺序描五笔\">\n<rect x=\"1\" y=\"1\" width=\"298\" height=\"298\" rx=\"22\" fill=\"#fffff2\"/>\n<path d=\"M150 0V300 M0 150H300\" stroke=\"#dedaca\" stroke-width=\"1.5\" stroke-dasharray=\"6 6\"/>\n<g id=\"pi-guides\"></g><g id=\"pi-ink\"></g><circle id=\"pi-stroke-start\" r=\"8\" fill=\"#ffb452\" stroke=\"#fff4dd\" stroke-width=\"3\"/>\n</svg><p id=\"pi-write-hint\" role=\"status\">从亮点开始描第 1 笔</p>\n<div id=\"pi-pi-reward\" hidden aria-label=\"五笔完成\">★<span>五笔写完啦！</span></div>\n</section>\n<section id=\"pi-course-finish\" class=\"view return-map\" aria-label=\"课程结束预览\" hidden>\n<div class=\"mini-route\"><span>白</span><span>测60</span><strong>皮 ✓</strong><span>只</span></div>\n<p>「皮」写好了！</p><button id=\"pi-course-continue\" type=\"button\">继续学习</button><button type=\"button\" id=\"pi-course-replay\">重玩「皮」</button>\n</section>\n<div id=\"pi-kitchen-stars\" aria-hidden=\"true\" hidden>★ ✦ ★ ✧ ★ ✦ ★</div></main>";
function mount(root, options){
 if(!root||root.childNodes.length)throw Error('Pi mount requires an empty host');
 root.classList.add('pi-host');root.innerHTML=template;
 let disposed=false,lanternFrame=0;
 const scene=(function(){
const by=id=>root.querySelector('[id="pi-'+id+'"]');
const canvas=by('field'), g=canvas.getContext('2d'), stage=by('stage');
const W=canvas.width,H=canvas.height;
const flock=[
 [48,174,.74,'plain'],[179,216,1,'wolf'],[245,252,.96,'plain'],
 [480,169,.76,'plain'],[559,151,.75,'wolf'],[626,175,.80,'plain'],[580,226,.95,'dark'],
 [767,208,.88,'plain'],[877,213,1.02,'wolf'],[968,155,.90,'plain'],
 [272,365,1.03,'plain'],[390,344,1.07,'wolf'],[502,277,.74,'pig'],
 [632,400,1.10,'plain'],[739,312,.72,'dog'],[815,378,1.09,'wolf'],[941,385,1,'dark'],[855,448,.68,'pig']
].map((v,id)=>({x:v[0],y:v[1],s:v[2],kind:v[3],id})).sort((a,b)=>a.y-b.y);
const picked=new Set(), icons=[];
let mode='learn', x=500,y=236, pointer=null,start=null,moved=false, focus=null, focusSince=0, catchReadyAt=0,
 last=0, elapsed=0, pop=null, finish=0, finishAt=0, paused=false, pausedAt=0, doneCount=0, wrong=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
for(let i=0;i<5;i++){
 by('count').insertAdjacentHTML('beforeend','<svg viewBox="0 0 42 32" aria-hidden="true"><path fill="currentColor" d="M5 8 15 11 19 6 27 9 36 4 35 15 40 22 32 28 14 29 3 23 7 16Z"/><circle cx="16" cy="18" r="2" fill="#e1f4bd"/><circle cx="27" cy="18" r="2" fill="#e1f4bd"/></svg>');
 icons.push(by('count').lastElementChild);
}
const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
function oval(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);g.fill();}
function poly(c,points){g.fillStyle=c;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();}
function stroke(c,w,points){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();}
function grad(x1,y1,x2,y2,stops){const fill=g.createLinearGradient(x1,y1,x2,y2);stops.forEach(([v,c])=>fill.addColorStop(v,c));return fill;}
function eyes(offset,kind){
 for(const i of [-1,1]){oval(i*8+offset,-2,4.6,5,'#fff9cf');oval(i*8+offset+1,-1,2.4,3,'#263f47');}
 if(kind==='wolf'){stroke('#376957',3,[[offset-13,-8],[offset-4,-6]]);stroke('#376957',3,[[offset+5,-6],[offset+12,-9]]);}
}
function wool(color){[[0,0,36,31],[-24,-5,24,24],[20,-8,24,23],[2,-22,27,19],[-20,14,24,19],[15,17,28,21]].forEach(p=>oval(...p,color));}
function sheep(a,t){
 g.save();g.translate(a.x,a.y);g.scale(a.s,a.s);
 if(a.kind==='wolf'&&picked.has(a.id)){g.restore();return;}
 oval(0,40,44,10,'#4e906c');
 let bob=reduced?0:Math.sin(t/570+a.id*2)*2.1;
 g.translate(0,bob);
 if(a.kind==='pig'||a.kind==='dog'){
  let pig=a.kind==='pig',c=pig?'#efb1b8':'#ddaa6c';
  oval(0,5,27,27,c);oval(-20,-10,9,13,c);oval(20,-10,9,13,c);eyes(0,'');
  oval(4,11,13,9,pig?'#e495a4':'#f3d09d');oval(5,9,5,3,'#885377');g.restore();return;
 }
 const fill=grad(0,-38,0,37,[[0,'#fdfff8'],[.46,'#d7f0e2'],[1,'#a4cfbf']]);
 for(const i of [-1,1]){rect(i*23-4,17,8,19,'#95a38c');oval(i*23,36,5,4,'#586b54');}
 wool(fill);
 const ox=a.id%2?-8:11;
 if(a.kind==='wolf'){
  poly('#447f70',[[ox-19,-7],[ox-18,-28],[ox-5,-17],[ox+9,-16],[ox+17,-31],[ox+20,-6]]);
  poly('#ddc092',[[ox-17,-21],[ox-10,-13],[ox-16,-11]]);
  oval(ox,2,22,17,'#508e79');oval(ox+6,10,16,8,'#c7d7a8');eyes(ox,'wolf');oval(ox+13,5,5,4,'#305a55');
  oval(ox-9,-22,10,7,fill);oval(ox+2,-25,11,7,fill);
 }else{
  const c=a.kind==='dark'?'#6c7776':'#d6b694';
  oval(ox-23,-4,8,5,c);oval(ox+23,-4,8,5,c);oval(ox,3,22,16,c);eyes(ox,'');
  oval(ox+3,11,8,4,a.kind==='dark'?'#506561':'#b28b72');oval(ox-9,-12,11,7,fill);oval(ox+2,-15,11,7,fill);oval(ox+10,-12,8,6,fill);
 }
 g.restore();
}
function grass(t){
 rect(0,0,W,H,grad(0,0,0,H,[[0,'#3f7b80'],[.26,'#75b78e'],[1,'#81cb97']]));
 poly('#60a88a',[[0,148],[165,72],[275,130],[415,102],[560,139],[708,93],[855,140],[1000,72],[1000,200],[0,200]]);
 rect(0,133,W,H-133,grad(0,130,0,H,[[0,'#83cb8d'],[1,'#78bb86']]));
 for(let i=0;i<36;i++){const u=(i*313+107)%W,v=178+(i*109)%320;oval(u,v,6+i%9,3,'#6fb78a');}
 stroke('#a67566',12,[[240,126],[646,129],[1020,150]]);stroke('#936654',8,[[240,140],[646,147],[1020,174]]);
 for(let i=0;i<13;i++){const u=250+i*62,v=125+i*2;stroke('#ae7f68',12,[[u,v-18],[u,v+53]]);stroke('#88645f',3,[[u-3,v-10],[u-3,v+43]]);}
 rect(13,79,99,61,'#bf9e7c');poly('#d49a71',[[4,80],[55,38],[121,79]]);rect(51,99,33,40,'#8a6f6b');
 stroke('#a57756',7,[[132,207],[132,302]]);oval(132,207,35,38,'#b67351');oval(132,207,28,31,'#ebe5bb');
 poly('#4b7465',[[112,196],[122,201],[127,189],[137,194],[148,189],[152,204],[147,219],[121,221]]);
 stroke('#b87446',7,[[110,230],[154,181]]);
 flock.forEach(a=>sheep(a,t));
}
function wolfHero(t){
 g.save();g.translate(stage.dataset.revealed==='true'?551:365,270+(reduced?0:9*Math.sin(t/315)));g.scale(2.4,2.4);
 oval(0,79,69,11,'#cc9fbb');poly('#4b837b',[[-27,51],[-72,39],[-82,18],[-57,29],[-12,36]]);
 oval(-3,25,30,44,'#4d887a');oval(9,26,18,26,'#dfdfb8');oval(-20,63,12,16,'#3c7268');oval(23,61,14,12,'#4b8678');
 [[-28,18],[-34,-4],[-34,-24],[-20,-44],[0,-51],[20,-43],[-48,35],[-59,42]].forEach(([a,b])=>oval(a,b,13,13,'#fff4fa'));
 poly('#5a9587',[[-21,-42],[-21,-69],[2,-51],[25,-48],[38,-62],[37,-34]]);
 poly('#dfbb83',[[-17,-49],[-16,-63],[-5,-48]]);
 oval(6,-26,34,25,'#4d847c');oval(19,-17,30,13,'#d8dcbb');oval(46,-17,8,6,'#3b6a61');
 g.save();g.translate(0,-36);eyes(5,'wolf');g.restore();
 stroke('#39695d',5,[[12,21],[34,23],[40,31]]);g.restore();
}
function draw(){
 if(mode==='know'){
  rect(0,0,W,H,grad(0,0,W,H,[[0,'#ecd0e4'],[.55,'#f8e3f0'],[1,'#efcbe0']]));
  oval(613,340,380,95,'#f8dfeb');oval(324,145,250,57,'#efd5e8');wolfHero(elapsed);return;
 }
 grass(elapsed);
 const shade=g.createRadialGradient(x,y,58,x,y,97);
 shade.addColorStop(0,'rgba(136,249,180,.12)');shade.addColorStop(.63,'rgba(33,184,139,.23)');shade.addColorStop(1,'rgba(10,25,42,.86)');
 rect(0,0,W,H,shade);
 g.strokeStyle='rgba(232,255,170,.43)';g.lineWidth=2;g.beginPath();g.arc(x,y,76,0,Math.PI*2);g.stroke();
 if(wrong&&elapsed<wrong.until){oval(wrong.x,wrong.y,21,19,'rgba(223,248,207,.26)');}
 if(pop&&elapsed<pop.until){
  const n=1-(pop.until-elapsed)/720;
  if(!reduced){poly('rgba(255,235,118,.37)',[[pop.x-28,0],[pop.x+30,0],[pop.x+62,pop.y],[pop.x-65,pop.y]]);}
  g.save();g.textAlign='center';g.textBaseline='middle';g.font='bold 72px system-ui';g.lineWidth=5;g.strokeStyle='#fff4c0';g.fillStyle='#ed765c';
  g.strokeText('皮',pop.x,pop.y-(reduced?0:32*n));g.fillText('皮',pop.x,pop.y-(reduced?0:32*n));g.restore();
 }
 if(finish&&elapsed+630>finish&&!reduced){
  const z=Math.max(0,1-(finish-elapsed)/630);
  for(let i=0;i<12;i++){
   const cx=(i*263+70)%W,cy=(i*101+91)%H;
   g.save();g.translate(cx,cy);g.rotate(i);g.globalAlpha=Math.min(1,z*1.35);const q=[];
   for(let j=0;j<10;j++){const a=j*Math.PI/5-Math.PI/2,r=(j%2?34:66)*z;q.push([Math.cos(a)*r,Math.sin(a)*r]);}
   poly(['#fec690','#ffdceb','#fff2c8','#f49d9a'][i%4],q);g.restore();
  }
 }
}
function target(){
 let best=null, dist=Infinity;
 for(const a of flock){if(picked.has(a.id))continue;
  const d=Math.hypot((a.x-x)*.98,a.y-y);
  if(d<34*a.s+9&&d<dist){best=a;dist=d;}
 }
 return best;
}
function trackLanternTarget(now){
 const a=target();
 if(a!==focus){focus=a;focusSince=now;}
 return a;
}
function tick(t){
 if(disposed||!root.isConnected)return;
 const dt=last?Math.min(50,Math.max(0,t-last)):0;last=t;
 if(!paused){
  elapsed+=dt;
  if(mode==='learn'&&pointer!==null&&moved&&!finish){
   // Time the gesture with the monotonic clock, not the capped animation step.
   // Pointer moves also reset focus so a quick departure between frames never accrues dwell.
   const a=trackLanternTarget(t), held=Math.max(0,t-focusSince);
   if(a&&held>=250&&a.kind==='wolf'&&t>=catchReadyAt){
    picked.add(a.id);updateCount();
    pop={x:a.x,y:a.y,until:elapsed+720};focus=null;focusSince=0;catchReadyAt=t+620;
    by('hint').textContent=picked.size===5?'五只都找到了！':'找到了！继续找剩下的羊皮狼';
    if(picked.size===5){finish=elapsed+1420;finishAt=t+1420;}
   }else if(a&&held>=370&&a.kind!=='wolf'&&(!wrong||wrong.id!==a.id)){
    wrong={id:a.id,x:a.x,y:a.y,until:elapsed+500};
    by('hint').textContent='这不是狼，继续拖动看看';
   }
  }
  if(mode==='learn'&&finish&&t>=finishAt){
   mode='know';stage.dataset.stage='know';by('recognition').hidden=false;
   canvas.setAttribute('aria-label','认字开场：披羊皮的狼与汉字皮');doneCount++;
   stage.dispatchEvent(new CustomEvent('wordharbor:pi-lantern-complete',{bubbles:true}));
  }
 }
 draw();lanternFrame=requestAnimationFrame(tick);
}
function input(e){
 const r=canvas.getBoundingClientRect();
 return {x:Math.min(W,Math.max(0,(e.clientX-r.left)*W/r.width)),y:Math.min(H,Math.max(0,(e.clientY-r.top)*H/r.height))};
}
function move(e){
 const p=input(e);x=p.x;y=p.y;
 if(start&&Math.hypot(x-start.x,y-start.y)>10)moved=true;
 if(moved)trackLanternTarget(performance.now());
}
function release(){pointer=null;start=null;moved=false;focus=null;focusSince=0;}
// Use the native touch input path on touch-capable WebViews.
 // Prefer native TouchEvents where supported; keep PointerEvents for a mouse or pen.
 const useTouchEvents=typeof TouchEvent==='function'&&'ontouchstart' in window&&navigator.maxTouchPoints>0;
 function beginPointer(id,e){
  if(paused||finish||mode!=='learn'||pointer!==null)return false;
  pointer=id;start=input(e);x=start.x;y=start.y;
  return true;
 }
 canvas.addEventListener('pointerdown',e=>{
  if((e.pointerType==='touch'&&useTouchEvents)||(e.pointerType==='mouse'&&e.button!==0))return;
  if(beginPointer(e.pointerId,e)&&canvas.setPointerCapture){
   try{canvas.setPointerCapture(e.pointerId);}catch(_){}
  }
 });
 canvas.addEventListener('pointermove',e=>{if(pointer===e.pointerId)move(e);});
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,e=>{if(pointer===e.pointerId)release();});
 if(useTouchEvents){
  const touchId=t=>'touch:'+t.identifier;
  const findTouch=e=>Array.from(e.changedTouches).find(t=>pointer===touchId(t));
  canvas.addEventListener('touchstart',e=>{
   const t=e.changedTouches[0];
   if(t&&beginPointer(touchId(t),t)&&e.cancelable)e.preventDefault();
  },{passive:false});
  canvas.addEventListener('touchmove',e=>{
   const t=findTouch(e);
   if(t){if(e.cancelable)e.preventDefault();move(t);}
  },{passive:false});
  for(const name of ['touchend','touchcancel'])canvas.addEventListener(name,e=>{
   if(findTouch(e)){if(e.cancelable)e.preventDefault();release();}
  },{passive:false});
 }
function updateCount(){by('count').setAttribute('aria-valuenow',String(picked.size));icons.forEach((icon,i)=>icon.classList.toggle('found',i<picked.size));}
function pause(value){
 const now=performance.now();
 if(value&&!paused){pausedAt=now;release();}
 if(!value&&paused){
  const gap=Math.max(0,now-pausedAt);
  if(finishAt)finishAt+=gap;
  if(catchReadyAt)catchReadyAt+=gap;
  pausedAt=0;
 }
 paused=value;by('resume').hidden=!paused;by('pause').setAttribute('aria-label',paused?'恢复':'暂停');
}
by('pause').addEventListener('click',()=>pause(!paused));by('resume').addEventListener('click',()=>pause(false));
const visibility=()=>{if(document.hidden&&mode==='learn')pause(true);};
document.addEventListener('visibilitychange',visibility);
by('restart').addEventListener('click',()=>{
 release();picked.clear();updateCount();elapsed=0;last=0;finish=0;finishAt=0;catchReadyAt=0;pop=null;wrong=null;x=500;y=236;mode='learn';stage.dataset.stage='learn';pause(false);
 by('recognition').hidden=true;by('hint').textContent='按住画面拖动手电筒，找出披羊皮的狼';
 canvas.setAttribute('aria-label','按住画面拖动手电筒，找到五只披羊皮的狼');
});

lanternFrame=requestAnimationFrame(tick);
return {dispose:function(){cancelAnimationFrame(lanternFrame);document.removeEventListener('visibilitychange',visibility);release();}};
})();
 const course=(function(){
const by=id=>root.querySelector('[id="pi-'+id+'"]');
const stage=by('stage'), views=['recognition','reading','practice','writing','course-finish'];
const prompts=['听音选字','？球','？毛'];
const quizRows=[['中','工','伞','皮'],['伞','厂','皮','工'],['中','飞','厂','皮']];
const read=['皮','皮毛','皮球','小狼真顽皮。'];
const strokes=[
 [[89,104],[127,98],[162,93],[196,86],[213,86],[199,102]],
 [[92,103],[90,127],[84,164],[74,196],[54,227],[38,245]],
 [[150,44],[150,70],[149,104],[147,136],[143,143]],
 [[120,147],[141,144],[163,141],[184,142],[174,165],[156,192],[136,215],[111,236]],
 [[125,161],[142,175],[162,195],[189,220],[221,242],[255,252]]
];
const receivers=[...stage.querySelectorAll('.receivers span')];
let kitchenRun=0, seq=0, cards=0, q=0, gifts=0, busy=false, written=0, pointer=null, drawn=[], index=0, finished=0;
const ns='http://www.w3.org/2000/svg';
function line(points,css){
 const e=document.createElementNS(ns,'polyline');e.setAttribute('points',points.map(v=>v.join(',')).join(' '));
 if(css)e.setAttribute('class',css);return e;
}
const timers=new Set();
function later(ms,f){
  let s=seq;
  const timer=setTimeout(()=>{timers.delete(timer);if(!disposed&&s===seq)f();},ms);
  timers.add(timer);
}
function view(name){
 const keys={recognition:'know',reading:'read',practice:'quiz',writing:'write','course-finish':'done'};
 stage.dataset.stage=keys[name];views.forEach(k=>{by(k).hidden=k!==name;});
}
function recStart(){
 view('recognition');stage.dataset.revealed='false';by('reveal').hidden=false;
 by('glyph').hidden=true;by('vocab').hidden=true;by('recognize-next').hidden=true;
 stage.querySelector('.know-sheep').hidden=true;
}
stage.addEventListener('wordharbor:pi-lantern-complete',recStart);
by('reveal').addEventListener('click',()=>{
 if(stage.dataset.stage!=='know'||stage.dataset.revealed==='true')return;
 stage.dataset.revealed='true';by('reveal').hidden=true;by('glyph').hidden=false;
 later(500,()=>{by('vocab').hidden=false;stage.querySelector('.know-sheep').hidden=false;});
 later(950,()=>{by('recognize-next').hidden=false;});
});
by('recognize-next').addEventListener('click',()=>{
 if(stage.dataset.stage!=='know'||by('recognize-next').hidden)return;
 view('reading');cards=0;
 const ticket=++kitchenRun;
 stage.querySelector('.read-panel').hidden=true;
 by('extra-reading').hidden=false;
 by('kitchen-stars').hidden=true;
 later(6300,()=>{if(ticket===kitchenRun&&stage.dataset.stage==='read')leaveKitchen();});
});
by('extra-reading').addEventListener('click',()=>{
 if(stage.dataset.stage!=='read')return;
 kitchenRun++;by('extra-reading').hidden=true;stage.querySelector('.read-panel').hidden=false;showRead();
});
function leaveKitchen(){
 if(stage.dataset.stage!=='read'||!by('kitchen-stars').hidden)return;
 kitchenRun++;by('extra-reading').hidden=true;stage.querySelector('.read-panel').hidden=true;
 by('kitchen-stars').hidden=false;later(620,()=>{by('kitchen-stars').hidden=true;startQuiz();});
}
function showRead(){by('read-card').textContent=read[cards];by('read-next').textContent=cards<read.length-1?'下一张':'去练习';}
by('read-next').addEventListener('click',()=>{
 if(stage.dataset.stage!=='read')return;
 if(cards===read.length-1)leaveKitchen();else{cards++;showRead();}
});
by('read-skip').addEventListener('click',()=>{if(stage.dataset.stage==='read')leaveKitchen();});
function startQuiz(){
 q=0;gifts=0;busy=false;receivers.forEach(el=>{el.dataset.got='false';});
 by('practice').classList.remove('celebrate');view('practice');renderQuiz();
}
const listenButton=by('quiz-listen');
let playbackTicket=0;
function stopListening(){
 playbackTicket++;
 if(options&&typeof options.stopListening==='function')options.stopListening();
}
listenButton.addEventListener('click',()=>{
 if(stage.dataset.stage!=='quiz'||q!==0||busy||listenButton.disabled||(options.hidden&&options.hidden()))return;
 if(options.muted&&options.muted()){by('quiz-feedback').textContent='当前静音，请回地图打开声音后再听';return;}
 const ticket=++playbackTicket;
 let played=false;
 options.listen(()=>{
  if(ticket!==playbackTicket||disposed)return;
  if(!played)by('quiz-feedback').textContent='未能播放，点喇叭再试一次';
 },()=>{
  if(ticket!==playbackTicket||disposed)return;
  played=true;
  listenButton.setAttribute('aria-label','再听一遍');
  by('quiz-feedback').textContent='点一个旋翼礼盒，选出听到的字';
 });
});
function renderQuiz(){
 listenButton.hidden=q!==0;
 listenButton.disabled=!options||typeof options.listen!=='function';
 listenButton.setAttribute('aria-label','播放题目读音');
 by('quiz-prompt').textContent=prompts[q];
 by('quiz-feedback').textContent=q===0
  ?listenButton.disabled?'听音尚未配齐':'点喇叭听题'
  :'点一个旋翼礼盒，选出正确的字';
 by('gifts').textContent='';
 quizRows[q].forEach(ch=>{
  let b=document.createElement('button');b.type='button';b.textContent=ch;
  b.setAttribute('aria-label','礼盒 '+ch);b.addEventListener('click',()=>choose(ch,b));by('gifts').appendChild(b);
 });
}
function choose(ch,button){
 if(stage.dataset.stage!=='quiz'||busy)return;
 if(ch!=='皮'){button.classList.add('wrong');by('quiz-feedback').textContent='再看看，试一试另一个礼盒';later(580,()=>button.classList.remove('wrong'));return;}
 busy=true;stopListening();listenButton.hidden=true;by('quiz-feedback').textContent='找到了！礼盒飞去送礼啦';
 for(const b of by('gifts').children)b.disabled=true;
 const moving=by('parcel');moving.className='';moving.hidden=false;
 later(45,()=>moving.className='launch-'+(q+1));
 later(710,()=>{
  receivers[q+1].dataset.got='true';gifts++;moving.hidden=true;q++;
  if(q===quizRows.length){
   by('gifts').textContent='';by('quiz-prompt').textContent='三份礼物都送到了！';
   by('practice').classList.add('celebrate');later(1250,startWrite);
  }else{busy=false;renderQuiz();}
 });
}
const board=by('board'), marker=by('stroke-start'), ink=by('ink');
function densify(path,d){
 const out=[path[0]];
 for(let n=1;n<path.length;n++){
  let a=path[n-1],b=path[n],k=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/d);
  for(let i=1;i<=k;i++)out.push([a[0]+(b[0]-a[0])*i/k,a[1]+(b[1]-a[1])*i/k]);
 }return out;
}
const detailed=strokes.map(p=>densify(p,8));
function startWrite(){
 view('writing');written=0;pointer=null;drawn=[];index=0;ink.textContent='';by('guides').textContent='';
 for(const p of strokes)by('guides').appendChild(line(p));
 by('pi-reward').hidden=true;hintWrite();
}
function hintWrite(){
 const p=strokes[written][0];marker.hidden=false;marker.style.display='';marker.setAttribute('cx',p[0]);marker.setAttribute('cy',p[1]);
 by('write-hint').textContent='从亮点开始描第 '+(written+1)+' 笔';
}
function pt(e){let r=board.getBoundingClientRect(),size=Math.min(r.width,r.height);
 return [(e.clientX-r.left-(r.width-size)/2)*300/size,(e.clientY-r.top-(r.height-size)/2)*300/size];}
function near(a,b,d){return Math.hypot(a[0]-b[0],a[1]-b[1])<=d;}
function preview(){
 let p=ink.querySelector('.preview');if(p)p.remove();
 if(drawn.length>1)ink.appendChild(line(drawn,'preview'));
}
board.addEventListener('pointerdown',e=>{
 if(stage.dataset.stage!=='write'||written>=strokes.length||pointer!==null)return;
 let v=pt(e);if(!near(v,strokes[written][0],18)){by('write-hint').textContent='先从亮点起笔，再沿笔画拖动';return;}
 pointer=e.pointerId;board.setPointerCapture(pointer);drawn=[v];index=0;
});
board.addEventListener('pointermove',e=>{
 if(pointer!==e.pointerId)return;
 let v=pt(e),p=detailed[written],last=drawn[drawn.length-1];
 for(const x of densify([last,v],6).slice(1)){
  if(!near(x,p[index],31)&&!(index+1<p.length&&near(x,p[index+1],26))){reject();return;}
  while(index+1<p.length&&near(x,p[index+1],13))index++;
 }
 drawn.push(v);preview();
});
function reject(){
 pointer=null;drawn=[];index=0;preview();
 by('write-hint').textContent='沿灰色笔画拖到底，再试一次';
}
board.addEventListener('pointerup',e=>{
 if(pointer!==e.pointerId)return;
 const p=detailed[written];
 if(index<p.length-2||!near(pt(e),p[p.length-1],19)){reject();return;}
 pointer=null;drawn=[];preview();ink.appendChild(line(strokes[written]));written++;
 if(written<strokes.length)hintWrite();
 else{
  marker.style.display='none';by('pi-reward').hidden=false;by('write-hint').textContent='描完五笔啦！';
  later(1600,()=>{finished++;view('course-finish');});
 }
});
for(const k of ['pointercancel','lostpointercapture'])board.addEventListener(k,e=>{if(pointer===e.pointerId)reject();});
by('restart').addEventListener('click',()=>{
 stopListening();
 kitchenRun++;by('kitchen-stars').hidden=true;seq++;views.forEach(k=>by(k).hidden=true);stage.dataset.revealed='false';by('parcel').hidden=true;
 pointer=null;busy=false;written=0;cards=0;q=0;gifts=0;
});
by('course-replay').addEventListener('click',()=>by('restart').click());

let confirmed=false;
by('course-continue').addEventListener('click',()=>{
  if(confirmed||disposed||written!==strokes.length||finished<1||stage.dataset.stage!=='done')return;
  confirmed=true;
  if(options&&typeof options.complete==='function')options.complete();
});
return {dispose:function(){
  stopListening();
  for(const timer of timers)clearTimeout(timer);
  timers.clear();seq++;pointer=null;
}};
})();
 return function(){
  if(disposed)return;disposed=true;
  scene.dispose();course.dispose();root.textContent='';root.classList.remove('pi-host');
 };
}
return Object.freeze({mount});
})();
