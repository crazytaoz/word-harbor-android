(function(root){
  'use strict';
  function mount(bridge,baseOrder,baseGlyphs){
    const blank=()=>Object.freeze({order:ContentPackMap.extend(baseOrder,baseGlyphs,[]).order,lessons:Object.freeze([]),
      voice:()=>null,image:()=>''});
    if(!bridge||typeof bridge.lessons!=='function'||typeof bridge.media!=='function')return blank();
    const glyph=/^[\u3400-\u4dbf\u4e00-\u9fff]$/;
    const voicePath=/^audio\/(pack-[a-z0-9]+(?:-[a-z0-9]+)+)\.mp3$/;
    const imagePath=/^images\/[a-z][a-z0-9-]{0,62}\.png$/;
    const cueByName=new Map(), images=new Set();
    function cue(path){
      const match=typeof path==='string'&&voicePath.exec(path);
      if(!match||match[0]!==path||match[1].length>60)throw Error('Invalid pack audio reference');
      cueByName.set(match[1],path);return match[1];
    }
    function resolve(path,image){
      try{
        const data=bridge.media(path);
        const prefix=image?'data:image/png;base64,':'data:audio/mpeg;base64,';
        const cap=image?5592420:2796220;
        if(typeof data==='string'&&data.length<=cap&&data.indexOf(prefix)===0&&
          /^[A-Za-z0-9+/]+={0,2}$/.test(data.slice(prefix.length)))return data;
      }catch(ignore){}
      return '';
    }
    try{
      const data=bridge.lessons();
      if(typeof data!=='string'||data.length>98304)return blank();
      const rows=JSON.parse(data);
      if(!Array.isArray(rows)||!rows.length||rows.length>16)return blank();
      const flags=new Set(['lesson.json']);
      for(const row of rows){
        flags.add(row.cover);
        row.read.forEach(x=>flags.add(x.audio));
        row.quiz.forEach(x=>flags.add(x.audio));
        if(row.cues)Object.values(row.cues).forEach(path=>flags.add(path));
      }
      const baseline=baseOrder.map((id,i)=>({id,han:baseGlyphs[id-1],position:i+1}));
      const checked=ContentPackV1.parse(JSON.stringify({schema:1,lessons:rows}),[...flags],baseline);
      const route=ContentPackMap.extend(baseOrder,baseGlyphs,checked);
      if(route.additions.length!==checked.length)return blank();
      const lessons=route.additions.map(entry=>{
        const row=checked.find(item=>item.id===entry.id);
        if(!glyph.test(row.han)||!imagePath.test(row.cover))throw Error('Invalid pack card');
        images.add(row.cover);
        const words=row.read.map((w)=>{
          if(!/^[\u3400-\u4dbf\u4e00-\u9fff]{1,12}$/.test(w.word))throw Error('Invalid pack reading');
          return Object.freeze({word:w.word,pinyin:w.pinyin,sound:cue(w.audio)});
        });
        if(row.template==='yu-river-v1'){
          const hooks=YuLesson.data, prompts={};
          Object.keys(row.cues).forEach(k=>{prompts[k]=cue(row.cues[k]);});
          return Object.freeze({id:row.id,han:row.han,template:row.template,activity:hooks.activity,
            cover:row.cover,words,readWords:words,sound:words[0].sound,guide:prompts.guide,
            recognize:prompts.know,trainPrompt:prompts.train,win:prompts.win,extraCues:[prompts.know,prompts.train],
            sentence:hooks.sentence,sentenceSound:prompts.sentence,
            knowSounds:words.map(x=>x.sound).concat(prompts.sentence),
            quiz:row.quiz.map((q,i)=>Object.freeze({prompt:hooks.quiz[i].prompt,sound:cue(q.audio),choices:q.tiles})),
            strokes:row.strokes,strokeNames:hooks.strokeNames});
        }
        return Object.freeze({id:row.id,han:row.han,activity:'看图认识「'+row.han+'」',
          packPicture:row.cover,words,readWords:words,sound:words[0].sound,guide:words[0].sound,
          knowSounds:words.map(x=>x.sound),win:'read-praise',
          quiz:row.quiz.map(q=>Object.freeze({prompt:'♫',sound:cue(q.audio),choices:q.tiles})),
          strokes:row.strokes,strokeNames:row.strokes.map((_,i)=>'第 '+(i+1)+' 笔')});
      });
      return Object.freeze({order:route.order,lessons:Object.freeze(lessons),
        voice:name=>cueByName.has(name)?resolve(cueByName.get(name),false):null,
        image:path=>images.has(path)?resolve(path,true):''});
    }catch(error){return blank();}
  }
  root.ContentPackView=Object.freeze({mount});
})(window);
