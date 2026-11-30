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
 return Object.freeze({garage,attachGarage,svg,pump,driver,e,p,r,l,a,word});
})();
