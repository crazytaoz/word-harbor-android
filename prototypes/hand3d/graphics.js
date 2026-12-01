/* An allocated WebGL context is not proof of a usable or visible scene. */
const HandGraphics=(()=>{
  'use strict';
  function fault(code,detail){
    const error=new Error(detail||code);
    error.code=code;
    return error;
  }
  function safeGL(gl,key){
    try{return gl.getParameter(key);}catch(_err){return null;}
  }
  function inspect(gl,kind){
    const debug=gl.getExtension('WEBGL_debug_renderer_info');
    const vendor=String(safeGL(gl,debug?debug.UNMASKED_VENDOR_WEBGL:gl.VENDOR)||'not disclosed');
    const renderer=String(safeGL(gl,debug?debug.UNMASKED_RENDERER_WEBGL:gl.RENDERER)||'not disclosed');
    const contextAttributes=gl.getContextAttributes();
    return {
      kind, vendor, renderer,
      software:/swiftshader|llvmpipe|software rasterizer|swrast/i.test(renderer),
      version:String(safeGL(gl,gl.VERSION)||'unknown'),
      shading:String(safeGL(gl,gl.SHADING_LANGUAGE_VERSION)||'unknown'),
      maxTexture:safeGL(gl,gl.MAX_TEXTURE_SIZE),
      maxVertexAttribs:safeGL(gl,gl.MAX_VERTEX_ATTRIBS),
      maxFragmentUniforms:safeGL(gl,gl.MAX_FRAGMENT_UNIFORM_VECTORS),
      maxViewport:Array.prototype.slice.call(safeGL(gl,gl.MAX_VIEWPORT_DIMS)||[]),
      attrs:contextAttributes&&{alpha:contextAttributes.alpha,depth:contextAttributes.depth}
    };
  }
  function make(kind){
    const canvas=document.createElement('canvas');
    let status='';
    canvas.addEventListener('webglcontextcreationerror',e=>{status=e.statusMessage||'';});
    let gl;
    try{
      gl=canvas.getContext(kind,{
        alpha:true,depth:true,stencil:false,antialias:false,premultipliedAlpha:true,
        preserveDrawingBuffer:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:false
      });
    }catch(err){throw fault('context-creation-failed',err.message);}
    if(!gl)throw fault('context-unavailable',status);
    const caps=inspect(gl,kind);
    if(gl.isContextLost())throw fault('context-lost');
    if(caps.maxTexture<128||caps.maxVertexAttribs<8||!caps.attrs||!caps.attrs.depth||
        caps.maxViewport.length!==2||caps.maxViewport[0]<320||caps.maxViewport[1]<180){
      abandon(gl);
      throw fault('gpu-caps-insufficient',JSON.stringify(caps));
    }
    return {canvas,gl,caps};
  }
  function abandon(gl){
    if(!gl||gl.isContextLost())return;
    try{
      const lose=gl.getExtension('WEBGL_lose_context');
      if(lose)lose.loseContext();
    }catch(_err){}
  }
  function codes(gl){
    const errors=[];
    for(let n=0;n<12;n++){
      const code=gl.getError();
      if(code===gl.NO_ERROR)break;
      errors.push(code);
      if(code===gl.CONTEXT_LOST_WEBGL)break;
    }
    return errors;
  }
  function shaders(renderer,gl){
    const programs=renderer.info.programs||[];
    if(!programs.length)throw fault('shader-no-programs');
    for(let i=0;i<programs.length;i++){
      const program=programs[i];
      if(!program.program||!gl.getProgramParameter(program.program,gl.LINK_STATUS)){
        const message=program.program?gl.getProgramInfoLog(program.program):'program unavailable';
        throw fault('shader-link-failed',message);
      }
    }
    return programs.length;
  }
  function pixels(gl){
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
    if(w<32||h<32)throw fault('frame-no-drawing-buffer',w+'x'+h);
    const rgba=new Uint8Array(w*h*4), colors=new Set();
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
    let opaque=0,clear=0,hero=0,heroColors=new Set();
    // Independent sample rows cover scene, translucent rail and transparent background.
    // Lower-left origin applies to readPixels. No screenshot/compositor claim is made here.
    for(let row=0;row<13;row++)for(let col=0;col<15;col++){
      const x=(col+.5)/15,y=(row+.5)/13;
      const at=4*(Math.floor(h*y)*w+Math.floor(w*x));
      const swatch=[rgba[at]>>4,rgba[at+1]>>4,rgba[at+2]>>4].join(',');
      if(rgba[at+3]>170){
        opaque++;colors.add(swatch);
        if(x>.38&&x<.62&&y>.24&&y<.62){
          hero++;
          heroColors.add(swatch);
        }
      }else if(rgba[at+3]<12){clear++;}
    }
    const errors=codes(gl);
    if(gl.isContextLost())throw fault('context-lost');
    if(errors.length)throw fault('frame-readback-error',errors.join(','));
    if(opaque<18||clear<5||colors.size<5||hero<7||heroColors.size<3){
      throw fault('frame-missing-scene-pixels',JSON.stringify({opaque,clear,colors:colors.size,hero,heroColors:heroColors.size}));
    }
    return {width:w,height:h,opaque,clear,colors:colors.size,hero,heroColors:heroColors.size};
  }
  return {fault,make,abandon,codes,shaders,pixels};
})();
