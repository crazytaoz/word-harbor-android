(function(root){
  'use strict';
  // Positions count characters, not the assessment markers generated afterwards.
  // This is a second check; the native store must authenticate and parse the pack first.
  function extend(order, glyphs, verified){
    const base=Object.freeze(order.slice()), empty=Object.freeze([]);
    const unchanged=()=>Object.freeze({order:base, additions:empty});
    if(!Array.isArray(verified)||!verified.length||verified.length>300-base.length)return unchanged();
    const seenIds=new Set(base),seenGlyphs=new Set(glyphs.filter(Boolean));
    const ordered=verified.slice();
    if(ordered.some(row=>!row||typeof row!=='object'||!Number.isInteger(row.position)))return unchanged();
    ordered.sort((a,b)=>a.position-b.position);
    const additions=[];
    for(const row of ordered){
      if(!Number.isInteger(row.id)||row.id<=glyphs.length||row.id>300||seenIds.has(row.id)
          ||row.position!==base.length+additions.length+1||typeof row.han!=='string'||row.han.length!==1
          ||!/[\u3400-\u4dbf\u4e00-\u9fff]/.test(row.han)||seenGlyphs.has(row.han))return unchanged();
      seenIds.add(row.id);
      seenGlyphs.add(row.han);
      additions.push(Object.freeze({id:row.id,position:row.position,han:row.han}));
    }
    return Object.freeze({order:Object.freeze(base.concat(additions.map(row=>row.id))),additions:Object.freeze(additions)});
  }
  root.ContentPackMap=Object.freeze({extend});
})(typeof module==='object'?module.exports:window);
