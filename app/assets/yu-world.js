'use strict';
const YuWorld=(()=>{
  function shell(o){
    return '<path d="M0 19Q0 3 19 2q20 0 23 14L21 23Z" fill="'+o+'"/><path d="M7 16 15 7m4 10V6m6 11 6-10m1 11 5-6" fill="none" stroke="#fff9dc" stroke-width="2"/>';
  }
  function cat(){
    return '<svg viewBox="0 0 205 198" aria-hidden="true"><path d="M81 151q-38 16-46-12-10-25 17-28" fill="none" stroke="#ed9f4b" stroke-width="15" stroke-linecap="round"/><ellipse cx="92" cy="147" rx="43" ry="31" fill="#ffc554"/><ellipse cx="109" cy="151" rx="21" ry="18" fill="#fff1bc"/><path d="M47 64 43 19q17-3 39 21m28 0q25-24 45-18l-7 49" stroke="#ea9b38" stroke-width="5" stroke-linejoin="round" fill="#ffcc5e"/><path d="m51 27 9 25 14-9m52 1 17 13 3-27" fill="#f3a5a1"/><ellipse cx="99" cy="72" rx="55" ry="42" fill="#ffcc54"/><path d="m72 44 10 14m20-20 1 17m19-13-6 13" stroke="#eb9c4d" stroke-width="6" stroke-linecap="round"/><ellipse cx="87" cy="77" rx="13" ry="15" fill="#fff"/><ellipse cx="121" cy="77" rx="13" ry="15" fill="#fff"/><ellipse cx="92" cy="78" rx="7" ry="9" fill="#439be1"/><ellipse cx="126" cy="78" rx="7" ry="9" fill="#439be1"/><path d="M99 89q13-7 18 2-7 10-13 8" fill="#b96c57"/><path d="M97 99q8 11 15-1 7 11 15 1m-47-10-20-4m20 11-22 3m71-9 22-4" stroke="#b87444" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="127" cy="138" rx="13" ry="10" fill="#ffdc74"/><path d="M126 136q28-56 70-68" fill="none" stroke="#775239" stroke-width="6" stroke-linecap="round"/><path d="M195 69v55" fill="none" stroke="#f8ffff" stroke-width="2"/><ellipse cx="195" cy="129" rx="6" ry="10" fill="#fa6659"/><path d="M66 167q-10 10-18 10m61-9q18 5 26 3" fill="none" stroke="#ecad44" stroke-width="12" stroke-linecap="round"/></svg>';
  }
  function recognize(){
    return YuArt.svg('yu-rec-art','<defs>'+YuArt.gradient('yu-rec-water','#a4eee4','#66cfd3')+YuArt.gradient('yu-rec-island','#d3ef85','#77d399')+'</defs><rect width="960" height="432" fill="url(#yu-rec-water)"/><path d="M0 0h960v65q-170-37-285 2-180 47-334 0Q180 27 0 81Z" fill="#beeee1"/><path d="M0 283q76-59 195-23 111 32 169 99L350 432H0Z" fill="#87c891"/><path d="M0 262q90-38 175-13 114 28 171 106-54 44-169 27Q53 366 0 392Z" fill="url(#yu-rec-island)"/><g fill="none" stroke="#e9fff7" opacity=".8" stroke-linecap="round"><path d="M60 101h94m477 2h167m-536 50h106m389 99h131M425 376h128m251-46h106M51 211h83" stroke-width="4"/><path d="M431 189q24-9 45 0m-52 8q28-10 59 0M686 293q30-11 60 0" stroke-width="3"/></g>'+[[56,315],[246,332],[304,361]].map(([x,y])=>'<g transform="translate('+x+' '+y+')">'+shell('#ffdca1')+'</g>').join(''));
  }
  function boat(x,y,scale,far){
    return '<g transform="translate('+x+' '+y+') scale('+scale+')"><path d="M-31 18h66L24 36h-44Z" fill="'+(far?'#ad8764':'#f29855')+'"/><path d="M3 19V-38m4 6 24 48H7Zm-8 8-24 40h24Z" stroke="#fff7d9" stroke-width="3" fill="'+(far?'#f9f0c4':'#fff2b0')+'"/><path d="M-37 38h74" stroke="#d8ffff" stroke-width="3" stroke-linecap="round"/></g>';
  }
  function coral(x,y,scale,c){
    return '<path transform="translate('+x+' '+y+') scale('+scale+')" d="M0 4c0-34-10-50-19-62m21 48c4-26 8-42 26-59m-28 55c0-38 9-59 4-77m-14 60c-22-5-26-13-34-26m55 36c13-6 28-12 38-28" fill="none" stroke="'+c+'" stroke-width="9" stroke-linecap="round"/>';
  }
  function sea(){
    return YuArt.svg('yu-sea-art','<defs>'+YuArt.gradient('yu-sea-deep','#76dce8','#437cca')+'</defs><rect width="960" height="432" fill="url(#yu-sea-deep)"/><rect width="960" height="92" fill="#a2e8fb"/><path d="M0 92q74 18 155 0t165 0q83 18 164 0t165 0q83 18 164 0t150 0v15H0Z" fill="#c6fcff"/>'+boat(135,64,1,false)+boat(823,70,.57,true)+'<path d="M0 374q102-31 221 1 82 20 189 0 126-22 221-7 207 25 329-14v78H0Z" fill="#dec4c6"/>'+coral(77,407,1,'#ed706b')+coral(149,429,.64,'#ffd164')+coral(868,412,1.08,'#f37da8')+coral(929,397,.64,'#ffb26c')+'<g transform="translate(786 257)" fill="#f4a8d7"><path d="M-24 0q-2-36 24-37 26 3 27 37Z"/><path d="M-17 1q-11 17 1 32m10-30q14 11 2 28m13-28q7 13 3 30m9-31q10 16 1 22" fill="none" stroke="#f4a8d7" stroke-width="4" stroke-linecap="round"/></g><g transform="translate(142 258)"><ellipse rx="25" ry="14" fill="#8bd28c"/><ellipse rx="17" ry="12" fill="#55af8a"/><ellipse cx="24" rx="10" ry="8" fill="#91d797"/><circle cx="27" cy="-2" r="2" fill="#3c635c"/><path d="M-15-9q-25-14-17-1l14 7m6 10q-11 18 0 15l12-10m3-22q16-14 19-9L14-7" fill="#8bd28c"/></g><g fill="none" stroke="#d7f9ff" opacity=".6"><circle cx="214" cy="199" r="7"/><circle cx="230" cy="176" r="4"/><circle cx="742" cy="163" r="7"/><circle cx="727" cy="190" r="5"/></g>');
  }
  function writing(){
    return YuArt.svg('yu-write-art','<rect width="960" height="432" fill="#c6f3de"/><path d="M0 389q110-36 235 1t256 0q125-39 257-1t212-9v52H0Z" fill="#9adbb4"/><ellipse cx="158" cy="401" rx="83" ry="35" fill="#f1df8d"/><ellipse cx="809" cy="397" rx="95" ry="42" fill="#c7a6df"/>'+coral(76,412,1.19,'#64c9ad')+coral(900,415,.89,'#8bd2ab')+'<g fill="#f7e29b"><circle cx="775" cy="381" r="6"/><circle cx="802" cy="369" r="7"/><circle cx="828" cy="382" r="5"/></g>');
  }
  return Object.freeze({recognize,cat,sea,writing});
})();
if(typeof module==='object')module.exports={YuWorld};
