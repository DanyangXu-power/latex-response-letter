let part=0, compileMode=0, publisher='Elsevier', filter=0, query='';
// Source the tutorial from the same file used to produce the downloadable PDF.
const firstPair=bundle.example.match(/\\begin\{reviewcommentbox\}[\s\S]*?\\end\{reply\}/)[0];
const fullComment=firstPair.match(/^[\s\S]*?\\end\{reviewcommentbox\}/)[0];
const fullRevision=firstPair.match(/\\begin\{revisionbox\}[\s\S]*?\\end\{revisionbox\}/)[0];
const exampleParts=[
  fullComment,
  firstPair.slice(fullComment.length).trim().replace(fullRevision,'').replace('\n\n','\n'),
  fullRevision
];
const sample={
  comment:exampleParts[0].split('\n')[1],
  reply:exampleParts[1].split('\n')[1],
  location:fullRevision.split('\n')[0].split('[')[1].slice(0,-1).replace('~',' ').replace('--','–'),
  text:fullRevision.split('\n')[1].slice(5,-1)
};
function paperDemo() {
  const areas=[
    `<b>Comment R1-1</b><span>${esc(sample.comment)}</span>`,
    `<b>Response to Comment R1-1:</b><span>${esc(sample.reply)}</span>`,
    `<b>Revision for Comment R1-1</b><span><strong>Location:</strong> ${esc(sample.location)}</span><span>${esc(sample.text)}</span>`
  ];
  return `<div class="canvas">
    <div class="canvas-head"><span>${icon('eye',16)}${t('排版示意','Layout preview')}</span>${button('pdf',t('查看完整 PDF','View full PDF')+icon('external',14),'micro')}</div>
    <div class="paper" lang="en">
      <div class="phead"><span>DEMO-01</span><span>Reviewer 1</span></div>
      <div class="ptitle">Comments from Reviewer 1</div>
      ${areas.map((content,i)=>button('part',content,'region area'+i,`data-part="${i}" aria-label="${t('查看','Show ')+t(...guideParts[i].name)+t('代码',' source')}"`)).join('')}
      <div class="pfoot"><span>Contents</span><span>RL-2</span><span>Response Letter</span></div>
    </div>
    <div class="canvashint">${icon('hand',16)}${t('点选意见、答复或修改摘录，查看对应代码','Select a section on the page to see its source')}</div>
  </div>`;
}

