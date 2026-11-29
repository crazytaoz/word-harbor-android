/* Independently drawn, layered SVG scenes for Episode 18. */
const BirdArt=(()=>{
  'use strict';
  const page=s=>'<svg class="bird-picture" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+s+'</svg>';
  const at=(x,y,scale,body,cls='')=>'<g class="'+cls+'" transform="translate('+x+' '+y+') scale('+scale+')">'+body+'</g>';
  const oval=(x,y,rx,ry,c,extra='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" '+extra+'/>';
  const line=(d,c,w,extra='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" '+extra+'/>';
  function woodpecker(side,phase){
    const flap=phase==='between'||phase==='done',action=phase==='peck'||phase==='reveal'||phase==='catch';
    return '<g transform="scale('+side+' 1)"><g class="bird-body-motion '+(action?'bird-pecking':flap?'bird-flapping':'bird-perched')+'">'+
      '<path d="M23 20q19-2 45 25L34 49 18 39Z" fill="#414982"/>'+
      oval(5,16,39,40,'#e29942')+oval(1,12,33,38,'#ffbe49')+
      '<path class="bird-wing" d="'+(flap?'M9 0C43-55 72-60 89-53 80-14 47 24 25 37Z':'M7-4q34-12 48 20-1 28-24 45-23-11-31-31Z')+'" fill="#394780"/>'+
      (flap?line('M26 18Q64-33 84-45M25 11Q46-32 67-44','#6c75b3',7):line('M17 17q12 7 23 5M18 31q10 9 22 7','#6877af',6))+
      '<path d="M-19-49q-18-11-10-27 12 5 17 16 5-20 19-20 6 12-6 24 23-10 31 4-1 10-21 17Z" fill="#ed7049"/>'+
      oval(-14,-31,32,31,'#ffc245')+oval(-23,-37,20,20,'#ffde77')+oval(-25,-36,15,17,'#fff7dd')+
      oval(-30,-37,7,9,'#343643')+oval(-32,-40,2.3,2.4,'#fff')+
      '<path d="M-41-36 -91-21 -43-15q9-11 2-21Z" fill="#f1a13d"/><path d="M-45-34 -87-22 -45-24Z" fill="#ffe37f"/>'+
      line('M-13 43l-9 14-14-2m43-8L-5 60l-13-1','#d7783e',6)+
      '</g></g>';
  }
  function tree(x,w,h,hue){
    const top=500-h, left=x-w/2, right=x+w/2;
    return '<path d="M'+left+' 500q24-141 11-300L'+(left+5)+' '+top+' '+(right-8)+' '+top+'q-13 175 9 365l11 95Z" fill="'+hue+'"/>'+
      '<path d="M'+(x-15)+' 292q-30-75-97-119m114 16q45-74 91-96" fill="none" stroke="'+hue+'" stroke-width="30" stroke-linecap="round"/>'+
      line('M'+(x-w*.29)+' '+top+'q19 162-1 415m'+(w*.59)+'-404q-26 175 10 400','#aa5d39',5,'opacity=".44"')+
      [170,245,344,402].map((y,i)=>oval(x+i%2*19,y,16+i*4,40-i*3,'none','stroke="#9d5737" stroke-width="2" opacity=".41"')).join('');
  }
  function hole(x,y,worm,live){
    const palette={yellow:'#ffe576',green:'#a7df60',blue:'#70c8e3'};
    return at(x,y,1,oval(0,0,23,18,'#d3904d')+oval(0,0,17,13,'#683b35')+
      (live?'<g class="bird-worm">'+oval(2,-8,12,18,palette[worm])+oval(2,-25,13,12,palette[worm])+
      oval(-2,-26,2,3,'#424059')+oval(7,-26,2,3,'#424059')+line('M0-19q4 3 8-1','#745341',2)+'</g>':''));
  }
  function forest(state){
    const s=state.step,forestTones=[['#8da1d5','#8779b1','#dcaa60','#dc8c4a'],['#a4a0cc','#ab72a7','#e2a655','#d88659'],
      ['#b6dcbe','#75bfa5','#cf9858','#64af83'],['#c5d7e6','#977cb0','#dd9a4e','#c88f59']][s.scene];
    const [sky,far,bark,leaf]=forestTones;
    const farTrees=[73,226,363,702,838,972].map((x,i)=>
      '<path d="M'+(x-32)+' 426q23-160 11-426h48q-7 232 12 426Z" fill="'+far+'" opacity="'+(i%2?.51:.73)+'"/>').join('');
    const foliage=[[77,45],[208,60],[339,21],[617,42],[804,53],[913,27],[746,463],[85,457]].map(([x,y],i)=>oval(x,y,100+i%2*26,40+i%3*10,leaf,'opacity=".7"')).join('');
    const live=state.phase==='worm'||state.phase==='catch', showHole=live||state.strikes>0||state.phase==='reveal';
    const targetArt=showHole?hole(s.x,s.y,s.worm,live&&state.phase!=='catch'):'';
    const distant=s.companions?[[170,225,-1],[706,176,1],[861,247,-1]].map(([x,y,d])=>at(x,y,.44,woodpecker(d,'ready'))).join(''):'';
    const wood=at(s.x+s.side*93,s.y+21,1.04,woodpecker(s.side,state.phase),'bird-woodpecker');
    const chips=['peck','reveal'].includes(state.phase)?'<g class="bird-chips">'+
      [[-28,-19],[23,-31],[8,-45],[-8,20],[31,10],[-25,-3]].map(([x,y],i)=>oval(s.x+x,s.y+y,5+i%3,3,'#ffd395')).join('')+'</g>':'';
    return page('<defs><linearGradient id="bird-sky" x2="0" y2="1"><stop stop-color="'+sky+'"/><stop offset="1" stop-color="#e9c8ac"/></linearGradient></defs>'+
      '<path d="M0 0H1000V500H0Z" fill="url(#bird-sky)"/>'+farTrees+foliage+
      tree(104,145,537,leaf)+tree(891,153,540,leaf)+
      tree(s.x+s.side*-23,185,546,bark)+distant+
      state.visibleHoles.map(p=>hole(p.x,p.y,p.worm,false)).join('')+targetArt+chips+wood+
      oval(193,480,188,37,leaf)+oval(746,496,238,24,leaf));
  }
  function parrot(palette,wing){
    const [body,bib,beak,crest,plume]=palette;
    return '<g class="bird-parrot '+(wing?'bird-parrot-moving':'')+'">'+
      '<path d="M22 26q38 8 48 45-19 2-45-18l16 25-26-13-7-32Z" fill="'+plume+'"/>'+
      oval(5,11,35,44,body)+oval(-4,15,26,32,bib)+
      '<path class="bird-parrot-wing" d="M12-6q33-10 44 23-4 30-20 31Q17 42 12-6Z" fill="'+plume+'"/>'+
      '<path d="M-18-58q-4-22 11-27 15 2 8 20 11-22 23-13 10 11-8 25Z" fill="'+crest+'"/>'+
      oval(-8,-32,33,32,body)+oval(-26,-36,14,17,'#fff7e5')+oval(-28,-37,6,9,'#3c415d')+oval(-29,-40,2,2,'#fff')+
      '<path d="M-30-30q-31-14-28 12 1 11 13 17 10-14 20-18Z" fill="'+beak+'"/>'+
      line('M-14 47l-13 12-9-2m27-7 7 7-11 6','#c87a4e',5)+'</g>';
  }
  const green=['#b8db63','#e8eb83','#f7af50','#f49a46','#76aa58'];
  const red=['#ef8787','#ffd39c','#e76d88','#69cad5','#638bd4'];
  const blue=['#77bfde','#c1ebdb','#f6c864','#77cde4','#665aa9'];
  function nest(x,y,hatched){
    return at(x,y,1,oval(0,4,58,17,'#cc9955')+oval(0,0,49,13,'#b08451')+
      [-17,17].map(i=>at(i,-9,1,oval(0,-5,15,21,'#bea0df')+
        (hatched?oval(0,-20,11,13,'#ffda6e')+oval(-4,-22,2.2,3,'#54415c')+
          oval(4,-22,2.2,3,'#54415c')+'<path d="M-5-17H5L0-12Z" fill="#db9144"/>':'')+
        (hatched?'<path d="M-14-9 -5-13 0-8 6-14 14-9q-2 22-14 22T-14-9Z" fill="#c6aaf0"/>':''))).join('')+
      line('M-56 4q44 24 110 0M-44 15q40 14 87-1','#e2ba71',4));
  }
  function recognize(phase){
    const bg='<path d="M0 0H1000V500H0Z" fill="#aee4ec"/><path d="M0 368q158-63 303-29 210 39 330 13 213-56 367 15v133H0Z" fill="#b9d990"/>';
    const bark='<path d="M738 487q36-66 20-142-17-97-7-242l58-18q-6 236 3 312 4 52 22 90Z" fill="#ab7955"/>'+
      line('M778 263q-66-73-116-71M780 305q63-46 115-53','#ab7955',28);
    const shade=[[603,121,79],[673,85,74],[755,73,99],[845,89,100],[905,145,78],[797,137,89]]
      .map(([x,y,r],i)=>oval(x,y,r,r*.79,['#a9d79d','#86c891','#a1d482'][i%3])).join('');
    const front=phase===0?at(627,291,1.42,parrot(red,true))+
      '<text x="617" y="345" fill="#214966" opacity=".7" text-anchor="middle" font-family="serif" font-size="151" font-weight="900">鸟</text>':
      at(881,222,.94,parrot(red,false))+
      (phase>=1?at(577,403,.91,parrot(green,phase===1))+at(686,421,.81,parrot(blue,phase===1)):'')+
      (phase>=2?nest(phase===3?680:857,phase===3?184:322,phase===3):'');
    return page(bg+oval(126,385,85,52,'#90cec0')+oval(915,419,138,63,'#9bc786')+bark+shade+front);
  }
  function singing(turn,practiceDone){
    const arch='<path d="M192 433V155Q199 54 500 54t308 101v278" fill="none" stroke="#b48fe3" stroke-width="40"/>';
    const bulbs=Array.from({length:21},(_,i)=>{const t=i*Math.PI/20;return oval(500-Math.cos(t)*300,190-Math.sin(t)*115,5,5,'#ffefd0');}).join('');
    const audio=x=>at(x,343,1,'<rect x="-39" y="-65" width="78" height="135" rx="15" fill="#7251a3"/>'+
      oval(0,-29,24,25,'#473f87')+oval(0,28,25,25,'#44387b')+oval(0,-28,12,12,'#927fc7')+oval(0,29,13,13,'#8c70b9'));
    return page('<path d="M0 0H1000V500H0Z" fill="#5655a1"/><path d="M0 376H1000V500H0Z" fill="#6053a7"/>'+
      '<path d="M0 0H191Q149 172 114 384L0 430ZM1000 0H809Q851 172 886 384l114 46Z" fill="#5a9bd9"/>'+
      '<path d="M18 0h34q30 173 17 397L18 423ZM982 0h-34q-30 173-17 397l51 26Z" fill="#375caa"/>'+
      arch+bulbs+'<path d="M302 0h47l92 372H211Zm177 0h43l91 403H385Zm166 0h50l97 372H555Z" fill="#ffe6ad" opacity=".15"/>'+
      '<path d="M498 356l104 47 152 12-100 29 38 48-193-25-186 28 33-49-87-27 146-14Z" fill="#79c6ea"/>'+
      audio(146)+audio(857)+[[322,359,red,0],[508,342,green,1],[695,359,red,2]].map(([x,y,p,n])=>
        at(x,y,n===1?1.14:.88,parrot(p,practiceDone&&(turn===2||turn===n)))).join(''));
  }
  function trainCar(n){
    const colors=['#f5aa64','#e87994','#a2b66e','#78b6d6'];
    const cargo=['<path d="M-18-16 6-44 24-18Z" fill="#f6cb50"/>','<path d="M-20-17v-24H0v24m3 0v-15h21v15" fill="#f29b50"/>',
      '<path d="M3-20v-29h14v12H9v17Z" fill="#f6ca66"/><circle cx="14" cy="-46" r="7" fill="#ffe3a0"/>','<path d="M-16-18v-31H10v31m0 0v-21h15v21" fill="#f2b953"/>'];
    return cargo[n]+'<rect x="-30" y="-20" width="60" height="25" rx="5" fill="'+colors[n]+'"/>'+
      oval(-18,8,8,8,'#714e92')+oval(18,8,8,8,'#714e92');
  }
  function engine(){
    return '<rect x="-48" y="-32" width="100" height="36" rx="8" fill="#efa36a"/>'+
      '<rect x="-44" y="-66" width="44" height="63" rx="7" fill="#f49196"/>'+
      '<rect x="-36" y="-58" width="29" height="26" rx="6" fill="#ccedee"/>'+
      oval(-22,-45,10,10,'#5999cd')+oval(-25,-47,2,2,'#fff')+oval(-19,-47,2,2,'#fff')+
      '<path d="M27-32v-28l20-8v-12H34v7L14-65l-7 33Z" fill="#e28783"/>'+
      [-32,5,36].map(x=>oval(x,5,12,12,'#6a5292')+oval(x,5,5,5,'#ffe28a')).join('');
  }
  const branchHeights=[106,178,267,342];
  function rail(i){
    const y=branchHeights[i];
    return 'M-75 258H169Q266 258 355 '+y+'H646Q731 '+y+' 827 258H1100';
  }
  function train(round,correct,departing){
    const tracks=branchHeights.map((_,i)=>line(rail(i),'#edac77',18,'stroke-dasharray="10 16"')+
      line(rail(i),'#8e67ac',7)).join('');
    const scene='<path d="M0 0H1000V500H0Z" fill="#ade0ea"/><path d="M0 255 146 125l117 99L387 99l112 136L640 127l115 104L861 114l139 139v97H0Z" fill="#85b8d2"/>'+
      '<path d="M0 250q180-49 362 2 277 40 638-26v274H0Z" fill="#bdda85"/>';
    const cars=departing?4:round+(correct?1:0),moving=correct||departing;
    const stationary=departing?'':branchHeights.map((y,i)=>{
      if(i<round)return '';
      const attach=i===round&&correct?'<set attributeName="visibility" to="hidden" begin="1s" fill="freeze"/>':'';
      return at(570,y-5,1.04,trainCar(i)+attach,'bird-waiting-car');
    }).join('');
    const connected=departing?4:round;
    const consist=engine()+Array.from({length:connected},(_,i)=>at(-85-i*68,0,.95,trainCar(i),'bird-joined-car')).join('');
    const y=branchHeights[round];
    const route=departing?'M170 258H1120':'M170 258Q266 258 355 '+y+'H646Q731 '+y+' 827 258H1100';
    const motion=departing?'route-depot':'route-'+(round+1);
    const path='<animateMotion dur="'+(departing?'1.55':'1.9')+'s" path="'+route+'" fill="freeze"/>';
    const animated=moving?'<g>'+path+consist+'</g>':at(168,255,1,consist);
    const pickup=correct&&!departing?'<g visibility="hidden"><set attributeName="visibility" to="visible" begin="1s" fill="freeze"/>'+
      '<animateMotion begin="1s" dur="1.17s" path="M570 '+(y-5)+'H646Q731 '+y+' 827 258H1016" fill="freeze"/>'+
      trainCar(round)+'</g>':'';
    const depot=departing?at(866,245,1,'<path d="M-109-132 0-189 110-129v142h-219Z" fill="#ef9c95"/>'+
      '<path d="M-128-132 0-205 128-132H-128Z" fill="#ffcf64"/><path d="M-57 18v-71q0-58 57-58 56 0 56 58v71Z" fill="#7656a7"/>'+
      '<path d="M-105-124h210v19h-210Z" fill="#7ad0d7"/>'):'';
    return '<div class="bird-train-art" data-route="'+(moving?motion:'waiting')+'" data-cars="'+cars+'">'+
      page(scene+tracks+stationary+animated+pickup+depot)+'</div>';
  }
  function paper(){
    const jar=(x,y,scale,c)=>at(x,y,scale,
      '<path d="M-41-64h82q-5 12-17 17 32 17 32 52 0 19-21 19h-70Q-56 24-56 4q0-33 32-51-13-8-17-17Z" fill="'+c+'"/>'+
      oval(0,-64,41,10,'#a5dfe6'));
    return page('<path d="M0 0H1000V500H0Z" fill="#bfabd9"/><path d="M0 437q432-38 1000 2v61H0Z" fill="#ad96c9"/>'+
      '<path d="M116 424q-38-81-79-93m73 100q13-74 65-103m681 114q43-90 90-107" fill="none" stroke="#60a8c9" stroke-width="16" stroke-linecap="round"/>'+
      jar(133,456,1.12,'#6caebd')+jar(220,458,.64,'#92be9c')+jar(889,469,.78,'#77afd3')+
      '<path d="M189 389V351m-10 14 10 19 17-26" stroke="#92af62" stroke-width="6" fill="none"/>'+
      oval(189,347,15,16,'#f4cb67')+oval(189,347,6,7,'#f2a55b'));
  }
  return {forest,recognize,singing,train,paper};
})();
