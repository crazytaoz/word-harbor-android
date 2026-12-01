'use strict';
const ShangLesson=(()=>{
  const word=(word,pinyin,id)=>({word,pinyin,sound:'shang-'+id});
  const shang=word('上','shàng','shang'),tree=word('上树','shàng shù','tree'),upward=word('向上','xiàng shàng','upward');
  return {data:{id:13,han:'上',sound:shang.sound,guide:'shang-guide',win:'shang-win',activity:'让藤叶长满木头，帮小猴子摘桃子',
    words:[shang,tree,upward],readWords:[shang,word('上去','shàng qù','go'),word('上面','shàng miàn','above')],
    sentence:'树上结满了果子。',knowSounds:[shang.sound,tree.sound,upward.sound,'shang-sentence'],
    quiz:[['♫',shang.sound,'个月上风'],['♫',shang.sound,'风个上月'],['向？',upward.sound,'石山上人'],['？树',tree.sound,'个上雨田']]
      .map(([prompt,sound,choices])=>({prompt,sound,choices:choices.split('')})),
    strokes:[[[172,58],[175,111],[174,164],[173,213],[173,241]],[[177,140],[194,136],[213,131],[234,125]],[[65,251],[114,248],[169,242],[226,235],[278,237]]],
    strokeNames:['竖','短横','长横']
  }};
})();
