'use strict';
const $ = id => document.getElementById(id);
const langFromUrl = new URLSearchParams(location.search).get('lang');
let lang = langFromUrl==='en' ? 'en' : 'zh';
const t = (zh,en) => lang==='zh' ? zh : en;
const esc = value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const routes=['guide','builder','commands','check'];
const current=()=>routes.includes(location.hash.slice(1))?location.hash.slice(1):'guide';
const paths={
  download:'M12 3v12m-5-5 5 5 5-5 M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  upload:'M12 16V3m-5 5 5-5 5 5 M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',
  external:'M5 19 19 5M6 5h13v13',down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',
  file:'M5 4a2 2 0 0 1 2-2h7l5 5v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zm9-2v6h5M9 12h6m-6 4h5',
  folder:'M2 18V6a2 2 0 0 1 2-2h6l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z',
  code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  copy:'M9 9h11v12H9zM15 5V3H4v13h1',plus:'M12 5v14M5 12h14',minus:'M5 12h14',
  cross:'m6 6 12 12M18 6 6 18',check:'m4 12 5 5L20 6',
  info:'M22 12A10 10 0 1 0 2 12a10 10 0 1 0 20 0M12 16v-5m0-3h.01',
  globe:'M22 12A10 10 0 1 0 2 12a10 10 0 1 0 20 0M2 12h20M12 2a16 16 0 0 0 0 20 16 16 0 0 0 0-20',
  eye:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  edit:'M15 5l4 4M4 20l5-1L21 7l-4-4L5 15z',
  leaf:'M20 3Q2 3 5 18q16 5 15-15zM3 21l11-11',
  search:'M18 10.5a7.5 7.5 0 1 0-15 0 7.5 7.5 0 0 0 15 0zM16 16l5 5',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  undo:'M3 11h12a5 5 0 0 1 0 10H9M9 5l-6 6 6 6',
  lock:'M6 10V8a6 6 0 1 1 12 0v2M5 10h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm7 4v3',
  tune:'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm8 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0z',
  hand:'M5 13l-2-2m5-4V4m4 5 3-3m0 15-5-10 11 4-4 2-2 4z'
};
function icon(name,size=17) {
  const attr=`class="icon" width="${size}" height="${size}" aria-hidden="true"`;
  if(name==='github') return `<svg ${attr} viewBox="0 0 16 16" fill="currentColor"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.08.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.23.48-2.7-.95-2.7-.95-.36-.92-.89-1.16-.89-1.16-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.72 1.22 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.88.31-1.6.82-2.16-.08-.2-.36-1.02.08-2.13 0 0 .67-.22 2.2.82A7.6 7.6 0 0 1 8 3.85c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.11.16 1.93.08 2.13.51.56.82 1.28.82 2.16 0 3.07-1.87 3.74-3.65 3.94.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>`;
  return `<svg ${attr} viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
function brand() {
  return `<a class="brand" href="#guide" aria-label="ReplyTools">
  <svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true" fill="none"><path d="M3 8a5 5 0 0 1 5-5h17l8 8v17a5 5 0 0 1-5 5H15l-9 5v-6a5 5 0 0 1-3-5z" fill="#2b52d6"/><path d="M24 3v6a3 3 0 0 0 3 3h6" fill="#a9c4ff"/><path d="M10 13h8m-8 6h16m-16 6h10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg><span>ReplyTools</span></a>`;
}
function htmlTex() {
  return '<span class="texword" aria-label="LaTeX">L<sup>A</sup>T<sub>E</sub>X</span>';
}
function ext(href,content,cl='link') {
  return `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer" class="${cl}">${content}</a>`;
}
function button(action,label,cl='link',extras='') {
  return `<button type="button" class="${cl}" data-action="${action}" ${extras}>${label}</button>`;
}
function glyphButton(action,name,desc,extras=''){
  return button(action,icon(name),'glyph',`aria-label="${esc(desc)}" title="${esc(desc)}" ${extras}`);
}
function inline(text) {
  return esc(text).replace(/(\\[a-zA-Z]+(?:\{[^}]*\})?|\\%|com:R1-\d|R1-\d|RL-\d|(?:Response_Letter|Manuscript|Ref|replytools|Linked_Letter)\.(?:tex|aux|bib|sty)|revisionbox|PaperAuthors|latexmkrc|BibTeX|pdfLaTeX|XeLaTeX)/g,'<code>$1</code>');
}
function highlight(text) {
  // Tokenize before escaping. Render input as text, including HTML-like comments.
  return text.split('\n').map(line=>{
    const out=[];
    let cursor=0;
    for(const match of line.matchAll(/\\(?:[A-Za-z@]+|.)|%.*|[{}\[\]]|(?:com:)?R\d+-\d+/g)) {
      const token=match[0];
      const cl=token[0]==='%'?'comment':token[0]==='\\'?'macro':token.length>1?'key':'punct';
      out.push(esc(line.slice(cursor,match.index)),`<span class="hl-${cl}">${esc(token)}</span>`);
      cursor=match.index+token.length;
    }
    return out.join('')+esc(line.slice(cursor));
  }).join('\n');
}
function codeBlock(text,label='LaTeX') {
  return `<div class="codebox"><div class="codebar"><span>${icon('code',16)} ${label}</span>${button('copy',icon('copy',15)+t('复制','Copy'),'micro')}</div><pre tabindex="0"><code>${highlight(text)}</code></pre></div>`;
}

