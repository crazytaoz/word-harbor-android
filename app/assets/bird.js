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
  return {forest};
})();
