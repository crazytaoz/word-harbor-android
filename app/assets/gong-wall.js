(function(root){
  'use strict';
  // Room coordinates are normalized so the same pointer paths work on a small
  // Android WebView or a large landscape display.
  const columns=24,rows=12;
  const stains=Object.freeze([[.13,.14],[.83,.56],[.39,.83]].map(Object.freeze));
  const inks=Object.freeze({yellow:'#f3de87',pink:'#f4a8ba',green:'#98d699',white:'#fafaf3'});
  const dabDiameter=Object.freeze({primer:.16,ink:.19});
  const base=(phase='clean')=>({phase,ink:null,points:[],cleaned:new Set(),covered:new Set()});
  const done=state=>state.phase==='done';
  const unit=(x)=>Number.isFinite(x)&&x>=0&&x<=1;
  function colorAt(state,name){
    if(state.phase!=='ink'||!Object.prototype.hasOwnProperty.call(inks,name)||state.ink===name)return state;
    return {...state,ink:name};
  }
  function swipe(state,from,to){
    if(done(state)||!Array.isArray(from)||!Array.isArray(to)||!from.every(unit)||!to.every(unit)||
      from.length!==2||to.length!==2||state.phase==='ink'&&!state.ink)return state;
    const dx=to[0]-from[0],dy=to[1]-from[1],steps=Math.min(100,Math.max(1,Math.ceil(Math.hypot(dx,dy)/.019)));
    const cleaned=new Set(state.cleaned),covered=new Set(state.covered),points=state.points.slice();
    const active=state.phase;
    for(let i=0;i<=steps;i++){
      const x=from[0]+dx*i/steps,y=from[1]+dy*i/steps;
      if(active==='clean'){
        stains.forEach(([a,b],j)=>{if(Math.hypot(a-x,(b-y)*.57)<.082)cleaned.add(j);});
        continue;
      }
      const radius=dabDiameter[active]/2;
      for(let r=Math.max(0,Math.floor((y-radius*1.78)*rows));r<Math.min(rows,Math.ceil((y+radius*1.78)*rows));r++){
        for(let c=Math.max(0,Math.floor((x-radius)*columns));c<Math.min(columns,Math.ceil((x+radius)*columns));c++){
          if(Math.hypot((c+.5)/columns-x,((r+.5)/rows-y)*.57)<=radius)covered.add(r*columns+c);
        }
      }
      const last=points[points.length-1];
      if(!last||last.ink!==state.ink||Math.hypot(x-last.x,y-last.y)>=.009)points.push({x,y,ink:state.ink});
    }
    if(active==='clean'&&cleaned.size===stains.length)return {...base('primer'),cleaned};
    // Leave room for short fingers and rounded corners. The last few gaps fill
    // with an animation after the player has painted the large majority.
    if(active==='primer'&&covered.size>=Math.ceil(columns*rows*.84))return {...base('ink'),cleaned};
    return {...state,cleaned,covered,points};
  }
  const cover=state=>state.covered.size/(columns*rows);
  const finish=state=>state.phase==='ink'&&cover(state)>=.72?{...state,phase:'done'}:state;
  root.GongWall=Object.freeze({base,swipe,colorAt,cover,finish,done,stains,inks,dabDiameter});
})(typeof module==='object'?module.exports:window);
