(function(root,factory){
 'use strict';
 if(typeof module==='object'&&module.exports)module.exports=factory();
 else root.Test70GuideAsset=factory();
})(typeof window==='undefined'?null:window,function(){
 'use strict';
 const key='assessment-listen-guide';
 const file='audio/'+key+'.mp3';
 const sha256='6bd04c3728b300238853daf0a27713a40e973fea86f35d7b8c901add97f1b4de';
 function factory({fetchFile,digest,objectUrl,revokeUrl,open}){
  return (asked,notify)=>{
   if(asked!==key||typeof digest!=='function'||typeof fetchFile!=='function'||
      typeof objectUrl!=='function'||typeof revokeUrl!=='function'||typeof open!=='function')return null;
   let closed=false,called=false,src=null,transport=null;
   return {
    async play(){
     if(closed||called)return;
     called=true;
     const res=await fetchFile(file);
     if(closed)return;
     if(!res||!res.ok)throw Error('Guide not available');
     const bytes=await res.arrayBuffer();
     if(closed)return;
     const check=await digest('SHA-256',bytes);
     if(closed)return;
     const actual=Array.from(new Uint8Array(check),n=>(n+256).toString(16).slice(1)).join('');
     if(actual!==sha256)throw Error('Guide fingerprint mismatch');
     // Play only the bytes that were checked; never reload the unverified path in Audio.
     src=objectUrl(new Blob([bytes],{type:'audio/mpeg'}));
     transport=open(src,e=>{if(!closed)notify(e);},key);
     return transport.play();
    },
    stop(){
     if(closed)return;
     closed=true;
     try{if(transport)transport.stop();}finally{if(src)revokeUrl(src);}
    }
   };
  };
 }
 return Object.freeze({key,file,sha256,factory});
});
