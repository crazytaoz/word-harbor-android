/* Redrawn offline mountain and ski stage; no footage or extracted images. */
const MountainArt=(()=>{
 'use strict';
 const {p,r,e,a,l,rep}=TwoArt;
 const u=k=>'url(#mt-'+k+')';
 const lg=(k,c,d)=>'<linearGradient id="mt-'+k+'" x2="0" y2="100%"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient>';
 const rg=(k,c,d)=>'<radialGradient id="mt-'+k+'" cx="35%" cy="24%" r="89%"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></radialGradient>';
 const defs='<defs>'+lg('sky','#73c3f4','#c8ebf3')+lg('warm','#ffdc6b','#ffc38a')+rg('snow','#ffffff','#d2dafa')+
  rg('powder','#c9cefa','#7e94d6')+rg('pine','#40b6b5','#116f81')+rg('mint','#99d869','#3c9551')+
  rg('frost','#fff7a4','#f3ac26')+rg('rose','#ffa8c6','#ef6698')+rg('lilac','#e9c2ff','#a18be3')+
  rg('gold','#fff69c','#f0b944')+rg('blue','#8ce9fb','#3896e2')+rg('carrot','#fff170','#ea821c')+rg('gray','#f3f4ff','#a4a8ba')+
  rg('cream','#fdf8e3','#e5ac7e')+lg('teal','#9edcea','#d2f3f3')+
  '<linearGradient id="mt-candyHills" gradientUnits="userSpaceOnUse" x1="1090" x2="1830"><stop stop-color="#f8c975"/><stop offset=".31" stop-color="#f5c364"/><stop offset=".48" stop-color="#f99eba"/><stop offset=".66" stop-color="#eb87ba"/><stop offset=".80" stop-color="#bb9ce5"/><stop offset="1" stop-color="#a18bde"/></linearGradient></defs>';
 const wrap=(s,key='')=>'<svg class="mountain-art '+key+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+defs+s+'</svg>';
 const eye=()=>e(0,0,6,7,'#fff9e2')+e(0,1,3.8,5.3,'#49333b')+e(-1,-1,1.3,1.6,'#fff');
 const cloud=(c=u('snow'))=>p('M-100 20q-13-19 17-28 11-2 19 1 4-28 35-30 20-1 35 15 16-33 42-24 26 6 29 28 18 2 27 16 19 22-12 31H-84Q-96 30-100 20Z',c);
 const star=(c='#ffe776')=>p('m0-14 3.8 9.5 10 .8-8 6.4 3 10-8.8-5.8-8.8 5.8 3-10-8-6.4 10-.8Z',c);
 const spruce=(k)=>r(-9,2,18,84,5,'#795b58')+[-20,-3,25].reverse().map((y,i)=>a(0,y,[1.15,.88,.66][i],
  p('M-49 36q1-23 27-66 16-36 25-32 19 5 35 43 14 29 16 56-23 14-50 13-27 4-55-14Z',u(k))+
  (i===2?p('M-34 6q12-43 28-62 7-11 13-3Q21-45 38 7q-14 10-24-3-7-10-18 2-16 13-30 0Z',u('snow')):''))).join('');
 const mountain=(kind='gray',cave=false)=>p('M-300 118q39-29 91-109 28-48 61-28 22 17 42 39 22 28 41-9 22-109 55-155 16-22 39-2 28 29 56 119 20 55 42 48 10-3 27-23 26-40 50-7 58 86 83 126-101 20-275 17-145 5-226-13Z',u(kind))+
  e(-90,98,81,22,'#ffffff27')+(cave?p('M68 116q6-42 30-41 27-1 35 41-34 5-65 0Z','#626c80')+p('M85 117q6-28 17-28 14 0 22 27Z','#404e63'):'');
 const rabbit=()=>p('M-36 14q35 10 69-2l14-6q1 14-14 18H-34q-15-1-15-5Z','#e7d74a')+e(3,3,14,12,u('gold'))+
  r(-19,-50,10,32,5,'#ffe471')+r(8,-55,10,32,5,'#ffec82')+e(-2,-12,24,24,u('gold'))+
  p('M-27-15q-4-26 20-30 23-5 32 22l-5 13q-19-15-47-5Z',u('rose'))+
  l('M-16-37q15 15 11 25m13-28q12 11 9 23','#f9c978',3)+a(-9,-12,.7,eye())+a(9,-12,.68,eye())+
  p('M-4-6q5 3 9-1 0 6-5 7-4-1-4-6Z','#894f62')+e(-18,-5,4,3,'#f5a090')+e(15,-5,4,3,'#f5a09a');
 const carrot=()=>'<g transform="rotate(-40)">'+p('M-7-12q7-7 15 0 1 15-6 28-8-8-9-28Z',u('carrot'))+l('M-2-12l-3-7m8 6 5-6','#80b960',2)+'</g>';
 const pops=(c)=>l('M0 10v104','#e3bd98',11)+e(0,0,31,34,u(c))+l('M-20 1L12-22m-19 41 30-24','#ffffff67',8);
 const snow=(n)=>rep(n,i=>e((i*97+11)%985,(i*71)%410,1.5+i%3,.9+i%3,'#fff'+(i%2?'9':'b')));
 const cold=()=>r(0,0,1000,500,0,u('sky'))+p('M0 368q108-142 238-163 66-15 145 79 82-21 165-79 101-64 185 50 113 69 267-35v280H0Z','#91c7ef')+
  a(694,120,.58,cloud(u('cream'))+a(-18,10,.5,eye())+a(15,9,.5,eye())+l('M-7 15q8 6 16-2','#c79372',2))+snow(44);
 const warm=()=>r(1000,0,1110,500,0,u('warm'))+p('M1000 365q125-150 236-93 91 50 165-67 74-82 155 2 140 77 219-37 156 35 335 92v238H1000Z','#f4bd6f')+
  a(1508,146,1,pops('rose'))+a(1597,109,1.14,pops('blue'))+
  a(1870,354,1,e(0,0,97,102,u('rose'))+e(0,6,45,46,'#ffce87')+rep(8,i=>e((i*23)%156-71,(i*31)%133-70,5,4,'#e68d60')));
 function ski(){
  const nodes=Array.from({length:279},(_,i)=>{const xx=i*8;return xx+' '+MountainSki.height(xx).toFixed(2);}).join('L');
  const course='M'+nodes+'V500H0Z';
  const world=cold()+warm()+[114,420,786,928].map((x,i)=>a(x,350,[1.2,.88,.8,1.1][i],spruce('pine'))).join('')+
   [1010,1180,1661,1985].map((x,i)=>a(x,369,[.67,1.08,.7,.92][i],spruce('mint'))).join('')+
   a(1099,255,1,l('M0 119v-96m0 98-33-98m33 98 37-123','#ae935e',2.4)+e(-35,14,32,33,u('lilac'))+e(0,36,32,36,u('frost'))+e(32,8,31,34,u('rose'))+e(0,136,51,54,u('blue')))+
   p(course,u('powder'))+'<svg x="1000" y="0" width="1110" height="500" viewBox="1000 0 1110 500">'+p(course,u('candyHills'))+'</svg>'+
   l('M'+nodes,'#f8f6ff',18)+l('M'+nodes,'#fff',8)+
   a(1491,275,.6,r(-22,-29,42,45,9,'#be9cd8')+a(0,2,.61,rabbit()))+
   a(1991,420,1,l('M-18 22v-54m48 54v-54','#584e6f',3)+p('M-18-28q25 12 48 0v15q-26 11-48 0Z','#f17964'))+
   MountainSki.carrots.map(c=>'<g data-mt-carrot="'+c.id+'">'+a(c.x,MountainSki.height(c.x)-38,1.03,carrot())+'</g>').join('');
  return wrap('<g data-mt-world>'+world+'</g><g data-mt-jumper>'+rabbit()+'</g><g data-mt-finish visibility="hidden">'+rep(23,i=>a(30+i*43,55+(i*83)%403,.65+i%3*.26,star(['#fff0a7','#ffa5bc','#cb9df4'][i%3])))+'</g>');
 }
 function intro(){return wrap(cold()+a(513,279,1.04,mountain('powder'))+a(219,364,1.42,rabbit())+
  '<text x="501" y="230" text-anchor="middle" fill="#435b86" font-size="145" font-weight="800">山</text>');}
 return Object.freeze({ski,intro,wrap,eye,cloud,star,mountain,paint:u});
})();
