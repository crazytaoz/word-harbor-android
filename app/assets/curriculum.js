/* Index + 1 is the stable local lesson ID, not an uploader episode number. */
window.Curriculum=Object.freeze([
  '口','云','山','水','火','月','风','雨','石','田',
  '人','个','上','目','耳','下','手','鸟','日','大',
  '花','气','一','天','虫','二','三','土','牛','四',
  '马','足','刀','五','力','女','车','牙','七','六',
  '木','八','九','小','十','贝','竹','禾','画','飞','爸','妈','伞','头','中','工','厂','男'
]);

// The long screen recording shows 水→月→火→风→雨→田→石. Keep stored
// Fire, Stone and Field IDs/speech keys unchanged while correcting the route.
// The p=6 quiz map and scorecard show 女→车→六→牙→七→测40→木.
window.CurriculumOrder=Object.freeze([1,2,3,4,6,5,7,8,10,9].concat(Array.from({length:27},(_,i)=>i+11),[40,38,39],Array.from({length:9},(_,i)=>i+41),[51,52,53,50,54,55,56,57,58]));
