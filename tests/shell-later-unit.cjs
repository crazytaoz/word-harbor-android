const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { data, digs, stages } = vm.runInNewContext(
  fs.readFileSync('app/assets/shellplay.js', 'utf8') + '\nShellLesson'
);
const plain = x => JSON.parse(JSON.stringify(x));
assert.deepEqual(plain(data.readWords.map(x => x.word)), ['贝', '贝壳', '扇贝']);
assert.equal(data.sentence, '沙滩上有很多贝壳。');
assert.deepEqual(plain(data.quiz.map(({choices})=>choices.indexOf('贝'))), [2,3,0,2]);
assert.deepEqual(plain(data.quiz.map(({prompt})=>prompt)), ['♫','♫','扇？','？壳']);
assert.equal(digs.length, 3);
assert.ok(digs[0].x > digs[1].x && digs[1].x > digs[2].x);
assert.equal(digs[2].kind, 'pearl');
assert.deepEqual(plain(stages), ['learn','know','read','quiz','write']);
assert.deepEqual(plain(data.strokeNames), ['竖','横折','撇','点']);
const fold=data.strokes[1];
assert.equal(data.strokes.length, 4);
assert.ok(fold[3][0] - fold[0][0] > 100 && Math.abs(fold[3][1] - fold[0][1]) < 12);
assert.ok(fold.at(-1)[1] - fold[3][1] > 100 && Math.abs(fold.at(-1)[0] - fold[3][0]) < 12);
console.log('PASS Shell words, exact quiz and answer order, shoreline digging order, five awards, single continuous turning stroke');
