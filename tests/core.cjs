'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8').replaceAll('\r\n','\n');
const L=require('../src/letter.js');
const inspect=require('../src/check.js');
const zip=require('../src/zip.js');
const blank=L.blank(), simple=L.render(blank);
assert.equal(simple,read('template/Response_Letter.tex'));
assert.equal(L.standalone(simple,read('template/replytools.sty')),read('docs/downloads/Response_Letter.tex'));
assert.deepEqual(Buffer.from(zip({'Response_Letter.tex':simple,...Object.fromEntries(
  ['replytools.sty','Ref.bib','ReplyControl.bib'].map(n=>[n,read('template/'+n)])
)})),fs.readFileSync(path.join(__dirname,'../docs/downloads/ReplyTools.zip')));
for (const tex of [simple,read('docs/downloads/Response_Letter.tex')]){
  const check=inspect(tex);
  assert.equal(check.count,2);assert.equal(check.answered,2);
  assert.equal(check.findings.length,2);
  assert.match(check.findings[0][1],/^8 TODOs/);
}
const example=read('examples/Example.tex');
for(const tex of [example,L.standalone(example,read('template/replytools.sty')),read('examples/crossrefs/Linked_Letter.tex')]){
  assert.deepEqual(inspect(tex).findings,[]);
}
const warns=(edit,re)=>assert.ok(inspect(edit).findings.some(pair=>re.test(pair[1])),String(re));
warns(example.replace('com:R1-2','com:R1-1'),/Duplicate/);
warns(example.replace('\\revisionref{','\\revisionref[4]{'),/Missing cross/);
warns(example.replace('\\begin{reply}',''),/Missing reply/);
warns(example.replace('\\end{reply}',''),/Unmatched/);
warns(example.replace('\\end{reply}','\\rcite{demoA}\\end{reply}'),/loadreplybib/);
warns(example.replace('\\end{reply}','\\mtablefrom{table.tex}{tab:a}\\end{reply}'),/loadmanuscript/);
warns(example.replace(/\\begin\{reply\}[\s\S]*?\\end\{reply\}/,'\\begin{reply}\\end{reply}'),/empty reply/);
assert.equal(inspect(example+'\n% \\TODO{}').findings.length,0);
assert.equal(L.escapeTex('A & B_1 = 20% #4'),String.raw`A \& B\_1 = 20\% \#4`);
assert.equal(L.escapeTex('\\input{evil}'),String.raw`\textbackslash{}input\{evil\}`);
assert.throws(()=>L.readDraft({schema:2}));
assert.throws(()=>L.readDraft({...blank,reviewers:[]}));
const many=L.blank();
many.reviewers[0].items=Array.from({length:3},()=>L.item());
many.reviewers[1].items=Array.from({length:14},(_,i)=>L.item(i<11));
assert.deepEqual(L.counts(many),{reviewers:2,items:17,revisions:14,answered:0});
assert.equal(inspect(L.render(many)).count,17);
many.editor=L.section(true);
many.title='中文标题';
many.reviewers[0].items[0].revisions.push(L.revision());
assert.deepEqual(L.readDraft(JSON.parse(JSON.stringify(many))),many);
const source=L.render(many);
assert.ok(source.includes('program = xelatex'));
assert.ok(source.includes('{R2-14}{com:R2-14}'));
assert.ok(source.includes('{E-1}{com:E-1}'));
assert.equal(inspect(source).revisionCount,15);
assert.equal(inspect(source).count,18);
console.log('Renderer, entry validation, sample checks and ZIP consistency passed.');