function setupGuide(){
  modal(t('同一项目中自动编译论文','Build the paper in the same project'),`
    <p>${t('只写回复信时无需配置。若希望回复信自动获取论文的最新编号，请按下面三步操作。','Skip this for a basic letter. To refresh the numbering from a paper in the same project, follow these steps.')}</p>
    <ol>
      <li>${t('将可独立用 pdfLaTeX 编译的论文和 Response_Letter.tex 放在项目根目录，选择回复信作为主文件。','Place a working pdfLaTeX paper alongside Response_Letter.tex at the project root. Select the letter as the main file.')}</li>
      <li>${t('在回复信导言区单独写一行','Put this on its own line in the letter preamble')} <code>\\loadmanuscript{Manuscript}</code>${t('。用论文主文件名替换 Manuscript，不含后缀。仅限英文字母、数字、下划线和连字符，首字符用字母或数字。',' using the paper filename without .tex. Use letters A–Z, digits, underscores and hyphens. Start with a letter or digit.')}</li>
      <li>${t('下载并上传下方配置，文件名保留为 latexmkrc，重新编译。若已有配置，请手工合并并保留原规则。','Add the file below as latexmkrc and recompile. If a configuration exists, merge the rules manually.')}</li>
    </ol><p>${t('论文需要 XeLaTeX 或依赖自定义编译规则时，可先单独编译论文，再提供与主文件同名的 .aux。','If the paper requires XeLaTeX or custom build rules, build it separately and provide the matching .aux file.')}</p>
    <div class="actions">${button('latexmkrc',icon('download')+t('下载 latexmkrc','Download latexmkrc'),'primary compact')}
    ${ext(resources.xr,t('Overleaf 文档','Overleaf documentation')+icon('external',13))}</div>`);
}
function guide(){
  return `<div class="intro">
    <div><h1>${htmlTex()} ${t('审稿回复信模板','response letters')}</h1>
      <p>${t('逐条回复 Elsevier 和 IEEE 稿件的审稿意见，沿用修订稿的图表编号和数字型文献编号。','For Elsevier and IEEE manuscripts. Reply point by point and reuse figure, table and citation numbers.')}</p>
    </div>
    <div class="actions">${ext(resources.overleaf,icon('leaf',17)+t('在 Overleaf 中打开','Open in Overleaf')+icon('external',13),'secondary overleaf')}${downloadTools(true)}</div>
  </div>
  <section class="walk">
    <div class="lesson">
      <h2>${t('写好第一条回复','Your first response')}</h2>
      <div class="lessonsteps" role="group" aria-label="${t('示例分段','Example sections')}">${guideParts.map((p,i)=>
        button('part',`<i></i>${t(...p.name)}`,'step step'+i,`data-part="${i}"`)).join('')}</div>
      <div id="stepbody" aria-live="polite"></div>
      <div class="lessonfoot">${button('copy-pair',icon('copy',16)+t('复制整条回复','Copy full response'),'secondary compact')}
      <a class="link mainlink" href="#builder">${t('定制我的模板','Build my template')} ${icon('arrow',16)}</a></div>
    </div>
    ${paperDemo()}
  </section>
  <section class="start">
    <div class="subrow"><h2>${t('从下载到编译','From download to PDF')}</h2>
    <div class="switcher" role="group" aria-label="${t('编译方式','Compile with')}">${['Overleaf',t('本地编译','Local TeX')].map((n,i)=>
        button('mode',n,'',`data-mode="${i}"`)).join('')}</div>
    </div>
    <div id="steps"></div>
    <div class="assetlinks">${button('blank-tex',icon('file')+t('单文件 .tex','Standalone .tex'))}
    ${button('example',icon('folder')+t('入门示例源码','Example source'))}
    ${button('crossrefs',icon('folder')+t('论文联动示例','Cross-reference demo'))}
    <a class="link" href="#commands">${t('查图表、公式与文献命令','Browse all commands')} ${icon('arrow',14)}</a></div>
  </section>`;
}
function selectPart(n) {
  part=n;
  const p=guideParts[n];
  document.querySelectorAll('[data-part]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.part)===part));
  $('stepbody').innerHTML=`<div class="how"><h3>${t(...p.title)}</h3><p>${inline(t(...p.tip))}</p></div>
    ${codeBlock(exampleParts[n])}
    <div class="hint">${icon('info',15)}<span>${inline(t(...p.hint))}</span></div>`;
}
function selectCompile(n) {
  compileMode=n;
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.mode)===n));
  const list=n===0?[
    [t('打开空白项目','Open a blank project'),t('点击上方 Overleaf 按钮，或在新建项目时上传空白 ZIP，无需解压。','Use the Overleaf button above or upload the blank ZIP as a new project without unzipping.')],
    [t('只改主文件','Edit the main file'),t('打开 Response_Letter.tex。填写题名，将每个 \\TODO{…} 整段换成自己的内容。','Open Response_Letter.tex. Enter the title and replace each entire \\TODO{…} with your text.')],
    [t('编译并核对','Compile and check'),t('选 pdfLaTeX 编译。若目录为空，再编译一次。中文稿改用 XeLaTeX，启用 ctex。','Compile with pdfLaTeX. Recompile if the contents are empty. For Chinese, use XeLaTeX and enable ctex.')]
  ]:[
    [t('解压空白包','Extract the ZIP'),t('将四个文件放在同一文件夹。基础版只需主文件和 replytools.sty。','Keep the four files together. Only the main file and replytools.sty are needed for basic use.')],
    [t('填写内容','Fill in the letter'),t('在 Response_Letter.tex 中填题名和回复。删除不用的修改框，保留样式文件。','Edit Response_Letter.tex. Enter the title and replies and remove unused revision boxes. Keep the style file.')],
    [t('连续编译两次','Compile twice'),t('在文件夹内运行两次 pdflatex Response_Letter.tex。启用文献时，在前两遍之间运行 bibtex Response_Letter，最后再编译一次。','Run pdflatex Response_Letter.tex twice. With references, run bibtex Response_Letter after the first pass and add a third LaTeX pass.')]
  ];
  $('steps').innerHTML=list.map(([title,body],i)=>`<div class="startstep"><span>0${i+1}</span><div><h3>${title}</h3><p>${inline(body)}</p></div></div>`).join('');
}
function commandPage() {
  return `<div class="intro"><div><h1>${t('命令速查','Command reference')}</h1>
      <p>${t('按用途查找写法。切换论文类型，查看修订稿编号和演示配置。','Browse by task. Select a paper class to see the numbering and setup used in the demo.')}</p></div>
      ${button('crossrefs',icon('folder')+t('下载交叉引用示例','Cross-reference demo'),'secondary')}</div>
    <section class="source-note">
      <div class="subrow"><h2>${t('编号从哪里来？','Where do the numbers come from?')}</h2>
      <div class="switcher">${['Elsevier','IEEE'].map(p=>button('publisher',p,'',`data-publisher="${p}"`)).join('')}</div></div>
      <div id="numbering"></div>
    </section>
    <div class="catalogbar">
      <div class="cats">${categories.map((c,i)=>button('filter',t(...c),'cat',`data-cat="${i}"`)).join('')}</div>
      <label class="search">${icon('search')}<input id="search" type="search" autocomplete="off" spellcheck="false" maxlength="120" value="${esc(query)}" placeholder="${t('搜索命令或用途','Find a command')}" aria-label="${t('搜索命令或用途','Find a command')}"></label>
    </div>
    <div id="entries" class="gridcards"></div>`;
}
function numbers(){
  document.querySelectorAll('[data-publisher]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.publisher===publisher));
  const isIEEE=publisher==='IEEE';
  $('numbering').innerHTML=`<p>${isIEEE?t('论文用 IEEEtran + BibTeX，节号和表号用罗马数字。','The IEEEtran + BibTeX demo uses Roman numerals for sections and tables.'):
    t('论文用 elsarticle + 数字型 natbib，节号和表号用阿拉伯数字。','The elsarticle demo uses numeric natbib and Arabic section and table numbers.')}
    ${t('两者共用同一份回复信，切换这里只改变示例。','Both use the same letter. This switch affects the example only.')}</p>
    <div class="numrow">${[['\\mtab{tab:units}',isIEEE?'Table II':'Table 2'],['\\mcite{demoB}','[2]'],['\\rcite{demoB}','[R1-1]']].map(([a,b])=>`<div><code>${a}</code>${icon('arrow',15)}<strong>${b}</strong></div>`).join('')}</div>
    <p class="smallnote">${t('先编译论文，再用 \\loadmanuscript 读取 .aux。文献完整条目还需 \\loadreplybib 和对应的 .bib 文件。','Build the manuscript before loading its .aux with \\loadmanuscript. Full references require \\loadreplybib and matching .bib records.')} ${button('setup',t('Overleaf 自动编译设置','Overleaf build setup')+icon('right',14))}</p>`;
}
function entries(){
  const q=query.trim().toLowerCase();
  const list=library(publisher).filter(row=>(!filter || filter===row[0])&&row.slice(1).join(' ').toLowerCase().includes(q));
  document.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.cat)===filter));
  $('entries').innerHTML=list.map(([cat,zh,en,ztext,etext,code])=>`<article class="command">
    <div class="cardhead"><h3>${t(zh,en)}</h3><span>${t(...categories[cat])}</span></div>
    <p>${inline(t(ztext,etext))}</p>${codeBlock(code)}</article>`).join('') ||
      `<p class="empty">${t('没有匹配的命令。','No matching commands.')} ${button('clear-search',t('查看全部','Show all'))}</p>`;
}
