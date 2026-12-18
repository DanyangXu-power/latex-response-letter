/* The prebuilt blank .tex and browser exports share this one renderer. */
const Letter = (() => {
  'use strict';
  const metadata = ['title', 'journal', 'id', 'authors', 'round', 'opening'];
  const revision = () => ({location: '', text: ''});
  const item = (withChange = true) => ({comment: '', reply: '', revisions: withChange ? [revision()] : []});
  const section = (editor = false) => ({general: false, overview: '', answer: '', items: [item(!editor)]});
  const blank = () => ({
    schema: 1, ...Object.fromEntries(metadata.map(key => [key,''])),
    editor: null, reviewers: [section(),section()]
  });
  const groups = d => [
    ...(d.editor ? [{id:'E', label:'Editor', data:d.editor}] : []),
    ...d.reviewers.map((data, index) => ({id:'R'+(index+1), label:'Reviewer '+(index+1), data}))
  ];
  function counts(d) {
    const all=groups(d).flatMap(s=>s.data.items);
    return {reviewers:d.reviewers.length, items:all.length,
      revisions:all.reduce((n,it)=>n+it.revisions.length,0),
      answered:all.filter(it=>it.reply.trim()).length};
  }
  // Import data as text only. Ignore extra fields, never evaluate input.
  function readDraft(input) {
    const text = value => {
      if (typeof value !== 'string' || value.length>100000) throw Error('text');
      return value;
    };
    const list = (xs,min,max,f) => {
      if (!Array.isArray(xs) || xs.length<min || xs.length>max) throw Error('count');
      return xs.map(f);
    };
    const readSection = s => ({
      general: s.general === true, overview:text(s.overview), answer:text(s.answer),
      items:list(s.items,1,100,it=>({comment:text(it.comment),reply:text(it.reply),
        revisions:list(it.revisions,0,20,r=>({location:text(r.location),text:text(r.text)}))}))
    });
    if (input.schema!==1) throw Error('schema');
    return { schema:1, ...Object.fromEntries(metadata.map(key=>[key,text(input[key])])),
      editor:input.editor===null?null:readSection(input.editor),
      reviewers:list(input.reviewers,1,20,readSection) };
  }

  const special = {
    '\\':'\\textbackslash{}', '#':'\\#', '$':'\\$', '%':'\\%', '&':'\\&', '_':'\\_', '{':'\\{', '}':'\\}',
    '~':'\\textasciitilde{}', '^':'\\textasciicircum{}', '<':'\\textless{}', '>':'\\textgreater{}',
    '–':'--', '—':'---', '−':'\\ensuremath{-}', '→':'\\ensuremath{\\to}', '×':'\\ensuremath{\\times}',
    '≥':'\\ensuremath{\\geq}', '≤':'\\ensuremath{\\leq}', '≈':'\\ensuremath{\\approx}',
    '±':'\\ensuremath{\\pm}', '°':'\\textdegree{}', '…':'\\ldots{}',
    '\u00a0':'~', '\u202f':'\\,', '\u200b':'', '\ufeff':''
  };
  function escapeTex(value) {
    const normalized = value.normalize('NFC').trim().replace(/\r\n?/g,'\n')
      .replace(/[\x00-\x09\x0b-\x1f\x7f]/g,' ').replace(/\n{3,}/g,'\n\n');
    return Array.from(normalized, c=>special[c] ?? c).join('');
  }
  function needsCJK(d) {
    return /[\u3000-\u303f\u3400-\u9fff\uf900-\ufaff\uff01-\uff60]/u.test(JSON.stringify(d));
  }
  function commentSource(it, code, number) {
    const id = code+'-'+number;
    const lines = [
      '\\begin{reviewcommentbox}{'+id+'}{com:'+id+'}',
      escapeTex(it.comment) || '\\TODO{Original comment}',
      '\\end{reviewcommentbox}',
      '\\begin{reply}',
      escapeTex(it.reply) || '\\TODO{Your response}'
    ];
    for (const r of it.revisions) {
      const loc=escapeTex(r.location) || '\\TODO{Section, page and lines}';
      lines.push('\\begin{revisionbox}[{'+loc+'}]',
        '\\rev{'+(escapeTex(r.text) || '\\TODO{Revised text}')+'}',
        '\\end{revisionbox}');
    }
    lines.push('\\end{reply}');
    return lines.join('\n');
  }
  function sectionSource(s) {
    const parts=['\\reviewersection{'+s.id+'}{'+s.label+'}'];
    if(s.data.general) parts.push([
      '\\begin{reviewoverview}', escapeTex(s.data.overview)||'\\TODO{General comment}',
      '\\end{reviewoverview}', '\\generalresponse '+(escapeTex(s.data.answer)||'\\TODO{General response}')
    ].join('\n'));
    return parts.concat(s.data.items.map((it,i)=>commentSource(it,s.id,i+1))).join('\n\n');
  }
  function render(d) {
    const cjk=needsCJK(d);
    const edition=cjk?'XeLaTeX':'pdfLaTeX';
    return [
      '% !TeX program = '+(cjk?'xelatex':'pdflatex'),
      '% ReplyTools | Compile twice with '+edition+' to update contents and links.',
      '% 1. Enter the title. Empty optional fields stay off the cover.',
      '% 2. Replace each whole \\TODO{...} with your text. Keep \\rev{...} for changes.',
      '% 3. Copy a comment + reply together. Update BOTH R1-1 and com:R1-1.',
      '%    Delete revisionbox for a clarification or repeat it for multiple changes.',
      '\\documentclass[11pt,a4paper]{article}',
      cjk?'\\usepackage[UTF8,scheme=plain]{ctex}':'% Chinese text: switch to XeLaTeX and uncomment the next line.\n% \\usepackage[UTF8,scheme=plain]{ctex}',
      '\\usepackage{replytools}',
      '',
      '\\renewcommand{\\PaperTitle}{'+escapeTex(d.title)+'}',
      '\\renewcommand{\\JournalName}{'+escapeTex(d.journal)+'}',
      '\\renewcommand{\\PaperID}{'+escapeTex(d.id)+'}',
      '\\renewcommand{\\PaperAuthors}{'+escapeTex(d.authors)+'}',
      '\\renewcommand{\\RevisionRound}{'+escapeTex(d.round)+'}',
      '\\renewcommand{\\OpeningStatement}{'+escapeTex(d.opening)+'}',
      '',
      '% Optional: compile Manuscript.tex first, then enable the line below.',
      '% \\loadmanuscript{Manuscript}',
      '',
      '\\begin{document}',
      '% Optional: fill Ref.bib, enable the next line and run BibTeX after the first pass.',
      '% \\loadreplybib{Ref}',
      '\\makecover',
      '',
      groups(d).map(sectionSource).join('\n\n'),
      '',
      '% Optional examples for use inside a reply:',
      '% \\responseref{com:R1-1} or \\revisionref[2]{com:R1-1}',
      '% \\msec{sec:method}, \\mfig{fig:flow}, \\mtab{tab:results}, \\meq{eq:model}',
      '% \\mcite{key} keeps the manuscript number. \\rcite{key} uses a reviewer number.',
      '\\end{document}', ''
    ].join('\n');
  }
  function standalone(tex, style) {
    // Inline the package instead of creating or overwriting a .sty on disk.
    const body=style.slice(style.indexOf('\\RequirePackage'),style.lastIndexOf('\\endinput')).trim();
    const inline=['% <ReplyTools style>  Skip to "EDIT HERE" below.',
      '\\makeatletter',body,'\\makeatother','% </ReplyTools style>','% EDIT HERE'].join('\n');
    return tex.replace('\\usepackage{replytools}',()=>inline);
  }
  return {blank,revision,item,section,metadata,groups,counts,needsCJK,escapeTex,commentSource,
    sectionSource,render,standalone,readDraft};
})();
if (typeof module !== 'undefined') module.exports = Letter;
