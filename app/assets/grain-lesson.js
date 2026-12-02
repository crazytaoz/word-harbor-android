'use strict';
const GrainLesson=(()=>{
 const word=(word,pinyin,id)=>({word,pinyin,sound:'grain-'+id});
 const he=word('禾','hé','he'),hoe=word('锄禾','chú hé','hoe'),field=word('禾田','hé tián','field');
 const data={id:48,han:'禾',sound:he.sound,guide:'grain-guide',win:'grain-win',activity:'连起田里有禾穗的格子',
  words:[he,hoe,field],readWords:[he],sentence:'禾谷已经成熟了。',knowSounds:[he.sound,hoe.sound,field.sound,'grain-sentence'],
  quiz:[['♫',he.sound,'木八禾十'],['？田',field.sound,'小十禾牙'],['锄？',hoe.sound,'十禾木六']].map(([prompt,sound,choices])=>({prompt,sound,choices:[...choices]})),
  strokes:[[[228,51],[207,66],[180,78],[145,89],[117,95]],[[88,137],[136,132],[181,128],[230,123],[275,122]],[[181,87],[182,132],[182,193],[181,246],[180,284]],[[171,148],[148,181],[117,216],[82,249],[61,261]],[[191,151],[220,183],[252,213],[286,238],[313,251]]],
  strokeNames:['短撇','横','竖','撇','捺']};
 return {data};
})();