function renderNav(){
  const nav=[t('使用指南','Guide'),t('模板生成器','Builder'),t('命令速查','Commands'),t('投稿前检查','Preflight')];
  document.documentElement.lang=t('zh-CN','en');
  document.title=t('ReplyTools · LaTeX 审稿回复信模板','ReplyTools · LaTeX response letters');
  $('topbar').innerHTML=`<div class="wrap bar">${brand()}
    <nav aria-label="${t('主导航','Main navigation')}">${routes.map((route,i)=>`<a href="#${route}" ${current()===route?'aria-current="page"':''}>${nav[i]}</a>`).join('')}</nav>
    <div class="tools">${button('lang',icon('globe')+t('EN','中文'),'micro','aria-label="'+t('Switch to English','切换至中文')+'"')}
    <i></i>${ext(resources.repo,icon('github',19)+'<span>GitHub</span>'+icon('external',13),'micro github')}</div></div>`;
  $('footer').innerHTML=`<div class="footrow"><span>ReplyTools <small>v${bundle.version}</small></span>
    <div>${button('offline',icon('download',15)+t('离线指南','Offline guide'))}
    ${ext(resources.repo+'/blob/main/CHANGELOG.md',t('更新记录','Changelog'))}
    ${ext(resources.repo+'/issues',t('反馈问题','Report an issue')+icon('external',12))}</div></div>
    <div class="footnote">${t('独立制作的通用模板，投稿时请按期刊要求调整。','An independent template. Follow your journal’s submission instructions.')}
    <span>${icon('lock',13)} ${t('填写内容只在当前页面处理','Your entries stay in this tab')}</span></div>`;
}
let noticeTimer;
function toast(msg){
  clearTimeout(noticeTimer);
  $('toast').textContent=msg;
  $('toast').classList.add('shown');
  noticeTimer=setTimeout(()=>$('toast').classList.remove('shown'),3000);
}
function modal(title,body) {
  $('popup').innerHTML=`<div class="dialogbar"><h2 id="popupTitle">${title}</h2>${glyphButton('close','cross',t('关闭','Close'))}</div>${body}`;
  $('popup').showModal();
}
async function copyText(text,control) {
  let ok=false;
  if(navigator.clipboard){
    try {await navigator.clipboard.writeText(text); ok=true;} catch { /* Offline browsers may block the clipboard API. */ }
  }
  if(!ok){
    const a=document.createElement('textarea');
    a.value=text; a.className='clip';
    ($('popup').open ? $('popup'):document.body).append(a);
    a.select();ok=document.execCommand('copy');a.remove();control?.focus({preventScroll:true});
  }
  if(!ok){
    modal(t('请手动复制','Copy this text'),`<textarea id="manualCopy" readonly rows="10">${esc(text)}</textarea>`);
    $('manualCopy').select(); return;
  }
  if(control){
    const old=control.innerHTML;
    control.disabled=true;
    control.innerHTML=icon('check',15)+t('已复制','Copied');
    setTimeout(()=>{control.disabled=false;control.innerHTML=old;},1350);
  }
  toast(t('已复制到剪贴板','Copied to clipboard'));
}
function saveAs(name,data,type='application/octet-stream',open=false){
  const url=URL.createObjectURL(new Blob([data],{type}));
  const a=document.createElement('a');
  a.href=url;
  if(open){a.target='_blank';a.rel='noopener noreferrer';}
  else a.download=name;
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),120000);
}
const unpack=code=>Uint8Array.from(atob(code), c=>c.charCodeAt(0));
function saveProject(data,standalone=false,blank=false) {
  const tex=Letter.render(data);
  if(standalone) saveAs('Response_Letter.tex',Letter.standalone(tex,bundle.files['replytools.sty']),'text/plain;charset=utf-8');
  else saveAs(blank?'ReplyTools.zip':'Response_Letter.zip',makeZip({'Response_Letter.tex':tex,...bundle.files}),'application/zip');
  toast(t('主文件为 Response_Letter.tex，请用 ','Main file: Response_Letter.tex · ')+(Letter.needsCJK(data)?'XeLaTeX':'pdfLaTeX')+t(' 编译两次。',' twice.'));
}
function downloadTools(blank) {
  const action=blank?'blank':'project';
  return `<div class="downloadset"><div class="split">${button(action,icon('download',18)+
    (blank?t('下载空白模板','Download template'):t('下载我的模板','Download project'))+'<small>ZIP</small>','primary')}
    ${button('choices',icon('down',16),'primary caret',`aria-haspopup="true" aria-expanded="false" aria-label="${t('更多下载方式','More download options')}"`)}</div>
    <div class="menu" hidden>${button(action+'-tex',icon('file')+t('下载单文件 .tex','Single-file .tex'))}
    ${blank?button('example',icon('folder')+t('下载示例源码','Example ZIP')):button('save',icon('download')+t('导出草稿 JSON','Export JSON draft'))}
    ${button('offline',icon('download')+t('保存离线指南','Offline HTML guide'))}</div></div>`;
}
