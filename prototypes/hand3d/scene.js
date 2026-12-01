/* Small procedural Three.js rig. The clock and game rules live in preview.js. */
const HandScene=(()=>{
  'use strict';
  function create(host,keys,attempt){
    if(!window.THREE)throw HandGraphics.fault('three-unavailable');
    const T=window.THREE;
    const camera=new T.OrthographicCamera(-8,8,4.5,-4.5,.1,55);
    const stage=new T.Scene();
    const {canvas,gl,caps}=attempt;
    let renderer;
    try{
      const Renderer=caps.kind==='webgl'&&T.WebGL1Renderer?T.WebGL1Renderer:T.WebGLRenderer;
      renderer=new Renderer({canvas,context:gl,alpha:true,antialias:false,stencil:false});
    }catch(err){throw HandGraphics.fault('renderer-init-failed',err.message);}
    const disposables=new Set();
    renderer.debug.checkShaderErrors=true;
    renderer.outputEncoding=T.sRGBEncoding;
    renderer.setPixelRatio(1);
    renderer.setClearColor(0,0);
    camera.position.set(0,6.0,16);camera.lookAt(0,2.5,0);
    camera.updateMatrixWorld();
    const hemi=new T.HemisphereLight(0xffdddd,0x7f65aa,2.15);
    const keyLight=new T.DirectionalLight(0xfff5e4,2.2);
    keyLight.position.set(-3,6,6);stage.add(hemi,keyLight);
    const rim=new T.DirectionalLight(0x958fff,1.5);rim.position.set(5,3,-4);stage.add(rim);
    const plain=(color)=>new T.MeshLambertMaterial({color});
    const lit=(color)=>new T.MeshBasicMaterial({color});
    const skin=plain(0xffc74d),lightSkin=plain(0xffd468),hair=plain(0xf0872c),deep=plain(0x26203a);
    const frames=plain(0x183459),v=plain(0x20999f),cloth=plain(0x67d9d8), gold=plain(0xfac44a);
    const lilac=plain(0x8c599f),plum=plain(0x503172), blue=plain(0x52b7cf), ivory=lit(0xffdf9a);
    const ball=new T.SphereGeometry(1,16,12);
    const box=new T.BoxGeometry(1,1,1);
    const lowBall=new T.IcosahedronGeometry(1,1);
    const disc=new T.CylinderGeometry(1,1,1,30);
    function group(parent,x=0,y=0,z=0){
      const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
    }
    function shape(parent,g,m,x,y,z,sx=1,sy=sx,sz=sx){
      const a=new T.Mesh(g,m);a.position.set(x,y,z);a.scale.set(sx,sy,sz);parent.add(a);return a;
    }
    const ell=(p,m,x,y,z,sx,sy,sz)=>shape(p,ball,m,x,y,z,sx,sy,sz);
    const slab=(p,m,x,y,z,sx,sy,sz)=>shape(p,box,m,x,y,z,sx,sy,sz);
    const ring=new T.TorusGeometry(1,.046,9,36);
    const bands=[];
    for(let i=0;i<3;i++){
      const r=shape(stage,ring,lit([0xdf8ec8,0xbf8bdf,0xf18cb0][i]),0,1.85,-2.6-i*.35,5.6+i*.53,4.0+i*.45,1);
      r.rotation.z=(i-1)*.12;bands.push(r);
    }
    shape(stage,disc,plain(0xc96aab),0,-.8,-.4,8,.25,5.3);
    shape(stage,disc,lit(0xf4a3c8),0,-.665,-.4,7.5,.045,5);
    shape(stage,disc,lilac,0,-.59,0,3.25,.22,2.5);
    shape(stage,disc,lit(0xffbcae),0,-.45,0,3.14,.09,2.41);
    const mirrorMaterial=plain(0xe9abdc);
    if('flatShading' in mirrorMaterial)mirrorMaterial.flatShading=true;
    const mirror=shape(stage,lowBall,mirrorMaterial,0,5.45,-1.65,.62);
    slab(stage,lilac,0,6.4,-1.65,.018,1.4,.018);
    const dots=[];
    for(const dir of [-1,1]){
      const s=group(stage,dir*5.25,.42,.08);s.rotation.y=-dir*.24;
      slab(s,plum,0,.57,0,1.37,2.33,.7);
      slab(s,lilac,0,.58,.38,1.25,2.20,.10);
      for(const row of [-.03,1.10]){
        const sp=shape(s,disc,deep,0,row,.48,.47,.13,.47);sp.rotation.x=Math.PI/2;
        ell(s,plain(0x785a99),0,row,.57,.25,.25,.1);
      }
      for(let j=0;j<8;j++){
        const a=0.9+j*.57;
        const d=shape(stage,lowBall,j%3===0?ivory:lit(j%2?0xfdbbd5:0x94ccec),dir*(4.1+j*.29),a,-1.2-(j%2)*.22,.11+j%3*.045);
        dots.push(d);
      }
    }
    const pup=group(stage,0,-.35,.1);
    const body=group(pup,0,1.03,0);
    ell(body,skin,0,.15,0,1.13,1.05,.61);
    for(const dir of [-1,1]){
      const tab=ell(body,v,dir*.51,-.16,.36,.48,.75,.34);tab.rotation.z=dir*.15;
      ell(body,cloth,dir*.46,.41,.51,.30,.39,.16);
    }
    const badge=shape(body,disc,v,0,-.17,.77,.39,.14,.39);badge.rotation.x=Math.PI/2;
    function glyph(t,w=128){
      const c=document.createElement('canvas');c.width=w;c.height=w;
      const ctx=c.getContext('2d');if(!ctx)throw HandGraphics.fault('canvas2d-unavailable');ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='bold '+Math.round(w*.55)+'px sans-serif';ctx.fillStyle='#fff0a4';ctx.fillText(t,w/2,w*.53);
      const texture=new T.CanvasTexture(c);texture.encoding=T.sRGBEncoding;
      return new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false});
    }
    shape(body,new T.PlaneGeometry(.70,.70),glyph('手'),0,-.17,.849);
    const head=group(body,0,1.09,0);
    ell(head,skin,0,.53,0,1.13,.84,.7);
    for(const s of [-1,1]){
      ell(head,lightSkin,s*1.01,.53,0,.23,.29,.20);
      ell(head,plain(0xf39b66),s*.66,.29,.541,.20,.095,.055);
      ell(head,frames,s*.46,.62,.595,.51,.355,.189);
      ell(head,deep,s*.46,.62,.715,.427,.279,.107);
      const gleam=ell(head,blue,s*.53,.72,.81,.173,.040,.012);gleam.rotation.z=.39;
    }
    slab(head,frames,0,.65,.703,.24,.106,.18);
    ell(head,lightSkin,0,.42,.756,.117,.114,.104);
    ell(head,deep,0,.255,.667,.22,.105,.054);
    ell(head,plain(0xf8958e),0,.213,.706,.14,.046,.019);
    for(let j=0;j<5;j++){
      const lock=ell(head,hair,-.72+j*.34,1.21+Math.sin(j*.7)*.18,-.04,.34,.42,.52);
      lock.rotation.z=-.65;
    }
    const hips=[], arms=[];
    for(const s of [-1,1]){
      const leg=group(pup,s*.49,.54,0);hips.push(leg);
      ell(leg,plain(0x4a7db3),0,-.22,0,.25,.32,.23);
      ell(leg,frames,s*.08,-.46,.26,.35,.19,.57);
      ell(leg,cloth,s*.08,-.52,.33,.36,.083,.50);
      const arm=group(body,s*.85,.22,.03);
      arm.rotation.z=s*.65;
      ell(arm,skin,s*.31,0,0,.43,.20,.195);
      const fore=group(arm,s*.56,0,0);
      ell(fore,skin,s*.23,0,0,.34,.18,.17);
      const hand=group(fore,s*.58,0,.06);
      ell(hand,lightSkin,0,0,0,.29,.23,.17);
      ell(hand,skin,-s*.257,.11,.016,.16,.104,.12);
      const fingers=[];
      for(let j=0;j<4;j++){
        const f=group(hand,(j-1.5)*.126,.14,.01);
        ell(f,lightSkin,0,.16,0,.076,.212-(j===3?.037:0),.073);
        fingers.push(f);
      }
      arms.push({s,arm,fore,hand,fingers});
    }
    const noteGeom=new T.CylinderGeometry(.43,.43,.16,22);
    const noteMats=[plain(0xdf7d9a),plain(0x7bcce0),plain(0xab8ae7),gold];
    const labels=keys.map((k,i)=>{
      const material=glyph(k,128);
      // Turn the same local SVG used in the button into a texture on each 3D token.
      const sprite=new Image();
      sprite.onload=()=>{
        const canvas=material.map.image,ctx=canvas.getContext('2d');
        ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(sprite,0,0,canvas.width,canvas.height);
        material.map.needsUpdate=true;
      };
      const gesture=['fist','victory','palm','character'][i];
      sprite.src='gestures/'+gesture+'.svg';
      disposables.add(sprite);
      return material;
    });
    const notes=[];
    for(let i=0;i<5;i++){
      const g=group(stage);g.visible=false;
      const n=shape(g,noteGeom,noteMats[0],0,0,0);n.rotation.x=Math.PI/2;
      const outline=shape(g,ring,ivory,0,0,.079,.39,.39,1);
      const text=shape(g,new T.PlaneGeometry(.72,.72),labels[0],0,0,.089);
      notes.push({g,n,outline,text});
    }
    const railMat=new T.MeshBasicMaterial({color:0x6282cd,opacity:.48,transparent:true});
    const rail=slab(stage,railMat,0,0,3,16,.98,.024);
    function inLane(x,y,z){
      const a=new T.Vector3(x*2-1,1-y*2,-1).unproject(camera);
      const b=new T.Vector3(x*2-1,1-y*2,1).unproject(camera);
      return a.lerp(b,(z-a.z)/(b.z-a.z));
    }
    let lastW=0,lastH=0,checkedPixels=null,frameCount=0;
    function resize(){
      const w=host.clientWidth,h=host.clientHeight;
      if(w===lastW&&h===lastH||w<=0||h<=0)return;
      lastW=w;lastH=h;
      camera.left=-4.5*(w/h);camera.right=-camera.left;camera.updateProjectionMatrix();
      const scale=Math.min(1,768/w,432/h,caps.maxViewport[0]/w,caps.maxViewport[1]/h);
      renderer.setSize(Math.max(1,Math.floor(w*scale)),Math.max(1,Math.floor(h*scale)),false);
      rail.position.copy(inLane(.5,.645,2.72));
    }
    function draw(t,pose,age,pending,quiet){
      resize();
      const beat=quiet?0:t*8;
      const pulse=pose?Math.sin(Math.min(age/.58,1)*Math.PI):0;
      pup.position.y=-.35+(quiet?0:Math.abs(Math.sin(beat))*.15)+pulse*.38;
      pup.rotation.y=(quiet?0:Math.sin(t*1.8)*.30)+pulse*.13;
      body.rotation.z=quiet?0:Math.sin(beat)*.067;
      head.rotation.z=quiet?0:-Math.sin(beat)*.083;
      hips.forEach((h,i)=>{h.rotation.x=(quiet?0:Math.sin(beat+i*Math.PI)*.20)+pulse*.16;});
      arms.forEach(({s,arm,fore,hand,fingers},i)=>{
        arm.rotation.z=s*(.20+Math.sin(beat+i*Math.PI)*.21+pulse*(pose==='fist'?1.12:.95));
        fore.rotation.z=s*(.19+pulse*.46);
        hand.rotation.z=-s*.26;
        hand.rotation.y=s*(.15+Math.sin(beat+i)*.21);
        fingers.forEach((f,j)=>{
          const fold=pose==='fist'||pose==='victory'&&(j===0||j===3);
          f.rotation.x=fold?1.60:.09;
          f.rotation.z=(j-1.5)*(pose==='victory'?.21:.075);
        });
      });
      mirror.rotation.set(.18,quiet?0:t*.55,.13);
      dots.forEach((d,i)=>{d.rotation.y=quiet?0:t*.65+i;d.scale.setScalar(.16+(quiet?0:Math.sin(t*4+i)*.065));});
      bands.forEach((b,i)=>{b.rotation.x=(quiet?0:Math.sin(t+i)*.055);});
      notes.forEach(({g,n,text},i)=>{
        const c=pending[i];g.visible=!!c;
        if(!c)return;
        g.position.copy(inLane(c.x,.645,3.04));
        g.rotation.y=quiet?0:Math.sin(t*5+i)*.36;
        g.rotation.z=quiet?0:Math.sin(t*4+i)*.12;
        n.material=noteMats[c.idx];text.material=labels[c.idx];
      });
      if(gl.isContextLost())throw HandGraphics.fault('context-lost');
      try{renderer.render(stage,camera);}catch(err){throw HandGraphics.fault('frame-render-failed',err.message);}
      frameCount++;
      if(!checkedPixels){
        const programs=HandGraphics.shaders(renderer,gl);
        const errors=HandGraphics.codes(gl);
        if(errors.length)throw HandGraphics.fault('frame-gl-error',errors.join(','));
        checkedPixels=Object.assign(HandGraphics.pixels(gl),{
          programs,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles
        });
        if(!checkedPixels.drawCalls||!checkedPixels.triangles)throw HandGraphics.fault('frame-no-draw-calls');
      }else if(frameCount%120===0){
        const errors=HandGraphics.codes(gl);
        if(errors.length)throw HandGraphics.fault('frame-gl-error',errors.join(','));
      }
      return checkedPixels;
    }
    function dispose(){
      const geometries=new Set(),materials=new Set(),textures=new Set();
      [skin,lightSkin,hair,deep,frames,v,cloth,gold,lilac,plum,blue,ivory,railMat].concat(noteMats,labels)
        .forEach(m=>materials.add(m));
      stage.traverse(node=>{
        if(node.geometry)geometries.add(node.geometry);
        if(node.material)materials.add(node.material);
      });
      geometries.forEach(g=>g.dispose());
      materials.forEach(m=>{if(m.map)textures.add(m.map);m.dispose();});
      textures.forEach(t=>t.dispose());
      disposables.forEach(sprite=>{sprite.onload=null;});
      renderer.dispose();
      canvas.remove();
    }
    return {draw,dispose,canvas,caps};
  }
  return {create};
})();
