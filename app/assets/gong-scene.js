'use strict';
const GongScene=(()=>{
  function learn(){
    const buckets=['white','yellow','pink','green'];
    return '<section id="gong-workroom" aria-label="工字刷墙工作室">'+GongArt.room()+
      '<canvas class="gong-paint" width="620" height="295" aria-label="拖动工具涂墙"></canvas>'+
      GongWall.stains.map(([x,y],i)=>'<i class="gong-stain" data-stain="'+i+'" style="left:'+(15.1+x*64.6)+'%;top:'+(16.7+y*54.6)+'%"></i>').join('')+
      '<div class="gong-palette" aria-label="颜料">'+buckets.map((name,i)=>'<button data-gong-ink="'+name+'" style="--ink:'+GongWall.inks[name]+'" aria-label="选'+['白','黄','粉','绿'][i]+'色颜料"></button>').join('')+'</div>'+
      '<div class="gong-tools" aria-hidden="true">'+GongArt.tool('#71ad5f','#9bc669')+GongArt.tool('#de7198','#e991ad')+GongArt.tool('#536ec8','#76a2e8')+'</div>'+
      '<p class="gong-hint" role="status"></p><div class="gong-cursor" hidden></div><div class="gong-wall-finish" hidden>'+GongArt.frames+'</div></section>';
  }
  function mount(el,initial,onChange,onProgress,onDone){
    const c=el.querySelector('canvas'),g=c.getContext('2d'),prompt=el.querySelector('.gong-hint'),cursor=el.querySelector('.gong-cursor');
    const stains=el.querySelectorAll('.gong-stain'),colors=el.querySelectorAll('[data-gong-ink]');
    let state=initial,active=null,previous=null,count=0,paintedPhase=state.phase,cleaned=state.phase==='done';
    if(state.phase==='ink'||state.phase==='done'){g.fillStyle='#f9faf3';g.fillRect(0,0,c.width,c.height);}
    const tips={clean:'用手指擦掉墙上的三团污渍。',primer:'用粉色滚筒把砖墙刷白。',ink:'选一桶颜色，再把墙涂满。',done:'小画框拼成了「工」！'};
    function cursorArt(){
      const palette=state.phase==='clean'?['#6fa75c','#a0d076']:state.phase==='primer'?['#df76a1','#fffdf8']:['#536ec8',GongWall.inks[state.ink]||'#fffdf8'];
      cursor.innerHTML=GongArt.tool(palette[0],palette[1]);
    }
    function sync(){
      if(paintedPhase!==state.phase&&state.phase!=='done'){
        count=0;g.clearRect(0,0,c.width,c.height);
        if(state.phase==='ink'){g.fillStyle='#f9faf3';g.fillRect(0,0,c.width,c.height);}
        paintedPhase=state.phase;
        active=null;previous=null;cursor.hidden=true;
        cursorArt();onProgress(state.phase);
      }
      onChange(state);
      const primer=state.phase==='primer',radius=GongWall.dabDiameter[primer?'primer':'ink']*c.width/2;
      for(;count<state.points.length;count++){
        const d=state.points[count];
        g.fillStyle=primer?'#f9faf3':GongWall.inks[d.ink];
        g.beginPath();g.arc(d.x*c.width,d.y*c.height,radius,0,Math.PI*2);g.fill();
      }
      stains.forEach((s,i)=>{s.hidden=state.phase!=='clean'||state.cleaned.has(i);});
      colors.forEach(b=>{b.disabled=state.phase!=='ink';b.setAttribute('aria-pressed',String(b.dataset.gongInk===state.ink));});
      prompt.textContent=tips[state.phase];
      el.dataset.phase=state.phase;
      c.setAttribute('aria-label',tips[state.phase]);
      if(state.phase==='done')el.querySelector('.gong-wall-finish').hidden=false;
      if(state.phase==='done'&&!cleaned){
        cleaned=true;
        g.fillStyle=GongWall.inks[state.ink];g.globalAlpha=.22;g.fillRect(0,0,c.width,c.height);g.globalAlpha=1;
        cursor.hidden=true;el.querySelector('.gong-wall-finish').hidden=false;onDone();
      }
    }
    function position(e){
      const b=c.getBoundingClientRect();
      return [Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),Math.max(0,Math.min(1,(e.clientY-b.top)/b.height))];
    }
    function dab(e){
      const point=position(e);
      cursor.hidden=false;cursor.style.left=(15.1+point[0]*64.6)+'%';cursor.style.top=(16.7+point[1]*54.6)+'%';
      state=GongWall.swipe(state,previous||point,point);previous=point;
      sync();
    }
    function down(e){
      if(!e.isPrimary||e.button!==0||active!==null||GongWall.done(state)||state.phase==='ink'&&!state.ink)return;
      e.preventDefault();c.setPointerCapture(e.pointerId);active=e.pointerId;previous=null;dab(e);
    }
    function move(e){if(e.pointerId===active)dab(e);}
    function up(e){if(e.pointerId!==active)return;active=null;previous=null;cursor.hidden=true;state=GongWall.finish(state);sync();}
    c.addEventListener('pointerdown',down);c.addEventListener('pointermove',move);c.addEventListener('pointerup',up);
    c.addEventListener('pointercancel',up);c.addEventListener('lostpointercapture',up);
    colors.forEach(b=>b.addEventListener('click',()=>{state=GongWall.colorAt(state,b.dataset.gongInk);cursorArt();sync();}));
    cursorArt();sync();
    return ()=>{active=null;};
  }
  return Object.freeze({learn,mount});
})();
