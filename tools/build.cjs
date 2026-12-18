/* Build with Node.js 18+ and its standard library. No network or npm install. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const Letter = require('../src/letter.js');
const makeZip = require('../src/zip.js');
const root = path.join(__dirname,'..');
const read = file => fs.readFileSync(path.join(root,file),'utf8').replace(/\r\n?/g,'\n');
function write(file,bytes) {
  const name=path.join(root,file);
  fs.mkdirSync(path.dirname(name),{recursive:true});
  fs.writeFileSync(name,bytes);
}
const download=(name,bytes)=>write('docs/downloads/'+name,bytes);
const files=Object.fromEntries(['replytools.sty','Ref.bib','ReplyControl.bib'].map(file=>[file,read('template/'+file)]));
const tex=Letter.render(Letter.blank());
const blank=makeZip({'Response_Letter.tex':tex,...files});
write('template/Response_Letter.tex',tex);
download('Response_Letter.tex',Letter.standalone(tex,files['replytools.sty']));
download('ReplyTools.zip',blank);
const example=read('examples/Example.tex');
const latexmkrc=read('extras/latexmkrc');
download('latexmkrc',latexmkrc);
const demo=makeZip({'Example.tex':example, 'replytools.sty':files['replytools.sty']});
download('Example.zip',demo);
const advancedFiles=['Linked_Letter.tex','Paper_IEEE.tex','Paper_Elsevier.tex','Body.tex','Split.tex',
  'Demo.bib','latexmkrc','README.txt'];
const advanced=makeZip({
  ...Object.fromEntries(advancedFiles.map(name=>[name,read('examples/crossrefs/'+name)])),
  'replytools.sty':files['replytools.sty'], 'ReplyControl.bib':files['ReplyControl.bib']
});
download('Crossrefs.zip',advanced);
if (process.argv.includes('--tex-only')) process.exit(0);

const pdf=fs.readFileSync(path.join(root,'docs/downloads/Example.pdf'));
const payload={
  version:read('VERSION').trim(), files, example, latexmkrc,
  // Recreate both basic ZIPs locally. Embed the linked demo and the PDF for offline use.
  advanced:Buffer.from(advanced).toString('base64'), pdf:pdf.toString('base64')
};
const script=[
  'const bundle = '+JSON.stringify(payload).replaceAll('<','\\u003c')+';',
  ...['letter.js','zip.js','content.js','ui.js','guide.js','editor.js','check.js','app.js'].map(name=>read('src/'+name))
].join('\n');
if (/<\/script[\s>]/i.test(script)) throw Error('Unexpected script boundary');
const html=read('src/index.html')
  .replace('/* STYLES */',()=>read('src/style.css'))
  .replace('/* SCRIPTS */',()=>script)
  .replaceAll('@VERSION@',payload.version);
write('docs/index.html',html);
write('docs/.nojekyll','');
console.log('Built docs/index.html and downloads for ReplyTools '+payload.version);
