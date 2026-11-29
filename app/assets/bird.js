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
  return {forest,recognize};
})();
