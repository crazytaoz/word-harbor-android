/* WordHarbor offline lessons. No analytics, external requests, microphone or voice scoring. */
(() => {
  'use strict';
  const stages=['learn','know','read','quiz','write'];
  const names=['学','认','读','练','写'];
  const stageLabel=(l,i)=>[l.id===15?'听唱片':l.id===14?'看照片找人':l.activity,
    '认识「'+l.han+'」','开口读一读',({8:'机器人找字',14:'码头找字',15:'机器人找字',18:'小火车找字',20:'码头找字',6:'空间站找字',22:'机器人找字',28:'机器人找字',43:'帮动物上拖拉机',44:'选书搭台阶',48:'机器人找字'})[l.id]||'果汁机找字','动手写一写'][i];
  let words=[
    {word:'目',pinyin:'mù',sound:'mu',meaning:'「目」就是眼睛。'},
    {word:'目光',pinyin:'mù guāng',sound:'muguang',meaning:'眼睛看向的方向。'},
    {word:'眉目',pinyin:'méi mù',sound:'meimu',meaning:'这里指眉毛和眼睛。'}
  ];
  let readWords=words;
  let quiz=[
    {prompt:'♫',sound:'mu',choices:['雨','目','火','风']},
    {prompt:'♫',sound:'mu',choices:['火','目','上','个']},
    {prompt:'眉？',sound:'meimu',choices:['目','石','月','田']},
    {prompt:'？光',sound:'muguang',choices:['风','目','人','田']}
  ];
  const street=[
    ['builder','绿衣黄帽'],['shades','紫色墨镜'],['radio','红色耳机'],
    ['reader','蓝色读报'],['monocle','黄色独眼']
  ];
  const wanted=['shades','monocle','radio'];
  const passengers=['piratered','pirateblue','portorange','portgreen'];
  const followers=['monocle','robot','pink'];
  let knowSounds=['mu','muguang','meimu','sentence'];
  let strokes=[
    [[100,64],[102,126],[101,187],[99,248]],
    [[103,65],[153,64],[202,64],[252,64],[253,125],[253,187],[253,250]],
    [[105,124],[153,124],[202,123],[250,123]],
    [[106,183],[153,184],[202,184],[249,183]],
    [[106,243],[153,241],[202,241],[249,242]]
  ];
  let strokeNames=['竖','横折','横','横','横'];
  const muLesson={han:'目', id:14, words,quiz,knowSounds,strokes,strokeNames,
    sentence:'他被气得怒目圆睁。',win:'win',sound:'mu',guide:'learn1',activity:'眼睛的秘密'};
  const earLesson={han:'耳', id:15, sound:'er',win:'ear-win',guide:'ear-guide',activity:'听声音',
    words:[{word:'耳',pinyin:'ěr',sound:'er'},{word:'耳朵',pinyin:'ěr duo',sound:'erduo'},
      {word:'悦耳',pinyin:'yuè ěr',sound:'yueer'}],
    quiz:[{prompt:'♫',sound:'er',choices:['耳','上','雨','风']},
      {prompt:'♫',sound:'er',choices:['个','石','耳','火']},
      {prompt:'悦？',sound:'yueer',choices:['雨','目','上','耳']},
      {prompt:'？朵',sound:'erduo',choices:['人','石','月','耳']}],
    knowSounds:['er','erduo','yueer','ear-sentence'],sentence:'我喜欢小鸟悦耳的歌声。',
    strokes:[
      [[94,54],[145,50],[195,46],[251,40]],
      [[116,55],[118,96],[119,130],[121,164]],
      [[204,47],[204,101],[205,156],[205,207],[203,266]],
      [[122,92],[146,91],[174,88]],
      [[122,126],[148,125],[175,121]],
      [[65,174],[119,167],[176,162],[234,156],[286,159]]],
    strokeNames:['横','竖','竖','横','横','横']};
  const downWords=[
    {word:'下',pinyin:'xià',sound:'xia'},{word:'下面',pinyin:'xià miàn',sound:'xiamian'},
    {word:'下去',pinyin:'xià qù',sound:'xiaqu'}
  ];
  const downLesson={han:'下',id:16,sound:'xia',win:'down-win',guide:'down-learn',activity:'沿藤蔓下来',
    words:downWords,readWords:[downWords[0],downWords[1],{word:'下来',pinyin:'xià lái',sound:'xialai'}],
    quiz:[{prompt:'♫',sound:'xia',choices:['个','下','雨','火']},
      {prompt:'♫',sound:'xia',choices:['人','雨','目','下']},
      {prompt:'？面',sound:'xiamian',choices:['人','下','目','耳']},
      {prompt:'？去',sound:'xiaqu',choices:['目','下','石','火']}],
    knowSounds:['xia','xiamian','xiaqu','down-sentence'],sentence:'松鼠掉下来了。',
    strokes:[[[66,79],[120,72],[174,65],[229,57],[287,51]],[[177,67],[175,119],[174,175],[174,228],[173,264]],
      [[191,143],[213,151],[232,164],[250,179]]],strokeNames:['横','竖','点']};
  const handWords=[{word:'手',pinyin:'shǒu',sound:'shou'},
    {word:'挥手',pinyin:'huī shǒu',sound:'huishou'},{word:'洗手',pinyin:'xǐ shǒu',sound:'xishou'}];
  const handLesson={han:'手',id:17,sound:'shou',win:'hand-win',guide:'hand-learn',activity:'节奏挑战',words:handWords,
    readWords:[handWords[0],handWords[1],{word:'拍手',pinyin:'pāi shǒu',sound:'paishou'}],
    knowSounds:['shou','huishou','xishou','hand-sentence'],sentence:'我们要养成勤洗手的好习惯！',
    quiz:[{prompt:'♫',sound:'shou',choices:['风','手','雨','田']},
      {prompt:'♫',sound:'shou',choices:['个','手','石','人']},
      {prompt:'洗？',sound:'xishou',choices:['雨','手','田','风']},
      {prompt:'挥？',sound:'huishou',choices:['雨','目','人','手']}],
    strokes:[[[254,49],[220,62],[183,74],[142,80],[103,84]],
      [[110,132],[149,128],[196,123],[247,119]],
      [[70,180],[124,175],[178,170],[232,164],[281,160]],
      [[179,72],[181,115],[183,158],[182,204],[176,257],[166,272],[139,247]]],
    strokeNames:['撇','横','横','竖钩']};
  const birdWords=[{word:'鸟',pinyin:'niǎo',sound:'niao'},{word:'小鸟',pinyin:'xiǎo niǎo',sound:'xiaoniao'},
    {word:'鸟蛋',pinyin:'niǎo dàn',sound:'niaodan'}];
  const birdLesson={han:'鸟',id:18,sound:'niao',guide:'bird-learn',win:'bird-win',activity:'啄木鸟找虫',words:birdWords,
    readWords:[birdWords[0],birdWords[1],{word:'鸟窝',pinyin:'niǎo wō',sound:'niaowo'}],
    knowSounds:['niao','xiaoniao','niaodan','bird-sentence'],sentence:'小鸟破壳而出了。',
    quiz:[{prompt:'♫',sound:'niao',choices:['鸟','上','耳','目']},{prompt:'♫',sound:'niao',choices:['目','下','个','鸟']},
      {prompt:'？蛋',sound:'niaodan',choices:['石','人','田','鸟']},{prompt:'小？',sound:'xiaoniao',choices:['鸟','雨','下','耳']}],
    strokes:[[[164,42],[153,67],[139,91]],[[121,100],[173,94],[225,89],[226,114],[218,142],[206,155],[190,144]],
      [[156,117],[168,127],[179,138]],
      [[118,99],[117,132],[117,171],[116,196],[159,193],[216,191],[261,191],[259,222],[252,261],[239,284],[215,266]],
      [[74,234],[128,229],[184,224],[222,220]]],strokeNames:['撇','横折钩','点','竖折折钩','横']};
  const sunWords=[{word:'日',pinyin:'rì',sound:'ri'},{word:'日出',pinyin:'rì chū',sound:'richu'},
    {word:'生日',pinyin:'shēng rì',sound:'shengri'}];
  const sunLesson={han:'日',id:19,sound:'ri',guide:'sun-guide',win:'sun-win',activity:'追太阳',words:sunWords,
    readWords:[sunWords[0],sunWords[1],{word:'日光',pinyin:'rì guāng',sound:'riguang'}],
    knowSounds:['ri','richu','shengri','sun-sentence'],sentence:'这个生日蛋糕真大呀！',
    quiz:[{prompt:'♫',sound:'ri',choices:['个','目','日','人']},{prompt:'♫',sound:'ri',choices:['手','耳','日','个']},
      {prompt:'生？',sound:'shengri',choices:['上','日','鸟','人']},{prompt:'？出',sound:'richu',choices:['下','日','目','鸟']}],
    strokes:[[[117,54],[116,108],[115,165],[114,217],[114,259]],
      [[119,54],[170,54],[221,53],[238,53],[238,111],[237,174],[236,219],[235,261]],
      [[118,147],[154,146],[193,146],[234,144]],[[118,253],[155,253],[196,252],[235,251]]],
    strokeNames:['竖','横折','横','横']};
  const bigWords=[{word:'大',pinyin:'dà',sound:'da'},{word:'大树',pinyin:'dà shù',sound:'dashu'},
    {word:'变大',pinyin:'biàn dà',sound:'bianda'}];
  const bigLesson={han:'大',id:20,sound:'da',guide:'big-guide',win:'big-win',activity:'接字球救伙伴',words:bigWords,
    readWords:[bigWords[0],bigWords[2],{word:'巨大',pinyin:'jù dà',sound:'juda'}],
    knowSounds:['da','dashu','bianda','big-sentence'],sentence:'大力士变成了大巨人。',
    quiz:[{prompt:'♫',sound:'da',choices:['个','手','大','耳']},{prompt:'♫',sound:'da',choices:['大','鸟','手','下']},
      {prompt:'变？',sound:'bianda',choices:['耳','人','目','大']},{prompt:'？树',sound:'dashu',choices:['个','目','大','手']}],
    strokes:[[[75,139],[124,134],[172,127],[226,121],[279,115]],
      [[173,58],[170,101],[162,141],[144,187],[113,224],[76,257]],
      [[178,143],[192,166],[213,194],[241,222],[275,252]]],
    strokeNames:['横','撇','捺']};
  const flowerWords=[{word:'花',pinyin:'huā',sound:'hua'},{word:'花生',pinyin:'huā shēng',sound:'huasheng'},
    {word:'花环',pinyin:'huā huán',sound:'huahuan'}];
  const flowerLesson={han:'花',id:21,sound:'hua',guide:'flower-guide',win:'flower-win',activity:'温室浇水开花',words:flowerWords,
    readWords:[flowerWords[0],{word:'花朵',pinyin:'huā duǒ',sound:'huaduo'},{word:'花盆',pinyin:'huā pén',sound:'huapen'}],
    knowSounds:['hua','huasheng','huahuan','flower-sentence'],sentence:'我的花环真好看。',
    quiz:[{prompt:'♫',sound:'hua',choices:['花','耳','个','上']},{prompt:'♫',sound:'hua',choices:['个','人','目','花']},
      {prompt:'？环',sound:'huahuan',choices:['个','花','人','大']},{prompt:'？生',sound:'huasheng',choices:['目','个','大','花']}],
    strokes:[[[73,83],[125,79],[176,77],[228,73],[279,71]],[[128,53],[133,79],[136,104]],
      [[232,46],[228,74],[223,105]],[[145,121],[130,151],[113,177],[96,194]],
      [[124,169],[124,203],[123,240],[122,270]],[[250,140],[231,163],[210,181],[190,195]],
      [[191,132],[188,171],[185,218],[188,249],[205,261],[244,262],[264,253],[274,230]]],
    strokeNames:['横','竖','竖','撇','竖','撇','竖弯钩']};
  const qiWords=[{word:'气',pinyin:'qì',sound:'qi'},{word:'打气',pinyin:'dǎ qì',sound:'daqi'},
    {word:'生气',pinyin:'shēng qì',sound:'shengqi'}];
  const qiLesson={han:'气',id:22,sound:'qi',guide:'qi-guide',win:'qi-win',activity:'给汽车轮胎打气',words:qiWords,
    readWords:[qiWords[0],{word:'充气',pinyin:'chōng qì',sound:'chongqi'},{word:'气球',pinyin:'qì qiú',sound:'qiqiu'}],
    knowSounds:['qi','daqi','shengqi','qi-sentence'],sentence:'热气球飞上天了。',
    quiz:[{prompt:'♫',sound:'qi',choices:['气','耳','手','个']},{prompt:'♫',sound:'qi',choices:['个','日','下','气']},
      {prompt:'生？',sound:'shengqi',choices:['花','气','鸟','手']},{prompt:'打？',sound:'daqi',choices:['日','耳','手','气']}],
    strokes:[[[139,45],[120,68],[100,89],[79,106]],
      [[127,63],[165,61],[208,59],[263,56]],[[115,109],[150,106],[188,101],[237,98]],
      [[82,156],[133,151],[183,145],[238,139],[239,167],[240,204],[253,241],[273,265],[291,257],[303,237]]],
    strokeNames:['撇','横','横','横斜钩']};
  const oneWords=[{word:'一',pinyin:'yī',sound:'yi'},{word:'一根',pinyin:'yì gēn',sound:'yigen'},
    {word:'一串',pinyin:'yí chuàn',sound:'yichuan'}];
  const oneLesson={han:'一',id:23,sound:'yi',guide:'one-guide',win:'one-win',activity:'帮三位顾客挑东西',words:oneWords,
    readWords:[oneWords[0],{word:'一个',pinyin:'yí ge',sound:'yige'},{word:'一辆',pinyin:'yí liàng',sound:'yiliang'}],
    knowSounds:['yi','yigen','yichuan','one-sentence'],sentence:'我有一串糖葫芦。',
    quiz:[{prompt:'♫',sound:'yi',choices:['大','耳','一','下']},{prompt:'♫',sound:'yi',choices:['耳','一','气','鸟']},
      {prompt:'？串',sound:'yichuan',choices:['手','一','花','耳']},{prompt:'？根',sound:'yigen',choices:['花','一','下','上']}],
    strokes:[[[66,163],[117,161],[169,155],[219,150],[281,143]]],strokeNames:['横']};
  const skyWords=[{word:'天',pinyin:'tiān',sound:'tian'},{word:'天空',pinyin:'tiān kōng',sound:'tiankong'},
    {word:'阴天',pinyin:'yīn tiān',sound:'yintian'}];
  const skyLesson={han:'天',id:24,sound:'tian',guide:'sky-guide',win:'sky-win',activity:'挑宝石补天空',words:skyWords,
    readWords:[skyWords[0],{word:'雨天',pinyin:'yǔ tiān',sound:'yutian'},{word:'雪天',pinyin:'xuě tiān',sound:'xuetian'}],
    knowSounds:['tian','tiankong','yintian','sky-sentence'],sentence:'天空中下起了小雨。',
    quiz:[{prompt:'♫',sound:'tian',choices:['天','花','气','一']},{prompt:'♫',sound:'tian',choices:['耳','日','一','天']},
      {prompt:'阴？',sound:'yintian',choices:['手','天','下','气']},{prompt:'？空',sound:'tiankong',choices:['下','手','天','目']}],
    strokes:[[[119,64],[148,63],[175,59],[204,57],[229,54]],[[79,140],[127,136],[176,133],[232,129],[284,125]],
      [[173,71],[170,105],[160,144],[136,190],[100,224],[63,246]],[[166,143],[190,180],[221,206],[255,229],[290,249]]],
    strokeNames:['横','横','撇','捺']};
  const bugWords=[{word:'虫',pinyin:'chóng',sound:'chong'},{word:'虫子',pinyin:'chóng zi',sound:'chongzi'},
    {word:'瓢虫',pinyin:'piáo chóng',sound:'piaochong'}];
  const bugLesson={han:'虫',id:25,sound:'chong',guide:'bug-guide',win:'bug-win',activity:'帮四只毛毛虫转呼啦圈',words:bugWords,
    readWords:[bugWords[0],bugWords[1],{word:'昆虫',pinyin:'kūn chóng',sound:'kunchong'}],
    knowSounds:['chong','chongzi','piaochong','bug-sentence'],sentence:'毛毛虫吃饱了。',
    quiz:[{prompt:'♫',sound:'chong',choices:['花','虫','气','日']},{prompt:'♫',sound:'chong',choices:['天','鸟','花','虫']},
      {prompt:'瓢？',sound:'piaochong',choices:['手','日','虫','一']},{prompt:'？子',sound:'chongzi',choices:['花','虫','下','手']}],
    strokes:[[[93,108],[103,129],[113,151],[120,171]],[[94,111],[143,110],[195,106],[239,103],[249,103],[242,121],[233,143],[228,162]],
      [[117,170],[150,167],[185,164],[231,159]],[[164,45],[168,87],[168,132],[169,176],[166,229]],
      [[75,236],[117,235],[156,232],[196,219],[228,213]],[[223,205],[237,222],[251,239],[264,257]]],
    strokeNames:['竖','横折','横','竖','提','点']};
  const twoWords=[{word:'二',pinyin:'èr',sound:'two-er'},{word:'二月',pinyin:'èr yuè',sound:'eryue'},{word:'二胡',pinyin:'èr hú',sound:'erhu'}];
  const twoLesson={han:'二',id:26,sound:'two-er',guide:'two-guide',win:'two-win',activity:'推两道横杆做甜筒',words:twoWords,
    readWords:[twoWords[0],twoWords[1],{word:'第二',pinyin:'dì èr',sound:'dier'}],
    knowSounds:['two-er','eryue','erhu','two-sentence'],sentence:'二胡的声音真好听。',
    quiz:[{prompt:'♫',sound:'two-er',choices:['手','大','天','二']},{prompt:'♫',sound:'two-er',choices:['天','鸟','二','一']},
      {prompt:'？胡',sound:'erhu',choices:['二','一','日','大']},{prompt:'？月',sound:'eryue',choices:['大','气','二','日']}],
    strokes:[[[109,99],[151,95],[191,91],[235,86]],[[61,202],[105,201],[147,197],[197,193],[241,191],[287,193]]],
    strokeNames:['横','横']};
  const threeWords=[{word:'三',pinyin:'sān',sound:'three-san'},{word:'三次',pinyin:'sān cì',sound:'sanci'},{word:'三根',pinyin:'sān gēn',sound:'sangen'}];
  const threeLesson={han:'三',id:27,sound:'three-san',guide:'three-guide',win:'three-win',activity:'踩三组草阶修弹簧机器人',words:threeWords,
    readWords:[threeWords[0],{word:'三角',pinyin:'sān jiǎo',sound:'sanjiao'},{word:'三个',pinyin:'sān ge',sound:'sange'}],
    knowSounds:['three-san','sanci','sangen','three-sentence'],sentence:'今年我三岁了。',
    quiz:[{prompt:'♫',sound:'three-san',choices:['日','三','一','虫']},{prompt:'♫',sound:'three-san',choices:['二','一','虫','三']},
      {prompt:'？根',sound:'sangen',choices:['虫','三','鸟','手']},{prompt:'？级',sound:'sanji',choices:['一','三','手','鸟']}],
    strokes:[[[117,79],[153,77],[183,74],[234,71]],[[125,147],[160,144],[191,141],[219,138]],
      [[68,222],[127,216],[193,211],[236,208],[293,204]]],strokeNames:['横','横','横']};
  const oxWords=[{word:'牛',pinyin:'niú',sound:'niu'},{word:'牛角',pinyin:'niú jiǎo',sound:'niujiao'},{word:'斗牛',pinyin:'dòu niú',sound:'douniu'}];
  const oxLesson={han:'牛',id:29,sound:'niu',guide:'ox-guide',win:'ox-win',activity:'帮金色小牛加力',words:oxWords,
    readWords:[oxWords[0],{word:'奶牛',pinyin:'nǎi niú',sound:'nainiu'},{word:'牛奶',pinyin:'niú nǎi',sound:'niunai'}],
    knowSounds:['niu','niujiao','douniu','ox-sentence'],sentence:'斗牛比赛开始了。',
    quiz:[{prompt:'♫',sound:'niu',choices:['土','花','二','牛']},{prompt:'♫',sound:'niu',choices:['牛','天','土','二']},
      {prompt:'斗？',sound:'douniu',choices:['虫','日','牛','天']},{prompt:'？角',sound:'niujiao',choices:['日','牛','大','二']}],
    strokes:[[[122,79],[116,96],[108,113],[91,138]],[[120,112],[151,109],[189,102],[229,94]],
      [[65,175],[112,171],[166,163],[232,154],[281,148]],[[177,42],[177,97],[177,127],[175,183],[175,226],[177,264]]],
    strokeNames:['撇','横','横','竖']};
  const fourWords=[{word:'四',pinyin:'sì',sound:'four-si'},{word:'四边',pinyin:'sì biān',sound:'sibian'},{word:'四节',pinyin:'sì jié',sound:'sijie'}];
  const fourLesson={han:'四',id:30,sound:'four-si',guide:'four-guide',win:'four-win',activity:'用小火车运四只木箱',words:fourWords,
    readWords:[fourWords[0],{word:'四个',pinyin:'sì ge',sound:'sige'},fourWords[1]],
    knowSounds:['four-si','sibian','sijie','four-sentence'],sentence:'小火车拉上了四节车厢。',
    quiz:[{prompt:'♫',sound:'four-si',choices:['虫','土','四','三']},{prompt:'♫',sound:'four-si',choices:['天','花','气','四']},
      {prompt:'？节',sound:'sijie',choices:['一','四','大','三']},{prompt:'？边',sound:'sibian',choices:['天','牛','气','四']}],
    strokes:[[[59,100],[66,122],[74,146],[83,181],[89,207]],
      [[60,100],[114,92],[165,86],[221,83],[262,81],[281,96],[270,155],[258,187],[245,208]],
      [[137,99],[134,125],[124,149],[110,172]],
      [[189,93],[191,125],[192,145],[202,155],[222,157],[238,157]],
      [[89,202],[141,200],[181,197],[218,197],[240,198]]],strokeNames:['竖','横折','撇','竖弯','横']};
  const horseWords=[{word:'马',pinyin:'mǎ',sound:'horse-ma'},{word:'骑马',pinyin:'qí mǎ',sound:'qima'},{word:'马车',pinyin:'mǎ chē',sound:'mache'}];
  const horseLesson={han:'马',id:31,sound:'horse-ma',guide:'horse-guide',win:'horse-win',activity:'帮白色小马越过障碍',words:horseWords,
    readWords:[horseWords[0],{word:'小马',pinyin:'xiǎo mǎ',sound:'xiaoma'},{word:'白马',pinyin:'bái mǎ',sound:'baima'}],
    knowSounds:['horse-ma','qima','mache','horse-sentence'],sentence:'马车跑得好快呀！',
    quiz:[{prompt:'♫',sound:'horse-ma',choices:['一','马','天','气']},{prompt:'♫',sound:'horse-ma',choices:['花','马','二','牛']},
      {prompt:'？车',sound:'mache',choices:['花','虫','马','一']},{prompt:'骑？',sound:'qima',choices:['花','四','马','天']}],
    strokes:[[[112,62],[156,58],[202,55],[222,56],[225,63],[219,92],[210,116],[198,135]],
      [[124,89],[123,132],[124,163],[152,165],[206,161],[257,148],[267,155],[259,181],[249,221],[237,256],[216,242]],
      [[67,208],[113,206],[164,200],[218,195]]],strokeNames:['横折','竖折折钩','横']};
  const footWords=[{word:'足',pinyin:'zú',sound:'foot-zu'},{word:'足球',pinyin:'zú qiú',sound:'zuqiu'},{word:'满足',pinyin:'mǎn zú',sound:'manzu'}];
  const footLesson={han:'足',id:32,sound:'foot-zu',guide:'foot-guide',win:'foot-win',activity:'踢进滚到黄圈的足球',words:footWords,
    readWords:footWords,knowSounds:['foot-zu','zuqiu','manzu','foot-sentence'],sentence:'我喜欢踢足球。',
    quiz:[{prompt:'♫',sound:'foot-zu',choices:['二','气','虫','足']},{prompt:'♫',sound:'foot-zu',choices:['天','马','一','足']},
      {prompt:'满？',sound:'manzu',choices:['足','虫','二','三']},{prompt:'？球',sound:'zuqiu',choices:['四','土','足','虫']}],
    strokes:[[[120,55],[131,83],[145,113]],[[120,55],[170,51],[213,48],[223,54],[212,84],[205,105]],
      [[145,113],[173,109],[205,105]],[[175,117],[176,161],[175,202]],[[176,158],[205,155],[237,151]],
      [[118,147],[109,176],[82,213],[48,259]],[[120,173],[156,205],[186,225],[238,250],[305,260]]],
    strokeNames:['竖','横折','横','竖','横','撇','捺']};
  const knifeWords=[{word:'刀',pinyin:'dāo',sound:'knife-dao'},{word:'菜刀',pinyin:'cài dāo',sound:'caidao'},{word:'小刀',pinyin:'xiǎo dāo',sound:'xiaodao'}];
  const knifeLesson={han:'刀',id:33,sound:'knife-dao',guide:'knife-guide',win:'knife-win',activity:'拖扫描仪找四把虚拟小刀',words:knifeWords,
    readWords:[knifeWords[0],knifeWords[2],knifeWords[1]],knowSounds:['knife-dao','caidao','xiaodao','knife-sentence'],sentence:'这把水果刀很锋利！',
    quiz:[{prompt:'♫',sound:'knife-dao',choices:['三','刀','土','一']},{prompt:'♫',sound:'knife-dao',choices:['土','虫','刀','天']},
      {prompt:'菜？',sound:'caidao',choices:['天','牛','土','刀']},{prompt:'小？',sound:'xiaodao',choices:['牛','四','刀','一']}],
    strokes:[[[107,87],[165,83],[224,77],[251,74],[259,77],[251,108],[240,154],[229,198],[218,222],[199,229],[181,210]],
      [[172,84],[164,128],[146,161],[122,198],[91,222],[58,232]]],strokeNames:['横折钩','撇']};
  const fiveCore={word:'五',pinyin:'wǔ',sound:'five-wu'};
  const fiveWords=[fiveCore,{word:'五只',pinyin:'wǔ zhī',sound:'wuzhi'},{word:'五彩',pinyin:'wǔ cǎi',sound:'wucai'}];
  const fiveRead=[fiveCore,{word:'五星',pinyin:'wǔ xīng',sound:'wuxing'},{word:'五环',pinyin:'wǔ huán',sound:'wuhuan'}];
  const fiveLesson={han:'五',id:34,sound:'five-wu',guide:'five-guide',win:'five-win',activity:'点转盘帮螃蟹走完五字石路',words:fiveWords,
    readWords:fiveRead,knowSounds:['five-wu','wuzhi','wucai','five-sentence'],sentence:'路上有五只小鸭子。',
    quiz:[{prompt:'♫',sound:'five-wu',choices:['五','二','刀','牛']},{prompt:'♫',sound:'five-wu',choices:['五','天','二','虫']},
      {prompt:'？彩',sound:'wucai',choices:['马','五','二','刀']},{prompt:'？只',sound:'wuzhi',choices:['天','足','牛','五']}],
    strokes:[[[118,74],[176,63],[246,55]],[[170,66],[161,122],[137,219]],[[111,139],[218,135],[231,142],[206,214]],[[65,231],[153,214],[228,213],[291,223]]],
    strokeNames:['横','竖','横折','横']};
  const powerCore={word:'力',pinyin:'lì',sound:'power-li'};
  const powerWords=[powerCore,{word:'弹力',pinyin:'tán lì',sound:'tanli'},{word:'用力',pinyin:'yòng lì',sound:'yongli'}];
  const powerRead=[powerCore,{word:'力量',pinyin:'lì liàng',sound:'liliang'},powerWords[2]];
  const powerLesson={han:'力',id:35,sound:'power-li',guide:'power-guide',win:'power-win',activity:'点力帮运动员举两种哑铃',words:powerWords,
    readWords:powerRead,knowSounds:['power-li','tanli','yongli','power-sentence'],sentence:'蚂蚁有很大的力气。',
    quiz:[{prompt:'♫',sound:'power-li',choices:['马','力','足','土']},{prompt:'♫',sound:'power-li',choices:['牛','力','虫','土']},
      {prompt:'用？',sound:'yongli',choices:['虫','力','二','刀']},{prompt:'弹？',sound:'tanli',choices:['刀','力','虫','五']}],
    strokes:[[[101,121],[177,115],[242,111],[247,119],[229,188],[214,228],[200,241],[176,224]],[[175,57],[174,87],[156,152],[124,196],[61,244]]],
    strokeNames:['横折钩','撇']};
  const girlCore={word:'女',pinyin:'nǚ',sound:'girl-nv'};
  const girlWords=[girlCore,{word:'女孩',pinyin:'nǚ hái',sound:'nvhai'},{word:'女生',pinyin:'nǚ shēng',sound:'nvsheng'}];
  const girlRead=[girlCore,{word:'仙女',pinyin:'xiān nǚ',sound:'xiannv'},{word:'女王',pinyin:'nǚ wáng',sound:'nvwang'}];
  const girlLesson={han:'女',id:36,sound:'girl-nv',guide:'girl-guide',win:'girl-win',activity:'摆女字姿势穿过木门',words:girlWords,
    readWords:girlRead,knowSounds:['girl-nv','nvhai','nvsheng','girl-sentence'],sentence:'女孩们在唱歌。',
    quiz:[{prompt:'♫',sound:'girl-nv',choices:['力','女','足','刀']},{prompt:'♫',sound:'girl-nv',choices:['女','牛','力','三']},
      {prompt:'？生',sound:'nvsheng',choices:['女','刀','二','三']},{prompt:'？孩',sound:'nvhai',choices:['三','牛','女','二']}],
    strokes:[[[158,40],[177,63],[157,85],[150,172],[247,232]],[[230,114],[216,127],[190,181],[160,203],[103,223],[61,235]],
      [[61,146],[113,136],[173,135],[250,132],[303,134]]],strokeNames:['撇点','撇','横']};
  const carCore={word:'车',pinyin:'chē',sound:'car-che'};
  const carWords=[carCore,{word:'上车',pinyin:'shàng chē',sound:'shangche'},{word:'坐车',pinyin:'zuò chē',sound:'zuoche'}];
  const carRead=[carCore,{word:'车轮',pinyin:'chē lún',sound:'chelun'},{word:'警车',pinyin:'jǐng chē',sound:'jingche'}];
  const carLesson={han:'车',id:37,sound:'car-che',guide:'car-guide',win:'car-win',activity:'拖十件零件拼玩具汽车',words:carWords,
    readWords:carRead,knowSounds:['car-che','shangche','zuoche','car-sentence'],sentence:'长颈鹿晕车了。',
    quiz:[{prompt:'♫',sound:'car-che',choices:['足','马','五','车']},{prompt:'♫',sound:'car-che',choices:['马','女','车','牛']},
      {prompt:'坐？',sound:'zuoche',choices:['马','车','足','四']},{prompt:'上？',sound:'shangche',choices:['车','刀','马','三']}],
    strokes:[[[118,87],[171,82],[223,76]],[[183,40],[138,89],[106,143],[99,155],[222,143]],
      [[65,202],[157,191],[222,184],[285,179]],[[171,117],[178,178],[170,274]]],strokeNames:['横','撇折','横','竖']};
  const toothCore={word:'牙',pinyin:'yá',sound:'tooth-ya'};
  const toothWords=[toothCore,{word:'牙膏',pinyin:'yá gāo',sound:'yagao'},{word:'刷牙',pinyin:'shuā yá',sound:'shuaya'}];
  const toothRead=[toothCore,{word:'牙刷',pinyin:'yá shuā',sound:'yashua'},toothWords[1]];
  const toothLesson={han:'牙',id:38,sound:'tooth-ya',guide:'tooth-guide',win:'tooth-win',activity:'用三种工具帮毛怪清洁牙齿',words:toothWords,
    readWords:toothRead,knowSounds:['tooth-ya','yagao','shuaya','tooth-sentence'],sentence:'牙齿刷干净了。',
    quiz:[{prompt:'♫',sound:'tooth-ya',choices:['牙','牛','五','六']},{prompt:'♫',sound:'tooth-ya',choices:['六','女','牙','牛']},
      {prompt:'刷？',sound:'shuaya',choices:['五','牙','马','力']},{prompt:'？膏',sound:'yagao',choices:['女','牙','足','马']}],
    strokes:[[[135,66],[177,57],[222,49]],[[122,80],[112,113],[93,151],[186,129],[278,115]],
      [[209,53],[198,112],[193,197],[190,270],[151,250]],[[180,133],[159,161],[122,194],[67,234]]],
    strokeNames:['横','撇折','竖钩','撇']};
  const sevenCore={word:'七',pinyin:'qī',sound:'seven-qi'};
  const sevenWords=[sevenCore,{word:'七块',pinyin:'qī kuài',sound:'qikuai'},{word:'七色',pinyin:'qī sè',sound:'qise'}];
  const sevenRead=[sevenCore,{word:'七个',pinyin:'qī ge',sound:'qige'},{word:'第七',pinyin:'dì qī',sound:'diqi'}];
  const sevenLesson={han:'七',id:39,sound:'seven-qi',guide:'seven-guide',win:'seven-win',activity:'用七巧板拼两次七',words:sevenWords,
    readWords:sevenRead,knowSounds:['seven-qi','qikuai','qise','seven-sentence'],sentence:'七色彩虹真好看。',
    quiz:[{prompt:'♫',sound:'seven-qi',choices:['七','马','四','六']},{prompt:'♫',sound:'seven-qi',choices:['女','五','力','七']},
      {prompt:'？色',sound:'qise',choices:['七','女','六','足']},{prompt:'？块',sound:'qikuai',choices:['刀','四','七','马']}],
    strokes:[[[60,168],[136,149],[233,125],[308,116]],[[141,53],[141,146],[144,204],[155,229],[187,243],[223,246],[261,234],[259,174]]],
    strokeNames:['横','竖弯钩']};
  const mouthCore={word:'口',pinyin:'kǒu',sound:'mouth-kou'};
  const mouthWords=[mouthCore,{word:'口哨',pinyin:'kǒu shào',sound:'koushao'},{word:'开口',pinyin:'kāi kǒu',sound:'kaikou'}];
  const mouthRead=[mouthCore,mouthWords[2],{word:'门口',pinyin:'mén kǒu',sound:'menkou'}];
  const mouthLesson={han:'口',id:1,sound:'mouth-kou',guide:'mouth-guide',win:'mouth-win',activity:'把食物喂给三只小怪兽',
    words:mouthWords,readWords:mouthRead,sentence:'小怪兽开口大笑。',
    knowSounds:['mouth-kou','koushao','kaikou','mouth-sentence'],
    quiz:[{prompt:'♫',sound:'mouth-kou',choices:['风','火','口','雨']},{prompt:'♫',sound:'mouth-kou',choices:['水','云','口','火']},
      {prompt:'开？',sound:'kaikou',choices:['口','田','火','风']},{prompt:'？哨',sound:'koushao',choices:['口','云','水','山']}],
    strokes:[[[91,77],[91,124],[92,178],[93,231]],
      [[91,77],[147,76],[207,74],[261,73],[259,125],[257,178],[256,231]],
      [[93,231],[145,230],[205,229],[256,231]]],strokeNames:['竖','横折','横']};
  const sixCore={word:'六',pinyin:'liù',sound:'six-liu'};
  const sixWords=[sixCore,{word:'六一',pinyin:'liù yī',sound:'liuyi'},{word:'六个',pinyin:'liù ge',sound:'liuge'}];
  const sixLesson={han:'六',id:40,sound:'six-liu',guide:'six-guide',win:'six-win',activity:'帮草莓坐滑板穿过水果城',
    words:sixWords,readWords:[sixCore,sixWords[2],{word:'六块',pinyin:'liù kuài',sound:'liukuai'}],
    sentence:'这里有六个礼物。',knowSounds:['six-liu','liuyi','liuge','six-sentence'],
    quiz:[{prompt:'♫',sound:'six-liu',choices:['马','六','女','力']},{prompt:'♫',sound:'six-liu',choices:['车','六','五','牛']},
      {prompt:'？个',sound:'liuge',choices:['五','足','六','马']},{prompt:'？一',sound:'liuyi',choices:['六','马','女','足']}],
    strokes:[[[174,51],[190,64],[204,79]],[[69,134],[120,131],[175,128],[232,127],[287,125]],
      [[142,174],[127,204],[104,232],[77,253]],[[220,179],[241,201],[266,228],[284,251]]],strokeNames:['点','横','撇','点']};
  const woodCore={word:'木',pinyin:'mù',sound:'wood-mu'};
  const woodWords=[woodCore,{word:'木柴',pinyin:'mù chái',sound:'muchai'},{word:'木床',pinyin:'mù chuáng',sound:'muchuang'}];
  const woodLesson={han:'木',id:41,sound:'wood-mu',guide:'wood-guide',win:'wood-win',activity:'找出跳舞后停下来的木头人',
    words:woodWords,readWords:[woodCore,{word:'木材',pinyin:'mù cái',sound:'mucai'},{word:'木马',pinyin:'mù mǎ',sound:'muma'}],
    sentence:'小怪物在木床上睡大觉。',knowSounds:['wood-mu','muchai','muchuang','wood-sentence'],
    quiz:[{prompt:'♫',sound:'wood-mu',choices:['牙','木','女','车']},{prompt:'♫',sound:'wood-mu',choices:['六','七','木','力']},
      {prompt:'？床',sound:'muchuang',choices:['足','木','七','力']},{prompt:'？柴',sound:'muchai',choices:['木','马','女','力']}],
    strokes:[[[79,117],[121,113],[178,110],[229,107],[276,104]],[[173,51],[173,112],[173,169],[174,221],[176,268]],
      [[155,125],[132,173],[98,211],[68,238]],[[184,122],[214,166],[245,203],[287,233]]],strokeNames:['横','竖','撇','捺']};
  const eightCore={word:'八',pinyin:'bā',sound:'eight-ba'};
  const eightWords=[eightCore,{word:'八戒',pinyin:'bā jiè',sound:'bajie'},{word:'八个',pinyin:'bā ge',sound:'bage'}];
  const eightLesson={han:'八',id:42,sound:'eight-ba',guide:'eight-guide',win:'eight-win',activity:'给小朋友换装，摆姿势拍照片',
    words:eightWords,readWords:[eightCore,{word:'八只',pinyin:'bā zhī',sound:'bazhi'},eightWords[2]],
    sentence:'八戒爱吃包子。',knowSounds:['eight-ba','bajie','bage','eight-sentence'],
    quiz:[{prompt:'♫',sound:'eight-ba',choices:['六','足','八','七']},{prompt:'♫',sound:'eight-ba',choices:['足','木','女','八']},
      {prompt:'？个',sound:'bage',choices:['刀','足','八','女']},{prompt:'？戒',sound:'bajie',choices:['八','七','足','力']}],
    strokes:[[[152,118],[136,164],[104,211],[70,244]],[[190,77],[202,131],[224,179],[252,222],[285,251]]],strokeNames:['撇','捺']};
  const tenCore={word:'十',pinyin:'shí',sound:'ten-shi'};
  const tenWords=[tenCore,{word:'十字',pinyin:'shí zì',sound:'shizi'},{word:'十辆',pinyin:'shí liàng',sound:'shiliang'}];
  const tenLesson={han:'十',id:45,sound:'ten-shi',guide:'ten-guide',win:'ten-win',activity:'解开两处十字路口的堵车',
    words:tenWords,readWords:[tenCore,tenWords[2],{word:'十个',pinyin:'shí ge',sound:'shige'}],
    sentence:'十字路口堵车了。',knowSounds:['ten-shi','shizi','shiliang','ten-sentence'],
    quiz:[{prompt:'♫',sound:'ten-shi',choices:['十','八','六','小']},{prompt:'♫',sound:'ten-shi',choices:['十','车','女','七']},
      {prompt:'？辆',sound:'shiliang',choices:['小','木','十','八']},{prompt:'？字',sound:'shizi',choices:['十','木','九','车']}],
    strokes:[[[71,144],[122,142],[177,139],[229,137],[280,133]],[[174,51],[175,111],[177,170],[177,224],[177,268]]],strokeNames:['横','竖']};
  const lessons={1:mouthLesson,2:CloudLesson.data,3:MountainLesson.data,4:WaterLesson.data,5:FireLesson.data,6:MoonLesson.data,7:WindLesson.data,8:RainLesson.data,9:StoneLesson.data,10:FieldLesson.data,11:PersonLesson.data,12:GeLesson.data,13:ShangLesson.data,14:muLesson,15:earLesson,16:downLesson,17:handLesson,18:birdLesson,19:sunLesson,20:bigLesson,21:flowerLesson,22:qiLesson,23:oneLesson,24:skyLesson,25:bugLesson,26:twoLesson,27:threeLesson,28:SoilLesson.data,29:oxLesson,30:fourLesson,31:horseLesson,32:footLesson,33:knifeLesson,34:fiveLesson,35:powerLesson,36:girlLesson,37:carLesson,38:toothLesson,39:sevenLesson,40:sixLesson,41:woodLesson,42:eightLesson,43:NineLesson.data,44:SmallLesson.data,48:GrainLesson.data,45:tenLesson,46:ShellLesson.data,47:BambooLesson.data,49:PaintLesson.data,50:FlyLesson.data,51:DadLesson.data,52:MomLesson.data,53:UmbrellaLesson.data,54:HeadLesson.data,55:MiddleLesson.data,56:GongLesson.data,57:ChangLesson.data,58:NanLesson.data};
  const resourceLessons=ContentPackView.mount(window.WordHarborContent,CurriculumOrder,Curriculum);
  resourceLessons.lessons.forEach(l=>{lessons[l.id]=l;});
  const baiAvailable=BaiLesson.canMount(resourceLessons.order,lessons,BaiRelease.enabled);
  if(baiAvailable)lessons[60]=BaiLesson.data;
  const piAvailable=PiLesson.canMount(baiAvailable,lessons,PiRelease.enabled);
  if(piAvailable)lessons[PiLesson.id]=PiLesson.data;
  const baiOrder=baiAvailable?resourceLessons.order.concat(60):resourceLessons.order;
  const piOrder=piAvailable?baiOrder.concat(PiLesson.id):baiOrder;
  const zhiLesson=Object.freeze({id:62,han:'只',activity:'拼满船舱，把动物送到对岸',
    extraCues:['zhi-classifier'],words:[],knowSounds:[],quiz:[],strokes:[],strokeNames:[]});
  const pianLesson=Object.freeze({id:63,han:'片',activity:'给女孩试戴配饰，再拍一张照片',
    words:[],knowSounds:[],quiz:[],strokes:[],strokeNames:[]});
  const duoPreview=Object.freeze({id:64,han:'多'});
  const duoLesson=Object.freeze({id:64,han:'多',activity:'拖肉片给小怪吃，再认字写字',
    words:[],knowSounds:[],quiz:[],strokes:[],strokeNames:[]});
  const daPreview=Object.freeze({id:65,han:'打'});
  const daLesson=Object.freeze({id:65,han:'打',activity:'敲钉搭鸟屋，再认字写字',
    words:[],knowSounds:[],quiz:[],strokes:[],strokeNames:[]});
  const test65Preview=Object.freeze({id:'test-65',han:'测65'});
  const zhanPreview=Object.freeze({id:66,han:'站'});
  const zhanLesson=Object.freeze({id:66,han:'站',activity:'让公交乘客到站，再认字写字',
    words:[],knowSounds:[],quiz:[],strokes:[],strokeNames:[]});
  const zuoPreview=Object.freeze({id:67,han:'坐'});
  const zuoLesson=Object.freeze({id:67,han:'坐',activity:'让两个人跑跳，再坐到草土台上',
    words:[],knowSounds:[],quiz:[],strokes:[],strokeNames:[]});
  const kaiPreview=Object.freeze({id:68,han:'开'});
  const kaiLesson=Object.freeze({id:68,han:'开',activity:'沿着亮点打开石门和白板，再认字写字',
    words:[],knowSounds:[],quiz:[],strokes:[],strokeNames:[]});
  const guanPreview=Object.freeze({id:69,han:'关'});
  const guanLesson=Object.freeze({id:69,han:'关',activity:'推合两扇城门，再关车门、窗和灯',
    words:[],knowSounds:[],quiz:[],strokes:[],strokeNames:[]});
  const jiPreview=Object.freeze({id:70,han:'鸡'});
  const jiLesson=Object.freeze({id:70,han:'鸡',activity:'给小鸡垫高，再认公鸡和鸡窝',
    words:[],knowSounds:[],quiz:[],strokes:[],strokeNames:[]});
  const test70Preview=Object.freeze({id:'test-70',han:'测70'});
  const diPreview=Object.freeze({id:71,han:'地'});
  const zhiAvailable=piAvailable&&!lessons[zhiLesson.id];
  if(zhiAvailable)lessons[zhiLesson.id]=zhiLesson;
  const pianAvailable=zhiAvailable&&!lessons[pianLesson.id]&&typeof PianCourseUi!=='undefined'&&typeof PianVoice!=='undefined';
  if(pianAvailable)lessons[pianLesson.id]=pianLesson;
  const zhiOrder=zhiAvailable?piOrder.concat(zhiLesson.id):piOrder;
  const duoAvailable=pianAvailable&&!lessons[duoLesson.id]&&typeof DuoCourseUi!=='undefined'&&typeof DuoVoice!=='undefined';
  if(duoAvailable)lessons[duoLesson.id]=duoLesson;
  const pianOrder=pianAvailable?zhiOrder.concat(pianLesson.id):zhiOrder;
  const daAvailable=duoAvailable&&!lessons[daLesson.id]&&typeof DaWorkshopUi!=='undefined'&&typeof DaVoice!=='undefined';
  if(daAvailable)lessons[daLesson.id]=daLesson;
  const duoOrder=duoAvailable?pianOrder.concat(duoLesson.id):pianOrder;
  const daOrder=daAvailable?duoOrder.concat(daLesson.id):duoOrder;
  const test65Available=daAvailable&&typeof Test65Course!=='undefined'&&typeof Test65Core!=='undefined';
  const test65Data=test65Available?Test65Core.data:null;
  const zhanAvailable=test65Available&&!lessons[zhanLesson.id]&&typeof ZhanCourseUi!=='undefined'&&
    typeof ZhanVoice!=='undefined'&&typeof ZhanFrame!=='undefined';
  if(zhanAvailable)lessons[zhanLesson.id]=zhanLesson;
  const zhanOrder=zhanAvailable?daOrder.concat(zhanLesson.id):daOrder;
  const zuoAvailable=zhanAvailable&&!lessons[zuoLesson.id]&&typeof ZuoCourseUi!=='undefined'&&
    typeof ZuoCueWindow!=='undefined'&&typeof ZuoVoice!=='undefined'&&typeof ZuoJumpPrimer!=='undefined'&&typeof ZuoFrame!=='undefined';
  if(zuoAvailable)lessons[zuoLesson.id]=zuoLesson;
  const zuoOrder=zuoAvailable?zhanOrder.concat(zuoLesson.id):zhanOrder;
  const kaiAvailable=zuoAvailable&&!lessons[kaiLesson.id]&&typeof KaiCourseUi!=='undefined'&&
    typeof KaiFlow!=='undefined'&&typeof KaiVoice!=='undefined'&&typeof KaiFrame!=='undefined';
  if(kaiAvailable)lessons[kaiLesson.id]=kaiLesson;
  const kaiOrder=kaiAvailable?zuoOrder.concat(kaiLesson.id):zuoOrder;
  const guanAvailable=kaiAvailable&&!lessons[guanLesson.id]&&typeof GuanCourseUi!=='undefined'&&
    typeof GuanFlow!=='undefined'&&typeof GuanVoice!=='undefined'&&typeof GuanFrame!=='undefined';
  if(guanAvailable)lessons[guanLesson.id]=guanLesson;
  const guanOrder=guanAvailable?kaiOrder.concat(guanLesson.id):kaiOrder;
  const jiAvailable=guanAvailable&&!lessons[jiLesson.id]&&typeof JiCourseUi!=='undefined'&&
    typeof JiFlow!=='undefined'&&typeof JiVoice!=='undefined'&&typeof JiFrame!=='undefined';
  if(jiAvailable)lessons[jiLesson.id]=jiLesson;
  const courseOrder=jiAvailable?guanOrder.concat(jiLesson.id):guanOrder;
  // Future QA only: neither URL parameters nor saved data can enable this candidate.
  const test70Available=jiAvailable&&typeof window!=='undefined'&&window.__WORD_HARBOR_LOCAL_TEST70__===true&&
    typeof Test70Core!=='undefined'&&typeof Test70Course!=='undefined'&&typeof Test70Audio!=='undefined';
  const test70Data=test70Available?Test70Core.data:null;
  const nextPreview=test70Available?diPreview:jiAvailable?test70Preview:guanAvailable?jiPreview:kaiAvailable?guanPreview:zuoAvailable?kaiPreview:zhanAvailable?zuoPreview:test65Available?zhanPreview:daAvailable?test65Preview:duoAvailable?daPreview:duoPreview;
  const previousAssessments=baiAvailable?MapAssessment.all.concat(BaiLesson.assessment):MapAssessment.all;
  const completedRouteAssessments=test65Available?previousAssessments.concat(test65Data):previousAssessments;
  const routeAssessments=test70Available?completedRouteAssessments.concat(test70Data):completedRouteAssessments;
  const lessonIds=Object.keys(lessons).map(Number).sort((a,b)=>courseOrder.indexOf(a)-courseOrder.indexOf(b));
  const mapTests=new Map(routeAssessments.map(item=>[item.id,item]));
  const playableMap=MapAssessment.route(courseOrder,routeAssessments);
  const mapRoute=pianAvailable?playableMap.concat(jiAvailable&&!test70Available?[test70Preview.id,diPreview.id]:[nextPreview.id]):playableMap;
  const assessmentKey=id=>'wordharbor.assessment.'+id;
  const assessmentProgress=id=>{
    const v=load(assessmentKey(id),null);
    if(id===test70Preview.id)return test70Available&&Test70Core.validResult(v)?v:null;
    if(id===test65Preview.id)return test65Available&&Test65Core.validResult(v)?v:null;
    return piAvailable&&id==='test-60'&&!PiLesson.validTest60(v)?null:v;
  };
  const assessmentCleared=id=>!!assessmentProgress(id)||manualMarks.has(id);
  const piOpen=()=>PiLesson.canOpen(piAvailable,readProgress,assessmentProgress,manualMarks.has('test-60'));
  const piLocked=id=>id===PiLesson.id&&!piOpen();
  const zhiOpen=()=>zhiAvailable&&piOpen()&&readProgress(PiLesson.id).done;
  const pianOpen=()=>pianAvailable&&zhiOpen()&&readProgress(zhiLesson.id).done;
  const duoOpen=()=>duoAvailable&&pianOpen()&&readProgress(pianLesson.id).done;
  const daOpen=()=>daAvailable&&duoOpen()&&readProgress(duoLesson.id).done;
  const test65Open=()=>test65Available&&daOpen()&&readProgress(daLesson.id).done;
  // App progression mirrors Test60 → 皮: a complete valid result or a reversible
  // Settings mark, never a purported video pass threshold or a reward.
  const zhanOpen=()=>zhanAvailable&&test65Open()&&
    (!!assessmentProgress(test65Preview.id)||manualMarks.has(test65Preview.id));
  const zuoOpen=()=>zuoAvailable&&zhanOpen()&&readProgress(zhanLesson.id).done;
  const kaiOpen=()=>kaiAvailable&&zuoOpen()&&readProgress(zuoLesson.id).done;
  const guanOpen=()=>guanAvailable&&kaiOpen()&&readProgress(kaiLesson.id).done;
  const jiOpen=()=>jiAvailable&&guanOpen()&&readProgress(guanLesson.id).done;
  const test70Open=()=>test70Available&&jiOpen()&&readProgress(jiLesson.id).done;
  const mapPrerequisites=id=>id===test70Preview.id?test70Open():id===test65Preview.id?test65Open():id===zhanLesson.id?zhanOpen():
    id===zuoLesson.id?zuoOpen():id===kaiLesson.id?kaiOpen():id===guanLesson.id?guanOpen():id===jiLesson.id?jiOpen():true;
  const gatedProgress=id=>id===test70Preview.id||id===test65Preview.id||id===zhanLesson.id||id===zuoLesson.id||id===kaiLesson.id||id===guanLesson.id||id===jiLesson.id;
  const scopedLocked=id=>piLocked(id)||id===zhiLesson.id&&!zhiOpen()||pianAvailable&&id===pianLesson.id&&!pianOpen()||
    duoAvailable&&id===duoLesson.id&&!duoOpen()||daAvailable&&id===daLesson.id&&!daOpen()||
    zhanAvailable&&id===zhanLesson.id&&!zhanOpen()||zuoAvailable&&id===zuoLesson.id&&!zuoOpen()||kaiAvailable&&id===kaiLesson.id&&!kaiOpen()||guanAvailable&&id===guanLesson.id&&!guanOpen()||jiAvailable&&id===jiLesson.id&&!jiOpen();
  let piCleanup=null,zhiCleanup=null,pianCleanup=null,pianVoice=null,duoCleanup=null,duoVoice=null,daCleanup=null,daVoice=null,test65Ui=null,zhanUi=null,zuoUi=null,kaiUi=null,guanUi=null,jiUi=null,test70Ui=null;
  const following=id=>{
    const routeIndex=mapRoute.indexOf(id);
    return mapRoute.slice(routeIndex+1).map(next=>mapTests.get(next)||lessons[next]).find(item=>
      item&&(!mapTests.has(item.id)||!assessmentCleared(item.id))&&
        (item!==zhanLesson||zhanOpen())&&(item!==zuoLesson||zuoOpen())&&(item!==kaiLesson||kaiOpen())&&(item!==guanLesson||guanOpen())&&(item!==jiLesson||jiOpen()));
  };
  const nextMapLesson=()=>{
    const eligible=lessonIds.filter(id=>!scopedLocked(id));
    const underway=eligible.find(id=>{const p=readProgress(id);return p.started&&!p.done;});
    const legacy=lessonIds.some(id=>id>=14&&readProgress(id).started);
    const oldPath=legacy&&eligible.find(id=>id>=14&&!readProgress(id).done);
    return lessons[underway||oldPath||eligible.find(id=>!readProgress(id).done)||eligible[0]];
  };
  const mapPages=MapAssessment.pageOffsets(mapRoute.length);
  let lesson=muLesson, mapPage=2, walkFrom=null;
  function showTargetPage(id){
    const position=mapRoute.indexOf(id)+1;
    const i=mapPages.findIndex(offset=>position>offset&&position<=offset+7);
    if(i>=0)mapPage=i;
  }
  const isEar=()=>lesson===earLesson;
  const isDown=()=>lesson===downLesson;
  const isHand=()=>lesson===handLesson;
  const isSun=()=>lesson===sunLesson;
  const isFlower=()=>lesson===flowerLesson;
  const isQi=()=>lesson===qiLesson;
  const isOne=()=>lesson===oneLesson;
  const isBug=()=>lesson===bugLesson;
  const isThree=()=>lesson===threeLesson;
  const isOx=()=>lesson===oxLesson;
  const isFour=()=>lesson===fourLesson;
  const isHorse=()=>lesson===horseLesson;
  const isFoot=()=>lesson===footLesson;
  const isKnife=()=>lesson===knifeLesson;
  const isFive=()=>lesson===fiveLesson;
  const isPower=()=>lesson===powerLesson;
  const isGirl=()=>lesson===girlLesson;
  const isCar=()=>lesson===carLesson;
  const isTooth=()=>lesson===toothLesson;
  const isSeven=()=>lesson===sevenLesson;
  const isMouth=()=>lesson===mouthLesson;
  const isSix=()=>lesson===sixLesson;
  const isTen=()=>lesson===tenLesson;
  const isShell=()=>lesson===ShellLesson.data;
  const isBamboo=()=>lesson===BambooLesson.data;
  const isFire=()=>lesson===FireLesson.data;
  const isWind=()=>lesson===WindLesson.data;
  const isHead=()=>lesson===HeadLesson.data;
  const isUmbrella=()=>lesson===UmbrellaLesson.data;
  const isMom=()=>lesson===MomLesson.data;
  const isChang=()=>lesson===ChangLesson.data;
  const isNan=()=>lesson===NanLesson.data;
  const isYu=()=>lesson.template==='yu-river-v1';
  let yuKnow=0,yuBusy=false,yuCleanup=null,yuTrain=YuTrain.initial();
  let nanKnow=0,nanBusy=false,nanCleanup=null;
  const isGong=()=>lesson===GongLesson.data;
  const isMiddle=()=>lesson===MiddleLesson.data;
  const isDad=()=>lesson===DadLesson.data;
  const isNine=()=>lesson===NineLesson.data;
  const isMoon=()=>lesson===MoonLesson.data;
  const isGrain=()=>lesson===GrainLesson.data;
  const isSmall=()=>lesson===SmallLesson.data;
  let umbrellaFlight=UmbrellaFlight.fresh(),umbrellaCleanup=null,umbrellaKnown=0,umbrellaBusy=false;
  let momRound=0,momOpened=null,momKnown=0,momBusy=false,momPointer=null;
  let changKnow=0,changBusy=false,changCleanup=null,changState=ChangCargo.base();
  let gongKnow=0,gongBusy=false,gongCleanup=null,gongPaint=GongWall.base();
  let middleBake=MiddlePlay.fresh(),middleCleanup=null,middleKnown=0,middleBusy=false;
  let headRace=HeadPlay.fresh(),headCleanup=null,headKnown=0,headBusy=false;
  let dadStage=DadData.initial(),dadKnown=0,dadBusy=false;
  let nineRot=NineTrack.initial(),nineKnown=0,nineBusy=false;
  let moonRoute=MoonRoute.initial(),moonKnown=0,moonBusy=false;
  let grainState=GrainField.initial(),grainStep=0,grainBusy=false;
  let smallState=SmallRun.initial(),smallKnowStep=0,smallKnowBusy=false,smallFrame=0,smallLast=0;
  const isSoil=()=>lesson===SoilLesson.data;
  let soilState=SoilWorksite.initial(),soilBusy=false,soilEffect='',soilNotice='',soilKnowStep=0,soilKnowBusy=false;
  const isShang=()=>lesson===ShangLesson.data;
  let shLearnStep=0,shLearnBusy=false,shKnowStep=0,shKnowBusy=false,shLearnTip="",shTouchRelease=null;
  const isGe=()=>lesson===GeLesson.data;
  let geOutfit=GeWardrobe.fresh(),geKnowStep=0,geKnowBusy=false;
  let geTouchRelease=null;
  const isPerson=()=>lesson===PersonLesson.data;
  let personWalk=PersonWalk.fresh(),personEvent="",personBusy=false,personKnowStep=0,personKnowBusy=false;
  const isField=()=>lesson===FieldLesson.data;
  let fieldStep=0,fieldBusy=false,fieldKnowStep=0,fieldKnowBusy=false;
  const isStone=()=>lesson===StoneLesson.data;
  let stoneLoads=0,stoneBusy=false,stoneKnowStep=0,stoneKnowBusy=false;
  const isRain=()=>lesson===RainLesson.data;
  let rainState=RainCatch.fresh(),rainKnowPhase=0,rainKnowBusy=false;
  let windLevel=0,windKnowPhase=0,windKnowBusy=false;
  let fireCleanup=null,fireKnowPhase=0,fireKnowBusy=false;
  const isWater=()=>lesson===WaterLesson.data;
  let waterCleanup=null,waterKnowPhase=0,waterKnowBusy=false,waterRockTaps=0;
  const isMountain=()=>lesson===MountainLesson.data;
  let mountainCleanup=null,mountainKnowPhase=0,mountainKnowBusy=false;
  const isCloud=()=>lesson===CloudLesson.data;
  let cloudCleanup=null,cloudKnowPhase=0,cloudKnowBusy=false;
  const isBai=()=>lesson===BaiLesson.data;
  let baiCleanup=null,baiFinalized=false;
  const isFly=()=>lesson===FlyLesson.data;
  let flyCleanup=null,flyKnowPhase=0,flyKnowBusy=false;
  const isPaint=()=>lesson===PaintLesson.data;
  let paintCleanup=null,paintKnowPhase=0,paintKnowBusy=false;
  let bambooCleanup=null,bambooKnowPhase=0,bambooKnowBusy=false;
  let shellCleanup=null,shellKnowPhase=0,shellKnowBusy=false;
  let tenCleanup=null,tenKnowPhase=0,tenKnowBusy=false;
  const isEight=()=>lesson===eightLesson;
  let eightCleanup=null,eightKnowPhase=0,eightKnowBusy=false;
  const isWood=()=>lesson===woodLesson;
  let woodCleanup=null,woodKnowPhase=0,woodKnowBusy=false;
  const usesEarlyTrain=()=>isMouth()||isSix()||isCloud();
  let sixCleanup=null,sixKnowPhase=0,sixKnowBusy=false;
  let mouthCleanup=null,mouthKnowPhase=0,mouthKnowBusy=false;
  const usesRobot=()=>isEar()||isQi()||isOne()||isBug()||isThree();
  const isSky=()=>lesson===skyLesson;
  const isTwo=()=>lesson===twoLesson;
  const usesJuice=()=>isDown()||isHand()||isSun()||isFlower()||isSky()||isTwo();
  const isBird=()=>lesson===birdLesson;
  const isBig=()=>lesson===bigLesson;
  let handPlayer=null,birdCleanup=null,sunCleanup=null,bigCleanup=null,flowerCleanup=null,qiCleanup=null,oneCleanup=null,skyCleanup=null,bugCleanup=null,twoCleanup=null,threeCleanup=null,oxCleanup=null,fourCleanup=null,horseCleanup=null,footCleanup=null,knifeCleanup=null,fiveCleanup=null,powerCleanup=null,girlCleanup=null,carCleanup=null,toothCleanup=null,sevenCleanup=null,sevenKnowPhase=0,sevenKnowBusy=false,toothKnowPhase=0,toothKnowBusy=false,carKnowPhase=0,carKnowBusy=false,girlKnowPhase=0,girlKnowBusy=false,girlRetry=false,powerKnowPhase=0,powerKnowBusy=false,fiveKnowPhase=0,fiveKnowBusy=false,knifeKnowPhase=0,knifeKnowBusy=false,footKnowPhase=0,footKnowBusy=false,horseKnowPhase=0,horseKnowBusy=false,fourKnowPhase=0,fourKnowBusy=false,oxKnowPhase=0,oxKnowBusy=false,threeKnowPhase=0,threeKnowBusy=false,twoKnowPhase=0,twoKnowBusy=false,bugKnowPhase=0,bugKnowBusy=false,bugBlue=false,bugMisses=new Set(),skyKnowPhase=0,skyKnowBusy=false,oneKnowPhase=0,oneKnowBusy=false,qiKnowPhase=0,qiKnowBusy=false,sunKnowPhase=0,sunKnowBusy=false;
  let vineRunner=0,vineStep=0,vineBusy=false,vineFound=false,squirrelStarted=false;
  const vinePlaces=[[290,120],[438,103],[630,102],[522,190],[532,346],[673,449]];
  const vineFood=[[0,1,2,3],[2,3,1,0]];
  const by=(x)=>document.getElementById(x);
  const shell=by('stage');
  const load=(k,f)=>{try{const value=JSON.parse(localStorage.getItem(k));return value===null?f:value;}catch(err){return f;}};
  const save=(k,v)=>{try{ localStorage.setItem(k,JSON.stringify(v)); }catch(err){} };
  const progressKey=(id)=>'wordharbor.lesson.'+id;
  // Numeric lesson IDs and string assessment IDs share one atomic set of manual marks.
  // Neither creates or edits the learner's actual lesson records or test scores.
  const manualProgressKey='wordharbor.manual-lessons.v1';
  const storedManualProgress=load(manualProgressKey,[]);
  let manualMarks=new Set((Array.isArray(storedManualProgress)?storedManualProgress:[]).filter(id=>
    (Number.isSafeInteger(id)&&id>=1&&id<=300)||
    (typeof id==='string'&&/^test-(?:[1-9]\d{0,2})$/.test(id)&&Number(id.slice(5))<=300&&Number(id.slice(5))%5===0)));
  const manualSelection=new Set();
  let manualNotice='';
  function readPlayedProgress(id){
    const p=load(progressKey(id),null);
    if(p&&typeof p==='object')return {high:Math.max(0,Math.min(4,Number(p.high)||0)),done:p.done===true,started:p.started===true||p.high>0||p.done===true};
    if(id===muLesson.id)return {high:Math.max(0,Math.min(4,Number(load('wordharbor.progress',0))||0)),
      done:load('wordharbor.finished',false)===true,started:Number(load('wordharbor.progress',0))>0||load('wordharbor.finished',false)===true};
    return {high:0,done:false,started:false};
  }
  function readProgress(id){
    const played=readPlayedProgress(id);
    if(!played.done&&lessons[id]&&manualMarks.has(Number(id)))return {...played,done:true,manual:true};
    return played;
  }
  function entryScene(target,progress){
    if(!progress.done&&progress.started)return stages[progress.high];
    return (target===earLesson||target===bigLesson||target===oneLesson||target===skyLesson||target===bugLesson||target===twoLesson||target===threeLesson||target===oxLesson||target===fourLesson||target===horseLesson||target===footLesson||target===knifeLesson||target===fiveLesson||target===powerLesson||target===girlLesson||target===carLesson||target===toothLesson||target===sevenLesson||target===mouthLesson||target===sixLesson||target===woodLesson||target===eightLesson||target===tenLesson||target===ShellLesson.data||target===BambooLesson.data||target===PaintLesson.data||target===FlyLesson.data||target===CloudLesson.data||target===MountainLesson.data||target===WaterLesson.data||target===FireLesson.data||target===WindLesson.data||target===RainLesson.data||target===StoneLesson.data||target===FieldLesson.data||target===PersonLesson.data||target===GeLesson.data||target===ShangLesson.data||target===SoilLesson.data||target===DadLesson.data||target===NineLesson.data||target===MoonLesson.data||target===GrainLesson.data||target===SmallLesson.data||target===NanLesson.data||target===ChangLesson.data||target===GongLesson.data)?'intro':'learn';
  }
  function openLesson(target){
    const startScene=entryScene(target,readPlayedProgress(target.id));
    if(target===BaiLesson.data)baiFinalized=false;
    activate(target);
    sceneTo(startScene);
  }
  let highest=0, finished=false, started=false, muted=load('wordharbor.muted',false)===true;
  function persist(){
    save(progressKey(lesson.id),{high:highest,done:finished,started});
    if(lesson===muLesson){save('wordharbor.progress',highest);if(finished)save('wordharbor.finished',true);}
  }
  function activate(l){
    lesson=l;
    words=l.words;readWords=l.readWords||l.words;quiz=l.quiz;knowSounds=l.knowSounds;strokes=l.strokes;strokeNames=l.strokeNames;
    const p=readPlayedProgress(l.id);highest=p.high;finished=p.done;started=p.started;
    if(l===muLesson)persist();
  }
  activate(muLesson);
  showTargetPage(mapRecommendation().id);
  let autoTimers=[], scene='map', story=0, flash=0, read=0, round=0, correct=false, stroke=0;
  let activeAssessment=null, assessmentState=null, assessmentSelection='', assessmentCertificate=false, earnedAssessmentStar=false;
  let currentVoice=null, stageTask=null, gfx=0, readPrompt=false, recordActive=-1, heard=[], recordTimer=null;
  const notes=new Set();
  let catching=false, caughtAll=false, posterOpen=false, shown=0, readBusy=false, readSuccess=false, departing=false;
  // Keep per-lesson sound registration in the same definitions as the features
  // that use them. A new cue shouldn't require a second manual allowlist edit.
  const wordsSound=new Set(['read-praise','learn2','learn3','read','correct','again','stroke','intro','match','retry','allcaught']);
  lessonIds.forEach(id=>{
    const l=lessons[id];
    [l.sound,l.guide,l.win].concat(l.extraCues||[],l.knowSounds,l.words.map(w=>w.sound),
      (l.readWords||[]).map(w=>w.sound),l.quiz.map(q=>q.sound)).forEach(key=>wordsSound.add(key));
  });
  routeAssessments.forEach(test=>test.questions.forEach(q=>wordsSound.add(q.audio)));
  wordsSound.add(PiLesson.data.guide);
  if(PiRelease.listeningCueVerified)wordsSound.add(PiLesson.listeningCue);
  const voice=new Map();
  let nativePaused=false, replayStageVoice=null, readFrame=0, readDeadline=0;
  const readWindow=4000, ringLength=2*Math.PI*43;
  const readingBridge=window.WordHarborReading||null;
  // The lean Android build keeps Settings and the native update entry, but
  // has no recorder, recognition model or permission. Older/full bridges
  // may omit this capability method.
  const readingAvailable=!!readingBridge&&
    (typeof readingBridge.available!=='function'||readingBridge.available()===true);
  let nativeReadEnabled=false,nativeReadTicket=0,nativeReadStatus='',readVerdict='',unclearReads=0;
  const assessedRead=()=>readingAvailable&&nativeReadEnabled&&!muted;
  function cancelNativeRead(){
    if(readingAvailable&&nativeReadTicket>0)readingBridge.cancel(nativeReadTicket);
    nativeReadTicket++;
    nativeReadStatus='';
  }
  function readingSettingsButton(){
    if(!readingBridge||scene!=='map-settings')return '';
    if(!readingAvailable)return '<button id="reading-settings" type="button" class="bubble map-settings-item">'+
      '<b>开启判音</b><small>暂未开放，300 字课程完成后再统一接入</small></button>';
    return '<button id="reading-settings" type="button" class="bubble map-settings-item" aria-pressed="'+nativeReadEnabled+'">'+
      '<b>跟读判音</b><small>'+(nativeReadEnabled?'已开启':'未开启')+'</small></button>';
  }
  window.wordHarborReading=(ticket,status)=>{
    if(ticket===0){
      const on=readingAvailable&&status==='enabled';
      if(nativeReadEnabled===on)return;
      nativeReadEnabled=on;
      if(scene==='read'&&!readSuccess&&!inBackground()){
        clear();stopAudio();stopReadTimer();readBusy=false;playReadPrompt();
      }else render();
      return;
    }
    if(!assessedRead()||ticket!==nativeReadTicket||scene!=='read'||readSuccess||inBackground())return;
    if(status==='armed'){
      if(nativeReadStatus!=='guard')return;
      nativeReadStatus='opening';readPrompt=false;readBusy=true;render();
      readingBridge.start(ticket);
      return;
    }
    const tookTurn=['opening','recording','thinking'].indexOf(nativeReadStatus)>=0;
    if(status==='match'){
      if(!tookTurn)return;
      cancelNativeRead();stopReadTimer();readBusy=false;completeRead('match');return;
    }
    if(status==='different'||status==='retry'){
      if(!tookTurn)return;
      stopReadTimer();readBusy=false;readPrompt=true;
      unclearReads=status==='retry'?unclearReads+1:0;
      if(unclearReads>=3){
        cancelNativeRead();nativeReadStatus='retry-paused';render();return;
      }
      nativeReadStatus=status;render();
      afterVoice('again',300,4500,()=>{
        if(ticket!==nativeReadTicket||scene!=='read'||!assessedRead()||inBackground())return;
        if(typeof readingBridge.retry!=='function'){playReadPrompt();return;}
        nativeReadTicket++;nativeReadStatus='guard';render();
        readingBridge.retry(ticket,nativeReadTicket);
      });
      return;
    }
    nativeReadStatus=status;
    readPrompt=status==='guard'||status==='demo';
    readBusy=status==='opening'||status==='recording'||status==='thinking';
    stopReadTimer();render();
    if(status==='recording')armReadRing(null);
  };
  const inBackground=()=>nativePaused||document.hidden;
  // Only a genuinely selectable Duo route may silently hold its one local guide.
  const duoMapVisible=()=>scene==='map'&&!inBackground()&&!muted&&!currentVoice&&typeof Audio==='function'&&duoOpen()&&
    (shell.querySelector('[data-lesson="64"]:not(:disabled)')||
     shell.querySelector('.map-walker[data-target="64"]')&&shell.querySelector('#start:not(:disabled)'));
  const duoWarm=DuoAudioPrewarm.create({
    eligible:duoMapVisible,makeMedia:url=>new Audio(url),now:()=>performance.now(),
    schedule:task=>{
      let live=true,idle=null,timer=null;
      function cancel(){
        if(!live)return;live=false;
        if(idle!==null)window.cancelIdleCallback(idle);
        if(timer!==null)clearTimeout(timer);
      }
      function dispatch(via){if(live){cancel();task(via);}}
      if(typeof window.requestIdleCallback==='function'&&typeof window.cancelIdleCallback==='function'){
        idle=window.requestIdleCallback(event=>dispatch(event.didTimeout?'idle-deadline':'idle'),{timeout:480});
      }
      timer=setTimeout(()=>dispatch('bounded-task'),300);
      return cancel;
    },
    cancel:job=>{if(job)job();}
  });
  const audioContext=()=>{try{if(!gfx)gfx=new (window.AudioContext||window.webkitAudioContext)();return gfx;}catch(err){return null;}};
  function settleVoice(run){
    if(!run||currentVoice!==run)return;
    currentVoice=null;
    shell.classList.remove('speaking');
    if(run.done)run.done();
  }
  function stopAudio(key){
    const run=currentVoice;
    if(run&&(!key||run.key===key)){run.audio.pause();settleVoice(run);}
  }
  function say(k,done,playing){
    if(inBackground())return;
    if(muted||!wordsSound.has(k)){if(done)done();return;}
    stopAudio();
    let a=voice.get(k);
    if(!a){
      const packed=resourceLessons.voice(k);
      if(packed===''){if(done)done();return;}
      a=new Audio(packed===null?'audio/'+k+'.mp3':packed);
      a.addEventListener('playing',()=>{
        const run=currentVoice;
        if(!run||run.audio!==a||a.paused)return;
        shell.classList.add('speaking');
        if(run.playing){const started=run.playing;run.playing=null;started(a);}
      });
      a.addEventListener('ended',()=>{
        if(currentVoice&&currentVoice.audio===a&&a.ended)settleVoice(currentVoice);
      });
      a.addEventListener('error',()=>{
        if(currentVoice&&currentVoice.audio===a)settleVoice(currentVoice);
      });
      voice.set(k,a);
    }
    if(a.readyState>0)a.currentTime=0;
    const run={audio:a,done,playing,key:k};
    currentVoice=run;
    try{
      const result=a.play();if(result&&result.catch)result.catch(()=>settleVoice(run));
    }catch(err){settleVoice(run);}
  }
  function jingle(good){
    if(muted||inBackground())return; const a=audioContext(); if(!a)return;
    const result=a.resume();if(result&&result.catch)result.catch(()=>{});
    const t=a.currentTime;
    (good?[523.25,659.25,783.99]:[290,244]).forEach((note,i)=>{
      const start=t+i*.09,osc=a.createOscillator(), gain=a.createGain();
      osc.type='sine';osc.frequency.value=note;osc.connect(gain);gain.connect(a.destination);
      gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.085,start+.02);
      gain.gain.exponentialRampToValueAtTime(.001,start+.17);scheduleNote(osc,gain,start,start+.19);
    });
  }
  const later=(fn,ms)=>{const timer=setTimeout(fn,ms);autoTimers.push(timer);return timer;};
  const clear=()=>{cancelStageTask();autoTimers.forEach(clearTimeout);autoTimers=[];stopNotes();stopReadTimer();if(handPlayer){handPlayer.destroy();handPlayer=null;}if(birdCleanup){birdCleanup();birdCleanup=null;}if(sunCleanup){sunCleanup();sunCleanup=null;}if(bigCleanup){bigCleanup();bigCleanup=null;}if(flowerCleanup){flowerCleanup();flowerCleanup=null;}if(qiCleanup){qiCleanup();qiCleanup=null;}if(oneCleanup){oneCleanup();oneCleanup=null;}if(skyCleanup){skyCleanup();skyCleanup=null;}if(bugCleanup){bugCleanup();bugCleanup=null;}if(twoCleanup){twoCleanup();twoCleanup=null;}if(threeCleanup){threeCleanup();threeCleanup=null;}if(oxCleanup){oxCleanup();oxCleanup=null;}if(fourCleanup){fourCleanup();fourCleanup=null;}if(horseCleanup){horseCleanup();horseCleanup=null;}if(footCleanup){footCleanup();footCleanup=null;}if(knifeCleanup){knifeCleanup();knifeCleanup=null;}if(fiveCleanup){fiveCleanup();fiveCleanup=null;}if(powerCleanup){powerCleanup();powerCleanup=null;}if(girlCleanup){girlCleanup();girlCleanup=null;}if(carCleanup){carCleanup();carCleanup=null;}if(toothCleanup){toothCleanup();toothCleanup=null;}if(sevenCleanup){sevenCleanup();sevenCleanup=null;}if(mouthCleanup){mouthCleanup();mouthCleanup=null;}if(sixCleanup){sixCleanup();sixCleanup=null;}if(woodCleanup){woodCleanup();woodCleanup=null;}if(eightCleanup){eightCleanup();eightCleanup=null;}if(tenCleanup){tenCleanup();tenCleanup=null;}if(shellCleanup){shellCleanup();shellCleanup=null;}if(bambooCleanup){bambooCleanup();bambooCleanup=null;}if(paintCleanup){paintCleanup();paintCleanup=null;}if(flyCleanup){flyCleanup();flyCleanup=null;}if(cloudCleanup){cloudCleanup();cloudCleanup=null;}if(mountainCleanup){mountainCleanup();mountainCleanup=null;}if(waterCleanup){waterCleanup();waterCleanup=null;}if(fireCleanup){fireCleanup();fireCleanup=null;}};
  function scheduleNote(osc,gain,start,end){
    function release(){
      osc.onended=null;
      osc.disconnect();
      gain.disconnect();
    }
    function cancel(){
      try{osc.stop();}catch(err){}
      // Disconnect immediately, including notes whose start is still queued.
      release();
    }
    osc.start(start);osc.stop(end);
    notes.add(cancel);
    osc.onended=()=>{notes.delete(cancel);release();};
  }
  function birdKnock(){
    if(muted||inBackground())return;
    const a=audioContext();if(!a)return;
    const pending=a.resume();if(pending&&pending.catch)pending.catch(()=>{});
    const t=a.currentTime,osc=a.createOscillator(),gain=a.createGain();
    osc.type='triangle';osc.frequency.setValueAtTime(530,t);osc.frequency.exponentialRampToValueAtTime(130,t+.105);
    gain.gain.setValueAtTime(.12,t);gain.gain.exponentialRampToValueAtTime(.001,t+.10);
    osc.connect(gain);gain.connect(a.destination);scheduleNote(osc,gain,t,t+.11);
  }
  function handBeat(i){
    if(muted||inBackground())return;
    const a=audioContext();if(!a||a.state!=='running')return;
    const tone=[48,55,60,55,50,57,62,57,53,60,65,60,55,62,67,62][i%16];
    const parts=i%2===0?[[tone,.15,'triangle'],[tone+12,.06,'sine']]:[[tone+12,.065,'sine']];
    parts.forEach(([pitch,level,wave])=>{
      const t=a.currentTime,osc=a.createOscillator(),gain=a.createGain();
      osc.type=wave;osc.frequency.value=440*Math.pow(2,(pitch-69)/12);
      osc.connect(gain);gain.connect(a.destination);
      gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(level,t+.021);
      gain.gain.exponentialRampToValueAtTime(.001,t+.22);scheduleNote(osc,gain,t,t+.24);
    });
  }
  function resetRecord(){
    clearTimeout(recordTimer);recordTimer=null;
    recordActive=-1;
    shell.classList.remove('ear-playing');
    const spinning=shell.querySelector('.ear-record.spinning');
    if(spinning)spinning.classList.remove('spinning');
  }
  function stopNotes(){
    notes.forEach(cancel=>cancel());
    notes.clear();
    resetRecord();
  }
  function playRecord(i){
    const a=audioContext();if(!a||muted||inBackground())return;
    const resumed=a.resume();if(resumed&&resumed.catch)resumed.catch(()=>{});
    const tunes=[[72,76,79,76,74,72],[67,69,72,74,72,69],[60,64,67,72,67,64],[72,69,65,67,62,60],
      [65,69,72,77,72,69],[60,67,60,65,69,72]];
    const t=a.currentTime;
    tunes[i].forEach((pitch,j)=>{
      const start=t+j*(i===3?.36:.23),osc=a.createOscillator(),gain=a.createGain();
      osc.type=['sine','triangle','triangle','sine','triangle','sine'][i];
      osc.frequency.value=440*Math.pow(2,(pitch-69)/12);
      osc.connect(gain);gain.connect(a.destination);
      gain.gain.setValueAtTime(.0001,start);gain.gain.linearRampToValueAtTime(.11,start+.045);
      gain.gain.exponentialRampToValueAtTime(.0001,start+(i===3?.52:.34));
      scheduleNote(osc,gain,start,start+.55);
    });
  }
  function afterVoice(k,min,max,next){
    function start(){
      if(inBackground()||replayStageVoice!==start)return;
      let timeOK=false,soundOK=false,limit=null,deadline=0;
      const startAt=performance.now();
      const epoch=()=>{
        if(stageTask!==epoch||inBackground()||!timeOK||!soundOK)return;
        cancelStageTask();clearTimeout(limit);next();
      };
      const armLimit=ms=>{
        clearTimeout(limit);
        deadline=performance.now()+ms;
        limit=later(()=>{
          if(stageTask!==epoch||inBackground())return;
          stopAudio();soundOK=true;epoch();
        },ms);
      };
      stageTask=epoch;
      later(()=>{timeOK=true;epoch();},min);
      armLimit(max);
      say(k,()=>{soundOK=true;epoch();},a=>{
        if(stageTask!==epoch||inBackground()||!Number.isFinite(a.duration))return;
        // A decoded local clip may outlast the no-start watchdog. Give its
        // remaining audio an end-event margin, still with a bounded stall exit.
        const now=performance.now();
        const headroom=Math.min(startAt+Math.max(max,14000)-now,
          Math.max(0,a.duration-a.currentTime)*1000+1250);
        if(now+headroom>deadline)armLimit(headroom);
      });
    }
    replayStageVoice=start;
    start();
  }
  function cancelStageTask(){stageTask=null;replayStageVoice=null;}
  function syncVoiceVisibility(){
    duoWarm.sync();
    if(test65Ui)test65Ui.sync();
    if(test70Ui)test70Ui.sync();
    if(pianVoice)pianVoice.sync();
    if(duoVoice)duoVoice.sync();
    if(daVoice)daVoice.sync();
    if(zhanUi)zhanUi.visibility();
    if(zuoUi)zuoUi.visibility();
    if(kaiUi)kaiUi.visibility();
    if(guanUi)guanUi.visibility();
    if(jiUi)jiUi.visibility();
    if(inBackground()){
      // Pausing is not completion. Disarm the old deadline and keep the
      // current cue to replay when both the app and the page are visible.
      stageTask=null;
      const interrupted=currentVoice;
      currentVoice=null;
      if(interrupted){interrupted.audio.pause();shell.classList.remove('speaking');}
      stopNotes();
      if(handPlayer)handPlayer.pause();
      if(scene==='read'&&assessedRead()&&!readSuccess){
        if(['paused','retry-paused','unavailable'].indexOf(nativeReadStatus)>=0)return;
        cancelStageTask();cancelNativeRead();stopReadTimer();readBusy=false;readPrompt=true;
        nativeReadStatus='suspended';render();return;
      }
      if(scene==='read'&&readBusy&&!readSuccess){
        stopReadTimer();
        readBusy=false;
        playReadPrompt();
      }
    }else if(scene==='read'&&assessedRead()&&!readSuccess&&nativeReadStatus==='suspended')playReadPrompt();
    else if(scene==='assessment'&&activeAssessment!==BaiLesson.assessment&&activeAssessment!==test65Data&&activeAssessment!==test70Data&&assessmentState.phase==='question')say(activeAssessment.questions[assessmentState.index].audio);
    else if(replayStageVoice&&!stageTask)replayStageVoice();
  }

  const speaker='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 19h9l12-9v28l-12-9H7z" fill="currentColor"/><path d="M34 17q7 7 0 14m5-20q13 12 0 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
  const mic='<svg class="mic-art" viewBox="0 0 96 124" aria-hidden="true"><path d="M30 72Q7 61 4 77q-3 16 30 18m30-23q23-11 27 5q4 15-29 18" fill="#f5fbf7" stroke="#cfe8f2" stroke-width="3"/><path d="M31 48h34l-7 59q-1 10-10 10t-10-10z" fill="#e9a34a" stroke="#ffe7ac" stroke-width="3"/><path d="M34 66h28" stroke="#9d73c0" stroke-width="8"/><path d="M24 45a24 24 0 0 1 48 0q0 15-24 15T24 45" fill="#f9c95c" stroke="#ffd886" stroke-width="3"/><path d="M28 48h40m-37-8h34m-30-8h26m-21-7h15" stroke="#e2a044" stroke-width="2" opacity=".65"/><circle cx="48" cy="85" r="4.5" fill="#fff0bb"/></svg>';
  function petals(){
    const colors=['#ffd464','#ff7c86','#89d9a2','#7dd1f1','#b58df3'];
    return `<div class="confetti" aria-hidden="true">${Array.from({length:30},(_,i)=>`<i style="--x:${(i*23)%100}%;--d:${i%10*.048}s;--a:${i*53}deg;--c:${colors[i%5]}"></i>`).join('')}</div>`;
  }
  function chrome(){
    if(scene==='intro')return '<header class="top"><button id="home" class="bubble icon" aria-label="回到地图">‹</button></header>';
    if(scene==='map')return `<header class="top"><span class="flag">字趣港湾</span><button id="map-settings-open" class="bubble map-settings-open" data-reading-enabled="${nativeReadEnabled}">设置</button>${window.WordHarborReading?'<a class="update-link" href="wordharbor://updates/check">检查更新</a>':''}<button id="mute" class="bubble icon" aria-label="${muted?'打开声音':'关闭声音'}">${muted?'静音':speaker}</button></header>`;
    return `<header class="top"><button id="home" class="bubble icon" aria-label="回到地图"><span aria-hidden="true">‹</span></button>
      <nav aria-label="闯关阶段">${names.map((n,i)=>`<button data-stage="${i}" class="tab tab${i} ${stages[i]===scene||i===4&&scene==='win'?'here':''}" aria-label="${stageLabel(lesson,i)}" ${i>highest?'disabled':''} ${stages[i]===scene?'aria-current="step"':''}>${n}</button>`).join('')}</nav>
      <button id="mute" class="bubble icon" aria-label="${muted?'打开声音':'关闭声音'}">${muted?'静音':speaker}</button></header>`;
  }
  function sceneTo(s,sound){
    if(s==='map'&&scene!=='map'){
      walkFrom=lesson.id;showTargetPage(scene==='pi-course'&&!zhiOpen()?PiLesson.id:mapRecommendation().id);
    }
    if(smallFrame){cancelAnimationFrame(smallFrame);smallFrame=0;smallLast=0;}
    cancelNativeRead(); clear(); stopAudio(); scene=s;
    const index=stages.indexOf(s);
    if(index>=0||s==='intro'){started=true;highest=Math.max(highest,index);persist();}
    if(headCleanup){headCleanup();headCleanup=null;}
    if(middleCleanup){middleCleanup();middleCleanup=null;}
    if(gongCleanup){gongCleanup();gongCleanup=null;}
    if(changCleanup){changCleanup();changCleanup=null;}
    if(nanCleanup){nanCleanup();nanCleanup=null;}
    if(yuCleanup){yuCleanup();yuCleanup=null;}
    if(s==='learn'){changState=ChangCargo.base();gongPaint=GongWall.base();umbrellaFlight=UmbrellaFlight.fresh();momRound=0;momOpened=null;momPointer=null;middleBake=MiddlePlay.fresh();headRace=HeadPlay.fresh();dadStage=DadData.initial();nineRot=NineTrack.initial();moonRoute=MoonRoute.initial();grainState=GrainField.initial();smallState=SmallRun.initial();smallLast=0;soilState=SoilWorksite.initial();soilBusy=false;soilEffect='';soilNotice='';shLearnStep=0;shLearnBusy=false;shLearnTip='';geOutfit=GeWardrobe.fresh();personWalk=PersonWalk.fresh();personEvent='';personBusy=false;fieldStep=0;fieldBusy=false;stoneLoads=0;stoneBusy=false;rainState=RainCatch.fresh();windLevel=0;story=0;catching=false;caughtAll=false;posterOpen=false;recordActive=-1;heard=[];vineRunner=0;vineStep=0;vineBusy=false;vineFound=false;}
    if(s==='know'){yuKnow=0;yuBusy=false;nanKnow=0;nanBusy=false;changKnow=0;changBusy=false;gongKnow=0;gongBusy=false;umbrellaKnown=0;umbrellaBusy=false;momKnown=0;momBusy=false;middleKnown=0;middleBusy=false;headKnown=0;headBusy=false;dadKnown=0;dadBusy=false;nineKnown=0;nineBusy=false;moonKnown=0;moonBusy=false;grainStep=0;grainBusy=false;smallKnowStep=0;smallKnowBusy=false;soilKnowStep=0;soilKnowBusy=false;shKnowStep=0;shKnowBusy=false;geKnowStep=0;geKnowBusy=false;personKnowStep=0;personKnowBusy=false;fieldKnowStep=0;fieldKnowBusy=false;stoneKnowStep=0;stoneKnowBusy=false;rainKnowPhase=0;rainKnowBusy=false;windKnowPhase=0;windKnowBusy=false;fireKnowPhase=0;fireKnowBusy=false;waterKnowPhase=0;waterKnowBusy=false;waterRockTaps=0;mountainKnowPhase=0;mountainKnowBusy=false;cloudKnowPhase=0;cloudKnowBusy=false;flyKnowPhase=0;flyKnowBusy=false;paintKnowPhase=0;paintKnowBusy=false;bambooKnowPhase=0;bambooKnowBusy=false;shellKnowPhase=0;shellKnowBusy=false;tenKnowPhase=0;tenKnowBusy=false;eightKnowPhase=0;eightKnowBusy=false;woodKnowPhase=0;woodKnowBusy=false;sixKnowPhase=0;sixKnowBusy=false;mouthKnowPhase=0;mouthKnowBusy=false;flash=0;shown=0;squirrelStarted=false;sunKnowPhase=0;sunKnowBusy=false;qiKnowPhase=0;qiKnowBusy=false;oneKnowPhase=0;oneKnowBusy=false;skyKnowPhase=0;skyKnowBusy=false;bugKnowPhase=0;bugKnowBusy=false;twoKnowPhase=0;twoKnowBusy=false;threeKnowPhase=0;threeKnowBusy=false;oxKnowPhase=0;oxKnowBusy=false;fourKnowPhase=0;fourKnowBusy=false;horseKnowPhase=0;horseKnowBusy=false;footKnowPhase=0;footKnowBusy=false;knifeKnowPhase=0;knifeKnowBusy=false;fiveKnowPhase=0;fiveKnowBusy=false;powerKnowPhase=0;powerKnowBusy=false;girlKnowPhase=0;girlKnowBusy=false;carKnowPhase=0;carKnowBusy=false;toothKnowPhase=0;toothKnowBusy=false;sevenKnowPhase=0;sevenKnowBusy=false;}
    if(s==='read'){girlRepeatOffer=false;readVerdict='';read=0;unclearReads=0;readBusy=false;readSuccess=false;readPrompt=true;bugBlue=false;girlRetry=false;}
    if(s==='quiz'){if(isYu())yuTrain=YuTrain.initial();round=0;correct=false;departing=false;bugMisses.clear();}
    if(s==='write')stroke=0;
    render();
    if(isBai()&&(s==='know'||s==='quiz'||s==='win'))return;
    if(s==='intro')afterVoice(lesson.sound,1750,7000,()=>sceneTo('learn',null));
    else if(s==='read')afterVoice(isNan()?'nan-maze':'read',0,5500,playReadPrompt);
    else if(isYu()&&s==='know')say(lesson.recognize);
    else if(isYu()&&s==='quiz')afterVoice(lesson.trainPrompt,0,5000,()=>say(quiz[0].sound));
    else if(sound)say(sound);
    else if(s==='learn')say(lesson.guide);
    else if(s==='know'&&lesson.packPicture)say(lesson.sound);
    else if(s==='quiz'&&lesson.packPicture)say(quiz[0].sound);
    else if(s==='know'&&isQi())say('qi');
    else if(s==='know'&&isSky()){
      skyKnowBusy=true;render();
      afterVoice('tian',1300,7400,()=>{skyKnowPhase=1;skyKnowBusy=false;render();});
    }
    else if(s==='know'&&(isNan()||isChang())){}
    else if(s==='know'&&isGong())say('gong-gong');
    else if(s==='know'&&!isUmbrella()&&!isMom()&&!isMiddle()&&!isHead()&&!isDad()&&!isNine()&&!isMoon()&&!isGrain()&&!isSmall()&&!isSoil()&&!isShang()&&!isGe()&&!isPerson()&&!isField()&&!isStone()&&!isRain()&&!isWind()&&!isFire()&&!isWater()&&!isMountain()&&!isDown()&&!isSun()&&!isOne()&&!isBug()&&!isTwo()&&!isThree()&&!isOx()&&!isFour()&&!isHorse()&&!isFoot()&&!isKnife()&&!isFive()&&!isPower()&&!isGirl()&&!isCar()&&!isTooth()&&!isSeven()&&!usesEarlyTrain()&&!isWood()&&!isEight()&&!isTen()&&!isShell()&&!isBamboo()&&!isPaint()&&!isFly())runKnow(0);
    else if(s==='quiz'&&(isNan()||isChang()||isGong()||isUmbrella()||isMom()||isMiddle()||isHead()||isDad()||isNine()||isMoon()||isGrain()||isSmall()||isSoil()||isShang()||isGe()||isPerson()||isField()||isStone()||isRain()||isWind()||isFire()||isWater()||isMountain()||usesRobot()||usesJuice()||isBird()||isBig()||isOx()||isFour()||isHorse()||isFoot()||isKnife()||isFive()||isPower()||isGirl()||isCar()||isTooth()||isSeven()||usesEarlyTrain()||isWood()||isEight()||isTen()||isShell()||isBamboo()||isPaint()||isFly()))say(quiz[0].sound);
  }
  function mapRecommendation(){
    const next=nextMapLesson();
    // A replay fallback is not the first unfinished lesson. A newly added
    // assessment may still follow every lesson the learner already finished.
    const nextRank=readProgress(next.id).done?mapRoute.length:mapRoute.indexOf(next.id);
    const due=routeAssessments.find(test=>mapRoute.indexOf(test.id)<nextRank&&
      (test!==test65Data||test65Open())&&(test!==test70Data||test70Open())&&lessonIds.slice(0,lessonIds.indexOf(test.after)+1).every(id=>readProgress(id).done)&&!assessmentCleared(test.id));
    if(due)return due;
    return (jiAvailable?jiOpen():guanAvailable?guanOpen():kaiAvailable?kaiOpen():zuoAvailable?zuoOpen():zhanAvailable?zhanOpen():daAvailable?daOpen():duoAvailable?duoOpen():pianOpen())&&
      lessonIds.every(id=>readProgress(id).done)?nextPreview:next;
  }
  const progressEntries=mapRoute.filter(id=>mapTests.has(id)||lessonIds.includes(id));
  const genuinelyDone=id=>mapTests.has(id)?!!assessmentProgress(id):readPlayedProgress(id).done;
  function shownProgressEntries(){
    // Prior real progress and undoable marks remain visible if a prerequisite is undone.
    return progressEntries.filter(id=>!gatedProgress(id)||mapPrerequisites(id)||manualMarks.has(id)||genuinelyDone(id));
  }
  function manualProgressChoices(){
    return shownProgressEntries().filter(id=>gatedProgress(id)
      ?manualMarks.has(id)||mapPrerequisites(id)&&!genuinelyDone(id)
      :!genuinelyDone(id));
  }
  function manualTileId(button){
    if(button.dataset.mapProgressAssessment!==undefined)return button.dataset.mapProgressAssessment;
    if(button.dataset.mapProgressLesson!==undefined)return Number(button.dataset.mapProgressLesson);
    return null;
  }
  function manualCounts(){
    const ids=manualProgressChoices().filter(id=>manualSelection.has(id));
    const undo=ids.filter(id=>manualMarks.has(id)).length;
    return {mark:ids.length-undo,undo};
  }
  function updateManualActions(){
    const n=manualCounts();
    const mark=by('map-progress-mark'), undo=by('map-progress-undo'), clear=by('map-progress-clear');
    if(!mark||!undo||!clear)return;
    mark.disabled=!n.mark;
    undo.disabled=!n.undo;
    clear.disabled=!n.mark&&!n.undo;
    mark.textContent='标为已学'+(n.mark?'（'+n.mark+'）':'');
    undo.textContent='撤销手动标记'+(n.undo?'（'+n.undo+'）':'');
  }
  function mapProgressScreen(){
    const n=manualCounts();
    const cells=shownProgressEntries().map(id=>{
      const test=mapTests.get(id),earned=genuinelyDone(id),manual=!earned&&manualMarks.has(id);
      const armedManual=gatedProgress(id)&&manualMarks.has(id);
      const status=armedManual&&earned?(test?'已测':'已通关')+' · 可撤手动标记':
        test?(earned?'已测':manual?'手动已完成':'未测'):(earned?'已通关':manual?'手动已学':'未学');
      const han=test?test.han:lessons[id].han;
      const attr=test?'data-map-progress-assessment':'data-map-progress-lesson';
      return `<button type="button" class="map-progress-tile${test?' assessment':''}${earned?' earned':manual?' manual':''}" ${attr}="${id}" aria-pressed="${manualSelection.has(id)}" aria-label="${han}，${status}" ${earned&&!armedManual?'disabled':''}><b>${han}</b><small>${status}</small></button>`;
    }).join('');
    return `<main class="map-progress-panel" aria-labelledby="map-progress-title">
      <header class="map-progress-heading"><button id="map-progress-back" type="button" class="bubble">返回设置</button><h1 id="map-progress-title">地图进度管理</h1></header>
      <p class="map-progress-help">可手动标记课程字和摸底测验，或撤销标记。标记测验不生成成绩，之后仍可参加测验。</p>
      <div class="map-progress-grid" id="map-progress-grid" role="group" aria-label="已上线的字和摸底测验">${cells}</div>
      <p id="map-progress-notice" class="map-progress-notice" role="status">${manualNotice||'只能撤销手动标记，不会清除真实通关记录或测验成绩。'}</p>
      <footer class="map-progress-actions">
        <button id="map-progress-select-all" type="button" class="bubble" ${manualProgressChoices().some(id=>!manualMarks.has(id))?'':'disabled'}>选全部未学</button>
        <button id="map-progress-clear" type="button" class="bubble" ${n.mark||n.undo?'':'disabled'}>清空选择</button>
        <button id="map-progress-mark" type="button" class="bubble" ${n.mark?'':'disabled'}>标为已学${n.mark?'（'+n.mark+'）':''}</button>
        <button id="map-progress-undo" type="button" class="bubble" ${n.undo?'':'disabled'}>撤销手动标记${n.undo?'（'+n.undo+'）':''}</button>
      </footer></main>`;
  }
  function closeMapProgress(){
    manualSelection.clear();manualNotice='';showMapSettings('map-progress-settings');
  }
  function showMapSettings(focus){
    scene='map-settings';render();
    focusControl(focus||'map-settings-back');
  }
  function focusControl(id){
    const control=by(id);
    if(control&&control.focus)control.focus();
  }
  function closeMapSettings(){
    scene='map';render();focusControl('map-settings-open');
  }
  function mapSettingsScreen(){
    return `<main class="map-settings-panel" aria-labelledby="map-settings-title">
      <header class="map-progress-heading"><button id="map-settings-back" type="button" class="bubble">返回地图</button><h1 id="map-settings-title">设置</h1></header>
      <div class="map-settings-items">${readingSettingsButton()}
        <button id="map-progress-settings" type="button" class="bubble map-settings-item"><b>地图进度管理</b><small>手动标记课程字和摸底测验</small></button>
      </div></main>`;
  }
  function handleMapProgress(button){
    if(button.id==='map-progress-back'){closeMapProgress();return;}
    const grid=by('map-progress-grid');
    const id=manualTileId(button);
    if(id!==null){
      if(!manualProgressChoices().includes(id))return;
      if(manualSelection.has(id))manualSelection.delete(id);else manualSelection.add(id);
      button.setAttribute('aria-pressed',String(manualSelection.has(id)));
      updateManualActions();return;
    }
    if(button.id==='map-progress-select-all'||button.id==='map-progress-clear'){
      manualSelection.clear();
      if(button.id==='map-progress-select-all')manualProgressChoices().forEach(id=>{
        if(!manualMarks.has(id))manualSelection.add(id);
      });
      if(grid)grid.querySelectorAll('.map-progress-tile').forEach(tile=>
        tile.setAttribute('aria-pressed',String(manualSelection.has(manualTileId(tile)))));
      updateManualActions();return;
    }
    const undo=button.id==='map-progress-undo';
    if(!undo&&button.id!=='map-progress-mark')return;
    const change=manualProgressChoices().filter(id=>manualSelection.has(id)&&manualMarks.has(id)===undo);
    if(!change.length)return;
    const next=new Set(manualMarks);
    change.forEach(id=>{if(undo)next.delete(id);else next.add(id);});
    try{
      localStorage.setItem(manualProgressKey,JSON.stringify(Array.from(next).sort((a,b)=>{
        const rank=id=>typeof id==='number'?id*2:Number(id.slice(5))*2+1;
        return rank(a)-rank(b);
      })));
    }catch(error){
      const status=by('map-progress-notice');
      if(status)status.textContent='没能保存标记，请重试。地图进度未改变。';
      return;
    }
    manualMarks=next;
    change.forEach(id=>manualSelection.delete(id));
    manualNotice=(undo?'已撤销 ':'已标为已学：')+change.length+' 项。';
    const scroll=grid?grid.scrollTop:0;
    render();
    const replacement=by('map-progress-grid');
    if(replacement)replacement.scrollTop=scroll;
    focusControl('map-progress-back');
  }
  function map(){
    const mapOffset=mapPages[mapPage];
    const total=lessonIds.filter(id=>readProgress(id).done).length, next=mapRecommendation();
    const isTest=mapTests.has(next.id);
    const progress=readProgress(next.id);
    const lockedNext=next===nextPreview;
    const label=lockedNext?'「'+next.han+'」尚未开放':isTest?'开始「'+next.han+'」':total===lessonIds.length?'再玩一次':next.id===14?(progress.started?'继续学习':'出发认字'):'继续学「'+next.han+'」';
    const activity=lockedNext?'下一站是「'+next.han+'」，课程尚未开放。':isTest?'下一站：'+next.activity:total===lessonIds.length?'选一个学过的字，再练一次。':
      entryScene(next,progress)===stages[progress.high]&&progress.high>0?
        '继续「'+next.han+'」：'+stageLabel(next,progress.high):'下一关：'+next.activity;
    return `<section class="mapcard"><span class="kicker">启蒙识字 · 已完成 ${total} / ${lessonIds.length}</span><h1>字趣港湾</h1>
      <p id="map-activity">${activity}</p>
      <div class="notches"><span>学</span><span>认</span><span>读</span><span>练</span><span>写</span></div></section>
      <button id="start" class="pill map-resume" ${lockedNext?'disabled':''}>${label}</button>
      <div class="map-pager"><button class="bubble" data-map-move="-1" aria-label="看前面的汉字" ${mapOffset===0?'disabled':''}>‹</button><span>${mapOffset+1}–${Math.min(mapRoute.length,mapOffset+7)}</span><button class="bubble" data-map-move="1" aria-label="看后面的汉字" ${mapPage===mapPages.length-1?'disabled':''}>›</button></div>
      <div class="maptrack">${mapRoute.slice(mapOffset,mapOffset+7).map((id,i)=>{
        const test=mapTests.get(id);
        if(test){
          const result=assessmentProgress(id);
          const done=assessmentCleared(id);
          const isTest65=test===test65Data,isTest70=test===test70Data,scopedTest=isTest65||isTest70;
          const blocked=isTest70?!test70Open():isTest65?!test65Open():id==='test-60'&&!readProgress(60).done;
          const desc=blocked&&scopedTest?'完成「'+(isTest70?'鸡':'打')+'」后解锁':result?
            (scopedTest?'最佳 ':'已测 ')+Math.round(100*result.best/test.questions.length)+'%':done?'手动已完成':'听音选字';
          const gemState=scopedTest?(blocked?'locked':result?'test65-recorded':done?'manually-marked':'fresh'):(done?'passed':'fresh');
          return '<i class="maptrack-'+i+'" data-node="'+id+'"><button class="map-gem assessment-gem '+
            gemState+(id===next.id?' map-target':'')+'" '+(blocked?'disabled ':'')+'data-assessment="'+id+'" aria-label="打开'+test.han+
            '摸底测验" aria-describedby="map-status-'+id+'">'+test.han+'<small class="map-state" id="map-status-'+id+'">'+desc+'</small></button></i>';
        }
        const playable=scopedLocked(id)?null:lessons[id], han=lessons[id]?lessons[id].han:(id===nextPreview.id?nextPreview.han:jiAvailable&&id===diPreview.id?diPreview.han:Curriculum[id-1]), p=readProgress(id);
        const state=!playable?'locked':p.done?'passed':p.started?'started':'fresh';
        const prereq=id===PiLesson.id?'完成「鱼」「白」和「测60」后解锁':id===zhiLesson.id?'完成「皮」后解锁':id===pianLesson.id&&pianAvailable?'完成「只」后解锁':id===duoLesson.id&&duoAvailable?'完成「片」后解锁':id===daLesson.id&&daAvailable?'完成「多」后解锁':id===zhanLesson.id&&zhanAvailable?'完成「打」和「测65」后解锁':id===zuoLesson.id&&zuoAvailable?'完成「站」后解锁':id===kaiLesson.id&&kaiAvailable?'完成「坐」后解锁':id===guanLesson.id&&guanAvailable?'完成「开」后解锁':id===jiLesson.id&&jiAvailable?'完成「关」后解锁':'';
        const stateName=!playable?(prereq?'待解锁':'未开放'):p.manual?'手动已学':p.done?'✓ 已学':p.started?'学习中':'未学';
        const chip='<small class="map-state '+state+'" id="map-status-'+id+'">'+stateName+'</small>';
        return '<i class="maptrack-'+i+'" data-node="'+id+'">'+(playable?
          '<button data-lesson="'+id+'" '+(id===14?'id="lesson-marker" ':'')+'class="map-gem '+state+(id===next.id?' map-target':'')+'" aria-label="打开'+han+'字关卡" aria-describedby="map-status-'+id+'">'+han+chip+'</button>':
          '<span title="'+(prereq||(han?'尚未开放':'暂无源视频'))+'" aria-label="'+(prereq?han+'：'+prereq:(han||'缺集'))+'">'+(han||'…')+chip+'</span>')+'</i>';
      }).join('')}</div>
      <div class="maptoys">${Art.mascot('alpaca','mapmoss')}${Art.mascot('swing','mapbead')}</div>
      <div class="map-walker" aria-hidden="true" data-target="${next.id}">${Art.mascot('dog','route-dog')}</div>
      <div class="islandStep"><span>${next.han}</span><small>${next.activity}</small></div>`;
  }
  function openRouteItem(id){
    if(jiAvailable&&(String(id)===test70Preview.id&&!test70Open()||String(id)===String(diPreview.id)))return;
    if(id==='test-60'&&!readProgress(60).done||id===test65Preview.id&&!test65Open())return;
    if(id===PiLesson.id||id===String(PiLesson.id)){
      if(!piOpen())return;
      clear();stopAudio();cancelNativeRead();activate(PiLesson.data);
      scene='pi-course';render();return;
    }
    if(id===zhiLesson.id||id===String(zhiLesson.id)){
      if(!zhiOpen())return;
      clear();stopAudio();cancelNativeRead();activate(zhiLesson);
      scene='zhi-course';render();return;
    }
    if(pianAvailable&&(id===pianLesson.id||id===String(pianLesson.id))){
      if(!pianOpen())return;
      clear();stopAudio();cancelNativeRead();activate(pianLesson);
      scene='pian-course';render();return;
    }
    if(duoAvailable&&(id===duoLesson.id||id===String(duoLesson.id))){
      if(!duoOpen())return;
      const entryAt=performance.now(), warmTrace=duoWarm.snapshot();
      let prepared=duoWarm.take(); // Transfer before render changes the map owner.
      if(!prepared&&!muted&&!inBackground()&&typeof Audio==='function')prepared=duoWarm.prepareEntry();
      clear();stopAudio();cancelNativeRead();activate(duoLesson);
      scene='duo-course';render({prepared,warmTrace,entryAt});return;
    }
    if(daAvailable&&(id===daLesson.id||id===String(daLesson.id))){
      if(!daOpen())return;
      clear();stopAudio();cancelNativeRead();activate(daLesson);
      scene='da-course';render();return;
    }
    if(zhanAvailable&&String(id)===String(zhanLesson.id)){
      if(!zhanOpen())return;
      clear();stopAudio();cancelNativeRead();activate(zhanLesson);
      scene='zhan-course';render();return;
    }
    if(zuoAvailable&&String(id)===String(zuoLesson.id)){
      if(!zuoOpen())return;
      clear();stopAudio();cancelNativeRead();activate(zuoLesson);
      scene='zuo-course';render();return;
    }
    if(kaiAvailable&&String(id)===String(kaiLesson.id)){
      if(!kaiOpen())return;
      clear();stopAudio();cancelNativeRead();activate(kaiLesson);
      scene='kai-course';render();return;
    }
    if(guanAvailable&&String(id)===String(guanLesson.id)){
      if(!guanOpen())return;
      clear();stopAudio();cancelNativeRead();activate(guanLesson);
      scene='guan-course';render();return;
    }
    if(jiAvailable&&String(id)===String(jiLesson.id)){
      if(!jiOpen())return;
      clear();stopAudio();cancelNativeRead();activate(jiLesson);
      scene='ji-course';render();return;
    }
    if(mapTests.has(id)){startAssessment(mapTests.get(id));return;}
    if(lessons[id])openLesson(lessons[id]);
  }
  function startAssessment(test){
    if(test===test65Data&&!test65Open()||test===test70Data&&!test70Open())return;
    clear();stopAudio();cancelNativeRead();
    scene='assessment';activeAssessment=test;
    assessmentState=MapAssessment.initial();assessmentSelection='';
    assessmentCertificate=false;earnedAssessmentStar=false;
    render();if(test!==BaiLesson.assessment&&test!==test65Data&&test!==test70Data)say(test.questions[0].audio);
  }
  function leaveAssessment(returnTo){
    const id=returnTo||activeAssessment.id;
    clear();stopAudio();
    activeAssessment=null;assessmentState=null;assessmentCertificate=false;
    scene='map';showTargetPage(id);walkFrom=id;render();
  }
  function submitAssessment(selection){
    const was=assessmentState;
    const updated=MapAssessment.answer(activeAssessment,was,selection);
    if(was===updated)return;
    stopAudio();
    assessmentState=updated;assessmentSelection=selection;
    const matched=updated.answers[updated.index];
    jingle(matched);render();
    later(()=>{
      if(scene!=='assessment'||assessmentState!==updated)return;
      assessmentState=MapAssessment.next(activeAssessment,updated);assessmentSelection='';
      if(assessmentState.phase==='results'){
        const id=activeAssessment.id, total=activeAssessment.questions.length;
        const previous=assessmentProgress(id);
        const result=MapAssessment.record(previous,assessmentState,total);
        earnedAssessmentStar=result.last===total&&(!previous||previous.best<total);
        save(assessmentKey(id),result);
      }
      render();
      if(assessmentState.phase==='question')say(activeAssessment.questions[assessmentState.index].audio);
    },matched?1280:1350);
  }
  function assessmentScreen(){
    const test=activeAssessment, state=assessmentState, q=test.questions[state.index], total=test.questions.length;
    const hasFeedback=state.phase==='feedback', matched=hasFeedback&&state.answers[state.index];
    const library=test.theme==='library', capsule=test.theme==='capsule',
      truck=test.theme==='truck', lantern=test.theme==='lantern', gondola=test.theme==='gondola';
    const pad=n=>('0'+n).slice(-2);
    const count=state.phase==='results'?total:state.index+1;
    const controls=`<header class="top"><button class="bubble icon" id="home" aria-label="回到地图">‹</button></header>
      <div class="assessment-bar"><output aria-label="题目进度" class="assessment-count">${pad(count)}/${pad(total)}</output>
      <button id="mute" class="bubble icon" aria-label="${muted?'打开声音':'关闭声音'}">${muted?'静音':speaker}</button></div>`;
    const quiz=`<p class="assessment-hint" role="status">${hasFeedback?(matched?(library?'选对啦！':capsule?'选对啦，扭蛋出来了！':truck?'选对啦，车窗亮了！':lantern?'选对啦，小路亮了！':gondola?'选对啦，小乘客上车了！':'选对啦，接果汁！'):'这一题是「'+q.answer+'」'):(truck||lantern||gondola)?test.activity:'听声音，点正确的字'}</p>
      <button class="assessment-cue" data-assessment-cue aria-label="再听一遍" ${hasFeedback?'disabled':''}>${speaker}</button>
      <div class="assessment-tiles" aria-label="选字">${q.tiles.map(tile=>{
        const feedback=!hasFeedback?'':tile===q.answer?' right':tile===assessmentSelection?' wrong':'';
        const hidden=library&&matched&&tile!==q.answer;
        return `<button class="assessment-tile${feedback}${hidden?' assessment-tile-hidden':''}" data-assessment-choice="${tile}" ${hasFeedback?'disabled':''}${hidden?' aria-hidden="true"':''}>${tile}${library&&matched&&tile===q.answer?'<span class="al-check" aria-label="正确">✓</span>':''}</button>`;
      }).join('')}</div>`;
    const score=MapAssessment.correct(state);
    const panel=assessmentCertificate?
      `<section class="assessment-result assessment-certificate" aria-label="识字小达人证书"><h1>识字小达人</h1>
        <p>你完成了「${test.han}」！</p><button class="pill" data-assessment-next>继续学习</button>
        ${Art.mascot('dog','route-dog')}</section>`:
      `<section class="assessment-result" aria-label="测验成绩"><h1>测验结果</h1>
        <p>正确率：${Math.round(100*score/total)}%${earnedAssessmentStar?' · 获得 ★1':''}</p>
        <ol>${test.questions.map((item,i)=>`<li class="${state.answers[i]?'':'missed'}"><span>${item.answer}</span>
          <small aria-label="${state.answers[i]?'正确':'答错'}">${state.answers[i]?'✓':'×'}</small></li>`).join('')}</ol>
        <button class="pill" data-assessment-next>继续学习</button>
        <button class="assessment-retry" data-assessment-retry>再测一次</button>${Art.mascot('dog','route-dog')}</section>`;
    const style=test.theme==='juice'?` style="--a-tint:${q.tint};--a-juice:${q.juice}"`:'';
    return `<section class="assessment-level assessment-${test.theme}${matched?(library?' assessment-library-match':capsule?' assessment-capsule-match':truck||lantern?' assessment-light-match':gondola?' assessment-gondola-match':' assessment-pour'):''}${state.phase==='results'?' assessment-ended':''}"${style}${q.panel?' data-panel-palette="'+q.panel+'"':''}>
      ${MapAssessment.artFor(test.theme,score,matched?score-1:-1,test.truckRow||q.prize,total-score+(matched?1:0))}${controls}${test.adapted?'<small class="assessment-adapted">补编测验</small>':''}${state.phase==='results'?
      '<div class="assessment-scrim">'+(score===total?petals():'')+panel+'</div>':quiz}</section>`;
  }
  function placeMapWalker(){
    const avatar=shell.querySelector('.map-walker');
    const target=shell.querySelector('[data-node="'+avatar.dataset.target+'"] .map-gem')||
      (avatar.dataset.target===String(nextPreview.id)?shell.querySelector('[data-node="'+nextPreview.id+'"] > span'):null);
    const previous=walkFrom===null?null:shell.querySelector('[data-node="'+walkFrom+'"]');
    walkFrom=null;
    if(!target){avatar.hidden=true;return;}
    const box=shell.getBoundingClientRect();
    const node=target.parentNode.getBoundingClientRect();
    const x=node.left+node.width*.485-box.left, y=node.top+node.height*.30-box.top;
    avatar.style.left=100*x/box.width+'%';avatar.style.top=100*y/box.height+'%';
    const prev=previous?previous.getBoundingClientRect():null;
    const fromX=prev&&previous!==target.parentNode?prev.left+prev.width*.485-box.left:x-box.width*.082;
    const fromY=prev&&previous!==target.parentNode?prev.top+prev.height*.30-box.top:y+box.height*.035;
    avatar.style.setProperty('--walk-x',fromX-x+'px');
    avatar.style.setProperty('--walk-y',fromY-y+'px');
    avatar.classList.add('map-walk');
  }
  function earIntro(){
    return '<div class="ear-intro-board" aria-label="耳字字形"><svg viewBox="40 10 270 282" aria-hidden="true"><path d="M175 16V283M49 152H299" fill="none" stroke="#b8d4d1" stroke-width="2" stroke-dasharray="5 7"/>'+
      strokes.map(p=>'<path fill="none" stroke="#4e4e59" stroke-width="17" stroke-linecap="round" d="'+path(p)+'"/>').join('')+
      '</svg></div>'+Art.mascot('dog','ear-intro-dog')+EarArt.introCar();
  }
  function earLearn(){
    return EarArt.person('dancer')+EarArt.bird('#5ec7c4','street-bird left')+EarArt.bird('#ffd04e','street-bird right')+
      '<span class="ear-music-notes" aria-hidden="true">♪ ♫ ♪</span><div class="ear-records" aria-label="唱片转盘">'+
      EarArt.disks.map((d,i)=>'<button class="ear-record '+(!heard.length&&i===0?'record-hint ':'')+(i===recordActive?'spinning':'')+'" data-record="'+i+'" aria-label="播放'+d[0]+'唱片">'+EarArt.record(i)+'</button>').join('')+
      '</div><p id="ear-guide" class="ear-guide" role="status">'+(heard.length?'再听一张唱片，或点箭头继续。':'点右边任意一张唱片，听听是什么声音。')+'</p><button class="ear-next" data-ear-next aria-label="进入认字" '+(heard.length?'':'disabled')+'>›</button>';
  }
  function chooseRecord(i){
    clear();stopAudio();recordActive=i;if(heard.indexOf(i)<0)heard.push(i);render();playRecord(i);
    recordTimer=setTimeout(resetRecord,i===3?2550:1950);
  }
  function downLearn(){
    const img=DownArt.hills();
    const pos=(x,y)=>'left:'+(x/10)+'%;top:'+(y/5)+'%';
    const n=Math.min(vineRunner,1), spot=vinePlaces[vineRunner===2?5:vineStep];
    const runner=(i,x,y,moving)=>'<div class="down-runner '+(moving?'moving':'landed')+'" style="'+pos(x,y)+'">'+
      DownArt.frame(DownArt.at(50,36,1.1,DownArt.bug(i===1)),'down-bug-icon').replace('0 0 1000 500','0 0 100 75')+'</div>';
    return img+'<div id="down-path" class="down-path" aria-label="沿藤蔓帮两只小虫下来">'+
      (vineRunner<2?[1,2,3,4].filter(i=>i>vineStep).map(i=>{
        const p=vinePlaces[i];
        return '<button data-vine-food="'+i+'" class="down-treat '+(i===vineStep+1?'target':'')+'" style="'+pos(p[0],p[1])+
          '" aria-label="'+(i===vineStep+1?'前往下一块点心':'沿途的点心')+'" '+(vineBusy?'disabled':'')+'>'+
          DownArt.frame(DownArt.at(32,32,1.35,DownArt.treat(vineFood[n][i-1])),'down-treat-icon').replace('0 0 1000 500','0 0 64 64')+'</button>';
      }).join(''):'')+
      (vineRunner>=1?runner(0,640,443,false):'')+(vineRunner===2?runner(1,590,451,false):runner(n,spot[0],spot[1],vineBusy))+
      (vineStep===0&&vineRunner<2?'<span class="down-glove" aria-hidden="true">☞</span>':'')+
      (vineStep===4&&!vineBusy&&vineRunner<2?'<button class="down-drop" data-vine-food="5" aria-label="沿藤蔓滑到底">↓</button>':'')+'</div>'+
      '<button class="ear-next down-next" data-down-next aria-label="进入认字" '+(vineFound?'':'hidden')+'>›</button>';
  }
  function advanceVine(target){
    if(!isDown()||scene!=='learn'||vineBusy||vineRunner===2||target!==vineStep+1)return;
    const actor=shell.querySelector('.down-runner.moving')||shell.querySelector('.down-runner:last-of-type');
    vineBusy=true;vineFound=true;vineStep++;
    shell.querySelectorAll('[data-vine-food]').forEach(b=>{b.disabled=true;});
    // Leave the moving actor mounted across its transition; redraw at the end.
    const spot=vinePlaces[vineStep];
    if(actor){actor.classList.add('moving');actor.style.left=(spot[0]/10)+'%';actor.style.top=(spot[1]/5)+'%';}
    const crumb=shell.querySelector('[data-vine-food="'+vineStep+'"]');
    if(crumb)crumb.classList.add('eaten');
    const next=shell.querySelector('[data-down-next]');
    if(next)next.hidden=false;
    jingle(true);
    later(()=>{
      vineBusy=false;
      if(vineStep===5){vineRunner++;vineStep=0;}
      render();
      if(vineRunner===2)later(()=>sceneTo('know'),1750);
    },460);
  }
  function attachVine(){
    const board=by('down-path');if(!board)return;
    let from=null;
    const begin=(e)=>{from=[e.clientX,e.clientY];};
    const end=(e,target,isTouch)=>{
      if(!from)return;
      const dx=e.clientX-from[0],dy=e.clientY-from[1];from=null;
      if((vineStep<2&&dx>25||vineStep>=2&&dy>25)&&!vineBusy){advanceVine(vineStep+1);return;}
      // After a swipe some WebViews suppress the next synthesized click.
      // Consume clean touch releases here; keyboard and mouse use click.
      if(isTouch&&Math.abs(dx)<15&&Math.abs(dy)<15){
        const food=target.closest('[data-vine-food]');
        if(food&&!food.disabled)advanceVine(Number(food.dataset.vineFood));
      }
    };
    const cancel=()=>{from=null;};
    if(window.PointerEvent){
      board.addEventListener('pointerdown',begin);
      board.addEventListener('pointerup',e=>end(e,e.target,e.pointerType==='touch'));
      board.addEventListener('pointercancel',cancel);
    }else{
      board.addEventListener('touchstart',e=>begin(e.changedTouches[0]),{passive:true});
      board.addEventListener('touchend',e=>end(e.changedTouches[0],e.target,true),{passive:true});
      board.addEventListener('touchcancel',cancel);
    }
  }
  function wantedCard(actor,placed){
    return `<span class="wanted-paper ${placed?'stamped':''}"><span class="wanted-ink">通 缉</span><span class="wanted-rule"></span>
      <span class="wanted-pic wanted-${actor}">${Art.mascot(actor,'portrait-art')}</span>${placed?'<span class="wanted-stamp">已找到</span>':''}</span>`;
  }
  function capsule(actor){
    return `<div class="capture-capsule capsule-${actor}" aria-hidden="true"><span class="capsule-siren"></span><span class="capsule-window">${Art.mascot(actor,'window-art')}</span>
      <span class="capsule-bars"></span></div>`;
  }
  function learn(){
    if(isYu())return YuScene.learn();
    if(isNan())return NanScene.learn();
    if(isChang())return ChangScene.learn();
    if(isGong())return GongScene.learn();
    if(lesson.packPicture){
      const source=resourceLessons.image(lesson.packPicture);
      return '<section class="pack-card"><h1>'+lesson.han+'</h1>'+
        (source?'<img alt="" src="'+source+'">':'')+
        '<button class="pill" data-pack-step="know">认一认</button></section>';
    }
    if(isEar())return earLearn();
    if(isDown())return downLearn();
    if(isHand())return HandPlay.markup();
    if(isBird())return '<div id="bird-forest"></div>';
    if(isSun())return '<div id="sun-chase"></div>';
    if(isBig())return '<div id="big-catch"></div>';
    if(isFlower())return '<div id="flower-grow"></div>';
    if(isQi())return '<div id="qi-pump"></div>';
    if(isOne())return '<div id="one-shop"></div>';
    if(isSky())return '<div id="sky-repair"></div>';
    if(isBug())return '<div id="bug-hoops"></div>';
    if(isTwo())return '<div id="two-cream"></div>';
    if(isThree())return '<div id="three-jump"></div>';
    if(isOx())return '<div id="ox-play"></div>';
    if(isFour())return '<div id="four-rail"></div>';
    if(isHorse())return '<div id="horse-race"></div>';
    if(isFoot())return '<div id="foot-kicker"></div>';
    if(isKnife())return '<div id="knife-scan"></div>';
    if(isFive())return '<div id="five-board"></div>';
    if(isPower())return '<div id="power-gym"></div>';
    if(isGirl())return '<div id="girl-track"></div>';
    if(isCar())return '<div id="car-assembly"></div>';
    if(isTooth())return '<div id="tooth-clinic"></div>';
    if(isUmbrella())return UmbrellaArt.learning();
    if(isMom())return MomArt.learn(momRound,momOpened);
    if(isMiddle())return MiddleArt.bake();
    if(isHead())return HeadArt.race();
    if(isDad())return dadLearn();
    if(isNine())return nineLearn();
    if(isMoon())return moonLearn();
    if(isGrain())return grainLearn();
    if(isSmall())return smallLearn();
    if(isSoil())return soilLearn();
    if(isShang())return shangLearn();
    if(isGe())return geLearn();
    if(isPerson())return personLearn();
    if(isField())return fieldLearn();
    if(isStone())return stoneLearn();
    if(isRain())return rainLearn();
    if(isWind())return windLearn();
    if(isFire())return '<div id="fire-flight"></div>';
    if(isWater())return '<div id="water-garden"></div>';
    if(isMountain())return '<div id="mountain-ski"></div>';
    if(isCloud())return '<div id="cloud-magic"></div>';
    if(isFly())return '<div id="fly-learn"></div>';
    if(isPaint())return '<div id="paint-color"></div>';
    if(isBamboo())return '<div id="bamboo-guard"></div>';
    if(isShell())return '<div id="shell-hide"></div>';
    if(isTen())return '<div id="ten-traffic"></div>';
    if(isEight())return '<div id="eight-dress"></div>';
    if(isWood())return '<div id="wood-freeze"></div>';
    if(isSix())return '<div id="six-ride"></div>';
    if(isMouth())return '<div id="mouth-feed"></div>';
    if(isSeven())return '<div id="seven-puzzle"></div>';
    const target=wanted[story];
    return `<button class="wanted-board" data-poster aria-label="放大左侧通缉照片" ${catching||caughtAll?'disabled':''}>${wantedCard(target,false)}</button>
      <div class="learntoys">${street.map(([name,label])=>wanted.indexOf(name)>=0&&(wanted.indexOf(name)<story||catching&&name===target)?'':
        `<button class="street-person street-${name}" data-person="${name}" aria-label="${label}" ${catching||caughtAll||posterOpen?'disabled':''}>${Art.mascot(name,'street-actor')}</button>`).join('')}</div>
      ${catching?capsule(target):''}
      ${!catching&&!caughtAll&&!posterOpen?`<span class="poster-peek" aria-hidden="true">${wantedCard(target,false)}</span>`:''}
      ${posterOpen&&!caughtAll?`<button data-poster class="poster-close" aria-label="关闭放大照片">${wantedCard(target,false)}</button>`:''}
      ${caughtAll?`<div class="all-posters" aria-label="三位角色都已找到">${wanted.map(x=>wantedCard(x,true)).join('')}</div>${petals()}`:''}
      <span id="learn-feedback" class="game-caption" role="status">${caughtAll?'三位都找到了！':catching?'找对啦！':'看看左边的照片，再点街上对应的角色。'}</span>`;
  }
  function choosePerson(name,button){
    if(catching||caughtAll||posterOpen)return;
    if(name!==wanted[story]){
      button.classList.remove('person-miss');void button.offsetWidth;button.classList.add('person-miss');
      by('learn-feedback').textContent='再看看左边的照片。';say('retry');return;
    }
    catching=true;render();jingle(true);
    afterVoice('match',1550,4300,()=>{
      if(story<wanted.length-1){
        story++;catching=false;render();
        say(story===1?'learn2':'learn3');
      }else{
        catching=false;caughtAll=true;render();
        afterVoice('allcaught',1650,5400,()=>sceneTo('know'));
      }
    });
  }
  const sunActions={
    0:['拨开云朵','点云朵，看看后面藏着什么。','cloud'],
    1:['去海边看日出','看见「日」了！点太阳，去海边看日出。','ocean'],
    2:['让太阳升起来','点水面上的太阳，让它升起来。','rise'],
    3:['打开星星礼盒','点星星礼盒，看看里面有什么。','box'],
    4:['点生日蛋糕','点蛋糕，看看生日蜡烛。','cake']
  };
  function sunKnow(){
    const p=sunKnowPhase, action=sunActions[p];
    const cards=p===0?'':'<section class="sun-word-cards" aria-label="识字卡">'+
      '<button data-sun-say="ri" aria-label="播放 日 的读音" '+(sunKnowBusy?'disabled':'')+'>日</button>'+
      (p>=3?'<button data-sun-say="richu" '+(sunKnowBusy?'disabled':'')+'>日出</button>':'')+
      (p>=4?'<button data-sun-say="shengri" '+(sunKnowBusy?'disabled':'')+'>生日</button>':'')+
      (p>=5?'<p class="sun-written-sentence">'+lesson.sentence+'</p>':'')+'</section>';
    return SunArt.recognize(p)+cards+(action?
      '<button class="sun-know-target '+action[2]+'" data-sun-know aria-label="'+action[0]+'" '+(sunKnowBusy?'disabled':'')+'><span aria-hidden="true">☞</span></button>':'')+
      '<p class="sun-race-hint sun-recognize-hint" role="status">'+(action?action[1]:lesson.sentence)+'</p>'+(p===5?petals():'');
  }
  function nextSunKnow(){
    if(sunKnowBusy||sunKnowPhase>=5||inBackground())return;
    const n=++sunKnowPhase;
    const cue={1:'ri',3:'richu',4:'shengri',5:'sun-sentence'}[n];
    sunKnowBusy=Boolean(cue);
    render();if(!cue)return;
    afterVoice(cue,760,7600,()=>{
      sunKnowBusy=false;
      if(n===5)sceneTo('read');else render();
    });
  }
  function qiKnow(){
    const n=qiKnowPhase,button=n===0?['点粉色气筒','点粉色气筒，给气球打气。','pump']:
      n===1?['点热气球的脸','看看气球。点点它的脸。','balloon']:null;
    const label=n===2?'气球皱起眉头，生气啦。':lesson.sentence;
    const card=(sound,text)=>'<button data-qi-say="'+sound+'" '+(qiKnowBusy?'disabled':'')+'>'+text+'</button>';
    return QiArt.know(n)+'<section class="sun-word-cards" aria-label="识字卡">'+card('qi','气')+
      (n>=1?card('daqi','打气'):'')+(n>=2?card('shengqi','生气'):'')+
      (n===3?'<p class="sun-written-sentence">'+lesson.sentence+'</p>':'')+'</section>'+
      (button?'<button class="qi-know-target '+button[2]+'" data-qi-know aria-label="'+button[0]+'" '+(qiKnowBusy?'disabled':'')+
        '><span aria-hidden="true">☞</span></button>':'')+
      '<p class="sun-race-hint sun-recognize-hint qi-know-hint" role="status">'+(button?button[1]:label)+'</p>';
  }
  function nextQiKnow(){
    if(qiKnowBusy||inBackground()||qiKnowPhase>=2)return;
    qiKnowPhase++;qiKnowBusy=true;render();
    if(qiKnowPhase===1){
      afterVoice('daqi',1000,6500,()=>{qiKnowBusy=false;render();});
    }else{
      afterVoice('shengqi',1800,6500,()=>{
        qiKnowPhase=3;render();
        afterVoice('qi-sentence',2000,7400,()=>sceneTo('read'));
      });
    }
  }
  function oneKnow(){
    const n=oneKnowPhase;
    const prompts=['点蓝色笔盒，看看里面有什么。','点竹子，听一听「一根」。','点糖葫芦，听一听「一串」。'];
    const names=['打开蓝色笔盒','点竹子','点糖葫芦'];
    const card=(sound,word)=>`<button data-one-say="${sound}" ${oneKnowBusy?'disabled':''}>${word}</button>`;
    return OneArt.recognize(n)+`<section class="sun-word-cards" aria-label="识字卡">${n===0?'<span class="one-blank" aria-hidden="true"></span>':card('yi','一')}
      ${n>=2?card('yigen','一根'):''}${n>=3?card('yichuan','一串'):''}
      ${n>=4?'<button class="sun-written-sentence" data-one-say="one-sentence" '+(oneKnowBusy?'disabled':'')+'>我有一串糖葫芦。</button>':''}</section>
      ${n<3?`<button aria-label="${names[n]}" class="one-know-target one-target-${n}" data-one-know ${oneKnowBusy?'disabled':''}><span aria-hidden="true">☞</span></button>`:''}
      <p class="sun-race-hint sun-recognize-hint one-know-hint" role="status">${oneKnowBusy?'先听一听。':prompts[n]||'听一听例句。'}</p>`;
  }
  function nextOneKnow(){
    if(oneKnowBusy||inBackground()||oneKnowPhase>=3)return;
    oneKnowPhase++;oneKnowBusy=true;render();
    const sound=oneLesson.knowSounds[oneKnowPhase-1];
    afterVoice(sound,1000,8000,()=>{
      if(oneKnowPhase<3){oneKnowBusy=false;render();return;}
      oneKnowPhase=4;render();
      afterVoice('one-sentence',2100,7200,()=>sceneTo('read'));
    });
  }
  function skyKnow(){
    const n=skyKnowPhase;
    const target=n===1?'点宝石上的「天」':n===2?'点太阳旁的云':n===3?'点中间的灰云':'';
    const prompt=n===0?'先听一听「天」。':n===1?'点右边的宝石，抬头看看天空。':n===2?'点云朵，看看太阳去了哪里。':
      n===3?'点灰云，会发生什么？':'看看小蚂蚁怎样躲雨。';
    const card=(sound,text)=>`<button data-sky-say="${sound}" ${skyKnowBusy?'disabled':''}>${text}</button>`;
    return SkyArt.recognize(n)+`<section class="sun-word-cards sky-cards" aria-label="识字卡">${card('tian','天')}${n>=2?card('tiankong','天空'):''}
      ${n>=3?card('yintian','阴天'):''}${n>=5?'<button class="sun-written-sentence" disabled>天空中下起了小雨。</button>':''}</section>
      ${target?`<button class="sky-know-target sky-know-${n}" aria-label="${target}" data-sky-know ${skyKnowBusy?'disabled':''}><span aria-hidden="true">☞</span></button>`:''}
      <p class="sun-race-hint sun-recognize-hint" role="status">${skyKnowBusy&&n!==0?'先听一听。':prompt}</p>`;
  }
  function nextSkyKnow(){
    if(skyKnowBusy||inBackground()||skyKnowPhase<1||skyKnowPhase>3)return;
    skyKnowPhase++;skyKnowBusy=true;render();
    if(skyKnowPhase<4){
      afterVoice(skyKnowPhase===2?'tiankong':'yintian',1200,6800,()=>{skyKnowBusy=false;render();});
    }else{
      later(()=>{skyKnowPhase=5;render();afterVoice('sky-sentence',2450,7500,()=>sceneTo('read'));},1100);
    }
  }
  function bugKnow(){
    const n=bugKnowPhase;
    const targets=['打开两片叶子','点黄色毛毛虫','点瓢虫','再点毛毛虫'];
    const prompts=['点中间的叶子，看看里面有什么。','点树前的毛毛虫，听听它叫什么。','点树干旁的瓢虫。','再点毛毛虫，看看它有什么变化。'];
    const card=(sound,word)=>`<button data-bug-say="${sound}" ${bugKnowBusy?'disabled':''}>${word}</button>`;
    return BugArt.know(n)+(n===0?'':`<section class="sun-word-cards bug-cards" aria-label="识字卡">
      ${card('chong','虫')}${n>=2?card('chongzi','虫子'):''}${n>=3?card('piaochong','瓢虫'):''}
      ${n>=5?'<button class="sun-written-sentence" disabled>毛毛虫吃饱了。</button>':''}</section>`)+
      (n<4?`<button aria-label="${targets[n]}" data-bug-know class="bug-know-target bug-know-${n}" ${bugKnowBusy?'disabled':''}><span aria-hidden="true">☞</span></button>`:'')+
      `<p class="sun-race-hint sun-recognize-hint" role="status">${bugKnowBusy?'先听一听。':prompts[n]||'毛毛虫吃饱啦！'}</p>`;
  }
  function nextBugKnow(){
    if(bugKnowBusy||inBackground()||bugKnowPhase>3)return;
    bugKnowPhase++;bugKnowBusy=true;render();
    if(bugKnowPhase<4)afterVoice(bugLesson.knowSounds[bugKnowPhase-1],1150,7500,()=>{bugKnowBusy=false;render();});
    else later(()=>{
      bugKnowPhase=5;render();afterVoice('bug-sentence',2200,7500,()=>sceneTo('read'));
    },760);
  }
  function twoKnow(){
    const n=twoKnowPhase,labels=['打开宝箱','再开宝箱看月历','打开宝箱找二胡'],prompts=['点宝箱上的心形锁。','再开一次，看看跳出来的是谁。','再开箱，听一听乐器。'];
    const card=(a,b)=>`<button data-two-say="${a}" ${twoKnowBusy?'disabled':''}>${b}</button>`;
    return TwoArt.know(n,twoKnowBusy)+(n>0?`<section class="sun-word-cards two-cards" aria-label="识字卡">${card('two-er','二')}${n>=2?card('eryue','二月'):''}
        ${n>=3?card('erhu','二胡'):''}${n>=4?'<button class="sun-written-sentence" disabled>二胡的声音真好听。</button>':''}</section>`:'')+
      (n<3?`<button class="two-chest-target ${n?'corner':''}" aria-label="${labels[n]}" data-two-know ${twoKnowBusy?'disabled':''}><span aria-hidden="true">☞</span></button>`:'')+
      `<p class="sun-race-hint sun-recognize-hint" role="status">${twoKnowBusy?'先听一听。':prompts[n]||'听听二胡的声音。'}</p>`;
  }
  function nextTwoKnow(){
    if(twoKnowBusy||inBackground()||twoKnowPhase>=3)return;
    twoKnowPhase++;twoKnowBusy=true;render();
    afterVoice(twoLesson.knowSounds[twoKnowPhase-1],1500,7800,()=>{
      if(twoKnowPhase<3){twoKnowBusy=false;render();return;}
      twoKnowPhase=4;render();afterVoice('two-sentence',2250,7400,()=>sceneTo('read'));
    });
  }
  function threeKnow(){
    const n=threeKnowPhase,labels=['跳上三道草阶','打开红礼盒','捧起蛋糕'],
      prompts=['点草阶，让弹簧朋友跳三次。','点礼盒，数数蛋糕上的三根蜡烛。','把蛋糕捧起来，庆祝三岁吧！'];
    const card=(a,b)=>`<button data-three-say="${a}" ${threeKnowBusy?'disabled':''}>${b}</button>`;
    return ThreeArt.know(n)+`<section class="sun-word-cards three-cards" aria-label="识字卡">${card('three-san','三')}${n>=1?card('sanci','三次'):''}
      ${n>=2?card('sangen','三根'):''}${n>=3?'<button class="sun-written-sentence" disabled>今年我三岁了。</button>':''}</section>`+
      (n<3?`<button class="three-know-target" aria-label="${labels[n]}" data-three-know ${threeKnowBusy?'disabled':''}><span aria-hidden="true">☞</span></button>`:'')+
      `<p class="sun-race-hint sun-recognize-hint" role="status">${threeKnowBusy?'先听一听。':prompts[n]||''}</p>`;
  }
  function nextThreeKnow(){
    if(threeKnowBusy||inBackground()||threeKnowPhase>=3)return;
    threeKnowPhase++;threeKnowBusy=true;render();
    const snd=threeLesson.knowSounds[threeKnowPhase];
    afterVoice(snd,threeKnowPhase===3?2000:1150,7800,()=>{
      if(threeKnowPhase===3)sceneTo('read');else{threeKnowBusy=false;render();}
    });
  }
  function oxKnow(){
    const n=oxKnowPhase,labels=['看看金色小牛','点小牛的角','拉开红布'],prompts=['点小牛，听一听它的名字。','再点点它头上的角。','点小牛，看看红布后面。'];
    const card=(a,b)=>`<button data-ox-say="${a}" ${oxKnowBusy?'disabled':''}>${b}</button>`;
    return OxArt.know(n)+(n>0?`<section class="sun-word-cards ox-cards" aria-label="识字卡">${card('niu','牛')}
        ${n>=2?card('niujiao','牛角'):''}${n>=3?card('douniu','斗牛'):''}${n>=4?'<button class="sun-written-sentence" disabled>斗牛比赛开始了。</button>':''}</section>`:'')+
      (n<3?`<button class="ox-know-target ox-know-${n}" aria-label="${labels[n]}" data-ox-know ${oxKnowBusy?'disabled':''}><span aria-hidden="true">☞</span></button>`:'')+
      `<p class="sun-race-hint sun-recognize-hint" role="status">${oxKnowBusy?'先听一听。':prompts[n]||''}</p>`;
  }
  function nextOxKnow(){
    if(oxKnowBusy||inBackground()||oxKnowPhase>=3)return;
    oxKnowPhase++;oxKnowBusy=true;render();
    afterVoice(oxLesson.knowSounds[oxKnowPhase-1],1250,7600,()=>{
      if(oxKnowPhase<3){oxKnowBusy=false;render();return;}
      oxKnowPhase=4;render();afterVoice('ox-sentence',2100,7400,()=>sceneTo('read'));
    });
  }
  function fourKnow(){
    const n=fourKnowPhase,labels=['让火车沿四边开','找四节车厢','把四节车厢连起来'],
      prompts=['点轨道，让小火车绕四边开。','看看四边各亮起了什么。','连上四节车厢，出发。'];
    const card=(a,b)=>`<button data-four-say="${a}" ${fourKnowBusy?'disabled':''}>${b}</button>`;
    return FourArt.know(n)+`<section class="sun-word-cards four-cards" aria-label="识字卡">${card('four-si','四')}${n>=1?card('sibian','四边'):''}
        ${n>=2?card('sijie','四节'):''}${n>=3?'<button class="sun-written-sentence" disabled>小火车拉上了四节车厢。</button>':''}</section>`+
      (n<3?`<button class="four-know-target" aria-label="${labels[n]}" data-four-know ${fourKnowBusy?'disabled':''}><span aria-hidden="true">☞</span></button>`:'')+
      `<p class="sun-race-hint sun-recognize-hint" role="status">${fourKnowBusy?'先听一听。':prompts[n]||''}</p>`;
  }
  function nextFourKnow(){
    if(fourKnowBusy||inBackground()||fourKnowPhase>=3)return;
    fourKnowPhase++;fourKnowBusy=true;render();
    afterVoice(fourLesson.knowSounds[fourKnowPhase],fourKnowPhase===3?2150:1250,8000,()=>{
      if(fourKnowPhase===3){sceneTo('read');return;}fourKnowBusy=false;render();
    });
  }
  function horseKnow(){
    const n=horseKnowPhase,labels=['请骑手上马','连上南瓜马车','请小马拉车出发'],
      prompts=['点马鞍，请骑手上马。','点小马，连上南瓜马车。','点马车窗，请小马拉车出发。'];
    const card=(a,b)=>`<button data-horse-say="${a}" ${horseKnowBusy?'disabled':''}>${b}</button>`;
    return HorseArt.know(n)+`<section class="sun-word-cards horse-cards" aria-label="识字卡">${card('horse-ma','马')}${n>=1?card('qima','骑马'):''}
      ${n>=2?card('mache','马车'):''}${n>=3?'<button class="sun-written-sentence" disabled>马车跑得好快呀！</button>':''}</section>`+
      (n<3?`<button class="horse-know-target ${n===2?'horse-know-window':''}" aria-label="${labels[n]}" data-horse-know ${horseKnowBusy?'disabled':''}><span aria-hidden="true">☞</span></button>`:'')+
      `<p class="sun-race-hint sun-recognize-hint" role="status">${horseKnowBusy?'先听一听。':prompts[n]||''}</p>`;
  }
  function nextHorseKnow(){
    if(horseKnowBusy||inBackground()||horseKnowPhase>=3)return;
    horseKnowPhase++;horseKnowBusy=true;render();
    afterVoice(horseLesson.knowSounds[horseKnowPhase],horseKnowPhase===3?2160:1210,7800,()=>{
      if(horseKnowPhase===3){sceneTo('read');return;}horseKnowBusy=false;render();
    });
  }
  function footKnow(){
    const n=footKnowPhase,labels=['点脚认识足','点足球','抱起足球','请男孩踢球'],
      prompts=['点男孩的脚，听听「足」。','点一点滚来的足球。','让男孩抱起足球。','请男孩踢球。'];
    const card=(a,b)=>`<button data-foot-say="${a}" ${footKnowBusy?'disabled':''}>${b}</button>`;
    return FootArt.know(n)+`<section class="sun-word-cards foot-cards" aria-label="识字卡">${n>=1?card('foot-zu','足'):''}${n>=2?card('zuqiu','足球'):''}
      ${n>=3?card('manzu','满足'):''}${n>=4?'<button class="sun-written-sentence" disabled>我喜欢踢足球。</button>':''}</section>`+
      (n<4?`<button class="foot-know-target foot-know-${n}" aria-label="${labels[n]}" data-foot-know ${footKnowBusy?'disabled':''}><span aria-hidden="true">☞</span></button>`:'')+
      `<p class="sun-race-hint sun-recognize-hint" role="status">${footKnowBusy?'先听一听。':prompts[n]||''}</p>`;
  }
  function nextFootKnow(){
    if(footKnowBusy||inBackground()||footKnowPhase>=4)return;
    footKnowPhase++;footKnowBusy=true;render();
    afterVoice(footLesson.knowSounds[footKnowPhase-1],footKnowPhase===4?2060:1180,7600,()=>{
      if(footKnowPhase===4){sceneTo('read');return;}footKnowBusy=false;render();
    });
  }
  function knifeKnow(){
    const n=knifeKnowPhase,labels=['认识刀字','认识菜刀','认识小刀','听水果刀例句'],
      prompts=['点画面中的道具，听听「刀」。','看案板上的菜刀。','点南瓜旁边的小刀。','点水果刀角色，听完整句子。'];
    const card=(a,b)=>`<button data-knife-say="${a}" ${knifeKnowBusy?'disabled':''}>${b}</button>`;
    return KnifeArt.know(n)+`<section class="sun-word-cards knife-cards" aria-label="识字卡">${n>=1?card('knife-dao','刀'):''}${n>=2?card('caidao','菜刀'):''}
      ${n>=3?card('xiaodao','小刀'):''}${n>=4?'<button class="sun-written-sentence" disabled>这把水果刀很锋利！</button>':''}</section>`+
      (n<4?`<button class="knife-know-target" aria-label="${labels[n]}" data-knife-know ${knifeKnowBusy?'disabled':''}><span aria-hidden="true">☞</span></button>`:'')+
      `<p class="sun-race-hint sun-recognize-hint" role="status">${knifeKnowBusy?'先听一听。':prompts[n]||''}</p>`;
  }
  function nextKnifeKnow(){
    if(knifeKnowBusy||inBackground()||knifeKnowPhase>=4)return;
    knifeKnowPhase++;knifeKnowBusy=true;render();
    afterVoice(knifeLesson.knowSounds[knifeKnowPhase-1],knifeKnowPhase===4?2100:1210,7800,()=>{
      if(knifeKnowPhase===4){sceneTo('read');return;}knifeKnowBusy=false;render();
    });
  }
  function know(){
    if(isYu()){
      const cards=lesson.words.concat([{word:lesson.sentence,sound:lesson.sentenceSound}]);
      const acts=['点水花，看看今天的字','点鱼竿，听听它叫什么','点鱼线，钓一条鱼','听一听完整句子'];
      const picture=yuKnow===1?resourceLessons.image(lesson.cover):'';
      return YuWorld.recognize()+'<section class="yu-know" data-yu-step="'+yuKnow+'" aria-label="小猫钓词卡">'+
        '<div class="yu-know-fish f1">'+YuArt.fish(3)+'</div><div class="yu-know-fish f2">'+YuArt.fish(1)+'</div>'+
        (yuKnow?'<div class="yu-cat">'+YuWorld.cat()+'</div>':'')+
        (yuKnow<4?'<button type="button" class="yu-fishing-action" data-yu-next aria-label="'+acts[yuKnow]+'" '+(yuBusy?'disabled':'')+'>'+(yuKnow===0?'水花':yuKnow===1?'鱼竿':yuKnow===2?'鱼线':'听句子')+'</button>':'')+
        '<div class="yu-know-cards">'+(picture?'<img alt="" src="'+picture+'">':'')+cards.slice(0,yuKnow)
          .map(c=>'<button data-say="'+c.sound+'" '+(yuBusy?'disabled':'')+'>'+c.word+'</button>').join('')+'</div>'+
        '<p class="yu-know-help" role="status">'+(yuKnow<4?acts[yuKnow]:'小猫钓到鱼啦！')+'</p></section>';
    }
    if(isNan()){
      const cards=lesson.words.concat([{word:lesson.sentence,sound:'nan-sentence'}]);
      return NanStages.know(nanKnow)+'<section class="nan-know-cards" aria-label="男字词卡">'+cards.slice(0,nanKnow).map((w,i)=>
        '<button class="'+(i===0?'nan-han':i===3?'nan-example':'')+'" data-say="'+w.sound+'" '+(nanBusy?'disabled':'')+'>'+w.word+'</button>').join('')+
        '</section>'+(nanKnow<4?'<button class="nan-next" data-nan-next '+(nanBusy?'disabled':'')+'>'+['看男孩上篮','听一听「男人」','听一听「男声」','听完整句子'][nanKnow]+'</button>':'');
    }
    if(isChang()){
      const cards=lesson.words.concat([{word:lesson.sentence,sound:'chang-sentence'}]);
      return ChangStages.know(changKnow)+'<section class="chang-know-cards" data-chang-known="'+changKnow+'" aria-label="厂字词卡">'+cards.slice(0,changKnow).map((w,i)=>
        '<button class="'+(i===0?'chang-han':i===3?'chang-example':'')+'" data-say="'+w.sound+'" '+(changBusy?'disabled':'')+'>'+w.word+'</button>').join('')+
        (changKnow<4?'</section><div data-chang-known="'+changKnow+'"><button class="chang-confirm" data-chang-next '+(changBusy?'disabled':'')+'>'+['点一下厂房','打开工厂门','按下机器按钮','再按一下机器'][changKnow]+'</button></div>':'</section>');
    }
    if(isGong()){
      const cards=lesson.words.concat([{word:lesson.sentence,sound:'gong-sentence'}]);
      return GongArt.know(gongKnow)+'<section class="gong-know" aria-label="工字词卡">'+cards.slice(0,gongKnow+1).map((w,i)=>
        '<button '+(i===3?'class="gong-known-sentence" ':'')+'data-say="'+w.sound+'">'+w.word+'</button>').join('')+
        '</section><span class="gong-roller-known">'+GongArt.tool('#596dd2','#637cce')+'</span>'+
        (gongKnow>=3?'':'<button class="pill" data-gong-next-known '+(gongBusy?'disabled':'')+'>点滚筒认词</button>');
    }
    if(lesson.packPicture)return '<section class="pack-card"><h1>认识「'+lesson.han+'」</h1><div class="pack-options">'+
      words.map(w=>'<button class="bubble" data-say="'+w.sound+'">'+w.word+' <small>'+w.pinyin+'</small></button>').join('')+
      '</div><button class="pill" data-pack-step="read">开始跟读</button></section>';
    if(isSun())return sunKnow();
    if(isQi())return qiKnow();
    if(isOne())return oneKnow();
    if(isSky())return skyKnow();
    if(isBug())return bugKnow();
    if(isTwo())return twoKnow();
    if(isThree())return threeKnow();
    if(isOx())return oxKnow();
    if(isFour())return fourKnow();
    if(isHorse())return horseKnow();
    if(isFoot())return footKnow();
    if(isKnife())return knifeKnow();
    if(isFive())return fiveKnow();
    if(isPower())return powerKnow();
    if(isGirl())return girlKnow();
    if(isCar())return carKnow();
    if(isTooth())return toothKnow();
    if(isUmbrella())return umbrellaKnow();
    if(isMom())return momKnow();
    if(isMiddle())return middleKnow();
    if(isHead())return headKnow();
    if(isDad())return dadKnow();
    if(isNine())return nineKnow();
    if(isMoon())return moonKnow();
    if(isGrain())return grainKnow();
    if(isSmall())return smallKnow();
    if(isSoil())return soilKnow();
    if(isShang())return shangKnow();
    if(isGe())return geKnow();
    if(isPerson())return personKnow();
    if(isField())return fieldKnow();
    if(isStone())return stoneKnow();
    if(isRain())return rainKnow();
    if(isWind())return windKnow();
    if(isFire())return fireKnow();
    if(isWater())return waterKnow();
    if(isMountain())return mountainKnow();
    if(isCloud())return cloudKnow();
    if(isFly())return flyKnow();
    if(isPaint())return paintKnow();
    if(isBamboo())return bambooKnow();
    if(isShell())return shellKnow();
    if(isTen())return tenKnow();
    if(isEight())return eightKnow();
    if(isWood())return woodKnow();
    if(isSix())return sixKnow();
    if(isMouth())return mouthKnow();
    if(isSeven())return sevenKnow();
    if(isHand()&&shown===0)return HandArt.know(0)+'<button class="pill hand-show-word" data-word="0" aria-label="重听手的读音">手 · 听一听</button>';
    if(isDown()&&!squirrelStarted)return DownArt.recognize(0)+'<button class="down-vine-reveal" data-down-vine aria-label="点藤蔓认识下">☞</button>';
    return `<section class="recognize-cards" aria-label="识字卡">
      <button class="recognize-main" data-word="0" aria-label="播放 ${lesson.han} 的读音">${lesson.han}</button>
      <div class="recognize-words">
        ${shown>=1?'<button data-word="1">'+words[1].word+'</button>':''}
        ${shown>=2?'<button data-word="2">'+words[2].word+'</button>':''}
      </div>
      ${shown>=3?'<button class="recognize-sentence" data-word="3">'+lesson.sentence+'</button>':''}
      </section>${isBird()?BirdArt.recognize(flash):isBig()?BigArt.recognize(flash):isFlower()?FlowerArt.know(flash):isHand()?HandArt.know(flash):isDown()?DownArt.recognize(flash):isEar()?EarArt.person('listener')+EarArt.bird('#5ec7c4','know-bird first')+EarArt.bird('#ffd04e','know-bird second'):Art.mascot('boy','knowtoy')}
      ${!isBird()&&!isBig()&&!isEar()&&!usesJuice()&&flash===1?'<div class="eye-beam" aria-hidden="true"></div>':''}
      ${!isBird()&&!isBig()&&!isEar()&&!usesJuice()&&shown>=2?'<span class="know-vine" aria-hidden="true"></span>'+Art.mascot('monkey','know-monkey'):''}`;
  }
  function fiveKnow(){
    const n=fiveKnowPhase, cues=['点一下石路，认识「五」。','点石路，看看有几只小鸭。','点石路，看看五种颜色。','点小鸭，听一听这个句子。'];
    const card=(sound,txt)=>`<button data-five-say="${sound}" ${fiveKnowBusy?'disabled':''}>${txt}</button>`;
    return FiveArt.know(n)+`<section class="sun-word-cards five-cards" aria-label="识字卡">${n?card('five-wu','五'):''}
     ${n>=2?card('wuzhi','五只'):''}${n>=3?card('wucai','五彩'):''}${n>=4?card('five-sentence',lesson.sentence):''}</section>
     ${n<4?`<button class="five-know-target" aria-label="${cues[n]}" data-five-know ${fiveKnowBusy?'disabled':''}>☞</button>`:''}
     <p class="sun-race-hint sun-recognize-hint" role="status">${fiveKnowBusy?'先听一听。':(cues[n]||'')}</p>`;
  }
  function nextFiveKnow(){
    if(fiveKnowBusy||inBackground()||fiveKnowPhase>=4)return;
    fiveKnowPhase++;fiveKnowBusy=true;render();
    afterVoice(fiveLesson.knowSounds[fiveKnowPhase-1],fiveKnowPhase===4?2350:1250,8000,()=>{
      if(fiveKnowPhase===4){sceneTo('read');return;}fiveKnowBusy=false;render();
    });
  }
  function powerKnow(){
    const n=powerKnowPhase, cues=['点运动员，认识「力」。','点蹦床，看一看「弹力」。','点运动员，让他再用力跳一下。','点蚂蚁，听一听这个句子。'];
    const card=(sound,txt)=>`<button data-power-say="${sound}" ${powerKnowBusy?'disabled':''}>${txt}</button>`;
    return PowerArt.recognize(n)+`<section class="sun-word-cards five-cards power-cards" aria-label="识字卡">${n?card('power-li','力'):''}
     ${n>=2?card('tanli','弹力'):''}${n>=3?card('yongli','用力'):''}${n>=4?card('power-sentence',lesson.sentence):''}</section>
     ${n<4?`<button class="five-know-target power-know-target power-target-${n}" aria-label="${cues[n]}" data-power-know ${powerKnowBusy?'disabled':''}>☞</button>`:''}
     <p class="sun-race-hint sun-recognize-hint" role="status">${powerKnowBusy?'先听一听。':(cues[n]||'')}</p>`;
  }
  function nextPowerKnow(){
    if(powerKnowBusy||inBackground()||powerKnowPhase>=4)return;
    powerKnowPhase++;powerKnowBusy=true;render();
    afterVoice(powerLesson.knowSounds[powerKnowPhase-1],powerKnowPhase===4?2350:1250,8000,()=>{
      if(powerKnowPhase===4){sceneTo('read');return;}powerKnowBusy=false;render();
    });
  }
  function girlKnow(){
    const n=girlKnowPhase, cues=['点跳舞的小朋友，认识「女」。','点小朋友，认识「女孩」。','点中间女孩，看看她的朋友。','点舞台，让三个女孩唱歌。'];
    const card=(sound,txt)=>`<button data-girl-say="${sound}" ${girlKnowBusy?'disabled':''}>${txt}</button>`;
    return GirlArt.recognize(n)+`<section class="sun-word-cards five-cards girl-cards" aria-label="识字卡">${n?card('girl-nv','女'):''}
      ${n>=2?card('nvhai','女孩'):''}${n>=3?card('nvsheng','女生'):''}${n>=4?card('girl-sentence',lesson.sentence):''}</section>
      ${n<4?`<button class="five-know-target girl-know-target" aria-label="${cues[n]}" data-girl-know ${girlKnowBusy?'disabled':''}>☞</button>`:''}
      <p class="sun-race-hint sun-recognize-hint" role="status">${girlKnowBusy?'先听一听。':(cues[n]||'')}</p>`;
  }
  function nextGirlKnow(){
    if(girlKnowBusy||inBackground()||girlKnowPhase>=4)return;
    girlKnowPhase++;girlKnowBusy=true;render();
    afterVoice(girlLesson.knowSounds[girlKnowPhase-1],girlKnowPhase===4?2350:1250,8000,()=>{
      if(girlKnowPhase===4){sceneTo('read');return;}girlKnowBusy=false;render();
    });
  }
  function carKnow(){
    const n=carKnowPhase, cues=['点出租车，认识「车」。','点长颈鹿，帮它上车。','点车，看看长颈鹿坐车。','点长颈鹿，听一听句子。'];
    const card=(sound,txt)=>`<button data-car-say="${sound}" ${carKnowBusy?'disabled':''}>${txt}</button>`;
    return CarArt.recognize(n)+`<section data-car-know-step="${n}" class="sun-word-cards five-cards car-cards" aria-label="识字卡">${n?card('car-che','车'):''}
      ${n>=2?card('shangche','上车'):''}${n>=3?card('zuoche','坐车'):''}${n>=4?card('car-sentence',lesson.sentence):''}</section>
      ${n<4?`<button class="five-know-target car-know-target" aria-label="${cues[n]}" data-car-know ${carKnowBusy?'disabled':''}>☞</button>`:''}
      <p class="sun-race-hint sun-recognize-hint" role="status">${carKnowBusy?'先听一听。':(cues[n]||'')}</p>`;
  }
  function nextCarKnow(){
    if(carKnowBusy||inBackground()||carKnowPhase>=4)return;
    carKnowPhase++;carKnowBusy=true;render();
    afterVoice(carLesson.knowSounds[carKnowPhase-1],carKnowPhase===4?2350:1250,8000,()=>{
      if(carKnowPhase===4){sceneTo('read');return;}carKnowBusy=false;render();
    });
  }
  function toothKnow(){
    const n=toothKnowPhase, cues=['点小牙，认识「牙」。','点牙膏，听一听「牙膏」。','点牙刷，帮小牙刷牙。','点小牙，听一听结果。'];
    const card=(sound,txt)=>`<button data-tooth-say="${sound}" ${toothKnowBusy?'disabled':''}>${txt}</button>`;
    return ToothArt.recognize(n)+`<section data-tooth-know-step="${n}" class="sun-word-cards five-cards tooth-cards" aria-label="识字卡">${n?card('tooth-ya','牙'):''}
      ${n>=2?card('yagao','牙膏'):''}${n>=3?card('shuaya','刷牙'):''}${n>=4?card('tooth-sentence',lesson.sentence):''}</section>
      ${n<4?`<button class="five-know-target tooth-know-target tooth-know-target-${n}" aria-label="${cues[n]}" data-tooth-know ${toothKnowBusy?'disabled':''}>☞</button>`:''}
      <p class="sun-race-hint sun-recognize-hint" role="status">${toothKnowBusy?'先听一听。':(cues[n]||'')}</p>`;
  }
  function nextToothKnow(){
    if(toothKnowBusy||inBackground()||toothKnowPhase>=4)return;
    toothKnowPhase++;toothKnowBusy=true;render();
    afterVoice(toothLesson.knowSounds[toothKnowPhase-1],toothKnowPhase===4?2350:1250,8000,()=>{
      if(toothKnowPhase===4){sceneTo('read');return;}toothKnowBusy=false;render();
    });
  }
  function geLearn(){
    if(geOutfit.finished)return GeArt.wardrobe(geOutfit)+'<p class="fire-tip" role="status">稻草人做好啦，小鸟来了！</p>'+
      '<button class="pill ge-continue" data-ge-next type="button" aria-label="继续认识个">›</button>';
    const category=GeWardrobe.categories.find(x=>x.id===geOutfit.category);
    const ready=GeWardrobe.ready(geOutfit), hint=ready?'点礼物完成，也可以再换一件。':'选一件'+category.name+'，装扮新稻草人。';
    return GeArt.wardrobe(geOutfit)+'<section class="ge-wardrobe" aria-label="稻草人衣柜" data-ge-category="'+category.id+'">'+
      '<div class="ge-palette" role="group" aria-label="'+category.name+'选项">'+category.choices.map((name,i)=>
       '<button type="button" data-ge-choice="'+i+'" aria-label="'+name+'" aria-current="'+(geOutfit.outfit[category.id]===i)+'">'+GeArt.icon(category.id,i)+'</button>').join('')+'</div>'+
      '<div class="ge-tabs" role="group" aria-label="换装分类">'+GeWardrobe.categories.map((cat,i)=>
       '<button type="button" data-ge-tab="'+cat.id+'" aria-label="'+cat.name+'" aria-pressed="'+(cat===category)+'">'+GeArt.icon(cat.id,cat.id==='coat'?1:0)+'</button>').join('')+
      '<button type="button" data-ge-gift aria-label="完成装扮" '+(ready?'':'disabled')+'>'+GeArt.icon('gift',0)+'</button></div></section>'+
      '<p class="ge-wardrobe-label" role="status">'+hint+'</p>';
  }
  function geHandleLearn(button){
    if(inBackground())return;
    if(button.hasAttribute('data-ge-next')&&geOutfit.finished){sceneTo('know');return;}
    if(button.hasAttribute('data-ge-gift')){
      const next=GeWardrobe.finish(geOutfit);
      if(next===geOutfit)return;
      geOutfit=next;render();awardShellStage('learn');
      later(()=>{if(scene==='learn'&&geOutfit.finished)sceneTo('know');},2600);
      return;
    }
    const next=button.dataset.geTab?GeWardrobe.open(geOutfit,button.dataset.geTab):
      button.hasAttribute('data-ge-choice')?GeWardrobe.dress(geOutfit,Number(button.dataset.geChoice)):geOutfit;
    if(next===geOutfit)return;
    const picked=button.hasAttribute('data-ge-choice');
    geOutfit=next;render();
    if(picked)jingle(true);
  }
  function pickMomDoor(slot,button){
    if(inBackground()||momOpened!==null)return;
    const outcome=MomData.pickCurtain(momRound,slot);
    if(outcome==='invalid')return;
    if(outcome==='try-again'){
      button.classList.remove('mom-miss');
      void button.offsetWidth;
      button.classList.add('mom-miss');
      by('mom-hint').textContent='这不是它的妈妈，再看看影子。';
      jingle(false);return;
    }
    momOpened=slot;render();jingle(true);
    afterVoice('mom-ma',1450,4500,()=>{
      if(++momRound>=MomData.families.length){
        shell.querySelector('.screen').insertAdjacentHTML('beforeend',petals());
        later(()=>sceneTo('know'),700);return;
      }
      momOpened=null;render();
    });
  }
  function umbrellaKnow(){
    return UmbrellaArt.know(umbrellaKnown)+'<section class="mom-know-cards">'+UmbrellaData.known.slice(0,umbrellaKnown).map(row=>
      '<button data-umbrella-say="'+row.cue+'" '+(umbrellaBusy?'disabled':'')+'>'+row.word+'</button>').join('')+'</section>'+
      (umbrellaKnown>=4?'':'<p class="mom-hint" role="status">'+(!umbrellaKnown?'点绿色雨伞，看看它张开的样子。':'再点一下雨伞，看看来了谁。')+'</p>'+
        '<button type="button" class="mom-know-hit umbrella-know-hit" aria-label="点雨伞认识字和词语" data-umbrella-know '+(umbrellaBusy?'disabled':'')+'><span>☞</span></button>');
  }
  function umbrellaReveal(){
    if(inBackground()||umbrellaBusy||umbrellaKnown>=UmbrellaData.known.length)return;
    const item=UmbrellaData.known[umbrellaKnown++];
    umbrellaBusy=true;render();
    afterVoice(item.cue,1250,7700,()=>{
      umbrellaBusy=false;render();
      if(umbrellaKnown===UmbrellaData.known.length)later(()=>sceneTo('read'),1000);
    });
  }
  function momKnow(){
    return MomArt.know(momKnown)+'<section class="mom-know-cards">'+MomData.known.slice(0,momKnown).map(row=>
      '<button data-mom-say="'+row.cue+'" '+(momBusy?'disabled':'')+'>'+row.word+'</button>').join('')+'</section>'+
      (momKnown>=4?'':'<p class="mom-hint" role="status">点一点，听一听这个家里的故事。</p>'+
        '<button type="button" class="mom-know-hit" data-mom-know aria-label="认识妈字和词语" '+(momBusy?'disabled':'')+'><span>☞</span></button>');
  }
  function momReveal(){
    if(inBackground()||momBusy||momKnown>=MomData.known.length)return;
    const item=MomData.known[momKnown++];
    momBusy=true;render();
    afterVoice(item.cue,1250,7700,()=>{
      momBusy=false;render();
      if(momKnown===MomData.known.length)later(()=>sceneTo('read'),1000);
    });
  }
  function middleKnow(){
    return MiddleArt.know(middleKnown)+'<section class="middle-know-cards">'+MiddleData.known.slice(0,middleKnown).map(row=>
      '<button data-middle-say="'+row.cue+'" '+(middleBusy?'disabled':'')+'>'+row.word+'</button>').join('')+'</section>'+
      (middleKnown>=4?'':'<p class="middle-bake-hint" role="status">点一下串好的吐司，看看有什么变化。</p>'+
        '<button class="middle-know-press" data-middle-know aria-label="点吐司认识中字" '+(middleBusy?'disabled':'')+'>☞</button>');
  }
  function middleReveal(){
    if(inBackground()||middleBusy||middleKnown>=4)return;
    const index=++middleKnown;middleBusy=true;render();
    afterVoice(lesson.knowSounds[index-1],1150,7700,()=>{
      middleBusy=false;render();
      if(index===4)later(()=>sceneTo('read'),1000);
    });
  }
  function headKnow(){
    return HeadArt.know(headKnown)+'<section class="head-know-cards">'+HeadData.known.slice(0,headKnown).map((w,n)=>
      '<button data-head-say="'+lesson.knowSounds[n]+'" '+(headBusy?'disabled':'')+'>'+w+'</button>').join('')+'</section>'+
      (headKnown===4?'':'<p class="head-race-tip" role="status">点一点赛车手的头盔。</p><button class="head-know-press" data-head-know aria-label="点头盔认识头字" '+(headBusy?'disabled':'')+'>☞</button>');
  }
  function headReveal(){
    if(inBackground()||headBusy||headKnown>=4)return;
    const index=++headKnown;headBusy=true;render();
    afterVoice(lesson.knowSounds[index-1],1150,7700,()=>{
      headBusy=false;render();
      if(index===4)later(()=>sceneTo('read'),1000);
    });
  }
  function dadLearn(){
    const a=DadData.cast.find(c=>c.id===DadData.trail[dadStage.round]);
    const reunion=dadStage.phase==='reunion';
    return DadArt.canyon()+DadData.cast.filter(c=>reunion&&a===c||!dadStage.paired.includes(c.id)).map(c=>
      '<button class="dad-snake '+(c.id===dadStage.miss?'dad-wrong':'')+'" data-dad-choice="'+c.id+
      '" aria-label="'+c.label+'" style="left:'+c.left+'%;top:'+c.top+'%" '+(reunion?'disabled':'')+'>'+DadArt.snake(c)+'</button>').join('')+
      (a?'<div class="dad-baby '+(reunion?'reunion':'')+'" aria-hidden="true" style="--join-x:'+(a.left-16)+'%;--join-y:'+(a.top-1)+'%">'+DadArt.snake(a,true)+'</div>':'')+
      (reunion?'<span class="dad-join-word" style="--dad-x:'+a.left+'%;--dad-y:'+(a.top-12)+'%" aria-hidden="true">爸</span>':'')+
      '<p class="small-hint" role="status">'+(reunion?'小巴蛇找到爸爸啦！':a?'点颜色一样的巴蛇爸爸。':'五条小巴蛇都找到爸爸啦！')+'</p>'+
      (dadStage.phase==='done'?petals():'');
  }
  function dadChoose(who){
    if(inBackground())return;
    const after=DadData.choose(dadStage,who);
    if(after===dadStage)return;
    dadStage=after;render();
    if(after.phase==='reunion'){
      jingle(true);say('dad-ba');
      later(()=>{if(!isDad()||scene!=='learn'||dadStage!==after)return;
        dadStage=DadData.advance(after);render();
        if(dadStage.phase==='done'){awardShellStage('learn');later(()=>sceneTo('know'),1250);}
      },1500);
    }else jingle(false);
  }
  function dadKnow(){
    return DadArt.know(dadKnown)+'<section class="soil-cards">'+DadData.known.slice(0,dadKnown).map((w,n)=>
      '<button data-dad-say="'+lesson.knowSounds[n]+'" '+(dadBusy?'disabled':'')+'>'+w+'</button>').join('')+'</section>'+
      (dadKnown===4?'':'<p class="small-hint" role="status">点爸爸，展开新字和词语。</p>'+
        '<button class="small-know-tap grain-know-tap" data-dad-know aria-label="认识爸字" '+(dadBusy?'disabled':'')+'>☞</button>');
  }
  function dadReveal(){
    if(inBackground()||dadBusy||dadKnown>=4)return;
    const index=++dadKnown;dadBusy=true;render();
    afterVoice(lesson.knowSounds[index-1],1150,7700,()=>{
      dadBusy=false;render();if(index===4){awardShellStage('know');later(()=>sceneTo('read'),1000);}
    });
  }
  function nineLearn(){
    const end=NineTrack.solved(nineRot);
    return NineArt.learn(nineRot,end)+(end?petals():'<div class="nine-buttons" aria-label="旋转九个路块">'+nineRot.map((q,i)=>
      '<button class="nine-tile" data-nine-tile="'+i+'" data-rotation="'+q+'" aria-label="旋转路块 '+(i+1)+'">'+(i+1)+'</button>').join('')+'</div>')+
      '<p class="small-hint" role="status">'+(end?'两辆赛车都到了！':'点方格旋转，接通两条赛道。')+'</p>';
  }
  function nineTurn(index){
    if(inBackground())return;
    const prev=nineRot;nineRot=NineTrack.turn(nineRot,index);
    if(nineRot===prev)return;
    render();
    if(NineTrack.connected(nineRot,index))jingle(true);
    if(NineTrack.solved(nineRot)){awardShellStage('learn');later(()=>sceneTo('know'),3300);}
  }
  function nineKnow(){
    return NineArt.know(nineKnown)+'<section class="soil-cards">'+NineData.words.slice(0,nineKnown).map((w,n)=>
      '<button data-nine-say="'+lesson.knowSounds[n]+'" '+(nineBusy?'disabled':'')+'>'+w+'</button>').join('')+'</section>'+
      (nineKnown===4?'':'<p class="small-hint" role="status">点赛道，认识「九」。</p>'+
       '<button class="small-know-tap grain-know-tap" data-nine-know aria-label="点赛道" '+(nineBusy?'disabled':'')+'>☞</button>');
  }
  function nineReveal(){
    if(inBackground()||nineBusy||nineKnown>=4)return;
    const i=++nineKnown;nineBusy=true;render();
    afterVoice(lesson.knowSounds[i-1],1150,7700,()=>{
      nineBusy=false;render();if(i===4){awardShellStage('know');later(()=>sceneTo('read'),1000);}
    });
  }
  function adaptedReadNote(){return '<p class="adapted-read-note">此段跟读为改编</p>';}
  function moonLearn(){
    const st=moonRoute,pt=MoonRoute.path[st.step];
    return MoonArt.rail(st)+(st.finished?petals():'<button class="moon-rail-hit" data-moon-move aria-label="移动月亮" style="left:'+pt[0]/10+'%;top:'+pt[1]/5.62+'%">移动月亮</button>')+
      '<p class="small-hint" role="status">'+(st.finished?'把星星送到啦！':'点月亮，或向左滑，沿轨道前进。')+'</p>';
  }
  function moonMove(){
    if(inBackground())return;
    const prev=moonRoute;moonRoute=MoonRoute.advance(moonRoute);
    if(moonRoute===prev)return;
    render();
    if(moonRoute.turn!==prev.turn)jingle(true);
    if(moonRoute.finished){awardShellStage('learn');later(()=>sceneTo('know'),1900);}
  }
  function attachMoon(){
    const b=shell.querySelector('[data-moon-move]');if(!b)return;
    let x=null;
    b.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0){x=e.clientX;b.setPointerCapture(e.pointerId);}});
    b.addEventListener('pointerup',e=>{if(x!==null&&e.isPrimary){const d=x-e.clientX;x=null;if(d>22||Math.abs(d)<12)moonMove();}});
    b.addEventListener('pointercancel',()=>{x=null;});
  }
  function moonKnow(){
    return MoonArt.know(moonKnown)+'<section class="soil-cards">'+MoonRoute.know.slice(0,moonKnown).map((w,n)=>
      '<button data-moon-say="'+lesson.knowSounds[n]+'" '+(moonBusy?'disabled':'')+'>'+w+'</button>').join('')+'</section>'+
      (moonKnown===4?'':'<p class="small-hint" role="status">点月亮，看看它的变化。</p>'+
       '<button class="small-know-tap grain-know-tap" data-moon-know aria-label="点月亮" '+(moonBusy?'disabled':'')+'>☞</button>');
  }
  function moonReveal(){
    if(inBackground()||moonBusy||moonKnown>=4)return;
    const i=++moonKnown;moonBusy=true;render();
    afterVoice(lesson.knowSounds[i-1],1150,7700,()=>{
      moonBusy=false;render();if(i===4){awardShellStage('know');later(()=>sceneTo('read'),1000);}
    });
  }
  function grainTip(){
    const st=grainState,n=GrainField.cells(st.round).length;
    if(st.phase==='done')return '三块田都收好啦！';
    if(st.phase!=='select')return '农夫正在收禾穗。';
    return st.picked.length===0?'从有禾穗的格子开始，滑着连起来。':'连起相邻的禾穗 '+st.picked.length+'／'+n;
  }
  function grainLearn(){
    const st=grainState, crops=GrainField.cells(st.round), width=GrainField.fields[st.round][0].length;
    return '<div class="grain-live" data-grain-field="'+st.round+'" data-grain-phase="'+st.phase+'">'+GrainArt.learn(st)+'</div>'+
      '<div class="grain-hit" role="group" aria-label="滑动选择禾穗">'+GrainArt.boxes(st.round).map(z=>'<button data-grain-cell="'+z.i+'" tabindex="'+(crops.includes(z.i)?'0':'-1')+
       '" aria-label="第'+(Math.floor(z.i/width)+1)+'行第'+(z.i%width+1)+'列'+(crops.includes(z.i)?'禾穗':'空地')+'" aria-pressed="false" style="left:'+
       (z.x-z.w*.5)/9.6+'%;top:'+(z.y-10)/5.4+'%;width:'+z.w/9.6+'%;height:'+(z.h+13)/5.4+'%"></button>').join('')+
      '</div><p class="small-hint grain-tip" role="status">'+grainTip()+'</p>'+(st.phase==='done'?petals():'');
  }
  function patchGrain(){
    const st=grainState,live=shell.querySelector('.grain-live');
    if(!live)return;
    live.dataset.grainPhase=st.phase;live.innerHTML=GrainArt.learn(st);
    for(const b of shell.querySelectorAll('[data-grain-cell]')){
      const pressed=String(st.picked.includes(Number(b.dataset.grainCell)));
      if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed);
    }
    const tip=shell.querySelector('.grain-tip'),msg=grainTip();if(tip.textContent!==msg)tip.textContent=msg;
  }
  function grainPick(i){
    if(inBackground())return;
    const prev=grainState;grainState=GrainField.pick(prev,i);
    if(grainState===prev)return;
    patchGrain();
    if(grainState.phase==='harvest'){jingle(true);later(grainReap,460);}
  }
  function grainReap(){
    if(!isGrain()||scene!=='learn')return;
    const prev=grainState;grainState=GrainField.reap(prev);
    if(grainState===prev)return;
    if(grainState.phase==='done'){render();awardShellStage('learn');later(()=>sceneTo('know'),1400);return;}
    if(grainState.round!==prev.round){render();return;}
    patchGrain();later(grainReap,grainState.phase==='gathered'?750:235);
  }
  function attachGrain(){
    const field=shell.querySelector('.grain-hit');let active=null;
    const visit=e=>{
      const node=document.elementFromPoint(e.clientX,e.clientY);
      const hit=node&&node.closest('[data-grain-cell]');
      if(hit&&field.contains(hit))grainPick(Number(hit.dataset.grainCell));
    };
    field.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||grainState.phase!=='select'||!e.target.closest('[data-grain-cell]'))return;
      e.preventDefault();active=e.pointerId;field.setPointerCapture(active);visit(e);
    });
    field.addEventListener('pointermove',e=>{if(e.pointerId===active)visit(e);});
    field.addEventListener('pointerup',e=>{if(e.pointerId===active){visit(e);active=null;}});
    field.addEventListener('pointercancel',e=>{if(e.pointerId===active)active=null;});
  }
  function grainKnow(){
    const cues=['点禾穗，认识「禾」。','点禾田里的草，看看怎样锄禾。','点一下，看看周围的禾苗。','点禾穗，听一句话。'];
    const cards=words.map(w=>w.word).concat(lesson.sentence).slice(0,grainStep).map((w,n)=>
      '<button data-grain-say="'+lesson.knowSounds[n]+'" '+(grainBusy?'disabled':'')+'>'+w+'</button>').join('');
    return GrainArt.know(grainStep)+'<section class="soil-cards">'+cards+'</section>'+
      (grainStep===4?'':'<p class="small-hint" role="status">'+cues[grainStep]+'</p><button class="small-know-tap grain-know-tap" data-grain-know aria-label="'+
        cues[grainStep]+'" '+(grainBusy?'disabled':'')+'>☞</button>');
  }
  function grainRecognize(){
    if(inBackground()||grainBusy||grainStep>=4)return;
    const i=++grainStep;grainBusy=true;render();
    afterVoice(lesson.knowSounds[i-1],1150,7700,()=>{
      grainBusy=false;render();if(i===4){awardShellStage('know');later(()=>sceneTo('read'),1000);}
    });
  }
  function smallStatus(k){
    if(k.phase==='ready')return '点「小」开始，看准发亮的按钮，把辣椒变小。';
    if(k.phase==='retry')return k.hearts?'没躲过去。点「小」再试这一段。':'没关系，点「小」重新出发。';
    if(k.phase==='done')return '小辣椒钻进杯子，坐上小车啦！';
    if(SmallRun.proximity(k))return '现在点「小」，变小躲过去！';
    return k.phase==='passed'?'躲过去啦！':'看前面的厨具，等按钮亮起来。';
  }
  function smallLearn(){
    const k=smallState;
    return '<div id="small-live">'+SmallArt.kitchen(k)+'</div><p class="small-hud" id="small-hearts" aria-label="剩余爱心">'+
      '♥'.repeat(k.hearts)+'♡'.repeat(5-k.hearts)+'</p><p id="small-hint" class="small-hint" role="status">'+smallStatus(k)+'</p>'+
      '<button class="small-go" id="small-shrink" aria-label="变小" data-near="'+SmallRun.proximity(k)+'" '+(k.phase==='done'?'hidden':'')+'>小</button>'+(k.phase==='done'?petals():'');
  }
  function patchSmall(){
    const live=by('small-live');if(!live)return;
    const k=smallState,hint=by('small-hint'),go=by('small-shrink'),hearts=by('small-hearts'),next=smallStatus(k);
    live.innerHTML=SmallArt.kitchen(k);
    if(hint.textContent!==next)hint.textContent=next;
    const n=String(SmallRun.proximity(k));if(go.dataset.near!==n)go.dataset.near=n;
    const score='♥'.repeat(k.hearts)+'♡'.repeat(5-k.hearts);if(hearts.textContent!==score)hearts.textContent=score;
  }
  function smallTick(now){
    smallFrame=0;
    if(scene!=='learn'||!isSmall())return;
    if(inBackground()){smallLast=0;smallFrame=requestAnimationFrame(smallTick);return;}
    if(!smallLast)smallLast=now;
    const dt=now-smallLast;
    if(dt>=36){
      smallLast=now;const prev=smallState;smallState=SmallRun.tick(prev,dt);
      if(smallState!==prev)patchSmall();
      if(smallState.phase==='passed'&&prev.phase!=='passed')jingle(true);
      if(smallState.phase==='retry'&&prev.phase!=='retry'){jingle(false);return;}
      if(smallState.phase==='done'){render();awardShellStage('learn');later(()=>sceneTo('know'),1600);return;}
    }
    smallFrame=requestAnimationFrame(smallTick);
  }
  function smallShrink(){
    if(inBackground())return;
    smallState=SmallRun.shrink(smallState);patchSmall();
    if(smallState.phase==='run'&&!smallFrame){smallLast=0;smallFrame=requestAnimationFrame(smallTick);}
  }
  function smallKnow(){
    const i=smallKnowStep;
    const cues=['点小辣椒，认识「小」。','看看小车运来的辣椒。','点一下，看看小狗。','点小狗，听一句话。'];
    const cards=words.map(w=>w.word).concat(lesson.sentence).slice(0,i).map((w,n)=>
      '<button data-small-say="'+lesson.knowSounds[n]+'" '+(smallKnowBusy?'disabled':'')+'>'+w+'</button>').join('');
    return SmallArt.know(i)+'<section class="soil-cards" data-small-know-step="'+i+'">'+cards+'</section>'+
      (i===4?'':'<p class="small-hint" role="status">'+cues[i]+'</p><button class="small-know-tap" data-small-know aria-label="'+cues[i]+'" '+(smallKnowBusy?'disabled':'')+'>☞</button>');
  }
  function smallRecognize(){
    if(inBackground()||smallKnowBusy||smallKnowStep>=4)return;
    const i=++smallKnowStep;smallKnowBusy=true;render();
    afterVoice(lesson.knowSounds[i-1],1150,7700,()=>{
      smallKnowBusy=false;render();if(i===4){awardShellStage('know');later(()=>sceneTo('read'),1000);}
    });
  }
  function soilLearn(){
    const s=soilState;
    const tips={approach:'点右箭头，开到土堆边。',collect:'点左边的「土」装土，再点右箭头。',atPit:'点右箭头，把土倒进坑里。',push:'点右箭头，把土推到大坑里。',cross:'坑填好了，点箭头开过去。',done:'四个坑都填好啦！'};
    const btn=(key,label,glyph)=>'<button class="soil-control" data-soil-action="'+key+'" aria-label="'+label+'" '+(soilBusy?'disabled':'')+'>'+glyph+'</button>';
    return '<div class="soil-frame" data-soil-phase="'+s.phase+'" data-soil-cargo="'+s.cargo+'" data-soil-filled="'+s.filled+'">'+SoilWorksiteArt.landscape(s,soilEffect)+'</div>'+
      '<p class="soil-counter">'+(s.phase==='done'?4:s.round)+'／4</p><p class="soil-tip" role="status">'+(soilNotice||tips[s.phase])+'</p>'+
      (s.phase==='done'?petals():(s.round<3?btn('soil','装土','土'):'')+btn('forward','前进','➜'));
  }
  function soilMove(action){
    if(inBackground()||soilBusy)return;
    const before=soilState,next=SoilWorksite.act(before,action);
    if(before===next){
      if(before.phase==='collect'&&action==='forward'){soilNotice='还要装土。点左边的「土」。';const tip=shell.querySelector('.soil-tip');if(tip)tip.textContent=soilNotice;}
      return;
    }
    soilNotice='';soilBusy=true;soilState=next;soilEffect=action==='soil'?'dug':next.filled>before.filled?'filled':'moved';render();
    if(next.phase==='cross')jingle(true);
    later(()=>{soilBusy=false;soilEffect='';
      if(next.phase==='done'){awardShellStage('learn');later(()=>sceneTo('know'),920);}
      else render();
    },next.phase==='done'?700:520);
  }
  function soilKnow(){
    const i=soilKnowStep;
    const titles=['点土堆，认识「土」。','点挖掘机，看看怎么挖土。','再点一下，挖出土豆。','点一下，听完整句子。'];
    const cards=SoilWorksite.recognize.slice(0,i).map((w,n)=>'<button data-soil-say="'+lesson.knowSounds[n]+'" '+(soilKnowBusy?'disabled':'')+'>'+w+'</button>').join('');
    return SoilLessonArt.know(i)+'<section class="soil-cards" data-soil-know-step="'+i+'" aria-label="识字卡">'+cards+'</section>'+
      (i===4?'':'<p class="soil-tip" role="status">'+titles[i]+'</p><button aria-label="'+titles[i]+'" class="soil-know-next" data-soil-know '+(soilKnowBusy?'disabled':'')+'>☞</button>');
  }
  function soilRecognize(){
    if(inBackground()||soilKnowBusy||soilKnowStep>=4)return;
    const i=++soilKnowStep;soilKnowBusy=true;render();
    afterVoice(lesson.knowSounds[i-1],1150,7700,()=>{
      soilKnowBusy=false;render();
      if(i===4){awardShellStage('know');later(()=>sceneTo('read'),1000);}
    });
  }
  function shangLearn(){
    const n=shLearnStep;
    const tips=['点右下角的叶子泡泡。','点上方的叶子泡泡，让叶子往上爬。','点右边的叶子泡泡，长出短枝。'];
    const leaf='<svg viewBox="0 0 42 38" aria-hidden="true"><path d="M22 32C4 27 4 17 10 16q5-2 10 5C13 3 28 1 32 10q5 14-10 22" fill="#6fbf55"/><path d="M22 32l3-14m-3 12-9-9" fill="none" stroke="#459a54" stroke-width="2"/></svg>';
    return '<div data-sh-learn-step="'+n+'" aria-busy="'+shLearnBusy+'">'+ShangArt.learn(n,shLearnBusy)+'</div>'+
      (n<3?tips.map((tip,i)=>i<n?'':'<button class="sh-leaf" type="button" aria-label="'+tip+'" aria-current="'+(i===n)+'" data-sh-leaf="'+i+'" '+(shLearnBusy?'disabled':'')+'>'+leaf+'</button>').join(''):'')+
      (n===4?'<button class="sh-climb-btn" type="button" data-sh-climb aria-label="点上，帮小猴子摘桃子">上</button>':'')+
      (n===6?petals():'')+
      '<p class="sh-tip" role="status">'+(shLearnTip||(n<3?tips[n]:n===3?'叶子长成「上」啦！':n===4?'点击右边的「上」，帮小猴子摘桃。':n===5?'小猴子向上爬，够到桃子啦！':'小猴子摘到桃子啦！'))+'</p>';
  }
  function advanceShangLearn(button){
    if(inBackground()||shLearnBusy)return;
    const n=shLearnStep;
    if(button.hasAttribute('data-sh-leaf')&&n<3){
      if(Number(button.dataset.shLeaf)!==n){const tip=shell.querySelector('.sh-tip');shLearnTip='先点发亮的叶子泡泡。';if(tip)tip.textContent=shLearnTip;jingle(false);return;}
      shLearnTip='';shLearnBusy=true;shLearnStep++;render();jingle(true);
      later(()=>{if(shLearnStep===3){shLearnStep=4;jingle(true);}shLearnBusy=false;render();},n===2?1250:940);
    }else if(button.hasAttribute('data-sh-climb')&&n===4){
      shLearnBusy=true;shLearnStep=5;render();
      afterVoice(lesson.sound,2520,7500,()=>{shLearnStep=6;shLearnBusy=false;render();awardShellStage('learn');later(()=>sceneTo('know'),1080);});
    }
  }
  function shangKnow(){
    const n=shKnowStep;
    const tips=['点木头，认识「上」。','点一下树干，看看小松鼠怎样上树。','再点一下，看看小松鼠向哪里爬。','点树枝，看看树上长了什么。'];
    const cards=words.map(w=>w.word).concat(lesson.sentence).slice(0,n).map((w,i)=>
      '<button data-sh-say="'+lesson.knowSounds[i]+'" '+(shKnowBusy?'disabled':'')+'>'+w+'</button>').join('');
    return ShangArt.know(n,shKnowBusy)+'<section class="sh-cards" data-sh-know-step="'+n+'" aria-label="识字卡">'+cards+'</section>'+
      (n<4&&!shKnowBusy?'<button class="sh-branch-hit" type="button" data-sh-know="'+n+'" aria-label="'+tips[n]+'">☞</button><p class="sh-tip" role="status">'+tips[n]+'</p>':'');
  }
  function advanceShangKnow(){
    if(inBackground()||shKnowBusy||shKnowStep>=4)return;
    const n=++shKnowStep;shKnowBusy=true;render();
    afterVoice(lesson.knowSounds[n-1],1500,7700,()=>{
      shKnowBusy=false;
      if(n===4){render();awardShellStage('know');later(()=>sceneTo('read'),1100);}
      else render();
    });
  }
  function geKnow(){
    const n=geKnowStep;
    const tips=['点稻草人，认识「个」。','点中间的西瓜，看看怎么分成「半个」。','再点西瓜，合成「整个」。','点稻草人，听一句话。'];
    const actions=['认识个','分开西瓜','合起西瓜','听西瓜地的句子'];
    const cards=words.map(w=>w.word).concat(lesson.sentence).slice(0,n).map((w,i)=>
      '<button data-ge-say="'+lesson.knowSounds[i]+'" '+(geKnowBusy?'disabled':'')+'>'+w+'</button>').join('');
    return GeArt.know(n)+'<section class="stone-words ge-words" data-ge-know-step="'+n+'" aria-label="识字卡">'+cards+'</section>'+
      (n<4&&!geKnowBusy?'<button type="button" class="ge-know-touch" data-ge-know="'+n+'" aria-label="'+actions[n]+'">☞</button>'+
       '<p class="fire-tip" role="status">'+tips[n]+'</p>':'');
  }
  function advanceGeKnow(){
    if(inBackground()||geKnowBusy||geKnowStep>=4)return;
    const n=++geKnowStep;geKnowBusy=true;render();
    afterVoice(lesson.knowSounds[n-1],1150,7700,()=>{
      geKnowBusy=false;render();
      if(n===4){awardShellStage('know');later(()=>sceneTo('read'),1100);}
    });
  }
  function personLearn(){
    const part=PersonWalk.sectionAt(personWalk.index),side={left:'左',right:'右'},foot=personWalk.foot;
    const label=personWalk.ended?'到彩旗啦！':personWalk.recovery?'站稳，点'+side[foot]+'脚印。':
      (personEvent==='hint'?'换一只脚，点':'轮流踩高跷，点')+side[foot]+'脚印。';
    const stamp='<svg viewBox="0 0 50 68" aria-hidden="true"><path d="M37 33C30 16 11 19 10 34c-1 12 9 10 9 19 0 10 18 10 17-2-.5-5-3-7 1-18z"/><circle cx="10" cy="21" r="5"/><circle cx="20" cy="15" r="5"/><circle cx="30" cy="14" r="5"/><circle cx="40" cy="18" r="5"/></svg>';
    return '<div data-ren-step="'+personWalk.index+'" data-ren-terrain="'+part.id+'" data-ren-event="'+personEvent+'" data-ren-recovery="'+(personWalk.recovery||'')+'">'+
      PersonArt.walk(personWalk,personEvent)+'</div>'+(!personWalk.ended?['left','right'].map(k=>
       '<button type="button" class="ren-foot" data-ren-foot="'+k+'" aria-label="踩'+side[k]+'脚印" aria-current="'+(k===foot)+'" '+(personBusy?'disabled':'')+'>'+stamp+'</button>').join(''):'')+
      '<p class="fire-tip" role="status">'+label+'</p>';
  }
  function advancePerson(foot){
    if(inBackground()||personBusy||personWalk.ended)return;
    const choice=PersonWalk.step(personWalk,foot);
    personWalk=choice.state;personEvent=choice.event;
    if(choice.event==='hint'){render();return;}
    personBusy=true;render();jingle(choice.event!=='slip');
    later(()=>{
      personBusy=false;
      if(personWalk.ended){awardShellStage('learn');later(()=>sceneTo('know'),1150);}
      else{if(personEvent!=='slip')personEvent='';render();}
    },choice.event==='slip'?880:540);
  }
  function personKnow(){
    const i=personKnowStep;
    return PersonArt.know(i)+'<section class="stone-words ren-words" data-ren-know-step="'+i+'" aria-label="识字卡">'+
      words.map(w=>w.word).concat(lesson.sentence).slice(0,i).map((w,j)=>
        '<button type="button" data-ren-say="'+lesson.knowSounds[j]+'" '+(personKnowBusy?'disabled':'')+'>'+w+'</button>').join('')+'</section>'+
      (i<4&&!personKnowBusy?'<button type="button" class="ren-curtain-touch" data-ren-know aria-label="'+
        ['认识人','打开左边的帘子','打开右边的帘子','听完整句子'][i]+'" style="'+(i===1?'left:67%':i===0?'left:55%':'')+'">☞</button>'+
       '<p class="fire-tip" role="status">'+['点小男孩，认识人。','点左边的帘子。','点右边的帘子。','点小伙伴，听一句话。'][i]+'</p>':'');
  }
  function advancePersonKnow(){
    if(inBackground()||personKnowBusy||personKnowStep>=4)return;
    const n=++personKnowStep;personKnowBusy=true;render();
    afterVoice(lesson.knowSounds[n-1],1050,7600,()=>{
      personKnowBusy=false;render();
      if(n===4){awardShellStage('know');later(()=>sceneTo('read'),1100);}
    });
  }
  function fieldLearn(){
    const n=fieldStep,i=n%4,verbs=['播种','浇水','收番茄'],verb=verbs[Math.min(2,Math.floor(n/4))];
    return '<div data-field-step="'+n+'" data-field-busy="'+fieldBusy+'">'+FieldArt.garden(n,fieldBusy)+'</div>'+
      (n<12&&!fieldBusy?'<button class="field-row" type="button" data-field-row aria-label="第 '+(i+1)+' 行'+verb+'" style="top:'+[29,42,59,75][i]+'%">'+verb+'</button>':'')+
      '<span class="field-count">'+verb+' '+(n===12?4:i)+' / 4 行</span><p class="fire-tip" role="status">'+
      (n===12?'番茄都装上小卡车啦！':fieldBusy?'正在'+verb+'…':'点发亮的那一行，'+verb+'。')+'</p>';
  }
  function advanceField(){
    if(fieldBusy||fieldStep>=12||inBackground())return;
    fieldBusy=true;render();jingle(true);
    later(()=>{
      fieldStep++;fieldBusy=false;render();
      if(fieldStep===12){awardShellStage('learn');later(()=>sceneTo('know'),1250);}
    },1150);
  }
  function fieldKnow(){
    return FieldArt.know(fieldKnowStep)+
      '<section class="stone-words" data-field-know-step="'+fieldKnowStep+'" aria-label="识字卡">'+
      words.map(w=>w.word).concat(lesson.sentence).slice(0,fieldKnowStep).map((w,j)=>
        '<button data-field-say="'+lesson.knowSounds[j]+'" '+(fieldKnowBusy?'disabled':'')+'>'+w+'</button>').join('')+'</section>'+
      (fieldKnowStep<4&&!fieldKnowBusy?'<button class="field-know-button" data-field-know aria-label="'+
        ['认识田字','看看水田','看看稻田','听完整句子'][fieldKnowStep]+'">☞</button><p class="fire-tip">点小伙伴，看看田里有什么。</p>':'');
  }
  function advanceFieldKnow(){
    if(fieldKnowBusy||fieldKnowStep===4||inBackground())return;
    const i=++fieldKnowStep;fieldKnowBusy=true;render();
    afterVoice(lesson.knowSounds[i-1],1000,8000,()=>{
      fieldKnowBusy=false;render();
      if(i===4){awardShellStage('know');later(()=>sceneTo('read'),1000);}
    });
  }
  function stoneLearn(){
    return '<div data-stone-loads="'+stoneLoads+'" data-stone-busy="'+stoneBusy+'">'+StoneArt.learn(stoneLoads,stoneBusy)+'</div>'+
      (stoneLoads<4&&!stoneBusy?'<button class="stone-button stone-hammer" data-stone-hammer aria-label="用锤子敲石块">敲一敲</button>':'')+
      '<span class="stone-counter">运石 '+stoneLoads+' / 4</span><p class="fire-tip" role="status">'+
      (stoneLoads===4?'石字搭好啦！':stoneBusy?'石块装上车啦！':'点锤子敲石块，帮小蚂蚁把它运过去。')+'</p>';
  }
  function strikeStone(){
    if(stoneBusy||stoneLoads>=4||inBackground())return;
    stoneBusy=true;render();jingle(true);
    later(()=>{
      stoneLoads++;stoneBusy=false;render();
      if(stoneLoads===4){awardShellStage('learn');afterVoice(lesson.sound,650,6500,()=>sceneTo('know'));}
    },1320);
  }
  function stoneKnow(){
    return StoneArt.recognition(stoneKnowStep)+
      '<section class="stone-words" data-stone-step="'+stoneKnowStep+'" aria-label="识字卡">'+
      words.map(w=>w.word).concat(lesson.sentence).slice(0,stoneKnowStep).map((w,j)=>
        '<button data-stone-say="'+lesson.knowSounds[j]+'" '+(stoneKnowBusy?'disabled':'')+'>'+w+'</button>').join('')+'</section>'+
      (stoneKnowStep<4&&!stoneKnowBusy?'<button class="stone-button stone-know-button" data-stone-know aria-label="'+
        ['认识石字','认识落石','认识石头','听完整句子'][stoneKnowStep]+'">☞</button><p class="fire-tip">点小伙伴，看看有哪些词。</p>':'');
  }
  function advanceStoneKnow(){
    if(stoneKnowBusy||stoneKnowStep===4||inBackground())return;
    const i=++stoneKnowStep;stoneKnowBusy=true;render();
    afterVoice(lesson.knowSounds[i-1],1000,8000,()=>{
      stoneKnowBusy=false;render();
      if(i===4){awardShellStage('know');later(()=>sceneTo('read'),1000);}
    });
  }
  function rainLearn(){
    const s=rainState;
    return '<div class="rain-picture" data-rain-caught="'+s.used.length+'" data-rain-active="'+s.active+'">'+RainArt.valley(s)+'</div>'+
      (s.done?'':RainCatch.clouds.map(([x,y,type],i)=>'<button class="rain-cloud '+type+'" type="button" aria-label="'+
        (type==='dark'?'到第 '+(i+1)+' 朵雨云接水':'第 '+(i+1)+' 朵浅色云')+'" data-rain-cloud="'+i+'" style="left:'+(x/10)+'%;top:'+(y/5+2)+'%" '+
        (s.active>=0||s.used.indexOf(i)>=0?'disabled':'')+'>'+ (type==='dark'&&s.used.indexOf(i)<0?'↓':'')+'</button>').join('')+
      '<button class="rain-bath" type="button" aria-label="拖动浴盆接雨" style="left:'+(s.x/10)+'%" '+(s.active>=0?'disabled':'')+'>↔</button>')+
      '<p class="fire-tip" id="rain-tip" role="status">'+(s.done?'浴盆装满啦！':s.active>=0?'接住雨水啦！':'点深灰色的云，或把浴盆拖到它下面。')+'</p>'+
      '<span class="rain-counter">接雨 '+s.used.length+' / '+RainCatch.total+'</span>';
  }
  function rainSelect(i){
    if(inBackground())return;
    const next=RainCatch.select(rainState,i);
    if(next===rainState){
      const tip=by('rain-tip');
      if(tip&&rainState.active<0&&!rainState.done)tip.textContent='浅色云或接过的云没有雨，换一朵深灰色的。';
      return;
    }
    rainState=next;render();
    later(()=>{
      rainState=RainCatch.fill(rainState);render();
      if(rainState.done){awardShellStage('learn');later(()=>sceneTo('know'),1600);}
    },980);
  }
  function bindRainBath(){
    const hit=shell.querySelector('.rain-bath'),cart=shell.querySelector('[data-rain-cart]');
    if(!hit||!cart)return;
    let pointer=null,start=0,last=0;
    function move(e){
      if(pointer!==e.pointerId)return;
      const box=shell.getBoundingClientRect();
      last=Math.max(138,Math.min(875,(e.clientX-box.left)*1000/box.width));
      cart.setAttribute('transform','translate('+last+' 0)');
      hit.style.left=(last/10)+'%';
    }
    function startDrag(e){
      if(pointer!==null||rainState.active>=0)return;
      pointer=e.pointerId;start=e.clientX;last=rainState.x;
      hit.setPointerCapture(pointer);
    }
    function finish(e){
      if(pointer!==e.pointerId)return;
      pointer=null;
      if(e.type==='pointerup'&&Math.abs(e.clientX-start)>12){
        const idx=RainCatch.near(last);
        const before=rainState;
        if(Math.abs(RainCatch.clouds[idx][0]-last)<65){rainSelect(idx);if(before!==rainState)return;}
      }
      cart.setAttribute('transform','translate('+rainState.x+' 0)');hit.style.left=(rainState.x/10)+'%';
    }
    hit.addEventListener('pointerdown',startDrag);hit.addEventListener('pointermove',move);
    hit.addEventListener('pointerup',finish);hit.addEventListener('pointercancel',finish);
  }
  function rainKnow(){
    const n=rainKnowPhase, words=lesson.words.map(w=>w.word).concat(lesson.sentence);
    return RainArt.know(n)+'<section class="fly-vocabulary fire-vocabulary" data-rain-know-step="'+n+'" aria-label="识字卡">'+words.slice(0,n).map((w,i)=>
      '<button data-rain-say="'+lesson.knowSounds[i]+'" '+(rainKnowBusy?'disabled':'')+'>'+w+'</button>').join('')+'</section>'+
      (n<4&&!rainKnowBusy?'<button class="fire-know-hit rain-know rain-know-'+n+'" data-rain-know aria-label="'+['看雨字','看看大雨','看看雨伞','听完整句子'][n]+'">☞</button><p class="fire-tip">点一下'+(n<3?'雨云':'小伙伴的雨伞')+'。</p>':'');
  }
  function nextRainKnow(){
    if(rainKnowBusy||inBackground()||rainKnowPhase>=4)return;
    const n=++rainKnowPhase;rainKnowBusy=true;render();
    afterVoice(lesson.knowSounds[n-1],1100,8500,()=>{
      rainKnowBusy=false;render();
      if(n===4){awardShellStage('know');later(()=>sceneTo('read'),1000);}
    });
  }
  function windLearn(){
    const n=windLevel;
    return '<div class="wind-level-'+n+'" data-wind-step="'+n+'">'+WindArt.lawn(n,n===4)+'</div>'+
      '<div class="wind-controls" aria-label="风力档位">'+[1,2,3,4].map(level=>'<button data-wind-level="'+level+'" aria-label="第 '+level+' 档" aria-pressed="'+(level===n)+'" '+(level!==n+1?'disabled':'')+'>'+level+'</button>').join('')+'</div>'+
      (n<4?'<button class="wind-lever" data-wind-level="'+(n+1)+'" aria-label="拨动风扇拨杆">↗</button>':'')+
      '<p class="fire-tip" role="status">'+['点右侧拨杆，打开风扇。','再拨一次，看看蒲公英。','把风调大，看看小伙伴。','试试最强的一档！','四档风都试过啦！'][n]+'</p>';
  }
  function windKnow(){
    const n=windKnowPhase, words=lesson.words.map(w=>w.word).concat(lesson.sentence);
    return '<div class="wind-know-art">'+WindArt.know(n)+'</div>'+
      '<section class="fly-vocabulary fire-vocabulary" data-wind-know-step="'+n+'" aria-label="识字卡">'+words.slice(0,n).map((w,i)=>
        '<button data-wind-say="'+lesson.knowSounds[i]+'" '+(windKnowBusy?'disabled':'')+'>'+w+'</button>').join('')+'</section>'+
      (n<4&&!windKnowBusy?'<button class="fire-know-hit wind-know" data-wind-know aria-label="'+['看风字','开风扇','转风车','看三座风车'][n]+'">☞</button><p class="fire-tip">点一下画面里的'+(n<2?'风扇':'风车')+'。</p>':'');
  }
  function nextWindKnow(){
    if(windKnowBusy||inBackground()||windKnowPhase>=4)return;
    const n=++windKnowPhase;windKnowBusy=true;render();
    afterVoice(lesson.knowSounds[n-1],1100,8500,()=>{
      windKnowBusy=false;render();
      if(n===4){awardShellStage('know');later(()=>sceneTo('read'),1000);}
    });
  }
  function fireKnow(){
    const n=fireKnowPhase,words=lesson.words.map(w=>w.word).concat(lesson.sentence);
    const hints=['点一下木柴上的火苗。','点一下粉色喇叭小伙伴。','点一下火锅。','听一听这个句子。'];
    const actions=['看火苗','让小伙伴吹出大火','看火锅','听句子'];
    return FireScenes.know(n)+`<section class="fly-vocabulary fire-vocabulary" data-fire-know-step="${n}" aria-label="识字卡">${words.slice(0,n).map((w,i)=>
      '<button data-fire-say="'+lesson.knowSounds[i]+'" '+(fireKnowBusy?'disabled':'')+'>'+w+'</button>').join('')}</section>
      ${n<4&&!fireKnowBusy?'<button class="fire-know-hit fire-know-'+n+'" data-fire-know aria-label="'+actions[n]+'">☞</button><p class="fire-tip" role="status">'+hints[n]+'</p>':''}`;
  }
  function nextFireKnow(){
    if(fireKnowBusy||inBackground()||fireKnowPhase>=4)return;
    fireKnowBusy=true;const n=++fireKnowPhase;render();
    afterVoice(lesson.knowSounds[n-1],n===1?1500:1150,8600,()=>{
      fireKnowBusy=false;render();
      if(n===4){awardShellStage('know');later(()=>sceneTo('read'),1100);}
    });
  }
  function waterKnow(){
    const n=waterKnowPhase,words=lesson.words.map(w=>w.word).concat(lesson.sentence);
    const hints=['点一点击开石头。','点一下小伙伴，看看它怎样踩水。','点一下河边的小伙伴。','点一下河水，看看小鱼。'];
    const actions=['敲石头','让小伙伴踩水','看河水','找小鱼'];
    return WaterScenes.know(n,waterRockTaps)+`<section class="fly-vocabulary water-vocabulary" data-water-know-step="${n}" aria-label="识字卡">${words.slice(0,n).map((w,i)=>
      '<button data-water-say="'+lesson.knowSounds[i]+'" '+(waterKnowBusy?'disabled':'')+'>'+w+'</button>').join('')}</section>
      ${n<4&&!waterKnowBusy?'<button class="water-know-hit water-know-'+n+'" data-water-know aria-label="'+actions[n]+'">☞</button><p class="water-guide" role="status">'+hints[n]+'</p>':''}`;
  }
  function nextWaterKnow(){
    if(waterKnowBusy||inBackground()||waterKnowPhase>=4)return;
    if(waterKnowPhase===0&&waterRockTaps++===0){jingle(true);render();return;}
    waterKnowBusy=true;const n=++waterKnowPhase;render();
    afterVoice(lesson.knowSounds[n-1],n===1?1500:1150,8600,()=>{
      waterKnowBusy=false;render();
      if(n===4){awardShellStage('know');later(()=>sceneTo('read'),1100);}
    });
  }
  function mountainKnow(){
    const n=mountainKnowPhase,words=lesson.words.map(w=>w.word).concat(lesson.sentence);
    return MountainScenes.know(n)+`<section class="fly-vocabulary mt-vocabulary" data-mt-know-step="${n}" aria-label="识字卡">${words.slice(0,n).map((w,i)=>
      '<button data-mt-say="'+lesson.knowSounds[i]+'" '+(mountainKnowBusy?'disabled':'')+'>'+w+'</button>').join('')}</section>
      ${n===0?'<button class="fly-know-hit" data-mt-know aria-label="点山看小猴">☞</button><p class="mountain-tip" role="status">轻点中间的山。</p>':''}`;
  }
  function nextMountainKnow(){
    if(mountainKnowBusy||inBackground()||mountainKnowPhase!==0)return;
    mountainKnowBusy=true;
    function next(){
      const n=++mountainKnowPhase;render();
      afterVoice(lesson.knowSounds[n-1],n===1?1380:1140,8600,()=>{
        if(n===4){mountainKnowBusy=false;render();awardShellStage('know');later(()=>sceneTo('read'),1100);}
        else next();
      });
    }
    next();
  }
  function cloudKnow(){
    const n=cloudKnowPhase, words=lesson.words.map(w=>w.word).concat(lesson.sentence);
    return CloudArt.know(n)+`<section class="fly-vocabulary cloud-vocabulary" data-cloud-know-step="${n}" aria-label="识字卡">${words.slice(0,n).map((w,i)=>
      '<button data-cloud-say="'+lesson.knowSounds[i]+'" '+(cloudKnowBusy?'disabled':'')+'>'+w+'</button>').join('')}</section>
      ${n===0?'<button class="fly-know-hit" data-cloud-know aria-label="点白云认识云">☞</button><p class="cloud-tip" role="status">点一下白云。</p>':''}`;
  }
  function nextCloudKnow(){
    if(cloudKnowBusy||inBackground()||cloudKnowPhase!==0)return;
    cloudKnowBusy=true;
    function next(){
      const n=++cloudKnowPhase;
      render();
      afterVoice(lesson.knowSounds[n-1],n===1?1500:1150,8600,()=>{
        if(n===4){cloudKnowBusy=false;render();awardShellStage('know');later(()=>sceneTo('read'),1100);}
        else next();
      });
    }
    next();
  }
  function flyKnow(){
    const n=flyKnowPhase, words=lesson.words.map(w=>w.word).concat(lesson.sentence);
    return FlyArt.know(n)+`<section class="fly-vocabulary" data-fly-know-step="${n}" aria-label="识字卡">${words.slice(0,n).map((w,i)=>
      '<button data-fly-say="'+lesson.knowSounds[i]+'" '+(flyKnowBusy?'disabled':'')+'>'+w+'</button>').join('')}</section>
      ${n===0?'<button class="fly-know-hit" data-fly-know aria-label="点小鸟认识飞">☞</button><p class="fly-tip" role="status">点一下小鸟。</p>':''}`;
  }
  function nextFlyKnow(){
    if(flyKnowBusy||inBackground()||flyKnowPhase!==0)return;
    flyKnowBusy=true;
    function next(){
      const n=++flyKnowPhase;
      render();
      afterVoice(lesson.knowSounds[n-1],n===1?1500:1150,8600,()=>{
        if(n===4){flyKnowBusy=false;render();awardShellStage('know');later(()=>sceneTo('read'),1100);}
        else next();
      });
    }
    next();
  }
  function paintKnow(){
    const n=paintKnowPhase,ink=n===5,words=lesson.words.map(w=>w.word).concat(lesson.sentence);
    const tips=['点金色画架。','点一下画画的小伙伴。','点画纸，看画家画画。','点画中的龙，听完整句子。'];
    return PaintArt.recognize(n)+`<section class="mouth-word-cards paint-recognize-cards" data-paint-know-stage="${n}" aria-label="识字卡">${words.slice(0,n).map((w,i)=>
      '<button data-paint-say="'+lesson.knowSounds[i]+'" '+(paintKnowBusy?'disabled':'')+'>'+w+'</button>').join('')}</section>
      ${n<4?'<button class="mouth-know-hit paint-know-hit paint-know-hit-'+n+'" data-paint-know aria-label="'+tips[n]+'" '+(paintKnowBusy?'disabled':'')+'><span aria-hidden="true"></span></button>':''}
      <p class="paint-color-hint" role="status">${ink?'画家把龙画好啦！':paintKnowBusy?'先听一听。':tips[n]||''}</p>`;
  }
  function nextPaintKnow(){
    if(paintKnowBusy||inBackground()||paintKnowPhase>=4)return;
    paintKnowPhase++;paintKnowBusy=true;render();
    const final=paintKnowPhase===4;
    afterVoice(lesson.knowSounds[paintKnowPhase-1],final?2500:1300,8000,()=>{
      if(final){paintKnowPhase=5;render();awardShellStage('know');later(()=>sceneTo('read'),1100);return;}
      paintKnowBusy=false;render();
    });
  }
  function bambooKnow(){
    const n=bambooKnowPhase,texts=lesson.words.map(w=>w.word).concat(lesson.sentence);
    const tips=['点两根竹子。','点熊猫的竹筐。','点草地上的竹笋。','点熊猫，听完整的句子。'];
    return BambooArt.recognizer(n)+`<section class="mouth-word-cards" data-bamboo-know-stage="${n}" aria-label="识字卡">${texts.slice(0,n).map((w,i)=>
      '<button data-bamboo-say="'+lesson.knowSounds[i]+'" '+(bambooKnowBusy?'disabled':'')+'>'+w+'</button>').join('')}</section>
      ${n<4?'<button class="mouth-know-hit bamboo-know-hit bamboo-know-hit-'+n+'" data-bamboo-know aria-label="'+tips[n]+'" '+(bambooKnowBusy?'disabled':'')+'><span aria-hidden="true"></span></button>':''}
      <p class="bamboo-instructions" role="status">${bambooKnowBusy?'先听一听。':tips[n]||''}</p>`;
  }
  function nextBambooKnow(){
    if(bambooKnowBusy||inBackground()||bambooKnowPhase>=4)return;
    bambooKnowPhase++;bambooKnowBusy=true;render();
    const final=bambooKnowPhase===4;
    afterVoice(lesson.knowSounds[bambooKnowPhase-1],final?2050:1300,8000,()=>{
      if(final){awardShellStage('know');later(()=>sceneTo('read'),950);return;}
      bambooKnowBusy=false;render();
    });
  }
  function shellKnow(){
    const n=shellKnowPhase,texts=lesson.words.map(w=>w.word).concat(lesson.sentence);
    const tips=['点金色贝壳。','点沙滩，认识贝壳。','再点沙滩，认识扇贝。','看看沙滩上的贝壳。'];
    return ShellArt.recognizer(n)+`<section class="mouth-word-cards" data-shell-know-stage="${n}" aria-label="识字卡">${texts.slice(0,n).map((word,i)=>
      '<button data-shell-say="'+lesson.knowSounds[i]+'" '+(shellKnowBusy?'disabled':'')+'>'+word+'</button>').join('')}</section>
      ${n<4?'<button class="mouth-know-hit shell-know-hit shell-hit-'+n+'" data-shell-know aria-label="'+tips[n]+'" '+(shellKnowBusy?'disabled':'')+'><span aria-hidden="true"></span></button>':''}
      <p class="shell-hint" role="status">${shellKnowBusy?'先听一听。':tips[n]||''}</p>`;
  }
  function nextShellKnow(){
    if(shellKnowBusy||inBackground()||shellKnowPhase>=4)return;
    shellKnowPhase++;shellKnowBusy=true;render();
    const final=shellKnowPhase===4;
    afterVoice(lesson.knowSounds[shellKnowPhase-1],final?2200:1300,8000,()=>{
      if(final){awardShellStage('know');later(()=>sceneTo('read'),950);return;}
      shellKnowBusy=false;render();
    });
  }
  function awardShellStage(stage){
    shell.querySelector('.screen').insertAdjacentHTML('beforeend','<p class="eight-reward" data-stage-star="'+stage+'" role="status">★ +1</p>');
  }
  function tenKnow(){
    const n=tenKnowPhase,texts=['十','十字','十辆',lesson.sentence];
    const tips=['点一下十字路口。','点一下信号灯，看看路口。','点一下排队的车。','点一下车队，听完整的句子。'];
    return TenArt.recognize(n)+`<section data-ten-know-stage="${n}" class="mouth-word-cards" aria-label="识字卡">${texts.slice(0,n).map((word,i)=>
      '<button data-ten-say="'+lesson.knowSounds[i]+'" '+(tenKnowBusy?'disabled':'')+'>'+word+'</button>').join('')}</section>
      ${n<4?'<button class="mouth-know-hit ten-know-hit" data-ten-know aria-label="'+tips[n]+'" '+(tenKnowBusy?'disabled':'')+'><span aria-hidden="true"></span></button>':''}
      <p class="ten-tip" role="status">${tenKnowBusy?'先听一听。':tips[n]||''}</p>`;
  }
  function nextTenKnow(){
    if(tenKnowBusy||inBackground()||tenKnowPhase>=4)return;
    tenKnowPhase++;tenKnowBusy=true;render();
    afterVoice(lesson.knowSounds[tenKnowPhase-1],tenKnowPhase===4?2350:1350,8000,()=>{
      if(tenKnowPhase===4){sceneTo('read');return;}tenKnowBusy=false;render();
    });
  }
  function eightKnow(){
    const n=eightKnowPhase,texts=['八','八戒','八个',lesson.sentence];
    const cues=['点一下这对胡须。','点一下小猪，认识八戒。','点一下包子。','点一下八戒，听完整的句子。'];
    return EightArt.recognize(n)+`<section data-eight-know-stage="${n}" class="mouth-word-cards" aria-label="识字卡">${texts.slice(0,n).map((word,i)=>
      '<button data-eight-say="'+lesson.knowSounds[i]+'" '+(eightKnowBusy?'disabled':'')+'>'+word+'</button>').join('')}</section>
      ${n<4?'<button class="mouth-know-hit eight-know-hit" data-eight-know aria-label="'+cues[n]+'" '+(eightKnowBusy?'disabled':'')+'><span aria-hidden="true"></span></button>':''}
      <p class="eight-tip" role="status">${eightKnowBusy?'先听一听。':cues[n]||''}</p>`;
  }
  function nextEightKnow(){
    if(eightKnowBusy||inBackground()||eightKnowPhase>=4)return;
    eightKnowPhase++;eightKnowBusy=true;render();
    afterVoice(lesson.knowSounds[eightKnowPhase-1],eightKnowPhase===4?2350:1350,8000,()=>{
      if(eightKnowPhase===4){sceneTo('read');return;}eightKnowBusy=false;render();
    });
  }
  function woodKnow(){
    const n=woodKnowPhase,texts=['木','木柴','木床',lesson.sentence];
    const cues=['点一下面前的小树。','点小怪物，让它捧起木柴。','点一下木床。','点木床，听听完整的句子。'];
    return WoodArt.recognize(n)+`<section data-wood-know-stage="${n}" class="mouth-word-cards" aria-label="识字卡">${texts.slice(0,n).map((word,i)=>
      '<button data-wood-say="'+lesson.knowSounds[i]+'" '+(woodKnowBusy?'disabled':'')+'>'+word+'</button>').join('')}</section>
      ${n<4?'<button class="mouth-know-hit wood-know-hit" data-wood-know aria-label="'+cues[n]+'" '+(woodKnowBusy?'disabled':'')+'><span aria-hidden="true"></span></button>':''}
      <p class="wood-hint" role="status">${woodKnowBusy?'先听一听。':cues[n]||''}</p>`;
  }
  function nextWoodKnow(){
    if(woodKnowBusy||inBackground()||woodKnowPhase>=4)return;
    woodKnowPhase++;woodKnowBusy=true;render();
    afterVoice(lesson.knowSounds[woodKnowPhase-1],woodKnowPhase===4?2400:1280,8000,()=>{
      if(woodKnowPhase===4){sceneTo('read');return;}woodKnowBusy=false;render();
    });
  }
  function sixKnow(){
    const n=sixKnowPhase, texts=['六','六一','六个',lesson.sentence];
    const cues=['点草莓滑板，认识「六」。','点红旗，看看六一派对。','点星球，数一数朋友。','再点一下，让礼物飞出来。'];
    return SixArt.recognize(n)+`<section data-six-know-stage="${n}" class="mouth-word-cards" aria-label="识字卡">${texts.slice(0,n).map((word,i)=>
      '<button data-six-say="'+lesson.knowSounds[i]+'" '+(sixKnowBusy?'disabled':'')+'>'+word+'</button>').join('')}</section>
      ${n<4?'<button class="mouth-know-hit" data-six-know aria-label="'+cues[n]+'" '+(sixKnowBusy?'disabled':'')+'><span aria-hidden="true"></span></button>':''}
      <p class="six-ride-hint" role="status">${sixKnowBusy?'先听一听。':cues[n]||''}</p>`;
  }
  function nextSixKnow(){
    if(sixKnowBusy||inBackground()||sixKnowPhase>=4)return;
    sixKnowPhase++;sixKnowBusy=true;render();
    afterVoice(lesson.knowSounds[sixKnowPhase-1],sixKnowPhase===4?2390:1250,8000,()=>{
      if(sixKnowPhase===4){sceneTo('read');return;}sixKnowBusy=false;render();
    });
  }
  function mouthKnow(){
    const n=mouthKnowPhase;
    const labels=['点小怪兽的大嘴，认识「口」。','点小鸟旁的小怪兽，听听口哨。','点小怪兽的嘴，看看它开口。','再点一下，听听完整的句子。'];
    const texts=['口','口哨','开口',lesson.sentence];
    return MouthArt.know(n)+`<section data-mouth-know-step="${n}" class="mouth-word-cards" aria-label="识字卡">${texts.slice(0,n).map((word,i)=>
      '<button data-mouth-say="'+lesson.knowSounds[i]+'" '+(mouthKnowBusy?'disabled':'')+'>'+word+'</button>').join('')}</section>
      ${n<4?'<button class="mouth-know-hit" data-mouth-know aria-label="'+labels[n]+'" '+(mouthKnowBusy?'disabled':'')+'><span aria-hidden="true"></span></button>':''}
      <p class="mouth-hint" role="status">${mouthKnowBusy?'先听一听。':labels[n]||''}</p>`;
  }
  function nextMouthKnow(){
    if(mouthKnowBusy||inBackground()||mouthKnowPhase>=4)return;
    mouthKnowPhase++;mouthKnowBusy=true;render();
    afterVoice(lesson.knowSounds[mouthKnowPhase-1],mouthKnowPhase===4?2330:1250,8000,()=>{
      if(mouthKnowPhase===4){sceneTo('read');return;}mouthKnowBusy=false;render();
    });
  }
  function sevenKnow(){
    const n=sevenKnowPhase, cues=['点七巧板，认识「七」。','点一下，看看七块拼片。','点拼片，看七种颜色。','点彩虹，听一听这个句子。'];
    const card=(sound,txt)=>`<button data-seven-say="${sound}" ${sevenKnowBusy?'disabled':''}>${txt}</button>`;
    return SevenArt.recognize(n)+`<section data-seven-know-step="${n}" class="sun-word-cards five-cards seven-cards" aria-label="识字卡">${n?card('seven-qi','七'):''}
      ${n>=2?card('qikuai','七块'):''}${n>=3?card('qise','七色'):''}${n>=4?card('seven-sentence',lesson.sentence):''}</section>
      ${n<4?`<button class="five-know-target seven-know-target" aria-label="${cues[n]}" data-seven-know ${sevenKnowBusy?'disabled':''}>☞</button>`:''}
      <p class="sun-race-hint sun-recognize-hint" role="status">${sevenKnowBusy?'先听一听。':(cues[n]||'')}</p>`;
  }
  function nextSevenKnow(){
    if(sevenKnowBusy||inBackground()||sevenKnowPhase>=4)return;
    sevenKnowPhase++;sevenKnowBusy=true;render();
    afterVoice(sevenLesson.knowSounds[sevenKnowPhase-1],sevenKnowPhase===4?2350:1250,8000,()=>{
      if(sevenKnowPhase===4){sceneTo('read');return;}sevenKnowBusy=false;render();
    });
  }
  function runKnow(i){
    if(scene!=='know')return;
    flash=i;shown=Math.max(shown,i);render();
    afterVoice(knowSounds[i],i===0?2450:2350,i===3||i===0?7500:5500,()=>{
      if(shown<knowSounds.length-1)runKnow(shown+1);
      else sceneTo('read');
    });
  }
  let girlRepeatOffer=false;
  function readPage(){
    const a=readWords[read];
    const hearts=isBai()?[0,1,2]:lesson.packPicture?readWords.map((_,i)=>i):(isBamboo()||isPaint()?[0,1]:[0,1,2]);
    return `<div class="hearts ${isFive()||isPower()||isGirl()||isCar()||isTooth()||isSeven()?'five-hearts':''}" aria-hidden="true">${hearts.map(i=>`<span class="${i<(isBai()?unclearReads:isBamboo()||isPaint()?Number(read>0):read)?'done':''}">♥</span>`).join('')}</div>
      ${isBai()?'<div class="bai-kitchen-art" aria-hidden="true">'+BaiSceneArt.kitchen()+'</div>':isYu()?YuWorld.sea()+adaptedReadNote():lesson.packPicture?Art.mascot('dog','readtoy'):isUmbrella()?UmbrellaArt.read(read,readSuccess)+(UmbrellaData.read[read].adapted?adaptedReadNote():''):isMom()?MomArt.read(read,readSuccess):isNan()?NanStages.maze(read,readSuccess)+adaptedReadNote():isChang()?ChangStages.read(read,readSuccess)+adaptedReadNote():isGong()?GongArt.read(read,readSuccess)+(read>0?adaptedReadNote():''):isMiddle()?MiddleArt.read(read,readSuccess):isHead()?HeadArt.read(read,readSuccess):isDad()?DadArt.read(read,readSuccess):isNine()?NineArt.readScene(read,readSuccess)+adaptedReadNote():isMoon()?MoonArt.readScene(read,readSuccess)+adaptedReadNote():isGrain()?GrainArt.reading(readSuccess):isSmall()?SmallArt.reading(readSuccess):isSoil()?SoilLessonArt.reading(read,readSuccess):isShang()?ShangArt.reading(read,readSuccess):isGe()?GeArt.reading(read,readSuccess):isPerson()?PersonArt.reading(read,readSuccess):isField()?FieldArt.reading(read,readSuccess):isStone()?StoneArt.read(read,readSuccess):isRain()?RainArt.read(read,readSuccess):isWind()?WindArt.reading(read,readSuccess):isFire()?FireScenes.reading(read,readSuccess):isWater()?WaterScenes.reading(read,readSuccess):isMountain()?MountainScenes.reading(read,readSuccess):isCloud()?CloudArt.snow(read,readSuccess):isFly()?FlyArt.garden(read===2&&readSuccess?3:read):isPaint()?PaintArt.reading(read,readSuccess):isBamboo()?BambooArt.reading(read,readSuccess):isShell()?ShellArt.reading(read,readSuccess):isTen()?TenArt.reading(read,readSuccess):isEight()?EightArt.reading(read,readSuccess):isWood()?WoodArt.reading(read,readSuccess):isSix()?SixArt.reading(read,readSuccess):isMouth()?MouthArt.read(read,readSuccess):isBird()?BirdArt.singing(read,readSuccess):isSun()?SunArt.reading(read,readSuccess):isBig()?BigArt.factory(read,readSuccess):isFlower()?FlowerArt.practice(read,readSuccess):isQi()?QiArt.play(read,readSuccess):isOne()?OneArt.factory(read,readSuccess):isSky()?SkyArt.reading(read,readSuccess):isBug()?BugArt.reading(read,readSuccess,bugBlue):isTwo()?TwoArt.reading(read,readSuccess):isThree()?ThreeArt.reading(read,readSuccess):isOx()?OxArt.reading(read,readSuccess):isFour()?FourArt.read(read,readSuccess):isHorse()?HorseArt.read(read,readSuccess):isFoot()?FootArt.read(read,readSuccess):isKnife()?KnifeArt.read(read,readSuccess):isFive()?FiveArt.reading(read,readSuccess):isPower()?PowerArt.reading(read,readSuccess):isGirl()?GirlArt.reading(read,readSuccess&&!((read===0)&&girlRepeatOffer),girlRetry):isCar()?CarArt.reading(read,readSuccess):isTooth()?ToothArt.reading(read,readSuccess):isSeven()?SevenArt.reading(read,readSuccess):isHand()?HandArt.lab(read,readSuccess):isDown()?DownArt.forest(read,false):isEar()?EarArt.person(['hat','guitar','headphones'][read])+Art.mascot('monkey','ear-branch-monkey'):Art.mascot(followers[read],'readtoy '+(read===0?'read-reclined':''))}<span class="readstar" aria-hidden="true">✦</span>
      ${readSuccess?('<div class="read-spark read-finished" role="status">'+
          (readVerdict==='match'?'👍 读得真棒！<small>听起来读对了。</small>':
           readVerdict==='skipped'?'已跳过判读<small>这次没有判断发音。</small>':'练习结束<small>不判断发音</small>')+
          '</div>'+(isGirl()&&girlRepeatOffer?'<button class="girl-repeat" data-girl-repeat>再练一次</button>':'')):`<div class="read-shade"></div>
      <button class="floating-word" data-say="${a.sound}" ${assessedRead()&&readBusy?'disabled':''} aria-label="播放 ${a.word} 的读音">${a.word}</button>
      <button class="wing-mic ${readBusy?'mic-busy':''}" data-mic ${readBusy||readPrompt||assessedRead()?'disabled':''} aria-label="${assessedRead()?'自动跟读麦克风':'点麦克风跟读'} ${a.word}">${mic}
      ${(assessedRead()?nativeReadStatus==='recording':readBusy)?'<svg class="mic-countdown" viewBox="0 0 100 100" aria-hidden="true"><circle class="mic-track" cx="50" cy="50" r="43"></circle><circle id="mic-progress" cx="50" cy="50" r="43" stroke-dasharray="'+ringLength+'" stroke-dashoffset="0"></circle></svg>':''}</button>
      <small class="read-hint" role="status">${assessedRead()?readingStatusText():readPrompt?'先听一听。':readBusy?'现在自己念一遍（不录音）。':readingBridge&&!readingAvailable?'点一下开始跟读，不录音、不评分。':'点麦克风开始练习，不录音、不评分。'}</small>
      ${assessedRead()?readingActionButtons():''}`}`;
  }
  function readingStatusText(){
    return ({demo:'先听范读，播完自动录音。',guard:'马上开始，请准备跟读。',opening:'正在开启麦克风…',
      recording:'现在读一遍 · 仅在本机录音',thinking:'正在本机听辨。',different:'没关系，再读一次。',
      retry:'这次没听清，再读一次。','retry-paused':'几次都没听清，录音已暂停。可以再试或跳过。',
      paused:'录音已暂停。',unavailable:'暂时不能录音或判读，可以重新试一下。'})[nativeReadStatus]||'先听一听。';
  }
  function readingActionButtons(){
    const halted=['paused','retry-paused','unavailable'].indexOf(nativeReadStatus)>=0;
    return '<div class="reading-actions">'+
      (halted?'<button data-reading-retry>再试一次</button>':'<button data-reading-pause>暂停录音</button>')+
      '<button data-reading-skip>跳过判读</button></div>';
  }
  function playReadPrompt(){
    cancelNativeRead();cancelStageTask();
    readPrompt=true;readBusy=false;
    const a=readWords[read];
    if(assessedRead()){
      nativeReadStatus='demo';render();
      if(inBackground()){nativeReadStatus='suspended';return;}
      stopAudio();stopNotes();
      readingBridge.prompt(nativeReadTicket,a.word,a.sound);
      return;
    }
    render();
    afterVoice(a.sound,350,8000,()=>{
      readPrompt=false;render();
    });
  }
  function stopReadTimer(){
    if(readFrame)cancelAnimationFrame(readFrame);
    readFrame=0;readDeadline=0;
  }
  function readTurn(){
    if(readPrompt||readBusy||readSuccess||inBackground())return;
    if(assessedRead())return;
    stopAudio();
    readBusy=true;render();armReadRing(()=>completeRead('practice'));
  }
  function armReadRing(done){
    readDeadline=performance.now()+readWindow;
    const arc=by('mic-progress');
    const tick=now=>{
      if(!readDeadline||inBackground()||scene!=='read'||!arc)return;
      const remaining=Math.max(0,readDeadline-now);
      arc.setAttribute('stroke-dashoffset',String(ringLength*(1-remaining/readWindow)));
      if(remaining>0){readFrame=requestAnimationFrame(tick);return;}
      stopReadTimer();if(done)done();
    };
    readFrame=requestAnimationFrame(tick);
  }
  function completeRead(verdict){
    readVerdict=verdict;
    readSuccess=true;unclearReads=0;
    render();
    if(verdict==='match')afterVoice('read-praise',250,4000,advanceRead);
    else advanceRead();
  }
  function advanceRead(){
      if(scene!=='read'||!readSuccess)return;
      if(isGirl()&&read===0&&!girlRetry){
        girlRepeatOffer=true;render();
        later(()=>{
          girlRepeatOffer=false;render();
          later(()=>{read++;readSuccess=false;readBusy=false;playReadPrompt();},1750);
        },2400);
        return;
      }
      render();
      if((isUmbrella()||isMom()||isMiddle()||isHead()||isDad()||isNine()||isMoon()||isGrain()||isSoil()||isShang()||isGe()||isPerson()||isField()||isStone()||isRain()||isWind()||isFire()||isWater()||isMountain()||isTen()||isShell()||isBamboo()||isPaint()||isFly()||isCloud())&&read===readWords.length-1){
        later(()=>{
          shell.querySelector('.screen').insertAdjacentHTML('beforeend','<p class="eight-reward" data-stage-star="read" role="status">★ +1</p>');
          later(()=>isUmbrella()||isMom()||isMiddle()||isHead()||isDad()||isNine()||isMoon()||isGrain()||isSmall()||isSoil()||isShang()||isGe()||isPerson()||isField()||isStone()||isRain()||isWind()||isFire()||isWater()||isMountain()||isFly()||isCloud()?sceneTo('quiz'):sceneTo('quiz',lesson.sound),1000);
        },1300);return;
      }
      if(isBug()&&read===2){
        later(()=>{bugBlue=true;render();later(()=>sceneTo('quiz',lesson.sound),1520);},1270);
        return;
      }
      later(()=>{
        if(read<readWords.length-1){read++;readSuccess=false;readBusy=false;playReadPrompt();}
        else sceneTo('quiz',lesson.packPicture?lesson.quiz[0].sound:lesson.sound);
      },isSoil()||isShang()||isGe()||isPerson()||isField()||isStone()||isBig()||isFlower()||isQi()||isOne()||isSky()||isBug()||isTwo()||isThree()||isOx()||isFour()||isHorse()||isFoot()||isKnife()||isFive()||isPower()||isGirl()||isCar()||isTooth()||isSeven()||usesEarlyTrain()||isWood()||isEight()||isTen()||isShell()||isBamboo()||isPaint()?2100:isSun()&&read===2?1780:1100);
  }
  function quizPage(){
    const q=quiz[round];
    if(isYu())return YuTrain.board(yuTrain)+(yuTrain.mode==='castle'?petals()+'<p class="yu-castle-note">三节货车都到齐啦！一起开进城堡。</p>':
      '<section class="yu-train-controls"><button class="cue" data-say="'+q.sound+'" aria-label="听题目">'+
      (q.prompt==='♫'?speaker:yuTrain.mode==='collect'?q.prompt.replace('？',lesson.han):q.prompt)+'</button><div class="answers">'+
      q.choices.map(ch=>'<button class="answer" data-yu-answer="'+ch+'" '+(yuTrain.mode==='ask'?'':'disabled')+'>'+ch+'</button>').join('')+
      '</div><p role="status">'+(yuTrain.mode==='collect'?'答对啦，去接这节货车！':yuTrain.mode==='retry'?'再听一遍，找出正确的字。':'听题，帮小火车接货车。')+'</p></section>');
    if(isNan())return NanStages.quiz(round,correct)+(departing?petals():
      '<section class="nan-quiz-controls"><button class="cue" data-say="'+q.sound+'" aria-label="听题目">'+
      (q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt)+'</button><div class="answers">'+
      q.choices.map(ch=>'<button class="answer '+(correct&&ch===lesson.han?'right':'')+'" data-answer="'+ch+'" '+(correct?'disabled':'')+'>'+ch+'</button>').join('')+
      '</div><p id="feedback" role="status">'+(correct?'答对啦，机器人送来礼物！':'听题，帮机器人选对字。')+'</p></section>');
    if(isChang())return ChangStages.quiz(round,correct)+(departing?petals():
      '<section class="chang-quiz"><button class="cue" data-say="'+q.sound+'" aria-label="听题目">'+
      (q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt)+'</button><div class="answers">'+
      q.choices.map(ch=>'<button class="answer '+(correct&&ch===lesson.han?'right':'')+'" data-answer="'+ch+'" '+(correct?'disabled':'')+'>'+ch+'</button>').join('')+
      '</div><p id="feedback" role="status">'+(correct?'答对啦，果汁来啦！':'听题，帮小伙伴接果汁。')+'</p></section>');
    if(isGong())return GongArt.quiz(round,correct,departing)+(departing?petals():
      '<section class="gong-quiz-controls"><button class="cue" data-say="'+q.sound+'" aria-label="听题目">'+
      (q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt)+'</button><div class="answers">'+
      q.choices.map(ch=>'<button class="answer '+(correct&&ch===lesson.han?'right':'')+'" data-answer="'+ch+'" '+(correct?'disabled':'')+'>'+ch+'</button>').join('')+
      '</div><p id="feedback" role="status">'+(correct?'答对啦！小兔加了一勺。':'听题，帮小兔做冰淇淋。')+'</p></section>');
    if(lesson.packPicture)return '<section class="pack-card"><h1>听音选字</h1>'+
      '<button class="cue" data-say="'+q.sound+'" aria-label="听题目">'+speaker+'</button><div class="pack-options">'+
      q.choices.map(g=>'<button class="answer" data-answer="'+g+'" '+(correct?'disabled':'')+'>'+g+'</button>').join('')+
      '</div><p id="feedback" role="status">'+(correct?'选对啦！':'听一听，选出正确的字。')+'</p></section>';
    if(isUmbrella()||isMom()){
      const fruitOrder=isUmbrella()?UmbrellaData.quiz.map(row=>row.fruit):undefined;
      return MomArt.quiz(round,correct,departing,fruitOrder)+(departing?petals():
        '<section class="mom-quiz-controls"><button class="cue" data-say="'+q.sound+
        '" aria-label="听题目">'+(q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt)+
        '</button><div class="answers">'+q.choices.map(c=>'<button class="answer '+
        (correct&&c===lesson.han?'right':'')+'" data-answer="'+c+'" '+(correct?'disabled':'')+'>'+c+'</button>').join('')+
        '</div><p class="feedback" id="feedback" role="status">'+(correct?'果子落进车斗啦！':'帮小猴听题选字，收果子。')+'</p></section>');
    }
    if(isMiddle()){
      return MiddleArt.quiz(round,correct,departing)+(departing?petals():
        '<section class="middle-quiz"><button class="cue" data-say="'+q.sound+
        '" aria-label="听题目">'+(q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt)+
        '</button><div class="answers">'+q.choices.map(c=>'<button class="answer '+
        (correct&&c===lesson.han?'right':'')+'" data-answer="'+c+'" '+(correct?'disabled':'')+'>'+c+'</button>').join('')+
        '</div><p class="feedback" id="feedback" role="status">'+(correct?'答对啦！机器人出舱。':'听题目，选出正确的字。')+'</p></section>');
    }
    if(isHead()){
      const color=['#ce6667','#439cb9','#5a9f7f'][round];
      return HeadArt.quiz(round,correct,departing)+(departing?petals():
        '<section class="head-quiz" style="--book:'+color+'"><button class="cue" data-say="'+q.sound+
        '" aria-label="听题目">'+(q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt)+
        '</button><div class="answers">'+q.choices.map(c=>'<button class="answer '+
        (correct&&c===lesson.han?'right':'')+'" data-answer="'+c+'" '+(correct?'disabled':'')+'>'+c+'</button>').join('')+
        '</div><p class="feedback" id="feedback" role="status">'+(correct?'正确！书垒成台阶啦！':'听一听，选出正确的字。')+'</p></section>');
    }
    if(isDad())return DadArt.quiz(round,correct,departing)+(departing?petals():
      '<section class="water-quiz dad-quiz" data-dad-round="'+round+'"><button class="cue" data-say="'+q.sound+
      '" aria-label="'+(q.prompt==='♫'?'播放题目读音':'听完整词语')+'">'+
      (q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt)+'</button><div class="answers">'+
      q.choices.map(c=>'<button class="answer '+(correct&&c===lesson.han?'right':'')+'" data-answer="'+c+
      '" '+(correct?'disabled':'')+'>'+c+'</button>').join('')+
      '</div><p class="feedback" id="feedback" role="status">'+
      (correct?'小伙伴上船啦！':q.prompt==='♫'?'听一听，选出你听到的字。':'选一个字，把词语补完整。')+'</p></section>');
    if(isNine())return NineArt.quiz(round,correct,departing)+(departing?petals():`<section class="water-quiz nine-quiz" data-nine-round="${round}">
      <button class="cue" data-say="${q.sound}" aria-label="${q.prompt==='♫'?'播放题目读音':'听完整词语'}">${q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt}</button>
      <div class="answers ${correct?'water-answered':''}">${q.choices.map(ch=>`<button class="answer ${correct&&ch===lesson.han?'right':''}" data-answer="${ch}" ${correct?'disabled':''}>${ch}</button>`).join('')}</div>
      <p class="feedback" id="feedback" role="status">${correct?'小动物坐上车啦！':'选出「九」，帮小动物坐上拖拉机。'}</p></section>`);
    if(isMoon())return MoonStation.render(round,correct,departing)+(departing?petals():`<section class="water-quiz moon-quiz" data-moon-round="${round}">
      <button class="cue" data-say="${q.sound}" aria-label="${q.prompt==='♫'?'播放题目读音':'听完整词语'}">${q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt}</button>
      <div class="answers ${correct?'water-answered':''}">${q.choices.map(ch=>`<button class="answer ${correct&&ch===lesson.han?'right':''}" data-answer="${ch}" ${correct?'disabled':''}>${ch}</button>`).join('')}</div>
      <p class="feedback" id="feedback" role="status">${correct?'空间站机器人出发啦！':'选出「月」，让机器人出发。'}</p></section>`);
    if(isGrain())return WaterScenes.quiz(round,correct,departing,GrainArt.prize)+(departing?petals():`<section class="water-quiz" data-grain-round="${round}" data-grain-prizes="${round+Number(correct)}">
       <button class="cue" data-say="${q.sound}" aria-label="${q.prompt==='♫'?'播放题目读音':'听完整词语'}">${q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt}</button>
       <div class="answers ${correct?'water-answered':''}">${q.choices.map(ch=>`<button class="answer ${correct&&ch===lesson.han?'right':''}" data-answer="${ch}" ${correct?'disabled':''}>${ch}</button>`).join('')}</div>
       <p class="feedback" id="feedback" role="status">${correct?'机器人送出玩具啦！':q.prompt==='♫'?'听一听，选出你听到的字。':'选一个字，把词语补完整。'}</p></section>`);
    if(isSmall())return SmallArt.quiz(round,correct,departing)+(departing?petals():`<section class="water-quiz small-quizdeck" data-small-round="${round}" style="--small-book:${['#e47e7b','#61a8c9','#62ac88'][round]}">
        <button class="cue" data-say="${q.sound}" aria-label="${q.prompt==='♫'?'播放题目读音':'听完整词语'}">${q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt}</button>
        <div class="answers ${correct?'water-answered':''}">${q.choices.map(ch=>`<button class="answer ${correct&&ch===lesson.han?'right':''}" data-answer="${ch}" ${correct?'disabled':''}>${ch}</button>`).join('')}</div>
        <p class="feedback" id="feedback" role="status">${correct?'找到垫脚的书啦！':'选出「小」，给小伙伴铺书梯。'}</p></section>`);
    if(isSoil())return WaterScenes.quiz(round,correct,departing,SoilLessonArt.prize)+(departing?petals():`<section class="water-quiz" data-soil-round="${round}" data-soil-prizes="${round+Number(correct)}">
       <button class="cue" data-say="${q.sound}" aria-label="${q.prompt==='♫'?'播放题目读音':'听完整词语'}">${q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt}</button>
       <div class="answers ${correct?'water-answered':''}">${q.choices.map(ch=>`<button class="answer ${correct&&ch===lesson.han?'right':''}" data-answer="${ch}" ${correct?'disabled':''}>${ch}</button>`).join('')}</div>
       <p class="feedback" id="feedback" role="status">${correct?'机器人送出玩具啦！':q.prompt==='♫'?'听一听，选出你听到的字。':'选一个字，把词语补完整。'}</p></section>`);
    if(isShang()||isWind()||isFire()){
      return PaintArt.ship(round,correct,departing,true,isShang())+(departing?petals():`<section class="fire-quiz" data-fire-round="${round}" data-fire-boarded="${round+Number(correct)}">
        <button class="cue" data-say="${q.sound}" aria-label="${q.prompt==='♫'?'播放题目读音':'听完整词语'}">${q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt}</button>
        <div class="answers ${correct?'fire-answered':''}">${q.choices.map(c=>`<button class="answer ${correct&&c===lesson.han?'right':''}" data-answer="${c}" ${correct?'disabled':''}>${c}</button>`).join('')}</div>
        <p class="feedback" id="feedback" role="status">${correct?'小伙伴上船啦！':'帮小伙伴选出「'+lesson.han+'」，登上帆船。'}</p></section>`);
    }
    if(isStone()){
      return StoneArt.rail(round,correct,departing)+(departing?petals():`<section class="stone-quiz" data-stone-round="${round}" data-stone-cars="${round+Number(correct)}">
        <button class="cue" data-say="${q.sound}" aria-label="${q.prompt==='♫'?'播放题目读音':'听完整词语'}">${q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt}</button>
        <div class="answers">${q.choices.map(ch=>`<button class="answer ${correct&&ch===lesson.han?'right':''}" data-answer="${ch}" ${correct?'disabled':''}>${ch}</button>`).join('')}</div>
        <p class="feedback" id="feedback" role="status">${correct?'火车接到车厢啦！':'听一听，选字来接车厢。'}</p></section>`);
    }
    if(isGe()){
      return WaterScenes.quiz(round,correct,departing,GeArt.prize)+(departing?petals():`<section class="water-quiz" data-ge-round="${round}" data-ge-prizes="${round+Number(correct)}">
        <button class="cue" data-say="${q.sound}" aria-label="${q.prompt==='♫'?'播放题目读音':'听完整词语'}">${q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt}</button>
        <div class="answers ${correct?'water-answered':''}">${q.choices.map(ch=>`<button class="answer ${correct&&ch===lesson.han?'right':''}" data-answer="${ch}" ${correct?'disabled':''}>${ch}</button>`).join('')}</div>
        <p class="feedback" id="feedback" role="status">${correct?'机器人送出玩具啦！':q.prompt==='♫'?'听一听，选出你听到的字。':'选一个字，把词语补完整。'}</p></section>`);
    }
    if(isPerson()){
      return WaterScenes.quiz(round,correct,departing,PersonArt.prize)+(departing?petals():`<section class="water-quiz" data-ren-round="${round}" data-ren-prizes="${round+Number(correct)}">
        <button class="cue" data-say="${q.sound}" aria-label="${q.prompt==='♫'?'播放题目读音':'听完整词语'}">${q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt}</button>
        <div class="answers ${correct?'water-answered':''}">${q.choices.map(ch=>`<button class="answer ${correct&&ch===lesson.han?'right':''}" data-answer="${ch}" ${correct?'disabled':''}>${ch}</button>`).join('')}</div>
        <p class="feedback" id="feedback" role="status">${correct?'机器人送出玩具啦！':q.prompt==='♫'?'听一听，选出你听到的字。':'选一个字，把词语补完整。'}</p></section>`);
    }
    if(isField()){
      return WaterScenes.quiz(round,correct,departing,FieldArt.reward)+(departing?petals():`<section class="water-quiz" data-field-round="${round}" data-field-prizes="${round+Number(correct)}">
        <button class="cue" data-say="${q.sound}" aria-label="${q.prompt==='♫'?'播放题目读音':'听完整词语'}">${q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt}</button>
        <div class="answers ${correct?'water-answered':''}">${q.choices.map(ch=>`<button class="answer ${correct&&ch===lesson.han?'right':''}" data-answer="${ch}" ${correct?'disabled':''}>${ch}</button>`).join('')}</div>
        <p class="feedback" id="feedback" role="status">${correct?'机器人送出玩具啦！':q.prompt==='♫'?'听一听，选出你听到的字。':'选一个字，把词语补完整。'}</p></section>`);
    }
    if(isWater()||isRain()){
      return WaterScenes.quiz(round,correct,departing,isRain()?RainArt.prize:null)+(departing?petals():`<section class="water-quiz" data-water-round="${round}">
        <button class="cue" data-say="${q.sound}" aria-label="${q.prompt==='♫'?'播放题目读音':'听完整词语'}">${q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt}</button>
        <div class="answers ${correct?'water-answered':''}">${q.choices.map(c=>`<button class="answer ${correct&&c===lesson.han?'right':''}" data-answer="${c}" ${correct?'disabled':''}>${c}</button>`).join('')}</div>
        <p class="feedback" id="feedback" role="status">${correct?'机器人送出玩具啦！':'帮机器人选出「'+lesson.han+'」。'}</p></section>`);
    }
    if(isMountain()){
      return MountainScenes.quiz(round,correct)+(departing?petals():`<section class="mt-quiz" data-mt-round="${round}">
        <button class="cue" data-say="${q.sound}" aria-label="${q.prompt==='♫'?'播放题目读音':'听完整词语'}">${q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt}</button>
        <div class="answers">${q.choices.map(c=>`<button class="answer ${correct&&c===lesson.han?'right':''}" data-answer="${c}" ${correct?'disabled':''}>${c}</button>`).join('')}</div>
        <p class="feedback" id="feedback" role="status">${correct?'小怪喝到橙汁啦！':'帮小怪选出「山」，接一杯果汁。'}</p></section>`);
    }
    if(isFly()){
      const instruction=correct?'书本变成台阶啦！':'帮小怪选一本书，搭台阶。';
      return FlyArt.quiz(round,correct,departing)+(departing?petals():`<section class="fly-quiz" data-fly-round="${round}" style="--fly-book:${FlyArt.colors[round]}">
        <button class="cue fly-cue" data-say="${q.sound}" aria-label="${q.prompt==='♫'?'播放题目读音':'听完整词语'}">${q.prompt==='♫'?speaker:correct?q.prompt.replace('？',lesson.han):q.prompt}</button>
        <div class="answers fly-books">${q.choices.map(c=>`<button class="answer ${correct&&c===lesson.han?'right':''}" data-answer="${c}" ${correct?'disabled':''}>${c}</button>`).join('')}</div>
        <p class="feedback" id="feedback" role="status">${instruction}</p></section>`);
    }
    return `${departing?'':`<section class="quizhead reference-cue">
      <button class="cue" data-say="${q.sound}" aria-label="${q.prompt==='♫'?'播放题目读音':'听完整词语'}">${q.prompt==='♫'?speaker:(isQi()||isOne()||isSky()||isBug()||isTwo()||isThree()||isOx()||isFour()||isHorse()||isFoot()||isKnife()||isFive()||isPower()||isGirl()||isCar()||isTooth()||isSeven()||usesEarlyTrain()||isWood()||isEight()||isTen()||isShell()||isBamboo()||isPaint())&&correct?q.prompt.replace('？',lesson.han):q.prompt}</button>
      </section><div class="answers ${isBamboo()&&correct?'bamboo-answered':isKnife()?'knife-books knife-books-'+round:isSeven()?'seven-gift-choices':isFive()||isPower()||isGirl()||isCar()||isTooth()?'five-quiz-choices':''}">${q.choices.map(c=>`<button class="answer ${correct&&c===lesson.han?'right':''} ${isBug()&&bugMisses.has(c)?'bug-hidden':''}" data-answer="${c}" ${isSeven()?'aria-label="'+c+'"':''} ${correct||isBug()&&bugMisses.has(c)?'disabled':''}>${c}</button>`).join('')}</div>`}
      <div class="dockcrew ${departing?'dock-away':''}">${isPaint()?PaintArt.ship(round,correct,departing):isBamboo()?BambooArt.quiz(round,correct):isShell()?ShellArt.juice(round,correct):isTen()?TenArt.quiz(round,correct,departing):isEight()?EightArt.quiz(round,correct,departing):isWood()?WoodArt.quiz(round,correct,departing):usesEarlyTrain()?MouthArt.train(round,correct,departing,isCloud()):isBird()?BirdArt.train(round,correct,departing):isOx()?OxArt.dock(round,correct,departing):isFour()?FourArt.quiz(round,correct,departing):isHorse()?HorseArt.quiz(round,correct,departing):isFoot()?FootArt.farm(round,correct,departing):isKnife()?KnifeArt.quiz(round,correct,departing):isFive()?FiveArt.quiz(round,correct,departing):isPower()?PowerArt.quiz(round,correct,departing):isGirl()?GirlArt.quiz(round,correct,departing):isCar()?CarArt.quiz(round,correct,departing):isTooth()?ToothArt.quiz(round,correct,departing):isSeven()?SevenArt.quiz(round,correct,departing):usesJuice()?DownArt.juice(correct,round):usesRobot()?EarArt.machine(correct,round,isQi()?QiArt.plaything(round):isOne()?OneArt.reward(round):isBug()?BugArt.prize(round):isThree()?ThreeArt.prize(round):null):passengers.map((actor,i)=>Art.mascot(actor,(i<round||departing?'deck passenger-':i===round&&correct?'passenger board passenger-':'waiting passenger-')+i)).join('')}</div>
      ${departing?petals():''}
      <p class="feedback" id="feedback" role="status">${departing?'':isPaint()?(correct?'小伙伴上船啦！':'帮小伙伴选出「画」，登上大船。'):isBamboo()?(correct?(round<2?'找对啦！':'机器人送出玩具啦！'):'听一听，帮机器人找「竹」。'):isShell()?(correct?'小怪喝到橙汁啦！':'找一找「贝」，帮小怪接橙汁。'):isTen()?(correct?'冰淇淋又多了一球！':'帮小兔找到「十」。'):isEight()?(correct?'小动物坐上拖车啦！':'帮小动物找到上车的字。'):isWood()?(correct?'果实装进拖拉机啦！':'找出「木」，帮小猴收果子。'):usesEarlyTrain()?(correct?'小火车接到一辆车厢啦。':'选出「'+lesson.han+'」，帮小火车接车厢。'):isBird()?correct?'答对啦！小火车去接车厢。':'找一找「鸟」，帮火车接车厢。':usesJuice()?correct?'答对啦！果汁来啦。':'选一选，帮小伙伴接果汁。':usesRobot()?correct?'答对啦！机器人送出玩具。':'听一听，帮机器人找字。':isFour()?(correct?'答对啦！朋友收到了礼物。':'听一听，选飞来的礼物。'):isHorse()?(correct?'果子落进了小猴的车斗。':'听一听，帮小猴摘果子。'):isFoot()?(correct?'小动物坐上拖拉机啦。':'帮小动物找到上车的字。'):isKnife()?(correct?'一本书变成了台阶。':'听一听，选一本书搭台阶。'):isFive()?(correct?'机器人出舱啦！':'找出「五」，启动机器人。'):isPower()?(correct?'粉兔添好一个冰淇淋球啦！':'找出「力」，帮粉兔做冰淇淋。'):isGirl()?(correct?'小怪喝到橙汁啦！':'找一找「女」，帮小怪接橙汁。'):isCar()?(correct?'机器人送出玩具啦！':'找一找「车」，帮机器人送玩具。'):isTooth()?(correct?'小伙伴登船啦！':'找出「牙」，送小伙伴上船。'):isSeven()?(correct?'小伙伴收到礼物啦！':'找一找「七」，送小伙伴一份礼物。'):correct?'答对啦！伙伴上船。':'帮伙伴找到登船的字。'}</p>`;
  }
  function path(points){return points.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' ');}
  function writePage(){
    return (isBai()?BaiFinalArt.pencilField(stroke===strokes.length):isYu()?YuWorld.writing():isNan()?NanStages.coral()+(stroke===strokes.length?BambooArt.celebrate():""):isChang()?ChangStages.coral()+(stroke===strokes.length?BambooArt.celebrate():""):isGong()?GongArt.write()+(stroke===strokes.length?BambooArt.celebrate():''):isUmbrella()?UmbrellaArt.paper()+(stroke===strokes.length?BambooArt.celebrate():""):isMom()?MomArt.paper()+(stroke===strokes.length?BambooArt.celebrate():""):isMiddle()?MiddleArt.write()+(stroke===strokes.length?BambooArt.celebrate():""):isHead()?HeadArt.write():isDad()?DadArt.write()+(stroke===strokes.length?BambooArt.celebrate():''):isNine()?NineArt.writing(scene==='win'?2:0,scene==='win'):isMoon()?MoonArt.writing(scene==='win',scene==='win'):isGrain()?GrainArt.writing(scene==='win'):isSmall()?SmallArt.writing(stroke===strokes.length):isSoil()?SoilLessonArt.writing(stroke===strokes.length):isShang()?ShangArt.writing(stroke===strokes.length):isGe()?GeArt.writing(stroke===strokes.length):isPerson()?PersonArt.writing(stroke===strokes.length):isField()||isStone()||isRain()||isWind()?WindArt.write(isRain()||isPerson()||isField())+(stroke===strokes.length?BambooArt.celebrate():""):isFire()?FireScenes.write()+(stroke===strokes.length?BambooArt.celebrate():""):isWater()?WaterScenes.write()+(stroke===strokes.length?BambooArt.celebrate():""):isMountain()?MountainScenes.write()+(stroke===strokes.length?BambooArt.celebrate():""):isCloud()?FlyArt.desert()+(stroke===strokes.length?BambooArt.celebrate():""):isFly()?FlyArt.desert()+(stroke===strokes.length?BambooArt.celebrate():""):isPaint()?PaintArt.writing()+(stroke===strokes.length?BambooArt.celebrate():""):isBamboo()?BambooArt.writing()+(stroke===strokes.length?BambooArt.celebrate():""):isShell()?ShellArt.writing():isTen()?TenArt.writing():isEight()?EightArt.writing():isSix()||isWood()?SixArt.writing():isMouth()?MouthArt.writing():isTooth()?ToothArt.writing():isCar()?CarArt.writing():(isFive()||isPower()||isGirl()||isSeven())?FiveArt.writing():isKnife()?OneArt.writing():(isHorse()||isFoot())?TwoArt.writing():(isOx()||isFour())?BugArt.writing():isThree()?ThreeArt.writing():isTwo()?TwoArt.writing():isBug()?BugArt.writing():(isOne()||isSky())?OneArt.writing():'')+writingCard(lesson.han,strokes,strokeNames,stroke)+`${(isBird()||isBig()||isQi())?BirdArt.paper():isSun()?SunArt.paper():isFlower()?FlowerArt.paper():isHand()?HandArt.paper():isDown()?DownArt.water():isEar()||isBamboo()||isPaint()||isFly()||isCloud()||isMountain()||isWater()||isFire()||isWind()||isRain()||isStone()||isField()||isPerson()||isShang()||isSoil()||isSmall()?'':Art.mascot('swing','writetoy')}`+writingDemo;
  }
  function writingCard(han,strokes,strokeNames,index){
    return `<section class="writecard"><div class="writebar"><span class="kicker">第 ${Math.min(index+1,strokes.length)} / ${strokes.length} 笔</span><strong>沿着亮点描「${han}」</strong></div>
      <svg id="trace" class="trace" viewBox="0 0 350 310" role="img" aria-label="${han}字描红田字格">
       <path d="M175 0V310M0 155H350" stroke="#f0b6aa" stroke-width="2" stroke-dasharray="6 7" fill="none"/>
       ${strokes.map((p,i)=>`<path class="outline ${i<index?'ink':''}" d="${path(p)}"/>`).join('')}
       <path id="drawn" class="ink" fill="none"/>
       <circle id="hintDot" cx="${strokes[Math.min(index,strokes.length-1)][0][0]}" cy="${strokes[Math.min(index,strokes.length-1)][0][1]}" r="10" class="hintDot"/>
       <g id="hintHand" class="hintHand" transform="translate(${strokes[Math.min(index,strokes.length-1)][0].join(' ')})">
        <path d="M0 1c2-3 5-3 7 0l14 14 1-4c2-2 5-1 6 0l6 8 2-1c3-1 6 2 9 7l3 7c4 10-3 19-13 19l-8-1c-4-1-6-5-11-10L7 30c-2-3 2-6 5-4l9 7L0 6c-1-2-1-4 0-5Z" fill="#fffaf5" stroke="#cee7f0" stroke-width="3"/>
       </g>
      </svg>
      <p id="trace-status" role="status">${index<strokes.length?'这一笔：'+strokeNames[index]:'写好啦！'}</p></section>`;
  }
  const writingDemo='<button class="bubble help" type="button" id="demo">看这一笔</button>';
  function win(){
    const after=following(lesson.id);
    if(isBai())return BaiFinalArt.pencilField(true)+BaiFinalArt.mascots()+petals()+
      '<section class="mouth-win-controls" aria-label="白字五笔完成"><h1>「白」写好了！</h1><button class="pill" data-bai-finish>继续学习</button></section>';
    if(isYu())return YuWorld.writing()+BambooArt.celebrate()+petals()+
      '<section class="mouth-win-controls" aria-label="胜利过关"><h1>胜利过关 · ★ +1</h1><button class="pill" id="replay">回到汉字地图</button></section>';
    if(isNan()||isChang()||isGong()||isUmbrella()||isMom()||isMiddle())return (isNan()?NanStages.coral():isChang()?ChangStages.coral():isGong()?GongArt.write():isUmbrella()?UmbrellaArt.paper():isMom()?MomArt.paper():MiddleArt.write())+BambooArt.celebrate()+HeadArt.reward()+petals()+
      '<section class="mouth-win-controls" aria-label="胜利过关"><h1>胜利过关</h1><button class="pill" '+(after?'data-lesson="'+after.id+'"':'id="replay"')+'>'+ (after?'继续学习':'回到汉字地图')+'</button></section>';
    if(isHead()||isDad()||isNine()||isMoon()||isGrain()||isSmall()||isSoil()||isShang())return (isHead()?HeadArt.write()+BambooArt.celebrate()+HeadArt.reward():isDad()?DadArt.write()+BambooArt.celebrate():isNine()?NineArt.writing(scene==='win'?2:0,scene==='win'):isMoon()?MoonArt.writing(scene==='win',scene==='win'):isGrain()?GrainArt.writing(scene==='win'):isSmall()?SmallArt.writing(true):isSoil()?SoilLessonArt.writing(true,true):ShangArt.writing(true,true))+petals()+`<section class="mouth-win-controls" aria-label="胜利过关"><h1>胜利过关</h1><button class="pill" ${after?'data-lesson="'+after.id+'"':'id="replay"'}>继续学习</button></section>`;
    if(isGe())return GeArt.writing(true,true)+petals()+`<section class="mouth-win-controls" aria-label="胜利过关"><h1>胜利过关</h1><button class="pill" ${after?'data-lesson="'+after.id+'"':'id="replay"'}>继续学习</button></section>`;
    if(isPerson())return PersonArt.writing(true)+petals()+`<section class="mouth-win-controls" aria-label="胜利过关"><h1>胜利过关</h1>
      <button class="pill" ${after?'data-lesson="'+after.id+'"':'id="replay"'}>继续学习</button></section>`;
    if(isField()||isStone()||isRain()||isWind()||isFire())return (isPerson()||isField()||isStone()||isRain()||isWind()?WindArt.write(isRain()||isPerson()||isField()):FireScenes.write())+BambooArt.celebrate()+petals()+`<div class="water-win-shade"></div>`+WaterScenes.win()+`<section class="mouth-win-controls water-win-controls" aria-label="胜利过关">
      <h1>胜利过关</h1><button class="pill" ${after?'data-lesson="'+after.id+'"':'id="replay"'}>继续学习</button></section>`;
    if(isWater())return WaterScenes.write()+BambooArt.celebrate()+petals()+`<div class="water-win-shade"></div>`+WaterScenes.win()+`<section class="mouth-win-controls water-win-controls" aria-label="胜利过关">
      <h1>胜利过关</h1><button class="pill" ${after?'data-lesson="'+after.id+'"':'id="replay"'}>继续学习</button></section>`;
    if(isMountain())return MountainScenes.write()+BambooArt.celebrate()+petals()+`<section class="mouth-win-controls" aria-label="胜利过关">
      <h1>胜利过关</h1><button class="pill" id="replay">回到字卡地图</button>${after?'<button class="pill" data-lesson="'+after.id+'">继续学习</button>':''}</section>`;
    if(isCloud())return FlyArt.desert()+BambooArt.celebrate()+petals()+`<section class="mouth-win-controls" aria-label="胜利过关">
      <h1>胜利过关</h1><button class="pill" ${after?'data-lesson="'+after.id+'"':'id="replay"'}>继续学习</button></section>`;
    if(isMouth())return MouthArt.win()+petals()+`<section class="mouth-win-controls" aria-label="胜利过关">
      <h1>胜利过关</h1><button class="pill" ${after?'data-lesson="'+after.id+'"':'id="replay"'}>继续学习</button></section>`;
    if(isShell()||isBamboo()||isPaint()||isFly())return (isFly()?FlyArt.desert()+BambooArt.celebrate():"")+TwoArt.win()+`<div class="two-win-banner"><h1>胜利过关</h1><b aria-label="奖励星星">★ +5</b></div>
      <div class="two-win-links"><button class="pill" ${after?'data-lesson="'+after.id+'"':'id="replay"'}>继续学习</button></div>`;
    if(isTen())return TwoArt.win()+`<div class="two-win-banner"><h1>胜利过关</h1><b aria-label="奖励星星">★ +3</b></div>
      <div class="two-win-links"><button class="pill" ${after?'data-lesson="'+after.id+'"':'id="replay"'}>继续学习</button></div>`;
    if(isEight())return TwoArt.win()+`<div class="two-win-banner"><h1>胜利过关</h1><b aria-label="奖励星星">★ +2</b></div>
      <div class="two-win-links"><button class="pill" ${after?'data-lesson="'+after.id+'"':'id="replay"'}>继续学习</button></div>`;
    if(isWood()||isSix()||isTwo()||isThree()||isOx()||isFour()||isHorse()||isFoot()||isKnife()||isFive()||isPower()||isGirl()||isCar()||isTooth()||isSeven())return TwoArt.win()+`<div class="two-win-banner"><h1>胜利过关</h1>${isOx()?'':'<b aria-label="奖励星星">★ +'+(isKnife()?4:(isFour()||isHorse()||isFoot()||isFive()||isPower()||isSeven()||isSix())?5:(isThree()||isCar()||isWood())?2:3)+'</b>'}</div>
      <div class="two-win-links"><button class="pill" id="replay">回到字卡地图</button>
        ${after?'<button class="pill" data-lesson="'+after.id+'">继续学「'+after.han+'」</button>':''}</div>`;
    if(isHand())return HandArt.paper()+`<svg class="hand-finish-board" viewBox="0 0 350 310" aria-label="写好的手字"><path d="M175 0V310M0 155H350" fill="none" stroke="#edc7bb" stroke-width="2" stroke-dasharray="5 7"/>${strokes.map(p=>'<path class="outline ink" d="'+path(p)+'"/>').join('')}</svg>`+
      Art.mascot('radio','hand-final red')+Art.mascot('builder','hand-final green')+Art.mascot('dog','hand-final blue')+Art.mascot('monocle','hand-final gold')+petals()+
      '<div class="down-finish-actions"><p role="status">你会写「手」啦！</p><button class="pill" id="replay">回到字卡地图</button>'+
      (after?'<button class="pill" data-lesson="'+after.id+'">继续学「'+after.han+'」</button>':'')+'</div>';
    if(isDown())return DownArt.water(true)+`<svg class="down-finish-board" viewBox="0 0 350 310" aria-label="写好的下字"><path d="M175 0V310M0 155H350" fill="none" stroke="#8eccba" stroke-width="2" stroke-dasharray="5 7"/>${strokes.map(p=>'<path class="outline ink" d="'+path(p)+'"/>').join('')}</svg>`+petals()+
      '<div class="down-finish-actions"><p role="status">你会写「下」啦！</p><button class="pill" id="replay">回到字卡地图</button>'+
      (after?'<button class="pill" data-lesson="'+after.id+'">继续学「'+after.han+'」</button>':'')+'</div>';
    if(isBig())return BirdArt.paper()+`<svg class="big-complete-board" viewBox="0 0 350 310" aria-label="写好的大字">
      <path d="M175 0V310M0 155H350" fill="none" stroke="#cabcd9" stroke-width="2" stroke-dasharray="5 7"/>
      ${strokes.map(p=>'<path class="big-complete-ink" d="'+path(p)+'"/>').join('')}</svg>`+
      Art.mascot('radio','hand-final red')+Art.mascot('builder','hand-final green')+
      Art.mascot('dog','hand-final blue')+Art.mascot('monocle','hand-final gold')+
      Array.from({length:25},(_,i)=>'<span class="big-candy" style="--candy-x:'+(i*19%100)+'%;--candy-wait:'+(i%8*.10)+'s;--candy-color:'+['#f795c7','#e2d77a','#9fce85','#ec9b73'][i%4]+'" aria-hidden="true">'+['●','◼','☾','◆'][i%4]+'</span>').join('')+
      '<div class="down-finish-actions"><p role="status">你会写「大」啦！</p><button class="pill" id="replay">回到字卡地图</button>'+
      (after?'<button class="pill" data-lesson="'+after.id+'">继续学「'+after.han+'」</button>':'')+'</div>';
    const finalArt=(isBird()||isSun()||isFlower()||isQi()||isOne()||isSky()||isBug())?((isBird()||isQi())?BirdArt.paper():isSun()?SunArt.paper():isBug()?BugArt.writing():(isOne()||isSky())?OneArt.writing():FlowerArt.paper())+Art.mascot('radio','hand-final red')+Art.mascot('builder','hand-final green')+Art.mascot('dog','hand-final blue')+Art.mascot('monocle','hand-final gold'):isEar()?Art.mascot('radio','ear-final-red')+Art.mascot('builder','ear-final-green')+Art.mascot('dog','ear-final-blue')+Art.mascot('monocle','ear-final-gold'):'';
    return `${finalArt}<div class="veil"></div>${petals()}${isFlower()?Array.from({length:22},(_,i)=>'<span class="big-candy" style="--candy-x:'+(i*23%100)+'%;--candy-wait:'+(i%8*.10)+'s;--candy-color:'+['#f395c7','#eacc79','#9fd198','#d49acf'][i%4]+'" aria-hidden="true">'+['●','◼','☾','◆'][i%4]+'</span>').join(''):''}
      <section class="winner"><span class="star" aria-hidden="true">★</span>${Art.mascot((isBird()||isSun()||isFlower()||isQi()||isOne()||isSky()||isBug())?'radio':'dog','wintoy')}${(isBird()||isSun()||isFlower()||isQi()||isOne()||isSky()||isBug())?'':Art.mascot('shades','win-left')+Art.mascot('monocle','win-right')}<h1>胜利过关</h1><p>你会认、会读，也会写「${lesson.han}」啦！</p>
        <button class="pill" id="replay">回到字卡地图</button>${after?'<button class="pill" data-lesson="'+after.id+'">继续学「'+after.han+'」</button>':''}</section>`;
  }
  const screens={map,intro:()=>isNan()||isChang()||isGong()||isUmbrella()||isMom()||isMiddle()||isHead()||isDad()?BigArt.warmup(lesson.han)+Art.mascot('dog','big-intro-dog'):isNine()?NineArt.know(0):isMoon()?MoonArt.intro():isGrain()?GrainArt.intro():isSmall()?SmallArt.intro():isSoil()?SoilLessonArt.intro():isShang()?ShangArt.intro():isGe()?GeArt.know(0):isPerson()||isField()||isStone()||isRain()?BigArt.warmup(lesson.han)+Art.mascot("dog","big-intro-dog"):isWind()?WindArt.lawn(0,false)+Art.mascot("dog","big-intro-dog"):isFire()?BigArt.warmup(lesson.han)+Art.mascot("dog","big-intro-dog"):isWater()?WaterArt.garden():isMountain()?MountainArt.intro():isCloud()?CloudArt.intro():isFly()?BigArt.warmup(lesson.han)+Art.mascot("dog","big-intro-dog"):isPaint()?PaintArt.intro():isBamboo()?BambooArt.intro():isShell()?ShellArt.intro():isTen()?TenArt.intro():isEight()?EightArt.intro():isWood()?WoodArt.intro():isSix()?SixArt.intro():isMouth()?MouthArt.intro():isSeven()?SevenArt.intro():isTooth()?ToothArt.intro():isCar()?CarArt.intro():isGirl()?GirlArt.intro():isPower()?PowerArt.intro():isFive()?FiveArt.intro():isKnife()?KnifeArt.intro():isFoot()?FootArt.intro():isHorse()?HorseArt.intro():isFour()?FourArt.intro():isOx()?OxArt.intro():isTwo()||isThree()?TwoArt.intro(isThree()):isBig()||isOne()||isSky()||isBug()?BigArt.warmup(lesson.han)+Art.mascot('dog','big-intro-dog'):earIntro(),learn,know,read:readPage,quiz:quizPage,write:writePage,win};
  function render(duoEntry=null){
    if(scene!=='map')duoWarm.clear();
    if(jiUi){jiUi.close();jiUi=null;}
    if(test70Ui){test70Ui.close();test70Ui=null;}
    if(guanUi){guanUi.close();guanUi=null;}
    if(kaiUi){kaiUi.close();kaiUi=null;}
    if(zuoUi){zuoUi.close();zuoUi=null;}
    if(zhanUi){zhanUi.close();zhanUi=null;}
    if(test65Ui){test65Ui.dispose();test65Ui=null;}
    if(daVoice){daVoice.dispose();daVoice=null;}
    if(daCleanup){daCleanup();daCleanup=null;}
    if(duoVoice){duoVoice.dispose();duoVoice=null;}
    if(duoCleanup){duoCleanup();duoCleanup=null;}
    if(pianVoice){pianVoice.dispose();pianVoice=null;}
    if(pianCleanup){pianCleanup();pianCleanup=null;}
    if(piCleanup){piCleanup();piCleanup=null;}
    if(zhiCleanup){zhiCleanup();zhiCleanup=null;}
    if(baiCleanup){baiCleanup();baiCleanup=null;}
    if(umbrellaCleanup){umbrellaCleanup();umbrellaCleanup=null;}
    if(headCleanup){headCleanup();headCleanup=null;}
    if(middleCleanup){middleCleanup();middleCleanup=null;}
    if(gongCleanup){gongCleanup();gongCleanup=null;}
    if(changCleanup){changCleanup();changCleanup=null;}
    if(nanCleanup){nanCleanup();nanCleanup=null;}
    if(yuCleanup){yuCleanup();yuCleanup=null;}
    shell.classList.toggle('assessed-reading',scene==='read'&&assessedRead());
    shell.dataset.scene=scene;
    shell.dataset.lesson=lesson.id;
    if(scene==='map-settings'){
      shell.setAttribute('aria-label','字趣港湾 · 设置');
      shell.innerHTML=mapSettingsScreen();return;
    }
    if(scene==='map-progress'){
      shell.setAttribute('aria-label','字趣港湾 · 地图进度管理');
      shell.innerHTML=mapProgressScreen();return;
    }
    shell.setAttribute('aria-label','字趣港湾'+(scene==='map'?'':' · '+(scene==='assessment'?activeAssessment.han:lesson.han)));
    if(scene==='assessment'){
      shell.dataset.lesson='';
      if(activeAssessment===BaiLesson.assessment){
        shell.innerHTML='<section id="bai-test-host" aria-label="测60 缆车"></section>';
        baiCleanup=BaiAssessmentUi.mount(by('bai-test-host'),{
          hidden:inBackground,say,stop:stopAudio,leave:()=>leaveAssessment(),
          record:score=>{
            const old=assessmentProgress('test-60');
            save(assessmentKey('test-60'),{best:Math.max(old?old.best:0,score),last:score});
          }
        });return;
      }
      if(activeAssessment===test70Data){
        shell.innerHTML='<section id="test70-course-mount" aria-label="测70 书桌听音">'+
          '<img class="test70-art" src="test70-book.svg" aria-hidden="true" alt=""><div id="test70-preview"></div></section>';
        const key=assessmentKey(test70Data.id), audio=Test70Audio.create();
        const readLatest=()=>assessmentProgress(test70Data.id);
        // Only the mounted ledger possesses a valid single-use receipt; this closure never
        // accepts a bare result from the UI, map, manual mark or legacy assessment code.
        const book=Test70Core.ledger(readLatest(),{readLatest,commit:result=>{
          if(scene!=='assessment'||activeAssessment!==test70Data||!test70Open())return false;
          try{localStorage.setItem(key,JSON.stringify(result));return true;}catch(_){return false;}
        }});
        test70Ui=Test70Course.mount(by('test70-preview'),{
          ...audio,book,visible:()=>!inBackground(),initialMuted:muted,manualMarked:manualMarks.has(test70Data.id),
          changeMute:value=>{muted=value;save('wordharbor.muted',muted);},
          leave:()=>leaveAssessment()
        });return;
      }
      if(activeAssessment===test65Data){
        shell.innerHTML='<section id="test65-course-mount" aria-label="测65热狗车"></section>';
        test65Ui=Test65Course.mount(by('test65-course-mount'),{
          hidden:inBackground,muted:()=>muted,bindTap:ZhiCourseUi.bindTap,
          changeMute:()=>{muted=!muted;save('wordharbor.muted',muted);},
          previous:assessmentProgress(test65Data.id),
          leave:()=>leaveAssessment(zhanOpen()?zhanLesson.id:null),
          record:attempt=>{
            if(scene!=='assessment'||activeAssessment!==test65Data||!test65Open()||!Test65Core.validResult(attempt))return null;
            const key=assessmentKey(test65Data.id), old=assessmentProgress(test65Data.id);
            const result={last:attempt.last,best:Math.max(attempt.best,old?old.best:0),total:5};
            try{localStorage.setItem(key,JSON.stringify(result));return result;}catch(_){return null;}
          }
        });return;
      }
      shell.innerHTML=assessmentScreen();return;
    }
    if(scene==='pi-course'){
      shell.innerHTML='<button id="pi-host-home" type="button" class="bubble icon" aria-label="回到地图">‹</button>'+
        '<section id="pi-course-mount" aria-label="皮字关卡"></section>';
      piCleanup=PiLessonUi.mount(by('pi-course-mount'),{
        guideIcon:speaker,
        guide:()=>{if(scene==='pi-course')say(PiLesson.data.guide);},
        stopGuide:()=>stopAudio(PiLesson.data.guide),
        listen:PiRelease.listeningCueVerified?(done,playing)=>say(PiLesson.listeningCue,done,playing):null,
        stopListening:()=>stopAudio(PiLesson.listeningCue),
        writing:mountSharedWriting,
        hidden:inBackground,
        muted:()=>muted,
        complete:()=>{
        if(scene!=='pi-course'||lesson!==PiLesson.data||!piOpen())return;
        highest=4;finished=true;started=true;persist();sceneTo('map');
      }});
      return;
    }
    if(scene==='zhi-course'){
      shell.innerHTML='<button id="zhi-host-home" type="button" class="bubble icon" aria-label="回到地图">‹</button>'+
        '<section id="zhi-course-mount" aria-label="只字关卡"></section>';
      zhiCleanup=ZhiCourseUi.mount(by('zhi-course-mount'),{
        listen:()=>say('zhi-classifier'),
        writing:mountSharedWriting,
        complete:()=>{
          if(scene!=='zhi-course'||lesson!==zhiLesson||!zhiOpen())return;
          highest=4;finished=true;started=true;persist();sceneTo('map');
        }
      });
      return;
    }
    if(scene==='pian-course'){
      shell.innerHTML='<button id="pian-host-home" type="button" class="bubble icon" aria-label="回到地图">‹</button>'+
        '<section id="pian-course-mount" aria-label="片字关卡"></section>';
      pianVoice=PianVoice.mount(shell,{hidden:inBackground, muted:()=>muted, toggleMute:()=>{
        muted=!muted;save('wordharbor.muted',muted);
      }});
      pianCleanup=PianCourseUi.mount(by('pian-course-mount'),{
        cueVoice:pianVoice,
        writing:(root,han,strokes,names,complete)=>
          WordHarborWriting.mount(root,han,strokes,names,complete,{hidden:inBackground,feedback:jingle}),
        complete:()=>{
          if(scene!=='pian-course'||lesson!==pianLesson||!pianOpen())return;
          highest=4;finished=true;started=true;persist();sceneTo('map');
        }
      });
      return;
    }
    if(scene==='duo-course'){
      shell.innerHTML='<button id="duo-host-home" type="button" class="bubble icon" aria-label="回到地图">‹</button>'+
        '<section id="duo-course-mount" aria-label="多字关卡"></section>';
      duoVoice=DuoVoice.mount(shell,{preparedGuide:duoEntry&&duoEntry.prepared,hidden:inBackground, muted:()=>muted, toggleMute:()=>{
        muted=!muted;save('wordharbor.muted',muted);
      }});
      duoCleanup=DuoCourseUi.mount(by('duo-course-mount'),{
        cueVoice:duoVoice,hidden:inBackground,entry:duoEntry,
        writing:(root,han,strokes,names,complete)=>
          WordHarborWriting.mount(root,han,strokes,names,complete,{hidden:inBackground,feedback:jingle}),
        complete:()=>{
          if(scene!=='duo-course'||lesson!==duoLesson||!duoOpen())return;
          highest=4;finished=true;started=true;persist();sceneTo('map');
        }
      });
      return;
    }
    if(scene==='da-course'){
      shell.innerHTML='<button id="da-host-home" type="button" class="bubble icon" aria-label="回到地图">‹</button>'+
        '<section id="da-course-mount" aria-label="打字关卡"></section>';
      daVoice=DaVoice.mount(shell,{hidden:inBackground, muted:()=>muted, toggleMute:()=>{
        muted=!muted;save('wordharbor.muted',muted);
      }});
      daCleanup=DaWorkshopUi.mount(by('da-course-mount'),{
        cueVoice:daVoice,hidden:inBackground,
        onComplete:()=>{
          if(scene!=='da-course'||lesson!==daLesson||!daOpen())return;
          highest=4;finished=true;started=true;persist();sceneTo('map');
        }
      });
      return;
    }
    if(scene==='zhan-course'){
      shell.innerHTML='<button id="zhan-host-home" type="button" class="bubble icon" aria-label="回到地图">‹</button>'+
        '<section id="zhan-course-mount" aria-label="站字关卡"></section>';
      zhanUi=ZhanCourseUi.mount(by('zhan-course-mount'),{
        hidden:inBackground,muted:()=>muted,toggleMute:()=>{
          muted=!muted;save('wordharbor.muted',muted);
        },
        onComplete:()=>{
          if(scene!=='zhan-course'||lesson!==zhanLesson||!zhanOpen())return false;
          try{localStorage.setItem(progressKey(zhanLesson.id),JSON.stringify({high:4,done:true,started:true}));}
          catch(_){return false;}
          highest=4;finished=true;started=true;sceneTo('map');return true;
        }
      });
      return;
    }
    if(scene==='zuo-course'){
      shell.innerHTML='<button id="zuo-host-home" type="button" class="bubble icon" aria-label="回到地图">‹</button>'+
        '<section id="zuo-course-mount" aria-label="坐字关卡"></section>';
      const voice=ZuoVoice.create({hidden:inBackground,muted:()=>muted});
      zuoUi=ZuoCourseUi.mount(by('zuo-course-mount'),{
        hidden:inBackground,muted:()=>muted,
        prepareCue:voice.prepare,disposeCue:voice.dispose,
        onComplete:()=>{
          if(scene!=='zuo-course'||lesson!==zuoLesson||!zuoOpen())return false;
          try{localStorage.setItem(progressKey(zuoLesson.id),JSON.stringify({high:4,done:true,started:true}));}
          catch(_){return false;}
          highest=4;finished=true;started=true;sceneTo('map');return true;
        }
      });
      return;
    }
    if(scene==='kai-course'){
      shell.innerHTML='<button id="kai-host-home" type="button" class="bubble icon" aria-label="回到地图">‹</button>'+
        '<section id="kai-course-mount" aria-label="开字关卡"></section>';
      const voice=KaiVoice.create({hidden:inBackground,muted:()=>muted});
      kaiUi=KaiCourseUi.mount(by('kai-course-mount'),{
        hidden:inBackground,muted:()=>muted,
        prepareCue:voice.prepare,disposeCue:voice.dispose,
        onComplete:()=>{
          if(scene!=='kai-course'||lesson!==kaiLesson||!kaiOpen())return false;
          try{localStorage.setItem(progressKey(kaiLesson.id),JSON.stringify({high:4,done:true,started:true}));}
          catch(_){return false;}
          highest=4;finished=true;started=true;sceneTo('map');return true;
        }
      });
      return;
    }
    if(scene==='guan-course'){
      shell.innerHTML='<button id="guan-host-home" type="button" class="bubble icon" aria-label="回到地图">‹</button>'+
        '<section id="guan-course-mount" aria-label="关字关卡"></section>';
      const voice=GuanVoice.create({hidden:inBackground,muted:()=>muted});
      guanUi=GuanCourseUi.mount(by('guan-course-mount'),{
        hidden:inBackground,muted:()=>muted,
        prepareCue:voice.prepare,disposeCue:voice.dispose,
        onComplete:()=>{
          if(scene!=='guan-course'||lesson!==guanLesson||!guanOpen())return false;
          try{localStorage.setItem(progressKey(guanLesson.id),JSON.stringify({high:4,done:true,started:true}));}
          catch(_){return false;}
          highest=4;finished=true;started=true;sceneTo('map');return true;
        }
      });
      return;
    }
    if(scene==='ji-course'){
      shell.innerHTML='<button id="ji-host-home" type="button" class="bubble icon" aria-label="回到地图">‹</button>'+
        '<section id="ji-course-mount" aria-label="鸡字关卡"></section>';
      const voice=JiVoice.create({hidden:inBackground,muted:()=>muted});
      jiUi=JiCourseUi.mount(by('ji-course-mount'),{
        hidden:inBackground,muted:()=>muted,
        prepareCue:voice.prepare,disposeCue:voice.dispose,
        onComplete:()=>{
          if(scene!=='ji-course'||lesson!==jiLesson||!jiOpen())return false;
          try{localStorage.setItem(progressKey(jiLesson.id),JSON.stringify({high:4,done:true,started:true}));}
          catch(_){return false;}
          highest=4;finished=true;started=true;sceneTo('map');return true;
        }
      });
      return;
    }
    if(isBai()&&['learn','know','quiz'].indexOf(scene)>=0){
      const phase=scene;
      shell.innerHTML=chrome()+'<section id="bai-chapter-mount" aria-label="白字关卡"></section>';
      const root=by('bai-chapter-mount');
      const next=name=>{if(isBai()&&scene===phase)sceneTo(name);};
      if(phase==='learn'){
        root.innerHTML=BaiFlightScene.html();
        baiCleanup=BaiFlightScene.mount(root.firstElementChild,{hidden:inBackground,
          guide:()=>{if(isBai()&&scene==='learn')say(BaiLesson.data.guide);},
          collect:()=>jingle(true),done:()=>next('know')});
      }else baiCleanup=BaiChapter.mount(root,phase,{hidden:inBackground,say,done:next});
      return;
    }
    shell.classList.toggle('ear-playing',isEar()&&scene==='learn'&&recordActive>=0);
    shell.innerHTML=((isQi()||isOne()||isBug()||isThree())&&scene==='quiz'?QiArt.quiz():scene!=='map'&&(isUmbrella()||isMom()||isMiddle()||isHead()||isDad()||isNine()||isMoon()||isGrain()||isSmall()||isSoil()||isShang()||isGe()||isPerson()||isField()||isStone()||isRain()||isWind()||isFire()||isWater()||isMountain()||isCloud()||isFly()||isPaint()||isBamboo()||isShell()||isTen()||isEight()||isWood()||isSix()||isMouth()||isSeven()||isTooth()||isCar()||isGirl()||isPower()||isFive()||isKnife()||isFoot()||isHorse()||isFour()||isOx()||isQi()||isOne()||isBug()||isThree()||usesJuice()||isBird()||isBig()&&scene!=='quiz')?'':isEar()&&scene!=='map'?EarArt.backdrop(scene):Art.scene(scene==='win'?'write':scene))+chrome()+`<div class="screen">${screens[scene]()}</div>`;
    if(scene==='map'){placeMapWalker();duoWarm.sync();}
    if(scene==='write')attachTrace(shell,strokes,stroke,()=>{
      stroke++;jingle(true);render();
      if(stroke!==strokes.length)return;
      if(isBai()){
        baiFinalized=true;
        later(()=>sceneTo('win'),650);
        return; // As before, White records completion when its reward is accepted.
      }
      finished=true;persist();
      if(isTen()||isShell()||isBamboo()||isPaint()||isFly()||isCloud())shell.querySelector('.screen').insertAdjacentHTML('beforeend','<p class="eight-reward" data-stage-star="write" role="status">★ +1</p>');
      later(()=>{sceneTo('win',lesson.win);jingle(true);},650);
    });
    if(scene==='learn'&&isGrain())attachGrain();
    if(scene==='learn'&&isMoon())attachMoon();
    if(isDown()&&scene==='learn')attachVine();
    if(isHand()&&scene==='learn'){
      if(handPlayer)handPlayer.destroy();
      handPlayer=HandPlay.attach(shell,{
        hidden:inBackground,beat:handBeat,next:()=>sceneTo('know'),
        celebrate:()=>{jingle(true);shell.querySelector('.screen').insertAdjacentHTML('beforeend',petals());},
        start:()=>{stopAudio();if(!muted){const a=audioContext();if(a)a.resume().catch(()=>{});}}
      });
    }
    if(isUmbrella()&&scene==='learn'){
      umbrellaCleanup=UmbrellaScene.mount(by('umbrella-flight'),umbrellaFlight,{
        hidden:inBackground,pickup:()=>jingle(true),arrival:()=>jingle(true),complete:()=>sceneTo('know')
      });
    }
    if(isYu()&&scene==='learn'){
      yuCleanup=YuScene.mount(by('yu-gate'),{hidden:inBackground,good:()=>jingle(true),retry:()=>jingle(false),
        done:()=>{if(isYu()&&scene==='learn')sceneTo('know');}});
    }
    if(isYu()&&scene==='quiz'&&(yuTrain.mode==='collect'||yuTrain.mode==='castle')){
      const castle=yuTrain.mode==='castle';
      yuCleanup=YuTrain.ride(shell.querySelector('.yu-train-board'),yuTrain.track,()=>{
        if(!isYu()||scene!=='quiz')return;
        if(castle){sceneTo('write');return;}
        yuTrain=YuTrain.settle(yuTrain);round=Math.min(yuTrain.round,quiz.length-1);render();
        if(yuTrain.mode==='ask')say(quiz[round].sound);
      });
    }
    if(isNan()&&scene==='learn'){
      nanCleanup=NanScene.mount(by('nan-basketball'),{
        hidden:inBackground,hit:()=>jingle(true),retry:()=>say('nan-retry'),
        score:()=>jingle(true),done:()=>{if(isNan()&&scene==='learn')sceneTo('know');}
      });
    }
    if(isChang()&&scene==='learn'){
      changCleanup=ChangScene.mount(by('chang-cargo-game'),changState,{
        hidden:inBackground,state:s=>{changState=s;},
        good:()=>jingle(true),wrong:()=>jingle(false),next:cue=>say(cue),
        done:()=>{
          jingle(true);shell.querySelector('.screen').insertAdjacentHTML('beforeend',petals());
          later(()=>{if(isChang()&&scene==='learn')sceneTo('know');},850);
        }
      });
    }
    if(isGong()&&scene==='learn'){
      gongCleanup=GongScene.mount(by('gong-workroom'),gongPaint,state=>{gongPaint=state;},phase=>say(phase==='primer'?'gong-primer':'gong-color'),()=>{
        jingle(true);shell.querySelector('.screen').insertAdjacentHTML('beforeend',petals());
        later(()=>{if(isGong()&&scene==='learn')sceneTo('know');},1400);
      });
    }
    if(isMiddle()&&scene==='learn'){
      middleCleanup=MiddlePlay.mount(by('middle-bake'),middleBake,{
        hidden:inBackground,
        feedback:result=>{if(result==='toast')jingle(true);},
        complete:()=>{jingle(true);shell.querySelector('.screen').insertAdjacentHTML('beforeend',petals());
          later(()=>{if(isMiddle()&&scene==='learn')sceneTo('know');},1100);}
      });
    }
    if(isHead()&&scene==='learn'&&!headRace.done){
      headCleanup=HeadPlay.mount(by('head-race'),headRace,{
        hidden:inBackground,
        feedback:result=>{jingle(result==='fit');if(result==='fit')say('head-tou');},
        complete:()=>{jingle(true);shell.querySelector('.screen').insertAdjacentHTML('beforeend',petals());
          later(()=>{if(isHead()&&scene==='learn')sceneTo('know');},1560);}
      });
    }
    if(isBird()&&scene==='learn'){
      if(birdCleanup)birdCleanup();
      birdCleanup=BirdPlay.mount(by('bird-forest'),{
        hidden:inBackground,next:()=>sceneTo('know'),
        effect:outcome=>{if(outcome==='catch')jingle(true);else if(outcome==='peck'||outcome==='reveal')birdKnock();},
        celebrate:()=>{jingle(true);shell.querySelector('.screen').insertAdjacentHTML('beforeend',petals());}
      });
    }
    if(isSun()&&scene==='learn'){
      if(sunCleanup)sunCleanup();
      sunCleanup=SunChase.mount(by('sun-chase'),{
        hidden:inBackground,next:()=>sceneTo('know'),
        start:()=>stopAudio(),
        celebrate:()=>{jingle(true);shell.querySelector('.screen').insertAdjacentHTML('beforeend',petals());}
      });
    }
    if(isBig()&&scene==='learn'){
      if(bigCleanup)bigCleanup();
      bigCleanup=BigCatch.mount(by('big-catch'),{
        hidden:inBackground,next:()=>sceneTo('know'),start:()=>{},
        hit:()=>jingle(true),
        rescue:()=>shell.querySelector('.screen').insertAdjacentHTML('beforeend',petals())
      });
    }
    if(isFlower()&&scene==='learn'){
      if(flowerCleanup)flowerCleanup();
      flowerCleanup=FlowerGrow.mount(by('flower-grow'),{
        hidden:inBackground,next:()=>sceneTo('know'),start:()=>{},bloom:()=>jingle(true),
        celebrate:()=>shell.querySelector('.screen').insertAdjacentHTML('beforeend',petals())
      });
    }
    if(isQi()&&scene==='learn'){
      if(qiCleanup)qiCleanup();
      qiCleanup=QiPump.mount(by('qi-pump'),{
        hidden:inBackground,next:()=>sceneTo('know'),start:()=>{},filled:()=>jingle(true),
        celebrate:()=>shell.querySelector('.screen').insertAdjacentHTML('beforeend',petals())
      });
    }
    if(isOne()&&scene==='learn'){
      if(oneCleanup)oneCleanup();
      oneCleanup=OneShop.mount(by('one-shop'),{
        hidden:inBackground,next:()=>sceneTo('know'),found:()=>jingle(true)
      });
    }
    if(isSky()&&scene==='learn'){
      if(skyCleanup)skyCleanup();
      skyCleanup=SkyRepair.mount(by('sky-repair'),{
        hidden:inBackground,next:()=>sceneTo('know'),placed:()=>jingle(true)
      });
    }
    if(isBug()&&scene==='learn'){
      if(bugCleanup)bugCleanup();
      bugCleanup=HoopPlay.mount(by('bug-hoops'),{
        hidden:inBackground,next:()=>sceneTo('know'),crowned:()=>jingle(true),cheer:()=>{}
      });
    }
    if(isTwo()&&scene==='learn'){
      if(twoCleanup)twoCleanup();
      twoCleanup=TwoCream.mount(by('two-cream'),{hidden:inBackground,next:()=>sceneTo('know'),served:()=>jingle(true)});
    }
    if(isThree()&&scene==='learn'){
      if(threeCleanup)threeCleanup();
      threeCleanup=ThreeJump.mount(by('three-jump'),{hidden:inBackground,next:()=>sceneTo('know'),jump:()=>jingle(false)});
    }
    if(isOx()&&scene==='learn'){
      if(oxCleanup)oxCleanup();
      oxCleanup=OxPush.mount(by('ox-play'),{hidden:inBackground,next:()=>sceneTo('know'),win:()=>jingle(true)});
    }
    if(isFour()&&scene==='learn'){
      if(fourCleanup)fourCleanup();
      fourCleanup=FourRail.mount(by('four-rail'),{hidden:inBackground,next:()=>sceneTo('know'),picked:()=>jingle(true)});
    }
    if(isHorse()&&scene==='learn'){
      if(horseCleanup)horseCleanup();
      horseCleanup=HorseRun.mount(by('horse-race'),{hidden:inBackground,next:()=>sceneTo('know'),jump:()=>jingle(false),bump:()=>{}});
    }
    if(isFoot()&&scene==='learn'){
      if(footCleanup)footCleanup();
      footCleanup=FootKick.mount(by('foot-kicker'),{hidden:inBackground,next:()=>sceneTo('know'),goal:()=>jingle(true)});
    }
    if(isRain()&&scene==='learn')bindRainBath();
    if(isFire()&&scene==='learn'){
      if(fireCleanup)fireCleanup();
      fireCleanup=FireFlightView.mount(by('fire-flight'),{art:FireArt,hidden:inBackground,
        next:()=>sceneTo('know'),cue:phase=>{if(phase==='aim')jingle(true);},rescue:()=>jingle(true),finish:()=>awardShellStage('learn')});
    }
    if(isWater()&&scene==='learn'){
      if(waterCleanup)waterCleanup();
      waterCleanup=WaterGardenView.mount(by('water-garden'),{art:WaterArt,hidden:inBackground,
        next:()=>sceneTo('know'),bloom:()=>jingle(true),finish:()=>awardShellStage('learn')});
    }
    if(isMountain()&&scene==='learn'){
      if(mountainCleanup)mountainCleanup();
      mountainCleanup=MountainSkiView.mount(by('mountain-ski'),{art:MountainArt,hidden:inBackground,
        next:()=>sceneTo('know'),pickup:()=>jingle(true),finish:()=>awardShellStage('learn')});
    }
    if(isCloud()&&scene==='learn'){
      if(cloudCleanup)cloudCleanup();
      cloudCleanup=CloudMagicView.mount(by('cloud-magic'),{art:CloudArt.magic,hidden:inBackground,next:()=>sceneTo('know'),
       pickup:()=>jingle(true),retry:()=>jingle(false),finish:()=>awardShellStage('learn')});
    }
    if(isFly()&&scene==='learn'){
      if(flyCleanup)flyCleanup();
      flyCleanup=FlyLearnView.mount(by('fly-learn'),{art:FlyArt,hidden:inBackground,
       next:()=>sceneTo('know'),pickup:()=>jingle(true),bump:()=>jingle(false),finish:()=>awardShellStage('learn')});
    }
    if(isPaint()&&scene==='learn'){
      if(paintCleanup)paintCleanup();
      paintCleanup=PaintColor.mount(by('paint-color'),{art:PaintArt.coloring,hidden:inBackground,
        next:()=>sceneTo('know'),stroke:()=>jingle(false),finish:()=>jingle(true)});
    }
    if(isBamboo()&&scene==='learn'){
      if(bambooCleanup)bambooCleanup();
      bambooCleanup=BambooGuard.mount(by('bamboo-guard'),{
        hidden:inBackground,art:BambooArt,next:()=>sceneTo('know'),hit:spark=>jingle(spark),
        finish:()=>{jingle(true);awardShellStage('learn');}
      });
    }
    if(isShell()&&scene==='learn'){
      if(shellCleanup)shellCleanup();
      shellCleanup=ShellHide.mount(by('shell-hide'),{hidden:inBackground,art:ShellArt.underwater,next:()=>sceneTo('know'),found:()=>jingle(true)});
    }
    if(isTen()&&scene==='learn'){
      if(tenCleanup)tenCleanup();
      tenCleanup=TenTraffic.mount(by('ten-traffic'),{hidden:inBackground,art:TenArt.traffic,
        next:()=>sceneTo('know'),go:()=>jingle(true),bump:()=>jingle(false)});
    }
    if(isEight()&&scene==='learn'){
      if(eightCleanup)eightCleanup();
      eightCleanup=EightDress.mount(by('eight-dress'),{hidden:inBackground,art:EightArt.dress,next:()=>sceneTo('know'),fit:()=>jingle(true)});
    }
    if(isWood()&&scene==='learn'){
      if(woodCleanup)woodCleanup();
      woodCleanup=WoodFreeze.mount(by('wood-freeze'),{hidden:inBackground,art:WoodArt.freeze,next:()=>sceneTo('know'),hit:()=>jingle(true)});
    }
    if(isSix()&&scene==='learn'){
      if(sixCleanup)sixCleanup();
      sixCleanup=SixRide.mount(by('six-ride'),{hidden:inBackground,scenery:SixArt.scenery,fx:SixArt.fx,party:SixArt.party,
        obstacle:SixArt.obstacle,next:()=>sceneTo('know'),hit:()=>jingle(true)});
    }
    if(isMouth()&&scene==='learn'){
      if(mouthCleanup)mouthCleanup();
      mouthCleanup=MouthFeed.mount(by('mouth-feed'),{hidden:inBackground,art:MouthArt.feeding,next:()=>sceneTo('know'),hit:()=>jingle(true)});
    }
    if(isSeven()&&scene==='learn'){
      if(sevenCleanup)sevenCleanup();
      sevenCleanup=SevenTangram.mount(by('seven-puzzle'),{hidden:inBackground,pieces:SevenArt.fit,frames:SevenArt.frames,next:()=>sceneTo('know'),fit:()=>jingle(true)});
    }
    if(isTooth()&&scene==='learn'){
      if(toothCleanup)toothCleanup();
      toothCleanup=ToothCare.mount(by('tooth-clinic'),{hidden:inBackground,next:()=>sceneTo('know'),hit:()=>jingle(true)});
    }
    if(isCar()&&scene==='learn'){
      if(carCleanup)carCleanup();
      carCleanup=CarAssembly.mount(by('car-assembly'),{pieces:CarArt.fit,hidden:inBackground,next:()=>sceneTo('know'),fit:()=>jingle(true)});
    }
    if(isGirl()&&scene==='learn'){
      if(girlCleanup)girlCleanup();
      girlCleanup=GirlRun.mount(by('girl-track'),{hidden:inBackground,next:()=>sceneTo('know'),match:()=>jingle(true)});
    }
    if(isPower()&&scene==='learn'){
      if(powerCleanup)powerCleanup();
      powerCleanup=PowerLift.mount(by('power-gym'),{hidden:inBackground,next:()=>sceneTo('know'),bump:()=>jingle(true)});
    }
    if(isFive()&&scene==='learn'){
      if(fiveCleanup)fiveCleanup();
      fiveCleanup=FiveWheel.mount(by('five-board'),{hidden:inBackground,next:()=>sceneTo('know'),hop:()=>jingle(true)});
    }
    if(isKnife()&&scene==='learn'){
      if(knifeCleanup)knifeCleanup();
      knifeCleanup=KnifeScan.mount(by('knife-scan'),{hidden:inBackground,next:()=>sceneTo('know'),found:()=>jingle(true)});
    }
    shell.classList.toggle('ship-departing',scene==='quiz'&&departing);
  }
  function afterCorrect(){
    if(round<quiz.length-1){
      round++;correct=false;bugMisses.clear();render();if(isNan()||isChang()||isGong()||isUmbrella()||isMom()||isMiddle()||isHead()||isDad()||isNine()||isMoon()||isGrain()||isSmall()||isSoil()||isShang()||isGe()||isPerson()||isField()||isStone()||isRain()||isWind()||isFire()||isWater()||isMountain()||usesRobot()||usesJuice()||isBird()||isBig()||isOx()||isFour()||isHorse()||isFoot()||isKnife()||isFive()||isPower()||isGirl()||isCar()||isTooth()||isSeven()||usesEarlyTrain()||isWood()||isEight()||isTen()||isShell()||isBamboo()||isPaint()||isFly()||quiz[round].prompt==='♫')say(quiz[round].sound);
    }else{
      departing=true;render();
      if(isEight()||isTen()||isShell()||isBamboo()||isPaint()||isFly()||isCloud())shell.querySelector('.screen').insertAdjacentHTML('beforeend','<p class="eight-reward" data-stage-star="quiz" role="status">★ +1</p>');
      later(()=>sceneTo('write','stroke'),1750);
    }
  }
  function celebrateCorrect(){
    correct=true;render();jingle(true);
    if(lesson.packPicture){afterVoice('read-praise',600,3500,afterCorrect);return;}
    if(isNan()){afterVoice('match',1850,4800,afterCorrect);return;}
    afterVoice(isUmbrella()||isMom()||isMiddle()||isHead()||isDad()||isNine()||isMoon()||isGrain()||isSmall()||isSoil()||isShang()||isGe()||isPerson()||isField()||isStone()||isRain()||isWind()||isFire()||isWater()||isMountain()||usesRobot()||usesJuice()||isBird()||usesEarlyTrain()||isWood()||isEight()||isTen()||isShell()||isBamboo()||isPaint()||isFly()?'match':'correct',isUmbrella()||isMom()||isMiddle()||isHead()||isDad()||isNine()||isMoon()||isGrain()||isSmall()||isSoil()||isShang()||isPerson()||isField()||isStone()||isBird()||usesEarlyTrain()||isWood()||isEight()||isTen()||isShell()||isBamboo()||isPaint()||isFly()?2350:usesRobot()||usesJuice()?1950:1300,5200,afterCorrect);
  }
  // Preserve the first single-finger tap when leaving the tray's drag-capture scene.
  // Keyboard and assistive button activation still use the normal click handler.
  shell.addEventListener('pointerdown',e=>{
    if(!isMom()||scene!=='learn'||!e.isPrimary||e.button!==0)return;
    const b=e.target.closest('[data-mom-door]');
    if(!b)return;
    momPointer={id:e.pointerId,x:e.clientX,y:e.clientY,button:b};
    if(b.setPointerCapture)b.setPointerCapture(e.pointerId);
  });
  shell.addEventListener('pointercancel',e=>{if(momPointer&&momPointer.id===e.pointerId)momPointer=null;});
  shell.addEventListener('pointerup',e=>{
    if(isMom()&&scene==='learn'&&momPointer&&momPointer.id===e.pointerId){
      const start=momPointer;momPointer=null;
      const x=Math.abs(e.clientX-start.x),y=Math.abs(e.clientY-start.y);
      if(x>=23&&x>y*1.35){
        pickMomDoor(Number(start.button.dataset.momDoor),start.button);
      }
    }
    if(e.pointerType!=='touch'||!e.isPrimary)return;
    if(isShang()&&(scene==='learn'||scene==='know')){
      const hit=e.target.closest(scene==='learn'?'[data-sh-leaf],[data-sh-climb]':'[data-sh-know]');
      if(hit&&!hit.disabled){
        e.preventDefault();shTouchRelease={x:e.clientX,y:e.clientY,t:performance.now()};
        if(scene==='learn')advanceShangLearn(hit);else advanceShangKnow();
      }
      return;
    }
    if(isGe()&&(scene==='learn'||scene==='know')){
      const hit=e.target.closest(scene==='learn'?'[data-ge-tab],[data-ge-choice],[data-ge-gift],[data-ge-next]':'[data-ge-know]');
      if(hit&&!hit.disabled){
        e.preventDefault();
        geTouchRelease={x:e.clientX,y:e.clientY,t:performance.now()};
        if(scene==='learn')geHandleLearn(hit);else advanceGeKnow();
      }
      return;
    }
    if(isPerson()&&(scene==='learn'||scene==='know')){
      const hit=e.target.closest(scene==='learn'?'[data-ren-foot]':'[data-ren-know]');
      if(hit&&!hit.disabled){e.preventDefault();if(scene==='learn')advancePerson(hit.dataset.renFoot);else advancePersonKnow();}
      return;
    }
    if(isField()&&(scene==='learn'||scene==='know')){
      const hit=e.target.closest(scene==='learn'?'[data-field-row]':'[data-field-know]');
      if(hit&&!hit.disabled){e.preventDefault();if(scene==='learn')advanceField();else advanceFieldKnow();}
      return;
    }
    if(isStone()&&(scene==='learn'||scene==='know')){
      const hit=e.target.closest(scene==='learn'?'[data-stone-hammer]':'[data-stone-know]');
      if(hit&&!hit.disabled){e.preventDefault();if(scene==='learn')strikeStone();else advanceStoneKnow();}
      return;
    }
    if(isRain()&&scene==='learn'){
      const hit=e.target.closest('[data-rain-cloud]');
      if(hit&&!hit.disabled){e.preventDefault();rainSelect(Number(hit.dataset.rainCloud));}
      return;
    }
    if(isRain()&&scene==='know'){
      const hit=e.target.closest('[data-rain-know]');
      if(hit&&!hit.disabled){e.preventDefault();nextRainKnow();}
      return;
    }
    if(scene!=='know'||(!isCar()&&!isTooth()&&!isSeven()))return;
    const b=e.target.closest(isSeven()?'[data-seven-know]':isTooth()?'[data-tooth-know]':'[data-car-know]');
    if(b&&!b.disabled){e.preventDefault();if(isSeven())nextSevenKnow();else if(isTooth())nextToothKnow();else nextCarKnow();}
  });
  // Android 10 WebView can focus a control on touch without delivering
  // its compatibility click. Use the existing single-finger tap adapter
  // for map/settings controls, while preserving the shared click actions
  // for keyboard and assistive activation.
  ZhiCourseUi.bindTap(shell,target=>{
    const button=target.closest('button');
    if(!button||button.disabled)return null;
    if(scene==='zhi-course'&&button.id==='zhi-host-home'||scene==='pian-course'&&button.id==='pian-host-home'||scene==='duo-course'&&button.id==='duo-host-home'||scene==='da-course'&&button.id==='da-host-home'||scene==='zhan-course'&&button.id==='zhan-host-home'||scene==='zuo-course'&&button.id==='zuo-host-home'||scene==='kai-course'&&button.id==='kai-host-home'||scene==='guan-course'&&button.id==='guan-host-home'||scene==='ji-course'&&button.id==='ji-host-home')return button;
    if(scene==='pi-course'&&(button.id==='pi-host-home'||button.closest('#pi-stage')))return button;
    if(scene==='map')return button.matches(
      '#start,#map-settings-open,[data-lesson],[data-assessment],[data-map-move]')?button:null;
    if(scene==='map-settings'||scene==='map-progress')return button;
    if(scene==='win'&&isBai()&&button.hasAttribute('data-bai-finish'))return button;
    return null;
  },button=>button.click());
  shell.addEventListener('click',e=>{
    // A touch release can replace the palette before Chromium emits its
    // compatibility click. Do not select the next category on that same tap.
    if(isShang()&&shTouchRelease&&e.detail>0&&performance.now()-shTouchRelease.t<450&&
      Math.abs(e.clientX-shTouchRelease.x)<14&&Math.abs(e.clientY-shTouchRelease.y)<14){
      shTouchRelease=null;return;
    }
    if(isGe()&&geTouchRelease&&e.detail>0&&performance.now()-geTouchRelease.t<450&&
      Math.abs(e.clientX-geTouchRelease.x)<14&&Math.abs(e.clientY-geTouchRelease.y)<14){
      geTouchRelease=null;return;
    }
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(scene==='map-progress'){handleMapProgress(b);return;}
    if(scene==='map-settings'){
      if(b.id==='map-settings-back')closeMapSettings();
      if(b.id==='map-progress-settings'){scene='map-progress';render();focusControl('map-progress-back');}
      if(b.id==='reading-settings'&&readingBridge)readingBridge.settings();
      return;
    }
    if(scene==='map'&&b.id==='map-settings-open'){showMapSettings();return;}
    if(lesson.packPicture&&(scene==='learn'&&b.dataset.packStep==='know'||scene==='know'&&b.dataset.packStep==='read')){
      sceneTo(b.dataset.packStep);return;
    }
    if(b.id==='mute'){
      muted=!muted;save('wordharbor.muted',muted);
      if(scene==='read'&&nativeReadEnabled&&!readSuccess){
        clear();stopAudio();stopNotes();stopReadTimer();readBusy=false;playReadPrompt();return;
      }
      if(muted){stopAudio();stopNotes();}
      if(scene==='map')duoWarm.sync();
      b.innerHTML=muted?'静音':speaker;b.setAttribute('aria-label',muted?'打开声音':'关闭声音');return;
    }
    if(scene==='assessment'){
      if(activeAssessment===test65Data||activeAssessment===test70Data)return;
      if(b.id==='home'){leaveAssessment();return;}
      if(b.hasAttribute('data-assessment-cue'))say(activeAssessment.questions[assessmentState.index].audio);
      if(b.dataset.assessmentChoice)submitAssessment(b.dataset.assessmentChoice);
      if(b.hasAttribute('data-assessment-retry'))startAssessment(activeAssessment);
      if(b.hasAttribute('data-assessment-next')&&assessmentState.phase==='results'){
        if(activeAssessment.certificate&&earnedAssessmentStar&&!assessmentCertificate){
          assessmentCertificate=true;render();return;
        }
        const target=following(activeAssessment.id);
        const toMap=activeAssessment.returnToMap;
        leaveAssessment(toMap&&target?target.id:null);
        if(target&&!toMap)openRouteItem(target.id);
      }
      return;
    }
    if(b.hasAttribute('data-bai-finish')){
      if(isBai()&&scene==='win'&&baiFinalized){finished=true;persist();baiFinalized=false;sceneTo('map');}
      return;
    }
    if(b.id==='home'||b.id==='replay'||b.id==='pi-host-home'&&scene==='pi-course'||b.id==='zhi-host-home'&&scene==='zhi-course'||b.id==='pian-host-home'&&scene==='pian-course'||b.id==='duo-host-home'&&scene==='duo-course'||b.id==='da-host-home'&&scene==='da-course'||b.id==='zhan-host-home'&&scene==='zhan-course'||b.id==='zuo-host-home'&&scene==='zuo-course'||b.id==='kai-host-home'&&scene==='kai-course'||b.id==='guan-host-home'&&scene==='guan-course'||b.id==='ji-host-home'&&scene==='ji-course'){sceneTo('map');return;}
    if(scene==='pi-course'||scene==='zhi-course'||scene==='pian-course'||scene==='duo-course'||scene==='da-course'||scene==='zhan-course'||scene==='zuo-course'||scene==='kai-course'||scene==='guan-course'||scene==='ji-course')return;
    if(b.dataset.mapMove){mapPage=Math.max(0,Math.min(mapPages.length-1,mapPage+Number(b.dataset.mapMove)));render();return;}
    if(b.dataset.assessment){openRouteItem(b.dataset.assessment);return;}
    if(b.dataset.lesson){openRouteItem(b.dataset.lesson);return;}
    if(b.id==='start'){openRouteItem(mapRecommendation().id);return;}
    if(isDown()&&scene==='learn'&&b.dataset.vineFood!==undefined){advanceVine(Number(b.dataset.vineFood));return;}
    if(isDown()&&scene==='learn'&&b.hasAttribute('data-down-next')){sceneTo('know');return;}
    if(isDown()&&scene==='know'&&b.hasAttribute('data-down-vine')){squirrelStarted=true;runKnow(0);return;}
    if(isEar()&&scene==='learn'&&b.dataset.record!==undefined){chooseRecord(Number(b.dataset.record));return;}
    if(isEar()&&scene==='learn'&&b.hasAttribute('data-ear-next')){sceneTo('know');return;}
    if(b.dataset.stage!==undefined){sceneTo(stages[Number(b.dataset.stage)]);return;}
    if(b.hasAttribute('data-poster')){posterOpen=!posterOpen;render();return;}
    if(b.dataset.person&&scene==='learn'){choosePerson(b.dataset.person,b);return;}
    if(isSun()&&scene==='know'&&b.hasAttribute('data-sun-know')){nextSunKnow();return;}
    if(isSun()&&scene==='know'&&b.dataset.sunSay){if(!sunKnowBusy)say(b.dataset.sunSay);return;}
    if(isQi()&&scene==='know'&&b.hasAttribute('data-qi-know')){nextQiKnow();return;}
    if(isQi()&&scene==='know'&&b.dataset.qiSay){if(!qiKnowBusy)say(b.dataset.qiSay);return;}
    if(isOne()&&scene==='know'&&b.hasAttribute('data-one-know')){nextOneKnow();return;}
    if(isOne()&&scene==='know'&&b.dataset.oneSay){if(!oneKnowBusy)say(b.dataset.oneSay);return;}
    if(isSky()&&scene==='know'&&b.hasAttribute('data-sky-know')){nextSkyKnow();return;}
    if(isSky()&&scene==='know'&&b.dataset.skySay){if(!skyKnowBusy)say(b.dataset.skySay);return;}
    if(isBug()&&scene==='know'&&b.hasAttribute('data-bug-know')){nextBugKnow();return;}
    if(isBug()&&scene==='know'&&b.dataset.bugSay){if(!bugKnowBusy)say(b.dataset.bugSay);return;}
    if(isTwo()&&scene==='know'&&b.hasAttribute('data-two-know')){nextTwoKnow();return;}
    if(isTwo()&&scene==='know'&&b.dataset.twoSay){if(!twoKnowBusy)say(b.dataset.twoSay);return;}
    if(isThree()&&scene==='know'&&b.hasAttribute('data-three-know')){nextThreeKnow();return;}
    if(isThree()&&scene==='know'&&b.dataset.threeSay){if(!threeKnowBusy)say(b.dataset.threeSay);return;}
    if(isOx()&&scene==='know'&&b.hasAttribute('data-ox-know')){nextOxKnow();return;}
    if(isOx()&&scene==='know'&&b.dataset.oxSay){if(!oxKnowBusy)say(b.dataset.oxSay);return;}
    if(isFour()&&scene==='know'&&b.hasAttribute('data-four-know')){nextFourKnow();return;}
    if(isFour()&&scene==='know'&&b.dataset.fourSay){if(!fourKnowBusy)say(b.dataset.fourSay);return;}
    if(isHorse()&&scene==='know'&&b.hasAttribute('data-horse-know')){nextHorseKnow();return;}
    if(isHorse()&&scene==='know'&&b.dataset.horseSay){if(!horseKnowBusy)say(b.dataset.horseSay);return;}
    if(isFoot()&&scene==='know'&&b.hasAttribute('data-foot-know')){nextFootKnow();return;}
    if(isFoot()&&scene==='know'&&b.dataset.footSay){if(!footKnowBusy)say(b.dataset.footSay);return;}
    if(isGirl()&&scene==='read'&&b.hasAttribute('data-girl-repeat')&&girlRepeatOffer&&!inBackground()){
      clear();stopAudio();girlRepeatOffer=false;girlRetry=true;readSuccess=false;readBusy=false;playReadPrompt();return;
    }
    if(isMom()&&scene==='learn'&&b.hasAttribute('data-mom-door')){pickMomDoor(Number(b.dataset.momDoor),b);return;}
    if(isUmbrella()&&scene==='know'&&b.hasAttribute('data-umbrella-know')){umbrellaReveal();return;}
    if(isUmbrella()&&scene==='know'&&b.dataset.umbrellaSay){if(!umbrellaBusy)say(b.dataset.umbrellaSay);return;}
    if(isMom()&&scene==='know'&&b.hasAttribute('data-mom-know')){momReveal();return;}
    if(isMom()&&scene==='know'&&b.dataset.momSay){if(!momBusy)say(b.dataset.momSay);return;}
    if(isYu()&&scene==='know'&&b.hasAttribute('data-yu-next')){
      if(yuBusy||yuKnow>=4)return;
      yuKnow++;yuBusy=true;render();
      afterVoice(lesson.knowSounds[yuKnow-1],yuKnow===4?1200:460,6500,()=>{
        yuBusy=false;if(yuKnow===4)sceneTo('read');else render();
      });
      return;
    }
    if(isYu()&&scene==='quiz'&&b.dataset.yuAnswer){
      if(yuTrain.mode!=='ask')return;
      yuTrain=YuTrain.answer(yuTrain,b.dataset.yuAnswer,lesson.han);
      const accepted=yuTrain.mode==='collect';
      jingle(accepted);render();
      if(!accepted)afterVoice(quiz[round].sound,420,6200,()=>{
        if(!isYu()||scene!=='quiz'||yuTrain.mode!=='retry')return;
        yuTrain=YuTrain.settle(yuTrain);render();
      });
      return;
    }
    if(isNan()&&scene==='know'&&b.hasAttribute('data-nan-next')){
      if(nanBusy||nanKnow>=4)return;
      nanKnow++;nanBusy=true;render();
      afterVoice(lesson.knowSounds[nanKnow-1],nanKnow===4?1800:550,6500,()=>{
        nanBusy=false;
        if(nanKnow===4)sceneTo('read');else render();
      });
      return;
    }
    if(isChang()&&scene==='know'&&b.hasAttribute('data-chang-next')){
      if(changBusy||changKnow>=4)return;
      changKnow++;changBusy=true;render();
      afterVoice(lesson.knowSounds[changKnow-1],changKnow===4?2300:650,6800,()=>{
        changBusy=false;
        if(changKnow===4)sceneTo('read');else render();
      });
      return;
    }
    if(isGong()&&scene==='know'&&b.hasAttribute('data-gong-next-known')){
      if(gongBusy||gongKnow>=3)return;
      gongKnow++;gongBusy=true;render();
      afterVoice(lesson.knowSounds[gongKnow],540,6500,()=>{
        gongBusy=false;
        if(gongKnow===3)sceneTo('read');else render();
      });
      return;
    }
    if(isMiddle()&&scene==='know'&&b.hasAttribute('data-middle-know')){middleReveal();return;}
    if(isMiddle()&&scene==='know'&&b.dataset.middleSay){if(!middleBusy)say(b.dataset.middleSay);return;}
    if(isHead()&&scene==='know'&&b.hasAttribute('data-head-know')){headReveal();return;}
    if(isHead()&&scene==='know'&&b.dataset.headSay){if(!headBusy)say(b.dataset.headSay);return;}
    if(isDad()&&scene==='learn'&&b.dataset.dadChoice){dadChoose(b.dataset.dadChoice);return;}
    if(isDad()&&scene==='know'&&b.hasAttribute('data-dad-know')){dadReveal();return;}
    if(isDad()&&scene==='know'&&b.dataset.dadSay){if(!dadBusy)say(b.dataset.dadSay);return;}
    if(isNine()&&scene==='learn'&&b.hasAttribute('data-nine-tile')){nineTurn(Number(b.dataset.nineTile));return;}
    if(isNine()&&scene==='know'&&b.hasAttribute('data-nine-know')){nineReveal();return;}
    if(isNine()&&scene==='know'&&b.dataset.nineSay){if(!nineBusy)say(b.dataset.nineSay);return;}
    if(isMoon()&&scene==='learn'&&b.hasAttribute('data-moon-move')){if(!e.detail)moonMove();return;}
    if(isMoon()&&scene==='know'&&b.hasAttribute('data-moon-know')){moonReveal();return;}
    if(isMoon()&&scene==='know'&&b.dataset.moonSay){if(!moonBusy)say(b.dataset.moonSay);return;}
    if(isGrain()&&scene==='learn'&&b.hasAttribute('data-grain-cell')){if(!e.detail)grainPick(Number(b.dataset.grainCell));return;}
    if(isGrain()&&scene==='know'&&b.hasAttribute('data-grain-know')){grainRecognize();return;}
    if(isGrain()&&scene==='know'&&b.dataset.grainSay){if(!grainBusy)say(b.dataset.grainSay);return;}
    if(isSmall()&&scene==='learn'&&b.id==='small-shrink'){smallShrink();return;}
    if(isSmall()&&scene==='know'&&b.hasAttribute('data-small-know')){smallRecognize();return;}
    if(isSmall()&&scene==='know'&&b.dataset.smallSay){if(!smallKnowBusy)say(b.dataset.smallSay);return;}
    if(isSoil()&&scene==='learn'&&b.dataset.soilAction){soilMove(b.dataset.soilAction);return;}
    if(isSoil()&&scene==='know'&&b.hasAttribute('data-soil-know')){soilRecognize();return;}
    if(isSoil()&&scene==='know'&&b.dataset.soilSay){if(!soilKnowBusy)say(b.dataset.soilSay);return;}
    if(isShang()&&scene==='learn'&&b.matches('[data-sh-leaf],[data-sh-climb]')){advanceShangLearn(b);return;}
    if(isShang()&&scene==='know'&&b.hasAttribute('data-sh-know')){advanceShangKnow();return;}
    if(isShang()&&scene==='know'&&b.dataset.shSay){if(!shKnowBusy)say(b.dataset.shSay);return;}
    if(isGe()&&scene==='learn'&&b.matches('[data-ge-tab],[data-ge-choice],[data-ge-gift],[data-ge-next]')){geHandleLearn(b);return;}
    if(isGe()&&scene==='know'&&b.hasAttribute('data-ge-know')){advanceGeKnow();return;}
    if(isGe()&&scene==='know'&&b.dataset.geSay){if(!geKnowBusy)say(b.dataset.geSay);return;}
    if(isPerson()&&scene==='learn'&&b.dataset.renFoot){advancePerson(b.dataset.renFoot);return;}
    if(isPerson()&&scene==='know'&&b.hasAttribute('data-ren-know')){advancePersonKnow();return;}
    if(isPerson()&&scene==='know'&&b.dataset.renSay){if(!personKnowBusy)say(b.dataset.renSay);return;}
    if(isField()&&scene==='learn'&&b.hasAttribute('data-field-row')){advanceField();return;}
    if(isField()&&scene==='know'&&b.hasAttribute('data-field-know')){advanceFieldKnow();return;}
    if(isField()&&scene==='know'&&b.dataset.fieldSay){if(!fieldKnowBusy)say(b.dataset.fieldSay);return;}
    if(isStone()&&scene==='learn'&&b.hasAttribute('data-stone-hammer')){strikeStone();return;}
    if(isStone()&&scene==='know'&&b.hasAttribute('data-stone-know')){advanceStoneKnow();return;}
    if(isStone()&&scene==='know'&&b.dataset.stoneSay){if(!stoneKnowBusy)say(b.dataset.stoneSay);return;}
    if(isRain()&&scene==='learn'&&b.hasAttribute('data-rain-cloud')){rainSelect(Number(b.dataset.rainCloud));return;}
    if(isRain()&&scene==='know'&&b.hasAttribute('data-rain-know')){nextRainKnow();return;}
    if(isRain()&&scene==='know'&&b.dataset.rainSay){if(!rainKnowBusy)say(b.dataset.rainSay);return;}
    if(isWind()&&scene==='learn'&&b.dataset.windLevel){
      if(inBackground()||Number(b.dataset.windLevel)!==windLevel+1)return;
      windLevel++;render();
      if(windLevel===4){awardShellStage('learn');later(()=>sceneTo('know'),1600);}
      return;
    }
    if(isWind()&&scene==='know'&&b.hasAttribute('data-wind-know')){nextWindKnow();return;}
    if(isWind()&&scene==='know'&&b.dataset.windSay){if(!windKnowBusy)say(b.dataset.windSay);return;}
    if(isFire()&&scene==='know'&&b.hasAttribute('data-fire-know')){nextFireKnow();return;}
    if(isFire()&&scene==='know'&&b.dataset.fireSay){if(!fireKnowBusy)say(b.dataset.fireSay);return;}
    if(isWater()&&scene==='know'&&b.hasAttribute('data-water-know')){nextWaterKnow();return;}
    if(isWater()&&scene==='know'&&b.dataset.waterSay){if(!waterKnowBusy)say(b.dataset.waterSay);return;}
    if(isMountain()&&scene==='know'&&b.hasAttribute('data-mt-know')){nextMountainKnow();return;}
    if(isMountain()&&scene==='know'&&b.dataset.mtSay){if(!mountainKnowBusy)say(b.dataset.mtSay);return;}
    if(isCloud()&&scene==='know'&&b.hasAttribute('data-cloud-know')){nextCloudKnow();return;}
    if(isCloud()&&scene==='know'&&b.dataset.cloudSay){if(!cloudKnowBusy)say(b.dataset.cloudSay);return;}
    if(isFly()&&scene==='know'&&b.hasAttribute('data-fly-know')){nextFlyKnow();return;}
    if(isFly()&&scene==='know'&&b.dataset.flySay){if(!flyKnowBusy)say(b.dataset.flySay);return;}
    if(isPaint()&&scene==='know'&&b.hasAttribute('data-paint-know')){nextPaintKnow();return;}
    if(isPaint()&&scene==='know'&&b.dataset.paintSay){if(!paintKnowBusy)say(b.dataset.paintSay);return;}
    if(isBamboo()&&scene==='know'&&b.hasAttribute('data-bamboo-know')){nextBambooKnow();return;}
    if(isBamboo()&&scene==='know'&&b.dataset.bambooSay){if(!bambooKnowBusy)say(b.dataset.bambooSay);return;}
    if(isShell()&&scene==='know'&&b.hasAttribute('data-shell-know')){nextShellKnow();return;}
    if(isShell()&&scene==='know'&&b.dataset.shellSay){if(!shellKnowBusy)say(b.dataset.shellSay);return;}
    if(isTen()&&scene==='know'&&b.hasAttribute('data-ten-know')){nextTenKnow();return;}
    if(isTen()&&scene==='know'&&b.dataset.tenSay){if(!tenKnowBusy)say(b.dataset.tenSay);return;}
    if(isEight()&&scene==='know'&&b.hasAttribute('data-eight-know')){nextEightKnow();return;}
    if(isEight()&&scene==='know'&&b.dataset.eightSay){if(!eightKnowBusy)say(b.dataset.eightSay);return;}
    if(isWood()&&scene==='know'&&b.hasAttribute('data-wood-know')){nextWoodKnow();return;}
    if(isWood()&&scene==='know'&&b.dataset.woodSay){if(!woodKnowBusy)say(b.dataset.woodSay);return;}
    if(isSix()&&scene==='know'&&b.hasAttribute('data-six-know')){nextSixKnow();return;}
    if(isSix()&&scene==='know'&&b.dataset.sixSay){if(!sixKnowBusy)say(b.dataset.sixSay);return;}
    if(isMouth()&&scene==='know'&&b.hasAttribute('data-mouth-know')){nextMouthKnow();return;}
    if(isMouth()&&scene==='know'&&b.dataset.mouthSay){if(!mouthKnowBusy)say(b.dataset.mouthSay);return;}
    if(isSeven()&&scene==='know'&&b.hasAttribute('data-seven-know')){nextSevenKnow();return;}
    if(isSeven()&&scene==='know'&&b.dataset.sevenSay){if(!sevenKnowBusy)say(b.dataset.sevenSay);return;}
    if(isTooth()&&scene==='know'&&b.hasAttribute('data-tooth-know')){nextToothKnow();return;}
    if(isTooth()&&scene==='know'&&b.dataset.toothSay){if(!toothKnowBusy)say(b.dataset.toothSay);return;}
    if(isCar()&&scene==='know'&&b.hasAttribute('data-car-know')){nextCarKnow();return;}
    if(isCar()&&scene==='know'&&b.dataset.carSay){if(!carKnowBusy)say(b.dataset.carSay);return;}
    if(isGirl()&&scene==='know'&&b.hasAttribute('data-girl-know')){nextGirlKnow();return;}
    if(isGirl()&&scene==='know'&&b.dataset.girlSay){if(!girlKnowBusy)say(b.dataset.girlSay);return;}
    if(isPower()&&scene==='know'&&b.hasAttribute('data-power-know')){nextPowerKnow();return;}
    if(isPower()&&scene==='know'&&b.dataset.powerSay){if(!powerKnowBusy)say(b.dataset.powerSay);return;}
    if(isFive()&&scene==='know'&&b.hasAttribute('data-five-know')){nextFiveKnow();return;}
    if(isFive()&&scene==='know'&&b.dataset.fiveSay){if(!fiveKnowBusy)say(b.dataset.fiveSay);return;}
    if(isKnife()&&scene==='know'&&b.hasAttribute('data-knife-know')){nextKnifeKnow();return;}
    if(isKnife()&&scene==='know'&&b.dataset.knifeSay){if(!knifeKnowBusy)say(b.dataset.knifeSay);return;}
    if(b.hasAttribute('data-mic')&&scene==='read'){readTurn();return;}
    if(b.dataset.word!==undefined&&scene==='know'){cancelStageTask();runKnow(Number(b.dataset.word));return;}
    if(scene==='read'&&assessedRead()&&!readSuccess){
      if(b.hasAttribute('data-reading-pause')){
        cancelStageTask();cancelNativeRead();stopReadTimer();stopAudio();
        readBusy=false;readPrompt=false;nativeReadStatus='paused';render();return;
      }
      if(b.hasAttribute('data-reading-retry')||b.classList.contains('floating-word')){
        unclearReads=0;stopReadTimer();readBusy=false;playReadPrompt();return;
      }
      if(b.hasAttribute('data-reading-skip')){
        cancelStageTask();cancelNativeRead();stopReadTimer();stopAudio();readBusy=false;completeRead('skipped');return;
      }
    }
    if(b.dataset.say){if((scene!=='quiz'||!correct)&&(scene!=='read'||!readBusy&&!readPrompt))say(b.dataset.say);return;}
    if(b.dataset.answer&&scene==='quiz'&&!correct){
      if(b.dataset.answer===lesson.han){celebrateCorrect();}
      else{if(isBug()){bugMisses.add(b.dataset.answer);b.classList.add('bug-hidden');b.disabled=true;}b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');by('feedback').textContent='再听一听，试试另一张。';jingle(false);say('again');}
    }
  });
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  function closest(a,b,p){
    const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;
    const u=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l));return [distance([a[0]+u*dx,a[1]+u*dy],p),u];
  }
  function traceState(points){return {points,step:0,last:null,bad:0,started:false};}
  function tracePoint(s,p){
    const a=s.points;
    if(!s.started){if(distance(a[0],p)>34)return false;s.started=true;s.last=p;return true;}
    const from=s.last||p, n=Math.max(1,Math.ceil(distance(from,p)/5));
    for(let i=1;i<=n;i++){
      const q=[from[0]+(p[0]-from[0])*i/n,from[1]+(p[1]-from[1])*i/n];
      if(s.step>=a.length-1){if(distance(q,a[a.length-1])>31)s.bad++;continue;}
      const seg=closest(a[s.step],a[s.step+1],q);
      if(seg[0]>30){s.bad++;if(s.bad>7)break;}
      else s.bad=Math.max(0,s.bad-1);
      if(seg[0]<25&&seg[1]>=.79&&distance(a[s.step+1],q)<25)s.step++;
    }
    s.last=p;return true;
  }
  function tracePass(s){return s.started&&s.bad<=7&&s.step===s.points.length-1&&distance(s.last,s.points[s.step])<=26;}
  // Course-specific scenes use the original trace card and engine, supplying just their stroke data.
  function mountSharedWriting(root,han,strokes,names,complete){
    let index=0,stopped=false;
    const paint=()=>{
      root.innerHTML=writingCard(han,strokes,names,index)+writingDemo;
      root.dataset.stroke=String(index);
      if(index===strokes.length){complete();return;}
      attachTrace(root,strokes,index,()=>{
        if(stopped||!root.isConnected)return;
        index++;jingle(true);paint();
      });
    };
    paint();
    return ()=>{stopped=true;root.textContent='';};
  }
  function attachTrace(root,strokes,index,onStroke){
    const find=id=>root.querySelector('#'+id);
    const canvas=find('trace'), dst=find('drawn'), status=find('trace-status'), hint=find('hintDot'), hand=find('hintHand');
    let active=null, pointer=null, trail=[], anim=null, playingDemo=false;
    const point=e=>{const pt=canvas.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(canvas.getScreenCTM().inverse());return [q.x,q.y];};
    const reset=()=>{active=null;pointer=null;trail=[];dst.setAttribute('d','');hint.classList.remove('invisible');hand.classList.remove('invisible');};
    const down=e=>{
      if(index>=strokes.length||active||playingDemo||inBackground())return;
      const s=traceState(strokes[index]), p=point(e);
      if(!tracePoint(s,p)){status.textContent='先从亮点开始哦。';return;}
      active=s; pointer=e.pointerId; trail=[p]; hint.classList.add('invisible');hand.classList.add('invisible');
      try{if(canvas.setPointerCapture)canvas.setPointerCapture(pointer);}catch(err){}
      e.preventDefault();
    };
    const move=e=>{
      if(!active||e.pointerId!==pointer)return;
      if(inBackground()){reset();return;}
      const p=point(e);tracePoint(active,p);trail.push(p);dst.setAttribute('d',path(trail));
      if(active.bad>7){reset();status.textContent='慢一点，沿着灰色笔画再试。';}
    };
    const up=e=>{
      if(!active||e.pointerId!==pointer)return;
      if(inBackground()){reset();return;}
      tracePoint(active,point(e));
      const ok=tracePass(active);reset();
      if(!ok){status.textContent='再试一次，沿着灰色笔画写到末尾。';jingle(false);return;}
      onStroke();
    };
    // On API29 WebView real touches can lose the PointerEvent mid-stroke.
    // Prefer native touch when supported, retaining mouse and pen events.
    const nativeTouch=!window.PointerEvent||typeof TouchEvent==='function'&&navigator.maxTouchPoints>0;
    if(window.PointerEvent){
      canvas.addEventListener('pointerdown',e=>{if((!nativeTouch||e.pointerType!=='touch')&&e.button===0)down(e);});
      canvas.addEventListener('pointermove',move);
      canvas.addEventListener('pointerup',up);
      const cancel=e=>{if(e.pointerId===pointer)reset();};
      canvas.addEventListener('pointercancel',cancel);
      canvas.addEventListener('lostpointercapture',cancel);
    }
    if(nativeTouch){
      const handleTouch=(fn,begin)=>e=>{
        if(begin&&(active||e.touches.length!==1))return;
        const touches=e.changedTouches;
        for(let i=0;i<touches.length;i++){
          const touch=touches[i], id='touch:'+touch.identifier;
          if(begin||id===pointer){
            if(e.cancelable)e.preventDefault();
            fn({pointerId:id,clientX:touch.clientX,clientY:touch.clientY,preventDefault:()=>{}});
            break;
          }
        }
      };
      canvas.addEventListener('touchstart',handleTouch(down,true),{passive:false});
      canvas.addEventListener('touchmove',handleTouch(move),{passive:false});
      canvas.addEventListener('touchend',handleTouch(up),{passive:false});
      const cancelTouch=handleTouch(reset);
      canvas.addEventListener('touchcancel',e=>{
        if(!e.changedTouches.length&&typeof pointer==='string')reset();
        else cancelTouch(e);
      },{passive:false});
    }
    find('demo').onclick=()=>{
      if(active||index>=strokes.length||playingDemo)return;
      const pts=strokes[index], p=canvas.querySelectorAll('.outline')[index],len=p.getTotalLength();
      playingDemo=true; const start=performance.now();
      const tick=(now)=>{
        if(!document.documentElement.contains(canvas))return;
        const f=Math.min((now-start)/1400,1), q=p.getPointAtLength(f*len);
        hint.setAttribute('cx',q.x);hint.setAttribute('cy',q.y);hand.setAttribute('transform','translate('+q.x+' '+q.y+')');
        if(f<1)anim=requestAnimationFrame(tick);
        else{playingDemo=false;hint.setAttribute('cx',pts[0][0]);hint.setAttribute('cy',pts[0][1]);hand.setAttribute('transform','translate('+pts[0].join(' ')+')');}
      };
      if(anim)cancelAnimationFrame(anim);jingle(true);anim=requestAnimationFrame(tick);
    };
  }
  window.wordHarborBack=()=>{if(scene==='map-progress')closeMapProgress();else if(scene==='map-settings')closeMapSettings();else if(scene==='assessment'&&(activeAssessment===test65Data||activeAssessment===test70Data))leaveAssessment();else if(scene!=='map')sceneTo('map');};
  window.wordHarborPauseAudio=()=>{nativePaused=true;syncVoiceVisibility();};
  window.wordHarborResumeAudio=()=>{nativePaused=false;syncVoiceVisibility();};
  document.addEventListener('visibilitychange',syncVoiceVisibility);
  if(typeof window.addEventListener==='function')window.addEventListener('pagehide',duoWarm.clear);
  render();
  window.wordHarborReady=true;
})();
