'use strict';
const SoilLessonArt=(()=>{
  const {mound,vehicle,c,r,p,l,oval,g,n}=SoilWorksiteArt;
  const frame=(cls,body)=>'<div aria-hidden="true" class="soil-frame"><svg viewBox="0 0 1000 562" preserveAspectRatio="xMidYMid slice" class="'+cls+'">'+body+'</svg></div>';
  function intro(){
    return frame('soil-intro',r(0,0,1000,562,0,'#91dce7')+oval(503,444,145,22,'#60aabc6b')+
      r(365,214,287,223,26,'#e3ce93')+r(375,204,274,218,23,'#ffeeb4')+
      '<rect x="400" y="229" width="224" height="170" rx="14" fill="none" stroke="#dac888" stroke-dasharray="6 7"/>'+
      '<text x="512" y="364" text-anchor="middle" fill="#534737" font-size="142" font-weight="800">土</text>')+
      Art.mascot('dog','soil-intro-dog');
  }
  function tracked(phase,knowing=false){
    const treads=phase<2||knowing?r(202,290,178,38,19,'#464563'):
      p('M200 301l70-72q14-13 25 0l82 74q8 20-16 29H215q-20-2-15-31Z','#494767')+
      p('M219 305l60-65 76 63q12 13-9 13H229q-18-1-10-11Z','#dd8438');
    const digging=knowing&&phase>0?'soil-arm-work':'';
    return '<g class="soil-tracked">'+treads+n(phase<2||knowing?5:3,i=>c(220+i*(phase<2||knowing?35:61),310,9,'#edab41'))+
      r(212,264,163,32,9,'#f0aa3c')+r(247,220,72,65,13,'#ffc752')+
      r(250,229,61,33,7,'#a9ddf1')+r(241,215,89,13,5,'#534d57')+r(259,203,26,12,6,'#de6848')+
      (knowing?c(265,244,10,'#fff')+c(291,244,10,'#fff')+c(264,246,4,'#30304c')+c(290,246,4,'#30304c')+
        p('M261 272q12 6 25-1-3 15-13 14-9-1-12-13Z','#ac643f'):'')+
      '<g class="'+digging+'">'+l('M354 272l54-32 48 53','#d58d28',17)+l('M354 268l54-30 48 51','#feca52',11)+
      c(407,239,5,'#84634c')+p('M441 275q3 19 29 24l21-5-7 19h-35Z','#f1b338')+'</g></g>';
  }
  function know(i){
    const dirt=p('M471 356Q552 232 620 227Q691 223 797 354Z','#ec9b63')+
      n(5,j=>oval(553+j*22,313+(j%3)*12,19+j,5,'#d987564e'));
    const potato=g(823,351,1.08,oval(0,0,23,21,'#e5bf62')+oval(-3,-8,14,9,'#f4d985')+
      c(-5,5,3,'#ae8545')+c(7,-3,2,'#b39047')+c(11,7,2,'#bf954f'));
    return frame('soil-know',r(0,0,1000,562,0,'#a3e4ee')+oval(764,421,276,24,'#80c9de55')+
      dirt+r(425,353,575,51,5,'#efaa75')+p('M425 353h575v18q-38 15-75 0-60 17-120 0-76 16-137 1-60 17-123 0-55 16-120 1Z','#b4d24e')+
      (i===0?'<text x="629" y="303" text-anchor="middle" font-size="82" font-weight="800" fill="#85593b">土</text>':'')+
      (i===2?potato:'')+
      (i?'<g transform="translate(1139 88) scale(-.82 .82)">'+tracked(i,true)+'</g>':'')+
      (i>=3?g(941,304,.72,potato.replace('translate(823 351)','translate(0 0)')):''));
  }
  function reading(i,success){
    const ground=r(0,326,1000,236,0,'#c38b63')+
      n(25,j=>oval((59+j*130)%1000,372+(j*27)%171,j%10+5,j%7+5,j%2?'#a467494f':'#edb380'))+
      p('M0 316h1000v26q-53 18-99 1-90 17-151 0-63 13-125-2-97 15-169 1-124 16-214 1-120 17-242 0Z','#a7bf54');
    const trunks=n(7,j=>g(18+((j*169-i*31)%1100),0,1,l('M0 313q20-174-7-324','#a2b579',39)+
      n(8,k=>l('M-16 '+(15+k*35)+'q16 4 33-1','#899a687d',4))));
    return frame('soil-read '+(success?'soil-read-filled':''),'<defs><linearGradient id="soil-evening" x2="0" y2="1"><stop stop-color="#f6a188"/><stop offset="1" stop-color="#fce7ac"/></linearGradient></defs>'+
      r(0,0,1000,562,0,'url(#soil-evening)')+oval(763,152,206,132,'#fce199')+trunks+
      p('M0 319q85-58 146-24 115-76 224-6 71-48 141 0 114-53 201 2 139-76 288 1v40H0Z','#85ab65')+
      ground+(i>0?mound(148,334,.9):'')+
      p('M594 331h158q-9 54-79 54-68 0-79-54Z',success?'#dca473':'#694131')+
      (success?mound(673,340,.93):mound(556,312,.94))+
      g(success?222:91,31,.91,tracked(i+1)));
  }
  function prize(i){
    const eye=(x,y)=>c(x,y,6,'#fff9ec')+c(x+1,y,2.8,'#553e57');
    if(i===2)return l('M-42 23H22m-44-13-5 13m28-13 5 13','#5f657e',5)+
      oval(-14,-3,38,19,'#586bbf')+p('M12-6l50-10-4 14-35 11Z','#636bd0')+
      p('M-53-5q6-19 35-17l10 17-11 9h-33Z','#80cbe9')+
      l('M-17-24v-10m-29 1 57-5m44 19 24-5','#e7c46b',5);
    const pink=i===1, color=pink?'#ef9bb6':'#f8d768';
    return oval(0,20,33,8,'#704d3545')+(pink?n(5,k=>oval(-22+k*11,18,8,11,color)):
      oval(-20,-24,8,10,'#ed9f4d')+oval(19,-23,8,10,'#ed9f4d'))+
      r(-31,-24,62,48,20,color)+eye(-12,-7)+eye(12,-7)+
      oval(-23,4,5,3,'#ec8e94')+oval(23,4,5,3,'#ec8e94')+l('M-6 2q6 8 12 0','#a26562',3);
  }
  function writing(done,board=false){
    const side=g(205,414,1.15,p('M-56 2q-15-30 6-37 14-6 31 8-2-29 23-38 25-8 39 15 11 18 2 28 29-8 38 13 3 21-33 25h-75Z','#df86a5')+
      p('M-57 14q28-37 52 3-29 10-53 3Z','#82aadd'))+
      g(784,430,1.07,p('M-52 17q2-52 47-55 41-1 48 52-22 26-95 3Z','#b7d3a9')+
        n(5,i=>c(-31+i*15,-18+(i*17)%32,4,'#8eaee4')));
    const outlines=board? r(329,102,342,350,28,'#fff7f2')+
      l('M500 112v323m-156-156h312','#e9c2c3',2)+
      l('M441 246q63-2 117-8m-60-83v193m-105 8q113-12 223-16','#987ade',15):'';
    return frame('soil-writing','<defs><linearGradient id="soil-write" x2="0" y2="1"><stop stop-color="#df8da4"/><stop offset="1" stop-color="#f8afc2"/></linearGradient></defs>'+
      r(0,0,1000,562,0,'url(#soil-write)')+oval(502,457,254,31,'#af5a7b42')+side+outlines)+
      (done?BambooArt.celebrate():'');
  }
  return {intro,know,reading,frame,prize,writing};
})();
