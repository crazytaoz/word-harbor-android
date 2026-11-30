const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync('app/assets/shellplay.js','utf8')+';globalThis.test=ShellHide;',ctx);
const sh=ctx.test;
let s=sh.initial();assert.equal(sh.choose(s,'absent'),s);
let i=0;
for(const row of Array.from(sh.shells).reverse()){
 s=sh.choose(s,row.id);
 assert.equal(s.collected.length,++i);
 assert.equal(sh.choose(s,row.id),s);
}
assert.equal(s.phase,'dance');
for(let i=0;i<56;i++)s=sh.tick(s,80);
assert.equal(s.phase,'reward');
for(let i=0;i<14;i++)s=sh.tick(s,80);
assert.equal(s.phase,'done');
console.log('PASS six unique hidden shells, alternate search order, dance and automatic reward.');
