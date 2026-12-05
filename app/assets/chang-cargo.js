'use strict';
const ChangCargo=(()=>{
  // Each rectangle is relative to the inside of its vehicle, not to the full scene.
  const box=[
    ['mixed-wide','mixed',0,0,45,50],['sock-tiny','sock',45,0,25,50],
    ['sock-wide','sock',0,50,34,50],['shirt','shirt',34,50,36,50],
    ['mixed-tall','mixed',70,0,30,100]
  ];
  const candy=[
    ['pop','pop',3,2,24,46],['star','star',37,2,24,46],['bean','bean',70,2,24,46],
    ['wrapped','wrapped',20,52,24,46],['cane','cane',55,52,24,46]
  ];
  const matrix=['GGGYPPAV','GBYYPPAV','BBBYCAAV','HHHHCCCV'];
  const styles={G:'lime',V:'pink-deep',B:'blue',P:'pink',A:'yellow',C:'aqua',H:'lime-light',Y:'gold'};
  const rects=spec=>spec.map(([id,kind,x,y,w,h])=>Object.freeze({id,kind,x,y,w,h}));
  const blockIds=['G','V','B','P','A','C','H','Y']; // first four positions are the top shelf
  const blocks=blockIds.map(id=>{
    const set=[];
    matrix.forEach((row,y)=>row.split('').forEach((value,x)=>{if(value===id)set.push([x,y]);}));
    const xs=set.map(c=>c[0]),ys=set.map(c=>c[1]);
    const x=Math.min(...xs),y=Math.min(...ys);
    return Object.freeze({id,kind:styles[id],x:100*x/8,y:25*y,w:100*(Math.max(...xs)+1-x)/8,h:25*(Math.max(...ys)+1-y),
      cells:Object.freeze(set.map(([cx,cy])=>Object.freeze([cx-x,cy-y])))});
  });
  const a=rects(box),b=rects(candy);
  // Both identically shaped lollipops can fill the one pop shadow, never another candy slot.
  const twin=Object.freeze({...b[0],id:'pop-2'});
  const round=(key,cue,slots,items=slots)=>Object.freeze({key,cue,slots:Object.freeze(slots),items:Object.freeze(items)});
  const rounds=Object.freeze([round('clothes','chang-guide',a),round('candy','chang-candy',b,[b[0],b[1],b[2],b[3],twin,b[4]]),round('blocks','chang-blocks',blocks)]);
  const base=(n=0)=>Object.freeze({n,placed:Object.freeze({})});
  const done=s=>!!rounds[s.n]&&rounds[s.n].slots.every(p=>!!s.placed[p.id]);
  function drop(s,sourceId,slotId){
    const data=rounds[s.n];
    if(!data||Object.values(s.placed).includes(sourceId))return s;
    const source=data.items.find(p=>p.id===sourceId),slot=data.slots.find(p=>p.id===slotId);
    if(!source||!slot||s.placed[slot.id]||(source.id!==slot.id&&!(source.kind==='pop'&&slot.id==='pop')))return s;
    return Object.freeze({n:s.n,placed:Object.freeze({...s.placed,[slot.id]:source.id})});
  }
  const advance=s=>done(s)?base(s.n+1):s;
  return Object.freeze({rounds,base,drop,done,advance});
})();
if(typeof module==='object')module.exports={ChangCargo};
