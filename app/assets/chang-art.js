'use strict';
const ChangArt=(()=>{
  const svg=(cls,body)=>'<svg class="chang-art '+cls+'" viewBox="0 0 960 540" preserveAspectRatio="none" aria-hidden="true">'+body+'</svg>';
  const labels={mixed:'衣服和袜子',sock:'袜子',shirt:'衣服',pop:'圆棒棒糖',star:'星星糖',bean:'弯软糖',wrapped:'包装糖',cane:'拐杖糖',
    lime:'绿色弯积木', 'pink-deep':'粉色竖条',blue:'蓝色 T 形积木',pink:'粉色方块',yellow:'黄色反 L 积木',aqua:'浅蓝 L 形积木','lime-light':'黄绿横条',gold:'金黄侧 T 形积木'};
  const palette={lime:'#a9cb44','pink-deep':'#e977ad',blue:'#49a8cf',pink:'#f28abc',yellow:'#ffd353',aqua:'#51bacb','lime-light':'#b8da60',gold:'#eeb645'};
  const grad=(id,a,b)=>'<linearGradient id="'+id+'" x2="0%" y2="100%"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
  function eyes(x,y,d){return '<g fill="#fff"><ellipse cx="'+(x-d)+'" cy="'+y+'" rx="'+d*.65+'" ry="'+d*.8+'"/><ellipse cx="'+(x+d)+'" cy="'+y+'" rx="'+d*.65+'" ry="'+d*.8+'"/></g><g fill="#303859"><circle cx="'+(x-d+2)+'" cy="'+(y+1)+'" r="'+d*.4+'"/><circle cx="'+(x+d+2)+'" cy="'+(y+1)+'" r="'+d*.4+'"/></g>';}
  function bird(x,y,s,color='#fbd34f'){
    return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-21 7q-20 1-29-19q17 3 28 3" fill="'+color+'"/><ellipse cy="8" rx="26" ry="15" fill="'+color+'"/><circle cx="12" cy="-6" r="13" fill="'+color+'"/><circle cx="15" cy="-8" r="3" fill="#263250"/><path d="M23-8l13 6-13 4M-5 18l-8 12m21-12 5 12" fill="#ed9047" stroke="#ed9047" stroke-width="3"/><path d="M-9 12q-19-9 3-10" fill="none" stroke="#fff9cd" stroke-width="4"/></g>';
  }
  function critter(x,y,s,color='#86c748'){
    return '<g transform="translate('+x+' '+y+') scale('+s+')"><ellipse cy="38" rx="36" ry="8" fill="#3c4234" opacity=".19"/><path d="M-17 16q-27 4-36-14q-1 24 31 30" fill="'+color+'"/><ellipse cy="12" rx="24" ry="27" fill="'+color+'"/><path d="M-9 28v8m21-8v8" stroke="'+color+'" stroke-width="12" stroke-linecap="round"/><ellipse cy="-19" rx="35" ry="29" fill="'+color+'"/><path d="M-28-34q-16-2-11-18m63 18q18-1 14-17" stroke="#b87444" stroke-width="8" stroke-linecap="round" fill="none"/>'+eyes(0,-25,11)+'<path d="M-14-10q14 22 28 0Z" fill="#71434e"/><path d="M1 0q1 10 10 7" fill="#f88595"/><path d="M-18 17q-16-1-18-8m55 8 15-6" fill="none" stroke="'+color+'" stroke-width="10" stroke-linecap="round"/></g>';
  }
  const shop=(k)=>
    '<defs>'+grad('chang-sky','#50bee9','#d0f7ff')+grad('chang-road','#a9bbd6','#6d87aa')+grad('chang-roof','#ffe273','#ffb73b')+grad('chang-store','#75442d','#b67446')+'</defs>'+
    '<rect width="960" height="540" fill="url(#chang-sky)"/><path d="M0 254Q68 15 150 248Q245 25 348 248Q779-24 960 220V320H0Z" fill="#8bc7df"/><path d="M0 273Q107 199 214 270Q600 212 778 270Q904 227 960 270V335H0Z" fill="#8bd863"/><rect y="301" width="960" height="239" fill="url(#chang-road)"/><path d="M0 298H960V322H0Z" fill="#fff4e2"/><rect y="322" width="960" height="8" fill="#d2a590"/>'+
    '<path d="M75 310q11-35 18-100m25 99-2-124m36 120-7-72" stroke="#a27e55" stroke-width="10" fill="none"/><g fill="#86c743"><circle cx="77" cy="224" r="43"/><circle cx="113" cy="170" r="59"/><circle cx="150" cy="219" r="43"/><circle cx="47" cy="254" r="24"/></g><g fill="#aede51"><ellipse cx="92" cy="155" rx="26" ry="33"/><ellipse cx="55" cy="214" rx="26" ry="22"/></g>'+
    '<path d="M294 70H607V305H272Q302 244 294 70Z" fill="#fff6e2"/><rect x="329" y="109" width="248" height="192" rx="3" fill="url(#chang-store)"/><path d="M278 60H620L591 91H333Q317 244 277 303H221Q274 231 278 60Z" fill="url(#chang-roof)"/>'+
    (k?' <path d="M335 183H571m-236 80h236" stroke="#c49a5e" stroke-width="10"/>':'<path d="M339 132Q406 114 568 137V153H339Z" fill="#c480b0" opacity=".55"/>')+
    '<path d="M612 137h-37m39 75h-35" stroke="#d583ad" stroke-width="10"/><path d="M620 106q30-44 66-1q55 12 38 89l-16 29h-96q-15-69 8-117Z" fill="#ffc85b"/><rect x="613" y="214" width="107" height="16" rx="7" fill="'+['#e58ca8','#bd77e0','#8fc74b'][k]+'"/><text x="669" y="197" text-anchor="middle" fill="#fff" font-size="21" font-weight="bold">'+['服装','糖果','玩具'][k]+'</text>'+
    '<g fill="#e2edf7" opacity=".67"><path d="M8 401h137l-30 20H0ZM247 401h197l-29 20H222ZM732 401h170l-27 20H705Z"/></g>'+
    (k===2?critter(758,280,.49,'#ec904e'):bird(k===1?711:734,k===1?114:288,k===1?.40:.51,k===1?'#8fbd62':undefined));
  const skins=[['#ed9868','#cf533c','#77363c'],['#b97be5','#8d44bc','#4b2c65'],['#66cdb1','#309985','#075f53']];
  function truck(k){
    const c=skins[k];
    return '<svg viewBox="0 0 960 540" preserveAspectRatio="none" aria-hidden="true"><defs>'+grad('chang-truck',c[0],c[1])+'</defs>'+
      '<ellipse cx="483" cy="505" rx="235" ry="19" fill="#374b65" opacity=".3"/><path d="M253 356l37-31h285l22 16v133l-24 20H244V369Z" fill="url(#chang-truck)" stroke="'+c[0]+'" stroke-width="5"/>'+
      '<path d="M590 360h54l24 42 46 20v58l-13 12H583Z" fill="#fff3ca"/><path d="M608 380h36l13 30h-49Z" fill="#49728f"/><path d="M667 417l40 12v48h-60Z" fill="'+c[1]+'"/><path d="M689 445q8-11 13 0q-2 14-13 17q-11-12 0-17Z" fill="#fff2b0"/>'+
      '<rect x="266" y="346" width="286" height="121" rx="5" fill="'+c[2]+'"/><path d="M266 467H551" stroke="'+c[0]+'" stroke-width="8"/>'+
      '<path d="M256 486h327m85 0h46" stroke="#edebcf" stroke-width="11"/><g fill="#364255" stroke="#ebe4c8" stroke-width="6"><circle cx="316" cy="491" r="29"/><circle cx="550" cy="492" r="28"/><circle cx="666" cy="491" r="29"/></g><g fill="#8f9c9b"><circle cx="316" cy="491" r="14"/><circle cx="550" cy="492" r="14"/><circle cx="666" cy="491" r="14"/></g></svg>';
  }
  const room=k=>svg('chang-shop',shop(k));
  function symbol(kind,x,y){
    const shirt='<path d="M-12-10l-19 9 10 12 6-3v20h31V8l7 3 10-12-19-9q-13 12-26 0Z" fill="#de77a9" stroke="#fff6d2" stroke-width="2"/>';
    const sock='<path d="M-13-24h19v23q14 5 11 15-2 10-24 6l-9-5v-36Z" fill="#5a9ed1" stroke="#fff6d2" stroke-width="2"/><path d="M-12-16H5m-17 5H5" stroke="#f8da6c" stroke-width="3"/>';
    if(kind==='mixed')return '<g transform="translate('+x+' '+y+')"><g transform="translate(-13) scale(.66)">'+shirt+'</g><g transform="translate(22 4) scale(.72)">'+sock+'</g></g>';
    return '<g transform="translate('+x+' '+y+')">'+(kind==='shirt'?shirt:sock)+'</g>';
  }
  function sweet(kind){
    if(kind==='pop')return '<path d="M48 53l17 39" stroke="#eed9a4" stroke-width="9" stroke-linecap="round"/><circle cx="45" cy="41" r="28" fill="#64c8ed" stroke="#43a7d5" stroke-width="4"/><ellipse cx="38" cy="31" rx="11" ry="6" fill="#c0f1f3"/>';
    if(kind==='star')return '<path d="M50 9l13 25 28 4-20 20 4 28-25-13-25 13 4-28-20-20 28-4Z" fill="#f9ce61" stroke="#fff2a1" stroke-width="4" stroke-linejoin="round"/>';
    if(kind==='bean')return '<path d="M27 58q18 5 17-17q-1-34 25-28q32 8 21 42Q78 96 40 87Q13 82 20 64Z" fill="#81d58b" stroke="#b4eeb2" stroke-width="5"/>';
    if(kind==='wrapped')return '<path d="M23 41L4 29v48l22-12m53-24 18-12v48L77 65" fill="#8ed8de" stroke="#e0fff8" stroke-width="4"/><ellipse cx="50" cy="53" rx="31" ry="23" fill="#e5ce59" stroke="#fff2ac" stroke-width="4"/><path d="M39 32q-14 17 2 41" fill="none" stroke="#f7e498" stroke-width="7"/>';
    return '<path d="M24 89l33-56c18-33 42-15 30 3" fill="none" stroke="#fdf1d5" stroke-width="14" stroke-linecap="round"/><path d="M24 89l33-56c18-33 42-15 30 3" fill="none" stroke="#df7061" stroke-width="13" stroke-dasharray="14 12"/>';
  }
  function item(p,k){
    if(k===0)return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect x="5" y="12" width="90" height="84" rx="5" fill="#dca365" stroke="#b57445" stroke-width="3"/><rect x="2" y="5" width="96" height="15" rx="3" fill="#f1c891"/><rect x="10" y="33" width="80" height="51" rx="5" fill="#fff0d3"/>'+symbol(p.kind,50,53)+'</svg>';
    if(k===1)return '<svg viewBox="0 0 100 100" aria-hidden="true">'+sweet(p.kind)+'</svg>';
    const cw=Math.max(...p.cells.map(c=>c[0]))+1,ch=Math.max(...p.cells.map(c=>c[1]))+1;
    return '<svg viewBox="0 0 '+(cw*24)+' '+(ch*24)+'" preserveAspectRatio="none" aria-hidden="true">'+p.cells.map(([x,y])=>'<rect x="'+(x*24+1)+'" y="'+(y*24+1)+'" width="22" height="22" rx="2" fill="'+palette[p.kind]+'" stroke="#2b514752"/><path d="M'+(x*24+4)+' '+(y*24+5)+'h16" stroke="#fff7" stroke-width="2"/>').join('')+'</svg>';
  }
  return Object.freeze({svg,room,truck,item,labels,bird,critter,eyes,grad,sweet});
})();
