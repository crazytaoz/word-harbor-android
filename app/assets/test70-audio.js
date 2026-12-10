const Test70Audio=(()=>{
 'use strict';
 const fileByKey=new Set(Test70Core.rows.map(r=>r.key));
 function scopedAudio(file,signal,key){
  const audio=new Audio(file);
  audio.preload='auto';
  audio.dataset.previewCue=key;
  let active=true,watch=null;
  const events=['playing','ended','error','abort','emptied','seeking','volumechange','pause','ratechange'];
  function notify(e){if(active&&e.target===audio&&e.isTrusted)signal(e);}
  events.forEach(type=>audio.addEventListener(type,notify));
  // Internal timeout is a fail-closed interruption, never pretending to be trusted media.
  return {get muted(){return audio.muted;},get volume(){return audio.volume;},get seeking(){return audio.seeking;},
   get paused(){return audio.paused;},get ended(){return audio.ended;},get playbackRate(){return audio.playbackRate;},
   play(){
    return new Promise((_,reject)=>{
     watch=setTimeout(()=>reject(Error('Audio timed out')),20000);
     try{
      const real=audio.play();
      if(real&&typeof real.catch==='function')real.catch(reject);
     }catch(e){reject(e);}
    });
   },
   stop(){
    if(!active)return;
    active=false;clearTimeout(watch);
    events.forEach(type=>audio.removeEventListener(type,notify));
    audio.pause();audio.removeAttribute('src');audio.load();
   }
  };
 }
 function create(){
  const subtle=window.crypto&&window.crypto.subtle;
  const source=typeof Test70GuideData==='string'?Test70GuideData:null;
  const guide=subtle&&source&&Test70GuideAsset.factory({
   // Bundled data only: Android loads a file origin with connect-src none and no blob media.
   // Decode precisely the string used as the data URL, then verify every decoded byte.
   fetchFile:async()=>({ok:true,arrayBuffer:async()=>Uint8Array.from(atob(source),c=>c.charCodeAt(0)).buffer}),
   digest:(type,bytes)=>subtle.digest(type,bytes),
   objectUrl:()=> 'data:audio/mpeg;base64,'+source,revokeUrl:()=>{},open:scopedAudio
  });
  function word(key,signal){return fileByKey.has(key)?scopedAudio('audio/'+key+'.mp3',signal,key):null;}
  return Object.freeze({transport:word,guideTransport:guide||null});
 }
 return Object.freeze({create});
})();
