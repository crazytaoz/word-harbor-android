'use strict';
const YuArt=(()=>{
  const svg=(cls,body)=>'<svg class="yu-art '+cls+'" viewBox="0 0 960 432" preserveAspectRatio="none" aria-hidden="true">'+body+'</svg>';
  const gradient=(id,a,b)=>'<linearGradient id="'+id+'" x2="0%" y2="100%"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
  const colors=[['#4180ef','#fff095','#f6ad58'],['#ed9137','#ffdb62','#ffd786'],['#ffce60','#f98250','#e66656'],['#f5a6d8','#ffca68','#f5a77d']];
  function fish(k){
    const c=colors[k%colors.length];let marks='';
    for(let i=0;i<5;i++)marks+='<path d="M'+(35+i*8)+' 19q10 29 0 47" fill="none" stroke="#fff6dc" opacity=".17" stroke-width="2"/>';
    return '<svg viewBox="0 0 104 86" aria-hidden="true"><path d="M79 42q19-16 20-8 9 10-3 15 11 8 5 17-11 5-23-15Z" fill="'+c[2]+'"/><ellipse cx="46" cy="43" rx="35" ry="31" fill="'+c[0]+'"/><path d="M64 16q-7-15 1-13 17 2 22 17-11 7-23-4Zm-1 48q13 4 9 11-2 7-9 5-8-2-9-11Z" fill="'+c[2]+'"/>'+marks+'<path d="M45 14Q13 10 10 38q-3 20 21 29 12-10 12-21t2-32Z" fill="'+c[1]+'"/><ellipse cx="29" cy="39" rx="10" ry="11" fill="#fff8d8"/><circle cx="26" cy="38" r="6" fill="#4a3957"/><circle cx="24" cy="36" r="2" fill="#fff"/><path d="M10 46q-9-1-8 8 6 6 16 0" fill="#ffb965" stroke="#cf7e56" stroke-width="1.5"/><path d="M46 51q9-10 17 0-5 13-16 12Z" fill="'+c[2]+'"/><ellipse cx="40" cy="26" rx="7" ry="3" fill="#fff8dc" opacity=".28"/></svg>';
  }
  function lake(){
    return svg('yu-lake-art','<defs>'+gradient('yu-water','#8be3e7','#3aabda')+gradient('yu-sky','#ffb3da','#f4e3a9')+gradient('yu-mountains','#bad8ff','#635cc9')+gradient('yu-isle','#8aeaf1','#446de1')+'</defs>'+
    '<rect width="960" height="432" fill="url(#yu-water)"/><rect width="960" height="172" fill="url(#yu-sky)"/><path d="M-50 47q176-60 312-23 84 36 246 9t260-5 220-36m-713 80q54-30 131-21t110 1m152 17q55-26 144-17t144-7" fill="none" stroke="#f8effb" opacity=".86" stroke-width="10"/>'+
    '<path d="M0 166V128q38-21 75-62 32-29 56 11 35 46 58 16 31-37 60-10 36 37 63 18 39-63 63-53 53 24 74 53 41 30 88-56 24-37 50-33 42 17 65 76 18 37 52 3 48-40 98-18 25-51 63-35 45 4 95 92v56Z" fill="url(#yu-mountains)"/>'+
    '<path d="M175 158q58-53 83-47 20 5 45 30 40 27 77-11 23-25 43-22 16 2 40 16 35 15 66 4 32-61 71-71 41-15 80 37 48-50 82-25 20 12 32 40 43-17 73 9 39 36 93 47v41H142Z" fill="url(#yu-isle)"/>'+
    '<path d="M587 95q34-70 66-40 18 15 27 30 44-34 75-19 35 19 51 56-23 21-45-7-17 32-35 29-19-3-30-38-17 13-34-4-21 27-48 21-26 15-27-28Z" fill="#8deafa"/>'+
    '<path d="M0 167H960v29q-138-15-265 7-83-24-177-1-110-19-229 0Q120 218 0 187Z" fill="#b9f4f3" opacity=".45"/>'+
    '<g fill="none" stroke="#d4f7f6" stroke-linecap="round" opacity=".58"><path d="M14 198h67m200 8h59m222-6h65m160 7h132m-880 111h125m197 36h220m144-67h165M46 394h102m575-20h122" stroke-width="4"/><path d="M157 267h43m-108 4h80m457-28h121m-470-43h160m197 209h175" stroke-width="2"/></g>');
  }
  function gate(){
    return '<svg viewBox="0 0 253 352" aria-hidden="true"><defs>'+gradient('yu-roof','#ffe791','#f7a640')+gradient('yu-pillar','#e37d5a','#b84942')+'</defs>'+
      '<path d="M53 210h46v138H53Zm111-52h38v100h-38Z" fill="url(#yu-pillar)" stroke="#d96f48" stroke-width="4"/><path d="M52 302q18-19 34 3l14 7m-46-63q24-18 44 2m64-27q14-11 35 1" stroke="#ffce72" stroke-width="10" fill="none"/>'+
      '<path d="M15 248 68 118l53 126Z" fill="#e47736"/><path d="M68 118 188 52l58 104-125 88Z" fill="url(#yu-roof)" stroke="#ffa849" stroke-width="10" stroke-linejoin="round"/>'+
      [0,1,2,3,4,5].map(i=>'<path d="M'+(69+i*21)+' '+(117-i*10)+'l51 110" stroke="'+(i%2?'#ffc763':'#ffdf78')+'" stroke-width="12" stroke-linecap="round"/>').join('')+
      '<path d="M13 251h20q20-36 37-118 19 53 46 107h21L80 108l-5-24-17 3 2 29Z" fill="#ffcf54"/><path d="M174 48q18 3 13-17l19 2 13 27 34 96-121 94-13-10 119-86-45-92Z" fill="#ffbf52"/></svg>';
  }
  return Object.freeze({svg,gradient,fish,lake,gate});
})();
