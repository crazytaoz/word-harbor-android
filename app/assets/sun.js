/* Layered artwork for the canyon from Episode 19. Original SVG paths. */
const SunArt=(()=>{
  'use strict';
  const ellipse=(x,y,rx,ry,c,extra='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" '+extra+'/>';
  const path=(d,color)=>'<path d="'+d+'" fill="'+color+'"/>';
  const line=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
  const group=(id,body,extra='')=>'<g data-sun-layer="'+id+'" '+extra+'>'+body+'</g>';
  const at=(x,y,s,body)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+body+'</g>';
  const frame=(cls,inside)=>'<svg class="sun-picture '+cls+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+inside+'</svg>';
  function cloud(){
    return path('M-79 16q-16-18 15-24 6-35 40-34Q-3-68 22-39 48-48 58-22q38-2 42 25-7 18-44 17Z','#edf9f6');
  }
  function pine(){
    return path('M-7 3h14v-53H-7Z','#4b8c8c')+
      path('M0-115 31-68H19l28 30H23l33 32H-57l32-32h-22l29-30h-13Z','#64a9a7')+
      path('M0-115v109h56L23-38h24L19-68h12Z','#588fa2');
  }
  function face(kind){
    const rays=Array.from({length:16},(_,i)=>{
      const a=(i*Math.PI/8)-Math.PI/2;
      return Array.from([[-.17,59],[0,i%2===0?84:75],[.17,59]],([da,r])=>
        Math.round(Math.cos(a+da)*r)+','+Math.round(Math.sin(a+da)*r)).join(' ');
    });
    const eyes=kind==='laugh'?
      line('M-36-11q11-15 21 0m28 0q10-15 21 0','#864432',5):
      ellipse(-21,-10,12,18,'#fff9da')+ellipse(19,-10,12,18,'#fff9da')+
      ellipse(-17,-9,6,10,'#733f38')+ellipse(23,-9,6,10,'#733f38')+
      ellipse(-18,-13,2,3,'#fff')+ellipse(22,-13,2,3,'#fff');
    return rays.map(points=>'<polygon points="'+points+'" fill="#f6a642"/>').join('')+
      ellipse(0,0,63,62,'#ffbc42')+ellipse(-4,-5,55,53,'#ffdc63')+
      ellipse(-39,16,12,7,'#f5a15e')+ellipse(40,16,12,7,'#f5a15e')+eyes+
      (kind==='laugh'?path('M-25 11q26 9 52 0-4 25-26 25T-25 11Z','#98463d')+ellipse(1,29,12,4,'#ec876c'):
        path('M-19 13q20 7 39 0-4 21-19 21T-19 13Z','#a44c3e')+path('M-16 14q14 6 33 1l-4 6H-13Z','#fff3c4'));
  }
  function runner(){
    const near='#de935f', far='#a95841', mane='#683b33', beard='#5d382e';
    return '<g class="sun-runner-body"><g class="sun-runner-stride back">'+
      line('M-8-32q-9 20 9 42l-22 17',far,18)+line('M-21 27l-12 1',far,11)+'</g>'+
      '<g class="sun-runner-stride front">'+line('M15-37l21 29-4 27',near,19)+line('M32 19h15',near,12)+'</g>'+
      path('M-65-114q-4-46 27-65 35-20 67 4l20 28-7 38-38-2-37 22Z',mane)+
      '<g class="sun-runner-arm back">'+line('M-18-91q-33-8-54 15l-15 25',far,19)+'</g>'+
      path('M-36-108q30-21 50-10 22 9 25 24L30-46H-27q-15-24-9-62Z',near)+
      line('M-19-94q13-8 22-3m4 32q6 5 14 3','#bf714d',4)+
      path('M-28-51 34-55l9 24-13 13-11-5-14 7-11-8-13 7-20-10Z','#756582')+
      ellipse(9,-136,42,38,near)+ellipse(-23,-130,10,13,near)+
      path('M-33-161q11-24 48-24 31 0 39 23-16 9-36-2-1 18-16 21l-6-13-17 20-9-5Z',mane)+
      path('M-11-126q19 2 29-2 16 6 26 2 1 17-27 28-26-6-28-28Z',beard)+
      ellipse(27,-142,9,8,'#fff6d9')+ellipse(31,-142,4,5,'#61392f')+line('M25-151q8-4 15 3',beard,4)+
      ellipse(40,-132,11,6,'#ec9d62')+line('M20-117q9 6 16-1','#d78464',3)+
      '<g class="sun-runner-arm front">'+line('M19-94q21 7 34-3l17-21','#b77b49',10)+
      line('M62-159l28 96','#9b684a',12)+line('M62-159l28 96','#d4a06a',7)+
      line('M13-91q16 15 33 5l20-23',near,17)+'</g></g>';
  }
  function flame(){
    return path('M-22 0q-21-26 8-57-1 18 11 22Q-4-62 19-77q-4 20 8 35 21 25-6 49Q0 15-22 0Z','#a75679')+
      path('M-16-1q-16-22 7-39 2 15 13 14-2-17 11-30 0 17 9 27 11 22-9 34Z','#f48e4d')+
      path('M-4 1q-8-11 6-24 1 11 8 11l4-8q9 19-4 23Z','#ffd36c');
  }
  function canyon(){
    const ridge='<defs><linearGradient id="sun-canyon-sky" x2="0" y2="1"><stop stop-color="#8edce9"/><stop offset="1" stop-color="#dbf4eb"/></linearGradient></defs>'+
      path('M0 0H1000V500H0Z','url(#sun-canyon-sky)')+
      group('clouds',at(118,132,.75,cloud())+at(396,109,1,cloud())+at(690,134,.85,cloud())+at(938,105,.65,cloud()))+
      path('M0 157l59 13 34 52 88 23 29 66 87 10 19 46 103 14 53-49 89-14 43-68 91-1 23-67 97-10 58-64 127 5V500H0Z','#f4deb3')+
      path('M0 249l86 16 46 49 69 16 38 42h239l37-39 76-10 84-43 27-67 72-35 53 14 43-31 102-17 28 5v351H0Z','#e4be92');
    const rocks=Array.from({length:6},(_,i)=>{
      return at(i*254-35,0,i%2===0?1:.92,
        path('M0 411v-63l28-1 17-69 25-6 20-34 55-10 31 37 47 18 26 68 13 8v52Z','#e2a779')+
        path('M6 366l37-8 19-59 31 4 13-29 66-13 44 20 13 26-43-12-25-6-33 24-54 6-15 36Z','#f2c198')+
        path('M0 394l64-24 49-7 40-37 77 13 13 20-82-12-38 37-46 19-77 15Z','#cc9173')+
        (i%2===0?at(169,405,.79,pine())+at(201,412,.47,pine()):at(76,407,.62,pine())));
    }).join('');
    const dust=Array.from({length:22},(_,i)=>ellipse(24+i*52,i%3===0?454:471+i%4*5,5+i%5*2,2.1,'#d59267','opacity=".48"')).join('');
    return frame('sun-canyon',ridge+group('rocks',rocks)+
      path('M0 414q137-19 273 0 128 14 248-1 219-27 479 10v77H0Z','#f6c386')+
      path('M0 438q228-14 431 11 144 13 255-3 199-24 314-3v11q-135-11-305 6-153 23-293 1-163-24-402-12Z','#ffdb9f')+
      group('dust',dust)+[0,1].map(i=>group('flame-'+i,at(0,411,.6,flame())+at(41,408,.86,flame())+at(94,412,.66,flame()))).join('')+
      group('runner',ellipse(0,27,63,10,'#ad776a','opacity=".42"')+runner())+
      group('sun',group('glow',ellipse(0,0,112,86,'#ffdb66','opacity=".54"')+
        path('M-156 18q73-77 138-42l35 45q-96-10-173-3Z','#f6904e'))+
        group('sun-smile',face('smile'))+group('sun-laugh',face('laugh'))+
        group('day-mark','<text y="18" text-anchor="middle" font-size="57" font-family="serif" font-weight="900" fill="#fff8ec" stroke="#e98b91" stroke-width="8" paint-order="stroke">日</text>')));
  }
  const layerCache=new WeakMap();
  function drawCanyon(svg,model,phase){
    let layers=layerCache.get(svg);
    if(!layers){
      layers={};svg.querySelectorAll('[data-sun-layer]').forEach(el=>{layers[el.dataset.sunLayer]=el;});
      layerCache.set(svg,layers);
    }
    const move=(name,x,y=0)=>layers[name].setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+')');
    const alpha=(name,value)=>layers[name].setAttribute('opacity',String(value));
    move('clouds',-model.landscape*52);
    move('rocks',-model.landscape*387);
    move('dust',-model.landscape*77);
    model.flames.forEach((x,i)=>move('flame-'+i,x));
    move('sun',470+Math.max(0,(model.sun-.05))*374,183-Math.sin(model.sun*Math.PI)*27);
    move('runner',-81+model.runner*807,400);
    const ending=phase==='finish'||phase==='done';
    svg.setAttribute('data-action',phase);
    layers.runner.style.setProperty('--sun-fall',model.settle);
    alpha('glow',model.flash);
    alpha('day-mark',Math.max(0,(model.flash-.3)*1.2));
    alpha('sun-smile',ending?0:1);
    alpha('sun-laugh',ending?1:0);
  }
  return Object.freeze({canyon,drawCanyon,face,runner,frame,ellipse,path,line,at});
})();
