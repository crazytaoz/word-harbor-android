/* EP45 local illustrations. The same crossroads is used for all three traffic scenes. */
const TenArt=(()=>{
 'use strict';
 const {p,r,e,a,l,rep}=TwoArt;
 const wrap=(name,art)=>'<svg class="ten-art ten-art-'+name+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+art+'</svg>';
 const names={ambulance:'救护车',yellow:'黄小车',fire:'消防车',bus:'绿公交',dump:'橘斗翻斗车',pink:'粉小车',police:'警车',blue:'蓝小车',red:'红条纹车',tank:'蓝罐车',tow:'吊臂拖车',tractor:'红拖拉机'};
 function HOUSE(color){
  return r(-37,-22,74,68,12,color)+r(-10,11,21,35,6,'#ba8a83')+
     r(-30,-9,17,15,4,'#e5eef4')+r(15,-9,15,15,4,'#e5eef4')+
     p('M-49-19 0-63l46 43-13 5H-37Z','#f8efe6')+l('M-42-20Q-25-10-15-19t29 0 27-4','#fff9ee',8);
 }
 const arrow=(cx,cy,rot)=>a(cx,cy,1,'<g transform="rotate('+rot+')">'+
    l('M-40 0h72m-17-15L32 0 15 15','#f6f2e5',6)+'</g>');
 function signal(on){
   return r(-11,-49,23,39,5,'#6e6277')+r(-4,-10,8,45,2,'#8c7989')+
      e(1,-40,6,5,on==='red'?'#ed706d':'#846978')+e(1,-29,6,5,'#c7a276')+
      e(1,-18,6,5,on==='green'?'#a7d27d':'#718375');
 }
 const candy=(color)=>l('M0 2v-71','#ecd4bc',5)+e(0,-64,22,20,color)+l('M-12-66q2-13 18-7 12 5 4 16-7 7-14 1','#fce8d7',3);
 function road(board,lit){
   return r(0,0,1000,500,0,board?'#accb8c':'#b8ce98')+
    r(0,165,1000,197,0,'#ded5cb')+r(393,0,217,500,0,'#ded5cb')+
    r(0,178,1000,173,0,'#9e98a2')+r(406,0,191,500,0,'#9e98a2')+
    rep(10,i=>l('M'+(i*103)+' 170h47m-47 185h47','#f7e9d9',4))+
    rep(5,i=>l('M397 '+(i*111)+'v34m206-34v34','#f7e9d9',4))+
    arrow(154,326,0)+arrow(837,201,0)+arrow(566,91,90)+arrow(445,426,90)+
    [[75,92,board?'#bba5cb':'#e6adad'],[224,104,'#9ebcdb'],[701,95,'#e6c48c'],[898,126,'#e5a7ba'],
      [117,446,'#e8c58a'],[311,457,'#d9a7bd'],[745,454,'#a6c1d8'],[916,441,'#dfbfa0']].map(([x,y,c],i)=>a(x,y,.83+((i%3)*.05),HOUSE(c))).join('')+
    [[152,153,'#e5a5b7'],[315,135,'#a5bacd'],[784,153,'#dfb680'],[45,445,'#dbb1c4'],[244,488,'#e7ae7a'],[847,486,'#b9a5cf']].map(([x,y,c])=>a(x,y,.78,candy(c))).join('')+
    rep(12,i=>e((i*147+51)%1000,i%2?149:400,14+i%3*4,9+i%2*3,i%3?'#94b880':'#9cb97d'))+
    (board&&!lit?a(222,425,.8,e(-13,0,15,17,'#f0c464')+e(14,-1,15,17,'#e39e8e')+e(-13,-2,5,7,'#fff1d8')+e(14,-2,5,7,'#fff1d8')+e(-12,-2,2,4,'#73576c')+e(16,-2,2,4,'#73576c')):a(668,149,.9,signal(lit||'red')));
 }
 const ink={ambulance:'#efe7dd',yellow:'#ebc16e',fire:'#d67475',bus:'#87ad86',dump:'#788cb7',pink:'#e5a5ad',police:'#6a76a3',blue:'#9bbfd3',red:'#e18d8b',tank:'#7f9fc7',tow:'#dca171',tractor:'#d07276'};
 function car(kind){
   const big=kind==='bus',width=big?132:66;
   const tag=kind==='fire'?'119':kind==='police'?'110':kind==='ambulance'?'120':'';
   const mark=kind==='ambulance'?l('M-14-6v13m-7-6h14','#d66976',5):kind==='red'?l('M-25-4h42m-42 8h42','#f8e9de',2):
     kind==='fire'?l('M-24-10h38m-38 5h38m-32-5v5m9-5v5m9-5v5m9-5v5','#f6ccaf',2):
     kind==='dump'?p('M-34-14h34L-4 12h-29Z','#e4a57b'):
     kind==='tow'?l('M-25 8l27-17 9 4m1-3 4 10','#e8c088',5):
     kind==='tank'?e(-17,0,16,12,'#86b9d0')+r(-28,-6,6,11,3,'#d9888a'):
     kind==='police'?r(-6,-16,13,6,2,'#de8ea0')+r(2,-16,6,6,2,'#9cc8db'):'';
   return r(-width/2-1,-15,width+2,34,11,'#8d8092')+
    r(-width/2,-18,width,32,10,ink[kind])+
    r(big?36:11,-14,big?20:12,23,5,'#d0e7e8')+
    (big?rep(5,i=>r(-55+i*16,-11,12,16,3,'#bbd9d9')):'')+
    rep(2,i=>e(width/2-5,-9+i*17,3,3,'#f9d898'))+mark+
    (kind==='tractor'?r(-25,-20,12,42,5,'#665575')+r(14,-17,7,31,4,'#775e80'):'')+
    (tag?'<text x="-4" y="8" text-anchor="middle" fill="#fff5e9" font-weight="bold" font-size="9">'+tag+'</text>':'');
 }
 function point(v){
   return v.axis==='h'?[502+78*(v.at+(v.length-1)/2),259]:[502,259+69*v.at];
 }
 function renderCar(v,classes){
   const [x,y]=point(v);
   return a(x,y,1,'<g class="'+classes+'"><g transform="rotate('+(v.axis==='h'?0:90)+')">'+car(v.kind)+'</g></g>');
 }
 function traffic(s,vehicles){
   const remaining=vehicles.filter(v=>s.left.includes(v.id));
   const scene=road(s.board)+remaining.map(v=>renderCar(v,v.id===s.move?'ten-exit ten-exit-'+v.axis:v.id===s.blocked?'ten-blocked':'')).join('');
   const stuck=remaining.find(v=>v.id===s.blocked);
   const smoke=stuck?a(point(stuck)[0]-20,point(stuck)[1]-5,1,'<g class="ten-smoke">'+rep(5,i=>e(-i*6,-19-i*7,6+i,5+i,'#6b6272'))+'</g>'):'';
   const reveal=s.phase==='reveal'?'<text x="502" y="335" text-anchor="middle" class="ten-reveal" fill="#fff9db" stroke="#b2d68b" stroke-width="8" paint-order="stroke" font-size="192" font-weight="bold">十</text>':'';
   return '<div class="ten-board-wrap '+(s.phase==='pan'?'ten-board-pan':'')+'">'+wrap('street',scene+smoke+reveal)+'</div>'+
     remaining.map(v=>{
       const [x,y]=point(v),wide=v.axis==='h',w=wide?(v.length===2?138:69):45,h=wide?48:68;
       return '<button type="button" class="ten-car" data-ten-car="'+v.id+'" data-axis="'+v.axis+'" aria-label="'+names[v.kind]+'" style="left:'+((x-w/2)/10)+'%;top:'+((y-h/2)/5)+'%;width:'+(w/10)+'%;height:'+(h/5)+'%" '+(s.phase==='drive'?'':'disabled')+'></button>';
     }).join('')+
     '<p class="ten-indicator">第 '+(s.board+1)+' 段路</p><p class="ten-tip" role="status">'+
     (s.blocked?'前面还有车，先让挡路的车走。':s.phase==='pan'?'沿路去下一个十字路口。':s.phase==='reveal'?'路畅通了！路口像一个「十」。':'点一点前面没车的车，让它先走。')+'</p>';
 }
 function intro(){
  return wrap('intro',r(0,0,1000,500,0,'#c4d9ab')+a(493,250,.98,TwoArt.blueDog())+
     r(371,189,259,170,24,'#f7dfa4')+'<text x="499" y="320" fill="#8b8761" text-anchor="middle" font-weight="bold" font-size="128">十</text>');
 }
 function recognize(n){
   const mini=r(60,190,880,149,18,'#9c9aa9')+r(403,21,193,463,18,'#9c9aa9')+
     arrow(238,248,0)+arrow(775,247,0)+arrow(500,125,90)+arrow(504,428,90);
   const busy=n>=3?[{kind:'fire',axis:'h',at:-3,length:1},{kind:'yellow',axis:'h',at:-2,length:1},{kind:'blue',axis:'v',at:0,length:1},{kind:'red',axis:'v',at:1,length:1}].map(v=>renderCar(v,'')).join(''):
     n>=1?renderCar({kind:'bus',axis:'h',at:2,length:2},'ten-crossing'):'';
   return wrap('recognize',r(0,0,1000,500,0,'#b9dfe7')+a(n?672:509,n?255:263,n?.60:.75,mini+busy+a(740,190,1,signal(n>=3?'red':'green'))));
 }
 function reading(n,ok){
   const paths=[[['police',106,260,'h']],[['blue',504,80,'v'],['fire',107,260,'h']],[['bus',502,88,'v']]];
   const cars=ok?paths[n].map(([kind,x,y,axis])=>a(x,y,1,'<g class="ten-pass ten-pass-'+axis+'"><g transform="rotate('+(axis==='v'?90:0)+')">'+car(kind)+'</g></g>')).join(''):'';
   return wrap('reading',road(0,'green')+cars+(ok?'<text x="504" y="214" fill="#fff1e0" text-anchor="middle" font-size="68">👍</text>':''));
 }
 function quiz(n,ok,end){
   const count=end?4:n+(ok?1:0);
   return '<div data-ten-scoops="'+count+'" data-ten-topped="'+Boolean(end)+'">'+PowerArt.quiz(n,ok,end)+'</div>';
 }
 function cactus(x,y,k,flower){
   return a(x,y,k,l('M0 19v-102m0 58q-30-4-33-34m33 43q32-9 32-38','#91ad78',19)+
    l('M1 9v-73','#abc48c',2)+
    (flower?e(-1,-86,14,7,'#f6ecd8')+e(0,-91,6,14,'#f8eddb')+e(0,-88,5,5,'#e9bb78'):''));
 }
 function writing(){
   return wrap('writing',r(0,0,1000,500,0,'#efc582')+
      p('M0 355q109-43 220 14 230 49 416-12 124-39 364 11v132H0Z','#e4ae76')+
      cactus(124,435,1.52,true)+cactus(218,388,.61,false)+cactus(837,426,1.2,false)+cactus(922,367,.69,false)+
      rep(12,i=>e((i*89+38)%998,451+(i%3)*15,11,3,'#ecc991')));
 }
 return Object.freeze({wrap,traffic,intro,recognize,reading,quiz,writing});
})();
