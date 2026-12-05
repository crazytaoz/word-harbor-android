'use strict';
const ChangScene=(()=>{
  const sx=266,sy=346,sw=286,sh=121;
  const shelf=[
    [[408,111,45,46],[423,153,67,48],[392,203,60,55],[424,254,86,44],[540,211,52,117]],
    [[367,141,55,66],[441,149,58,58],[513,149,56,52],[379,223,56,51],[450,218,49,66],[526,220,53,64]],
    [[371,162],[433,149],[486,163],[547,166],[371,246],[430,252],[501,263],[551,248]]
  ];
  const tips=['把衣服箱拖进大小和图案都一样的车厢格子。','把糖果拖到同样形状的影子上。','把积木一块块拖进对应的虚线轮廓。'];
  const names=['服装车','糖果车','玩具积木车'];
  const pct=(x,max)=>100*x/max;
  const pos=(x,y,w,h)=>'left:'+pct(x,960)+'%;top:'+pct(y,540)+'%;width:'+pct(w,960)+'%;height:'+pct(h,540)+'%';
  function slotStyle(p){
    return pos(sx+sw*p.x/100,sy+sh*p.y/100,sw*p.w/100,sh*p.h/100);
  }
  function shelfStyle(p,i,k){
    const box=shelf[k][i];
    return k<2?pos(...box):pos(box[0],box[1],p.w*.43*sw/100,p.h*.43*sh/100);
  }
  function learn(){
    return '<section id="chang-cargo-game" aria-label="厂字装车游戏"><div class="chang-road"></div>'+
      '<div class="chang-truck"></div><div class="chang-slots"></div><div class="chang-shelf"></div>'+
      '<div class="chang-grab" hidden></div><p class="chang-task" role="status"></p><span class="chang-round-count"></span></section>';
  }
  function mount(el,initial,events){
    const one=s=>el.querySelector(s), road=one('.chang-road'),truck=one('.chang-truck'), slots=one('.chang-slots'),rack=one('.chang-shelf'),
      grab=one('.chang-grab'),tip=one('.chang-task'),count=one('.chang-round-count');
    let s=initial, drag=null, selected=null, timer=0, locked=false, alive=true;
    function zone(p){return '货位：'+ChangArt.labels[p.kind];}
    function button(p,i){
      const size=shelfStyle(p,i,s.n);
      return '<button class="chang-item" data-chang-piece="'+p.id+'" aria-label="拿起'+ChangArt.labels[p.kind]+'" style="'+size+'">'+ChangArt.item(p,s.n)+'</button>';
    }
    function slot(p){
      const full=!!s.placed[p.id];
      return '<button class="chang-slot'+(full?' filled':'')+'" data-chang-slot="'+p.id+'" aria-label="'+zone(p)+'" style="'+slotStyle(p)+'"'+(full?' disabled':'')+'>'+ChangArt.item(p,s.n)+'</button>';
    }
    function tray(newTruck){
      const r=ChangCargo.rounds[s.n];
      if(!r)return;
      if(newTruck){road.innerHTML=ChangArt.room(s.n);truck.innerHTML=ChangArt.truck(s.n);el.classList.remove('depart');}
      el.dataset.changRound=r.key;
      slots.innerHTML=r.slots.map(slot).join('');
      rack.innerHTML=r.items.map((p,i)=>Object.values(s.placed).includes(p.id)?'':button(p,i)).join('');
      count.textContent='货车 '+(s.n+1)+' / 3 · '+names[s.n];
      tip.textContent=tips[s.n];
    }
    function setSelection(id){
      selected=id;
      rack.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.changPiece===id)));
    }
    function commit(source,where){
      if(locked||!where)return;
      const next=ChangCargo.drop(s,source,where);
      if(next===s){tip.textContent='还不合适，试试另一个形状。';events.wrong();return;}
      s=next;events.state(s);setSelection(null);tray(false);events.good();
      if(!ChangCargo.done(s))return;
      locked=true;
      tip.textContent=s.n===2?'三辆货车都装好啦！':'装满了，这辆车出发啦！';
      el.classList.add('depart');
      timer=setTimeout(()=>{
        if(!alive)return;
        s=ChangCargo.advance(s);events.state(s);
        if(s.n>=ChangCargo.rounds.length){events.done();return;}
        locked=false;tray(true);events.next(ChangCargo.rounds[s.n].cue);
      },s.n===2?1250:1050);
    }
    function placeGrab(e){
      const b=el.getBoundingClientRect();
      grab.style.left=(e.clientX-b.left)/b.width*100+'%';grab.style.top=(e.clientY-b.top)/b.height*100+'%';
    }
    function hit(e){
      const b=el.getBoundingClientRect();
      const xx=((e.clientX-b.left)/b.width*960-sx)*100/sw,yy=((e.clientY-b.top)/b.height*540-sy)*100/sh;
      const r=ChangCargo.rounds[s.n];
      if(!r)return null;
      const piece=drag&&r.items.find(p=>p.id===drag.source);
      // For a drag, prefer its valid silhouette's bounds with a small touch tolerance.
      // Other releases match actual filled cells, not the white space inside a T or L.
      const fit=p=>piece&&!s.placed[p.id]&&(p.id===piece.id||piece.kind==='pop'&&p.id==='pop')&&
        xx>=p.x-2&&xx<=p.x+p.w+2&&yy>=p.y-3&&yy<=p.y+p.h+3;
      const candidate=r.slots.find(fit)||r.slots.find(p=>{
        if(s.placed[p.id]||xx<p.x||xx>=p.x+p.w||yy<p.y||yy>=p.y+p.h)return false;
        return !p.cells||p.cells.some(([x,y])=>Math.floor((xx-p.x)/12.5)===x&&Math.floor((yy-p.y)/25)===y);
      });
      return candidate&&candidate.id;
    }
    function down(e){
      const btn=e.target.closest('[data-chang-piece]');
      if(!btn||locked||events.hidden()||!e.isPrimary||e.button!==0||drag)return;
      const source=btn.dataset.changPiece;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,source,btn,moved:false};
      el.setPointerCapture(e.pointerId);
      e.preventDefault();
    }
    function move(e){
      if(!drag||drag.id!==e.pointerId)return;
      if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
      if(!drag.moved){drag.moved=true;grab.innerHTML=drag.btn.innerHTML;grab.hidden=false;drag.btn.classList.add('held');}
      placeGrab(e);
    }
    function end(e,cancel){
      if(!drag||drag.id!==e.pointerId)return;
      const d=drag,where=!cancel&&d.moved?hit(e):null;
      drag=null;grab.hidden=true;d.btn.classList.remove('held');
      if(cancel)return;
      if(d.moved){
        if(where)commit(d.source,where);
        else{tip.textContent='货物回到架子上了，再试试。';events.wrong();}
      }else setSelection(d.source);
    }
    el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);
    const up=e=>end(e,false),cancel=e=>end(e,true);
    el.addEventListener('pointerup',up);el.addEventListener('pointercancel',cancel);el.addEventListener('lostpointercapture',cancel);
    const click=e=>{
      if(locked||events.hidden()||drag)return;
      const b=e.target.closest('[data-chang-slot],[data-chang-piece]');
      if(!b)return;
      if(b.dataset.changSlot&&selected)commit(selected,b.dataset.changSlot);
      else if(b.dataset.changPiece)setSelection(b.dataset.changPiece);
    };
    el.addEventListener('click',click);tray(true);
    return ()=>{alive=false;clearTimeout(timer);drag=null;el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',cancel);el.removeEventListener('lostpointercapture',cancel);el.removeEventListener('click',click);};
  }
  return Object.freeze({learn,mount});
})();
