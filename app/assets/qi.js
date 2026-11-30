/* Hand-drawn EP22 garage art. Vehicle shapes, gauge and air hose remain separate layers. */
const QiArt=(()=>{
 'use strict';
 const e=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
 const p=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
 const r=(x,y,w,h,rr,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rr+'" fill="'+c+'"/>';
 const l=(d,c,w)=>'<path d="'+d+'" stroke="'+c+'" fill="none" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const a=(x,y,s,body,attr='')=>'<g transform="translate('+x+' '+y+') scale('+s+')" '+attr+'>'+body+'</g>';
 const word=(x,y,size,color)=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" text-anchor="middle" font-family="serif" font-size="'+size+'" font-weight="900">气</text>';
 const svg=(cls,body)=>'<svg class="qi-picture qi-'+cls+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+body+'</svg>';
 const pump=(c,light,base)=>l('M-37-57l23-36m-8 24h64m-65 25h55m-66 26h75q-3 48 16 68l12-7',c,18)+
   l('M-37-58l23-33m-7 21h60m-60 25h51m-62 25h71',light,4)+
   r(-17,-52,21,91,7,base)+r(-37,31,61,12,6,light)+r(-45,42,79,13,6,c);
 const backdrop=()=>{
   const wheel=(x,y,f)=>a(x,y,f,e(0,0,45,45,'#655c6a')+e(0,0,26,26,'#dcd6d3')+e(0,0,19,19,'#e9e3d6')+
      [-17,0,17].map((q,i)=>e(q,0,4+i,4+i,'#8f8893')).join(''));
   const wrench=(x,y,s)=>a(x,y,s,l('M0 45V-5','#8e98a8',11)+p('M-12-31v17q2 19 14 20 12-3 14-20v-15l-10 9H-3Z','#929ba9')+e(0,47,6,6,'#e6ded5'));
   return p('M0 0H1000V500H0Z','#f4e2c8')+p('M0 343h1000v157H0Z','#e0d5ce')+
     l('M0 406h1000m-882 39h401m-132 27h493','#c7b8b8',4)+
     r(615,71,366,298,12,'#8eaac9')+r(624,83,344,263,8,'#787b9a')+r(627,86,338,160,6,'#aabfdd')+
     [107,129,151,173,195,217,239].map(y=>l('M633 '+y+'h326','#8da9cc',5)).join('')+
     p('M0 40h68v326H0Z','#c57670')+r(8,63,48,85,8,'#ed9588')+
     wheel(139,104,.8)+wheel(211,111,.57)+wrench(292,117,.83)+wrench(322,117,1)+
     a(382,110,1,l('M0 41V-11','#d8756a',12)+r(-18,-23,42,16,6,'#9095a5'))+
     a(441,132,.95,l('M-18-24H3v16h20v23h-15','#8b8299',8))+
     r(112,260,387,101,10,'#cd857a')+r(106,257,398,15,7,'#efae91')+
     [126,227,331,434].map(x=>r(x,286,56,12,7,'#a5686b')).join('')+
     r(303,212,89,45,7,'#658dbf')+r(294,211,103,13,5,'#7ba9d6')+
     l('M330 214v-16h25v15','#6585ac',6)+r(157,218,108,35,7,'#db776f')+l('M192 218v-12h33v12','#a96367',6)+
     a(516,251,.75,p('M-27-24h55l-8 30h-37Z','#c89277')+
        e(-14,-36,15,25,'#88a97d')+e(13,-38,17,25,'#89b88d')+r(-31,-26,61,8,4,'#ddb49b'));
 };
 const tire=(x,y,full,tag)=>a(x,y,1,full?e(0,0,39,42,'#4c4a62')+e(0,0,25,26,'#77788b')+e(0,0,15,15,'#c5cbd1'):
   p('M-38 26q-10-15 2-41 15-29 40-25 28 2 35 29 6 20 0 38-22 11-77-1Z','#4c4a62')+
   e(0,-7,24,24,'#77788b')+e(0,-7,13,14,'#c5cbd1'),tag);
 function driver(bus,smile){
   const hair=bus?'#9a6353':'#6c91be';
   return e(0,26,33,26,bus?'#5b8ebf':'#f2e5d9')+e(3,-3,26,24,'#efb799')+
     p('M-25-12q-3-31 27-30 23 3 28 26L17-11l-2-10L8-12l-5-9-5 10-9-6-4 10Z',hair)+
     (bus?p('M-16 8q15-6 28-4l17 11q-6 18-20 16-20 0-25-23Z','#976150'):r(-26,-22,59,7,4,'#e1f2ff'))+
     e(-7,-6,4,5,'#594657')+e(14,-6,4,5,'#594657')+
     l(smile?'M-4 10q11 9 21-1':'M1 14q7-7 16-4','#794b58',3);
 }
 function vehicle(bus){
   const shape=bus?p('M-235 41v-139q0-30 39-30h343q56 3 81 47l35 61v69Z','#5394cb')+
    r(-222,-114,431,74,14,'#bce5ea')+p('M187-112q26 10 47 72h-49Z','#8fc2d9')+
    r(-236,-30,482,15,3,'#d3e9ea')+r(-67,-110,119,150,6,'#70add0')+
    l('M-11-98v128m-216-71h449m-371-51v47m306-47v48','#457eb2',6)+
    a(160,-74,.82,driver(true,false),'data-driver-frown')+a(160,-74,.82,driver(true,true),'data-driver-smile'):
    p('M-235 25v-46h122v-36q7-43 47-53H67q35 16 67 77l99 12q34 8 40 55v23h-511Z','#79bd80')+
    p('M-96-50q4-26 28-40H57l58 54H-96Z','#b2dbd3')+
    r(-220,-9,166,13,4,'#9bd28d')+r(-235,7,494,14,4,'#e7cf76')+
    a(17,-59,.89,driver(false,false),'data-driver-frown')+a(17,-59,.89,driver(false,true),'data-driver-smile')+l('M-104-34h229m-229 12v58m229-62v62','#70ad76',5);
   return shape+r(-242,42,513,12,5,'#7894aa')+e(259,21,13,12,'#ffe1a0')+
     [-150,161].map((x,i)=>'<g data-qi-wheel="'+i+'">'+tire(x,51,false,'data-tire-flat')+
       tire(x,51,true,'data-tire-round')+'</g>').join('');
 }
 function garage(){
   const gauge=a(158,294,1,e(0,0,49,49,'#f7d489')+e(0,0,38,38,'#fff3db')+
     l('M-24 7a26 26 0 1 1 48 0','#b2dfdc',8)+
     '<g data-qi-gauge>'+l('M0 12V-28','#dc8e60',5)+'</g>'+e(0,0,5,5,'#9690a8'));
   return svg('garage',backdrop()+
     [0,1].map(i=>'<g data-qi-car="'+i+'">'+vehicle(Boolean(i))+'</g>').join('')+
     r(68,440,257,38,12,'#d3a26e')+r(58,433,277,18,9,'#edc77c')+
     '<path data-qi-hose fill="none" stroke="#514a67" stroke-width="10" stroke-linecap="round"/>'+
     '<rect data-qi-nozzle width="26" height="14" rx="6" fill="#6d9cce"/>'+
     a(190,391,1.03,'<g data-qi-pump-head>'+pump('#5a9fd1','#a8e2ee','#7093c4')+'</g>')+
     gauge+'<g data-qi-finish-mark>'+word(226,435,164,'#f2fcff')+'</g>');
 }
 function attachGarage(svg){
   const get=selector=>svg.querySelector(selector);
   const gauge=get('[data-qi-gauge]'),handle=get('[data-qi-pump-head]'),hose=get('[data-qi-hose]');
   const nozzle=get('[data-qi-nozzle]'),mark=get('[data-qi-finish-mark]');
   const cars=Array.from(svg.querySelectorAll('[data-qi-car]'),el=>({
     el,wheels:Array.from(el.querySelectorAll('[data-qi-wheel]'),w=>[w.querySelector('[data-tire-flat]'),w.querySelector('[data-tire-round]')]),
     frown:el.querySelector('[data-driver-frown]'),smile:el.querySelector('[data-driver-smile]'),shown:null
   }));
   let lastBit=-1,lastCar=-1,lastPressure=-1,lastPhase='',lastWhole=null,lastAge=-1;
   const on=(node,visible)=>node.setAttribute('visibility',visible?'visible':'hidden');
   return (state,pumping=false)=>{
     const bit=state.filled[state.car], leaving=state.phase==='depart', noCar=state.phase==='finish'||state.phase==='done';
     const shift=state.phase==='shift', pressure=state.pumps/3;
     const x=713+(leaving?Math.min(1,state.age/900)*450:0),y=382-(bit===3?9:bit?4:0);
     const tire=state.tire, active=cars[state.car];
     if(lastPhase!==state.phase||lastCar!==state.car){
       cars.forEach((c,i)=>on(c.el,!noCar&&state.car===i));
       on(mark,noCar);svg.dataset.phase=state.phase;svg.dataset.car=state.car;svg.dataset.tire=tire;
     }
     if(lastCar!==state.car||lastBit!==bit){
       active.wheels.forEach(([flat,round],i)=>{
         const full=Boolean(bit&(1<<i));on(flat,!full);on(round,full);
       });
       on(active.frown,bit!==3);on(active.smile,bit===3);
       svg.dataset.filled=bit;
     }
     if(lastCar!==state.car||lastBit!==bit||lastPhase!==state.phase||leaving&&state.age!==lastAge){
       active.el.setAttribute('transform','translate('+x+' '+y+') scale(.89)');
       const movement=shift?Math.min(1,state.age/650):0;
       const target=713+(-150+((tire===1?1:movement)*311))*.89;
       const contact=noCar||leaving?false:true;
       hose.setAttribute('d',contact?'M186 421Q246 479 360 464T'+target+' '+(y+45):'M186 421q81 65 92 20l-17-32');
       nozzle.setAttribute('x',contact?target-12:249);
       nozzle.setAttribute('y',contact?y+39:400);
     }else if(shift&&state.age!==lastAge){
       const target=713+(-150+Math.min(1,state.age/650)*311)*.89;
       hose.setAttribute('d','M186 421Q246 479 360 464T'+target+' '+(y+45));nozzle.setAttribute('x',target-12);
     }
     if(pressure!==lastPressure){
       gauge.setAttribute('transform','rotate('+(-116+226*pressure)+')');
       svg.dataset.pressure=state.pumps;
     }
     if(lastWhole!==pumping){
       lastWhole=pumping;handle.setAttribute('transform',pumping?'translate(0 11)':'translate(0 0)');
     }
     lastBit=bit;lastCar=state.car;lastPressure=pressure;lastPhase=state.phase;lastAge=state.age;
   };
 }
 function horned(color,secondary){
   return p('M-38-38q-20-13-16-42 26 3 35 24m42 4q10-24 35-28 4 27-15 44','#ffe7a8')+
     e(0,-9,46,43,color)+e(-13,-17,13,16,'#fff8df')+e(14,-17,13,16,'#fff8df')+
     e(-9,-18,5,7,'#55405e')+e(18,-18,5,7,'#55405e')+l('M-11 10q11 9 25-1',secondary,4)+
     e(-25,32,17,10,color)+e(26,32,17,10,color);
 }
 function balloon(angry){
   const f=angry?l('M-49-23l27 13m49 0 27-14M-19 35q20-15 40 0','#925063',6):
     l('M-49-15q12-12 27 0m48 0q12-11 27 0m-75 29q18 13 42 0','#a9626c',5);
   return e(0,0,117,97,'#dc737c')+e(-18,-11,92,75,'#ee8e8e')+l('M-102-35q102-36 198 1m-208 32q117-27 222 2m-203 43q94-24 181 0','#d17883',5)+
     p('M-60-14-68-70-20-41h45l42-28-7 59 4 19q-4 42-65 47-56-2-62-43Z','#ffd8ce')+
     e(-49,19,13,8,'#f3a1a1')+e(49,20,13,8,'#f3a1a1')+f+e(1,17,8,5,'#dd8290')+
     l('M-54 77l19 69m86-68-23 68','#a7849b',5)+
     p('M-71 158q40-39 107-19l35 17 21 31-17 29-129 2q-29-22-17-60Z','#efd181')+
     p('M74 170l45-18-16 28 18 21-45 2Z','#e58e78')+a(-4,172,.62,horned('#ae95d9','#775a9a'))+
     p('M-72 196q65 12 154-9l-8 26q-58 24-132 1Z','#e2b56c');
 }
 function know(phase){
   const bg=p('M0 0H1000V500H0Z','#aee6ec');
   if(!phase)return svg('know',bg+a(589,287,2.28,pump('#de90b2','#ffc5d9','#b295d1')));
   const tether=phase===1?l('M570 388q137 62 191-114','#db91b4',9):'';
   return svg('know',bg+tether+a(532,354,1.46,pump('#de90b2','#ffc5d9','#b295d1'))+
     '<g class="'+(phase===3?'qi-balloon-rise':'')+'">'+a(763,phase===3?155:196,1.04,balloon(phase===2))+'</g>'+
     (phase===1?a(642,193,.41,horned('#eac979','#ab805b')):'')+
     (phase===2?a(604,199,.38,horned('#9fbde5','#647dad')):''));
 }
 function scene(){
   const cloud=p('M-52 10q-18-18 8-28 12-30 43-19 32-31 52 2 26 2 22 20-7 25-40 23Z','#f7fff6');
   const tree=e(0,-67,51,61,'#dbb7d6')+e(-28,-57,38,35,'#edc4da')+
     l('M0-33V22m0-31 20-19','#a78ba4',11)+e(27,-60,39,46,'#e1c4e4');
   return p('M0 0H1000V500H0Z','#a9dff1')+a(108,104,.76,cloud)+a(480,112,1.07,cloud)+a(831,114,.84,cloud)+
     p('M0 390q186-201 300-100l91 52 137-143q98-15 188 115 108-134 284 29v157H0Z','#d5bfe2')+
     p('M0 419q200-90 462-42 294 58 538-33v156H0Z','#a9d2ab')+
     p('M237 500q201-80 303-80 147 0 229 80Z','#f7dca5')+
     a(119,389,.79,tree)+a(919,365,.96,tree)+a(856,378,.6,tree);
 }
 function castle(height){
   const tower=(x,level)=>a(x,0,level,r(-30,-155,60,148,16,'#86bce3')+
     r(-38,-156,76,20,12,'#ffe394')+p('M-38-153q5-61 41-63 28 9 35 65Z','#96c9ea')+
     e(0,-190,14,10,'#c2e5f3')+r(-24,-76,48,13,8,'#a3d4e8'));
   return '<g transform="scale(1 '+height+')">'+r(-194,-128,389,134,26,'#ed9bbf')+
     l('M-186-119h374','#ffcabe',12)+[-165,-118,-70,-24,24,70,118,165].map(x=>r(x-13,-143,27,32,7,'#f9cb99')).join('')+
     tower(-174,1)+tower(170,.97)+tower(-136,1.18)+tower(129,1.18)+
     p('M-69 2v-84q0-76 68-77 68 1 68 77V2Z','#7daade')+
     p('M-43 0v-75q0-48 42-49 41 2 41 49V0Z','#c9eafa')+
     p('M-75-153q24-51 73-74 47 25 76 74Z','#ed88b0')+
     p('M-2-214l9 17 21 4-15 14 2 20-17-10-17 10 2-20-15-14 21-4Z','#f9dc71')+'</g>';
 }
 function play(turn,done){
   const h=[.37,.61,.81,1.00][turn+(done?1:0)],party=turn===2&&done;
   const inflate='<g class="'+(done?'qi-castle-animate':'')+'">'+a(636,428,1.13,castle(h))+'</g>';
   const flags=party?[[407,234],[471,184],[547,173],[739,172],[802,212],[861,259]].map(([x,y],i)=>
      l('M'+x+' '+y+'l8 50','#aaa3ba',2)+e(x,y,19,24,['#f4c55d','#a9d587','#ee929e'][i%3])).join(''):'';
   const visitors=party?[[544,422,'#92c881'],[619,421,'#ba9bde'],[682,424,'#e0ac88'],[732,422,'#89b9dc']]
       .map(([x,y,c])=>a(x,y,.54,horned(c,'#8e698a'))).join(''):'';
   return svg('park',scene()+inflate+flags+visitors+a(214,418,.83,horned('#a58acf','#7c5ba4'))+
       l('M308 429q43 38 139-32','#75aaba',7)+a(313,403,.71,pump('#6abeca','#b4e5e8','#80a5ce')));
 }
 function quiz(){
   const tent=a(162,333,1,p('M-110-15 0-170l109 156v87h-219Z','#f0bd91')+
      p('M-110-15 0-170 108-15Zm0 0 110-155-45 155m45-155 45 155 64 0Z','#79add6')+
      p('M-39 73V12h78v61Z','#9abada'));
   return svg('robot-park',scene()+p('M0 407h1000v93H0Z','#f3ce98')+tent+
     a(830,366,1,r(-21,-72,42,140,8,'#7fb0dc')+p('M-53-68q5-68 53-72 49 2 52 72Z','#eed081')));
 }
 const plaything=(index)=>{
   if(index===0)return a(51,52,.56,horned('#e9a9ca','#946b9f'));
   if(index===2)return r(11,46,81,34,14,'#83b68b')+r(23,38,55,35,9,'#b8d893')+
      l('M23 75h57','#72957f',9)+[25,44,65,83].map(x=>e(x,76,5,5,'#c2d3a1')).join('');
   return r(30,49,41,39,8,'#a492cc')+r(18,21,64,35,9,'#efcf79')+
      l('M51 19V9','#ba8f6a',4)+e(37,37,7,7,'#7b6975')+e(62,37,7,7,'#7b6975')+r(39,66,25,10,3,'#d3caef');
 };
 return Object.freeze({garage,attachGarage,know,play,quiz,plaything});
})();
