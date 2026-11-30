/* EP21 greenhouse interaction: an accessible reconstruction of the shown sequence. */
const FlowerGrow=(()=>{
  'use strict';
  const patches=[{x:.36,y:.28},{x:.57,y:.27},{x:.39,y:.51},{x:.61,y:.50},
    {x:.42,y:.69},{x:.65,y:.66}].map(Object.freeze);
  const blooms=[{x:.34,y:.26},{x:.54,y:.26},{x:.62,y:.44},{x:.67,y:.63},{x:.41,y:.60}].map(Object.freeze);
  const tint=['blue','rose','blue'];
  const MASK=(1<<patches.length)-1,FULL=(1<<blooms.length)-1;
  const initial=()=>({phase:'water',round:0,mask:0,opened:0,progress:0,spray:false,x:.79,y:.18});
  const distance2=(a,x,y)=>(a.x-x)**2+(a.y-y)**2;
  function nearest(list,x,y,done,limit){
    let best=-1,min=limit*limit;
    list.forEach((p,i)=>{
      if(done&(1<<i))return;
      const dist=distance2(p,x,y);
      if(dist<=min){min=dist;best=i;}
    });
    return best;
  }
  function water(s,x,y){
    if(s.phase!=='water'||!Number.isFinite(x)||!Number.isFinite(y))return s;
    const i=nearest(patches,x,y,s.mask,.126);
    const mask=i<0?s.mask:s.mask|(1<<i);
    const flow={...s,x,y,spray:true,mask};
    if(mask!==MASK)return flow;
    return {...flow,phase:s.round===2?'blossom-ready':'between',progress:0};
  }
  function open(s,x,y){
    if(s.phase!=='blossom'||!Number.isFinite(x)||!Number.isFinite(y))return s;
    const i=nearest(blooms,x,y,s.opened,.129);
    if(i<0)return s;
    const opened=s.opened|(1<<i);
    return {...s,opened,phase:opened===FULL?'finish':'blossom',progress:0};
  }
  function tick(s,dt){
    if(!Number.isFinite(dt)||dt<=0)return s;
    const span={between:560,'blossom-ready':800,finish:1450}[s.phase];
    if(!span)return s;
    const progress=s.progress+Math.min(dt,72);
    if(progress<span)return {...s,progress};
    if(s.phase==='between')return {...s,phase:'water',round:s.round+1,progress:0,mask:0,spray:false,x:.79,y:.18};
    if(s.phase==='blossom-ready')return {...s,phase:'blossom',progress:0,spray:false,x:.79,y:.18};
    return {...s,phase:'done',progress:span};
  }
  function stop(s){return s.spray?{...s,spray:false}:s;}
  function mount(host,options){
    host.innerHTML='<div class="flower-drawing"></div><div class="flower-grow-controls">'+
      '<div class="flower-round" aria-label="浇水进度">1 / 3</div><div class="flower-grow-pad" role="group" aria-label="温室浇水区">'+
      '<div class="flower-hotspots"></div></div><p class="flower-instruction" role="status"></p></div>';
    const q=sel=>host.querySelector(sel), art=q('.flower-drawing'), area=q('.flower-grow-pad');
    const hotspots=q('.flower-hotspots'), status=q('.flower-instruction'), meter=q('.flower-round');
    let model=initial(), shown=null, layout='', raf=0, origin=null, pointer=null, dryTimer=0, destroyed=false, started=false;
    const show=()=>{
      if(shown===model)return;
      art.innerHTML=FlowerArt.greenhouse(model);shown=model;
      const m=model, bloom=m.phase==='blossom', waterHere=m.phase==='water';
      const key=m.phase+'-'+m.round+'-'+m.mask+'-'+m.opened;
      if(key!==layout){
        layout=key;area.dataset.phase=m.phase;area.dataset.round=String(m.round);area.dataset.mask=String(m.mask);area.dataset.opened=String(m.opened);
        meter.textContent=bloom||m.phase==='finish'?'开花 '+blooms.filter((_,i)=>m.opened&(1<<i)).length+' / 5':(m.round+1)+' / 3';
        if(waterHere||bloom){
          const spots=bloom?blooms:patches, bits=bloom?m.opened:m.mask;
          hotspots.innerHTML=spots.map((p,i)=>{
            if(bits&(1<<i))return '';
            return '<button class="flower-hot '+(bloom?'bloom-target':'spray-target')+'" style="left:'+(p.x*100)+'%;top:'+(p.y*100)+'%" data-flower-spot="'+i+'" aria-label="'+(bloom?'点开花苞':'给藤蔓浇水')+' '+(i+1)+'"><span aria-hidden="true"></span></button>';
          }).join('');
        }else hotspots.innerHTML='';
        status.textContent=waterHere?['把喷头移到藤蔓上，给小花浇浇水。','再浇一遍，看绿叶变多。','再浇一遍，看看花苞从哪里长出来。'][m.round]:
          m.phase==='between'?'这一遍浇好啦！':m.phase==='blossom-ready'?'花苞长出来啦！':bloom?'点一点击亮的花苞，让小花开。':'花开啦，蝴蝶和蜜蜂飞来了！';
      }
    };
    const loop=now=>{
      raf=0;if(destroyed)return;
      if(options.hidden()){origin=null;pointer=null;model=stop(model);}
      else if(origin!==null)model=tick(model,now-origin);
      origin=options.hidden()?null:now;show();
      if(model.phase==='done'){options.next();return;}
      if(model.phase==='between'||model.phase==='blossom-ready'||model.phase==='finish'||pointer!==null)raf=requestAnimationFrame(loop);
      else origin=null;
    };
    const queue=()=>{if(!raf)raf=requestAnimationFrame(loop);};
    const interact=(x,y,fromDrag)=>{
      if(options.hidden()||destroyed)return;
      const phase=model.phase, prior=model.opened;
      if(phase==='water'){
        clearTimeout(dryTimer);
        if(!started){started=true;options.start();}
        model=water(model,x,y);
      }else if(phase==='blossom'&&!fromDrag)model=open(model,x,y);
      if(model.opened!==prior)options.bloom();
      if(model.phase==='finish'&&phase!=='finish')options.celebrate();
      queue();
    };
    const point=(e,move)=>{const b=area.getBoundingClientRect();interact((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height,move);};
    const dry=()=>{clearTimeout(dryTimer);dryTimer=setTimeout(()=>{if(pointer===null){model=stop(model);queue();}},240);};
    const release=id=>{if(pointer===id){pointer=null;dry();}};
    if(window.PointerEvent){
      area.onpointerdown=e=>{
        if(pointer!==null||options.hidden()||e.button>0)return;
        pointer=e.pointerId;point(e,false);
        try{area.setPointerCapture(pointer);}catch(_){}
      };
      area.onpointermove=e=>{if(pointer===e.pointerId&&model.phase==='water')point(e,true);};
      area.onpointerup=area.onpointercancel=area.onlostpointercapture=e=>release(e.pointerId);
    }else{
      area.addEventListener('touchstart',e=>{e.preventDefault();if(pointer===null&&e.changedTouches[0]){
        const t=e.changedTouches[0];pointer=t.identifier;point(t,false);
      }},{passive:false});
      area.addEventListener('touchmove',e=>{e.preventDefault();Array.from(e.changedTouches).forEach(t=>{if(pointer===t.identifier)point(t,true);});},{passive:false});
      const end=e=>Array.from(e.changedTouches).forEach(t=>release(t.identifier));
      area.addEventListener('touchend',end);area.addEventListener('touchcancel',end);
      area.onmousedown=e=>{point(e,false);dry();};
    }
    area.onclick=e=>{
      const b=e.target.closest('button[data-flower-spot]');
      if(!b||e.detail!==0)return;
      const bloom=model.phase==='blossom', list=bloom?blooms:patches, p=list[Number(b.getAttribute('data-flower-spot'))];
      interact(p.x,p.y,false);dry();
    };
    show();
    return ()=>{destroyed=true;cancelAnimationFrame(raf);clearTimeout(dryTimer);};
  }
  return Object.freeze({initial,tick,water,open,stop,mount,patches:Object.freeze(patches),blooms:Object.freeze(blooms),tint:Object.freeze(tint)});
})();
