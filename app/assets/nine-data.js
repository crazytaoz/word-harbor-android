'use strict';
const NineData=Object.freeze({
 words:Object.freeze(['九','九个','九号','九号赛车开得真快。']),
 quiz:Object.freeze([
  Object.freeze({prompt:'♫',choices:'五七九车',pet:'goose'}),
  Object.freeze({prompt:'？号',choices:'九七五力',pet:'pig'}),
  Object.freeze({prompt:'？个',choices:'七女九刀',pet:'cow'})
 ]),
 strokes:Object.freeze([
  [[160,48],[158,91],[148,142],[132,180],[105,224],[64,251]],
  [[71,135],[119,132],[161,120],[210,107],[219,112],[205,151],[200,189],[204,232],[225,254],[262,253],[293,244],[299,211]]
 ].map(row=>Object.freeze(row.map(Object.freeze))))
});
