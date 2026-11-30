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
  function friend(c,eye){
    return ellipse(0,10,44,36,c)+ellipse(-25,41,15,10,c)+ellipse(26,41,15,10,c)+
      (eye?ellipse(0,-3,19,21,'#fff9e9')+ellipse(4,-2,8,12,'#544a75'):
        ellipse(-15,-3,8,11,'#fff8da')+ellipse(15,-3,8,11,'#fff8da')+
        ellipse(-13,-3,4,6,'#714152')+ellipse(17,-3,4,6,'#714152'))+line('M-11 21q12 8 25-2','#914460',3);
  }
  function gift(){
    return '<rect x="-91" y="-56" width="182" height="118" rx="12" fill="#8668b8"/>'+
      path('M-58-55h25V62h-25Zm50 0h26V62H-8Zm50 0h26V62H42Z','#fff2ed')+
      '<rect x="-100" y="-74" width="200" height="38" rx="9" fill="#a788d0"/>'+
      path('M0-137l12 25 28 3-20 20 5 28L0-74l-24 13 5-28-20-20 27-3Z','#ffe89d')+
      line('M-49-59h98','#c496de',6);
  }
  function cake(full){
    const tier=(y,w,h,c)=>'<rect x="'+(-w/2)+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="18" fill="'+c+'"/>'+
      ellipse(0,y+10,w*.5,16,'#fff1d3')+line('M'+(-w/2+8)+' '+(y+h-12)+'q'+(w/2-8)+' 13 '+(w-16)+' 0','#e799ad',5);
    return ellipse(0,79,137,17,'#db8ca5')+tier(2,234,70,'#ef97ae')+tier(-44,176,66,'#ffd19a')+
      (full?tier(-82,107,56,'#ed9fb1'):'')+
      [-40,0,40].map((x,i)=>at(x,(full?-93:-54)-i%2*8,1,
        '<rect x="-4" y="-37" width="8" height="42" rx="3" fill="'+['#8dbbea','#d889cd','#88cfc6'][i]+'"/>'+
        '<g class="sun-candle">'+path('M0-62q19 22 0 25-17-1 0-25Z','#f9ad4f')+ellipse(0,-44,4,7,'#fff1ac')+'</g>')).join('');
  }
  function recognize(phase){
    const clear=ellipse(0,0,102,88,'#ffe0a8','opacity=".46"')+face('smile');
    const sky=path('M0 0H1000V500H0Z','#f9d8df');
    if(phase<=1)return frame('sun-recognize',sky+at(phase?673:598,252,1.55,clear)+
      [[-75,24,.98],[58,-28,1.16],[-32,-37,.85],[47,36,1.03]].map(([x,y,q],i)=>
        '<g class="sun-part-cloud '+(phase?(i%2?'cloud-east':'cloud-west'):'')+'">'+at((phase?673:598)+x,245+y,q,cloud())+'</g>').join('')+
      (phase?'<text x="674" y="287" text-anchor="middle" fill="#80568c" font-size="117" font-family="serif" font-weight="900">日</text>':''));
    const beach=sky+path('M0 260H1000V500H0Z','#a3e1e7')+path('M0 365q197-39 439 10 175 36 561-18v143H0Z','#ffe1ab')+
      path('M0 359q218-48 454 9 176 37 546-29v17q-377 41-542 16-244-46-458 3Z','#f6f4e4')+
      path('M369 278q53-75 111-18l33-20 44 38Zm485 1 67-67 61 67Z','#d0b9d7')+
      at(861,129,.7,cloud())+at(528,107,.83,cloud())+
      line('M480 317q21-7 48 0m314 9q42-6 80 2m-229 15q30-6 62 1','#e1f8f4',5)+
      at(418,446,.8,path('M0-33l10 19 25 3-17 15 1 23L0 14l-20 13 2-24-16-14 22-2Z','#f79d70'))+
      at(886,449,.85,path('M-28 5q-8-24 14-33Q19-34 30 4L0 19Z','#fff6e4')+line('M0 12l-12-30m13 30 8-27m-9 28 17-12','#e4ad97',4))+
      at(939,393,1,path('M-22-24H23L16 22H-13Z','#af84c5')+ellipse(0,-24,25,7,'#d8b0e9'));
    const solar=at(699,phase===2?196:133,.76,clear);
    const extras=phase===2?'<g class="sun-rise">'+solar+'</g>':solar+
      (phase===3?at(694,355,1.1,gift())+at(534,362,.92,friend('#79b8dc',true))+at(861,372,.86,friend('#eda55d',false)):
        at(689,353,phase===5?1.18:1.06,cake(phase===5))+
        [[502,219],[544,179],[631,154],[762,158],[864,217]].map(([x,y],i)=>line('M'+x+' '+y+'l12 80','#ae7f9e',2)+ellipse(x,y,24,33,['#fbb27b','#f49ac0','#b58ade','#81cfe6','#f6de79'][i])).join('')+
        '<text x="688" y="227" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="41" fill="#a34d58">生日快乐</text>');
    return frame('sun-recognize',beach+extras);
  }
  function reading(turn,done){
    const brushing=turn===2&&done;
    const yard='<defs><linearGradient id="sun-read-sky" x2="0" y2="1"><stop stop-color="#ef9c87"/><stop offset="1" stop-color="#ffe8a3"/></linearGradient></defs>'+
      path('M0 0H1000V500H0Z','url(#sun-read-sky)')+
      path('M428 438q87-273 279-249 112 11 224 153l69 109v49H0v-13Z','#d3d36e')+
      path('M0 422q170-241 375-129 137 69 226 102l17 105H0Z','#e4a19c')+
      path('M0 441q162-45 402-15 238 40 598-24v98H0Z','#9cc995')+
      at(730,415,.85,path('M-67-53h126V3H-67Z','#73bcb4')+path('M-83-50-13-115 76-55Z','#db855f')+
        path('M-15 3V-44q6-12 20-11 18 1 18 11V4Z','#efb769')+path('M-53-41h23v25h-23Z','#fff0ba'))+
      at(872,443,.81,pine())+at(925,418,.72,pine())+at(58,469,.84,pine())+
      ellipse(564,450,34,41,'#6fa99c')+line('M566 475v-36','#61907e',8);
    const sunX=[321,452,578][turn], sunY=[300,206,160][turn];
    const bath=brushing?line('M-69 33l-34 14m177-12 38 12','#f9b452',12)+
      '<g class="sun-brush">'+line('M-95 42l112-11','#74c8ce',9)+line('M-3 29l17-5m-14 1 10-7','#f7fff0',4)+'</g>'+
      path('M94 26h42l-8 38h-23Z','#6daed4')+ellipse(115,26,21,6,'#b3eff1')+
      [[-14,34,11],[6,34,14],[-6,25,9],[16,41,10],[21,29,6]].map(([x,y,r])=>ellipse(x,y,r,r,'#fff8e7')).join(''):'';
    return frame('sun-reading',yard+'<g class="'+(done?'sun-rise':'')+'">'+at(sunX,sunY-(done?28:0),1.05,face('smile')+bath)+'</g>'+
      '<g class="sun-pink-cloud">'+at(181,151,.7,cloud())+at(738,108,.83,cloud())+at(909,176,.66,cloud())+'</g>'+
      (turn===1&&!done?at(443,217,.85,cloud()):''));
  }
  function paper(){
    const coral=(x,y,s)=>at(x,y,s,line('M0 12q1-65-29-91m28 57q18-25 40-38M-4-35q-37-11-47-39m40 20q2-35-2-50m16 77q32 2 49-17','#ec787d',13));
    return frame('sun-paper',path('M0 0H1000V500H0Z','#ffc4b1')+
      path('M0 434q154-49 438-19 274 24 562-13v98H0Z','#edaa9d')+
      ellipse(841,450,148,48,'#a7d4bd')+ellipse(863,424,106,34,'#b8ddbb')+
      [[801,424,9],[880,420,7],[927,453,13],[779,462,8]].map(([x,y,r],i)=>ellipse(x,y,r*1.3,r,['#81b5c8','#a58bca'][i%2])).join('')+
      coral(112,449,1.15)+coral(57,465,.62)+ellipse(189,449,44,20,'#e39066')+
      ellipse(62,481,36,14,'#ae8bb4')+ellipse(218,478,27,11,'#b78ab7')+line('M785 467l-17-30m21 25 14-22m100 44 4-46m-4 31 19-20','#72ac72',8));
  }
  return Object.freeze({canyon,drawCanyon,face,runner,recognize,reading,paper,frame,ellipse,path,line,at});
})();
