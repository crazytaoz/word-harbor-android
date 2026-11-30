/* EP26 hand-drawn mint intro and candy park. Reusable SVG scenes use a 1000 × 500 stage. */
const TwoArt=(()=>{
  'use strict';
  const r=(x,y,w,h,d,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${d}" fill="${f}"/>`;
  const e=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
  const p=(d,f)=>`<path d="${d}" fill="${f}"/>`;
  const l=(d,f,w)=>`<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const a=(x,y,s,body,attrs='')=>`<g transform="translate(${x} ${y}) scale(${s})" ${attrs}>${body}</g>`;
  const svg=(key,b)=>`<svg class="two-picture two-${key}" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">${b}</svg>`;
  const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const star=(f)=>p('M0-14 3-3 14 0 3 3 0 14-3 3-14 0-3-3Z',f);
  function blueDog(){
    return p('M-59-37q-26-43 10-61l36 28m63 35q21-55-19-64L14-70Z','#558db9')+
      e(0,30,62,57,'#e98d66')+e(0,-34,62,54,'#8fc3e2')+
      e(-23,-25,27,25,'#f6f3e2')+e(24,-24,27,24,'#f6f3e2')+
      e(-22,-31,8,11,'#576071')+e(22,-31,8,11,'#576071')+
      e(0,-15,11,7,'#668198')+l('M-13-3Q0 11 15-3','#57687e',3)+e(-36,-10,9,5,'#ebb1aa')+e(36,-9,9,5,'#ebb1aa');
  }
  function intro(){
    return svg('intro',r(0,0,1000,500,0,'#a7dbca')+e(532,384,284,41,'#7fbeaa')+
      a(505,202,1.1,'<g class="two-dog-peek">'+blueDog()+'</g>')+
      p('M338 197h309q25 0 25 26v150q0 26-27 26H326q-24 0-24-26V224q0-26 36-27Z','#d9bb85')+
      r(302,197,353,181,27,'#f1dfab')+r(320,211,317,153,19,'#fff0c0')+
      '<rect x="332" y="224" width="293" height="126" rx="13" fill="none" stroke="#d0b78f" stroke-width="3" stroke-dasharray="8 6"/>'+
      l('M416 267 545 261m-158 54 192-7','#645a60',12)+e(464,207,19,12,'#fff4dd')+e(546,207,19,12,'#fff4dd'));
  }
  function cloud(color){return p('M-66 20q-28-6-21-24 10-17 34-15 1-37 37-40 30-3 44 20 29-15 51 8 12 19-13 42Z',color);}
  function cones(){
    return p('M0-80-42 24h84Z','#74b8b9')+p('M0-80 2 24h40Z','#8ac8c2')+r(-6,16,11,31,4,'#b7a08a');
  }
  function park(){
    return r(0,0,1000,500,0,'#afe6f2')+
      a(136,151,.72,cloud('#f0faf4'))+a(681,139,.75,cloud('#f1faf1'))+a(921,129,.66,cloud('#f1f9f1'))+
      p('M0 288q156-76 336-20 123 44 284 7 221-60 380-37v262H0Z','#a6ce91')+
      p('M0 393q128-43 313-10 159 67 348 1 132-41 339-7v123H0Z','#f4d49c')+
      a(92,310,.97,cones())+a(38,350,.59,cones())+a(166,328,.72,cones())+
      a(803,324,1.12,e(0,9,125,24,'#9eb08c')+r(-100,-101,200,108,17,'#eeb2c7')+
        p('M-128-99q22-46 72-49 42-16 62-50 25 39 91 67 23 5 29 35-49 28-82 3-32 26-63 2-42 27-69-1Z','#fff0ea')+
        e(24,-47,28,23,'#d18dae')+e(23,-50,19,15,'#fce2dc')+r(-64,-35,44,40,7,'#d69ab7')+
        p('M37 0h41l54 48H85Z','#efc5d4'))+
      l('M735 307v34m206-19v39','#bab394',6)+e(735,293,19,22,'#eaaac9')+e(942,309,18,20,'#efd37f');
  }
  function iceCream(flavor,filled=true){
    const color=({green:'#7bbfad',grape:'#ad91d1',strawberry:'#ec99ad'})[flavor];
    const shell=p('M-27 10H27L7 67q-7 13-14 0Z','#e4b673')+
      l('M-20 26 14 52m-26-30 31 19m-31 12 23-21m-31 5 17-13','#c89b63',2.2);
    return shell+(filled?e(0,9,30,12,'#f6d18c')+
      p('M-30 7q-4-12 20-17-12-5 7-15-4-13 14-11 3 9 13 16-3 8 9 12 7 19-14 26-30 5-49-11Z','#ffe49c')+
      l('M-23 9q37 11 52-2M-14-8q21 5 37 0M-5-20q15 6 24 2',color,7):'');
  }
  function machine(){
    const cabinet=r(-138,-85,299,230,30,'#8e9bcf')+r(-125,-72,269,201,23,'#a7b5dc')+
      p('M-162-83-79-174H80l100 85-26 17h-297Z','#d5a669')+
      rep(9,j=>l(`M${-125+j*30} -104l${36-j*8} -59`,'#f0cb82',4))+
      l('M-126-114H151m-257-22H132m-205-21H111','#f0cf89',4)+
      p('M-163-88h338q-16 32-44 16-7 21-38 8-20 26-39 0-17 17-36-3-18 23-43-1-17 16-42 0-17 12-36-6-25 10-32-14Z','#f8e9e1')+
      r(-128,-32,168,115,17,'#e6e9ec')+r(-119,-25,150,40,10,'#737c9e')+r(-119,33,150,41,10,'#737c9e')+
      e(110,52,23,25,'#727791')+e(110,52,9,9,'#a2a6b8')+l('M94 39l16 13 12-15m-12 15 11 13m-11-13-16 11','#a7adc0',5);
    const pipe=l('M85-68h85q81 0 81 66v54','#7299c7',33)+l('M87-71h86q74 0 74 58v63','#9ed4e6',18)+
      l('M151-81v23m59-12-10 23m46 5-24 16m34 20-22 10','#689fbf',4)+
      r(215,37,68,30,10,'#947bb7')+e(249,59,30,10,'#7d659e')+
      r(159,119,171,28,12,'#e38d9d')+e(250,121,48,9,'#c67992');
    return a(317,267,1,cabinet+pipe+
      '<g data-two-upper>'+l('M-174-6h119','#d77266',18)+l('M-173-9h113','#f5a577',7)+'</g>'+
      '<g data-two-lower>'+l('M-212 51h153','#d77266',19)+l('M-207 48h145','#f6a575',7)+'</g>'+
      '<g data-two-cone></g>');
  }
  function learn(){return svg('learn',park()+machine()+'<g data-two-customer></g><g data-two-ufo></g><g data-two-finish></g>');}
  return Object.freeze({p,e,r,l,a,svg,rep,star,cloud,blueDog,intro,learn,iceCream});
})();
