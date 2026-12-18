/* Static checks for ReplyTools syntax. Never run, upload or interpolate the file. */
function inspectLetter(text) {
  const findings=[];
  const clean=text.replace(/\r\n?/g,'\n')
    .replace(/^% <ReplyTools style>[\s\S]*?^% <\/ReplyTools style>/m,block=>block.replace(/[^\n]/g,''))
    .split('\n').map(line=>{
    for(let i=0;i<line.length;i++) {
      if(line[i]==='\\') i++;
      else if(line[i]==='%') return line.slice(0,i);
    }
    return line;
  }).join('\n');
  const start=clean.search(/\\begin\s*\{document\}/);
  const body=clean.slice(Math.max(0,start)).split(/\\end\s*\{document\}/)[0];
  const n=position=>clean.slice(0,position).split('\n').length;
  const complain=(zh,en)=>findings.push([zh,en]);
  if(start<0 || !/\\end\s*\{document\}/.test(clean))complain('请检查 document 环境是否完整。','Check the document environment.');
  const todos=[...clean.matchAll(/\\TODO\s*\{/g)];
  if(todos.length){
    const locations=todos.slice(0,10).map(m=>n(m.index)).join(', ')+(todos.length>10?' …':'');
    complain('还有 '+todos.length+' 个待填项，见第 '+locations+' 行。',todos.length+' TODOs on lines '+locations+'.');
  }
  if(!/\\renewcommand\s*\{\\PaperTitle\}\s*\{\s*[^\s}]/.test(clean))
    complain('核对封面的 PaperTitle 是否已填。','Check the cover title in PaperTitle.');
  const labels=new Map(), ids=new Set(), reviewers=new Set();
  let count=0, answered=0, revisionCount=0, active='', waiting=false, inReply=false;
  const missing=[];
  const finish=()=>{if(waiting)missing.push(active);waiting=false;};
  const repeated=[];
  for(const match of body.matchAll(/\\reviewersection\s*\{([^{}]+)\}|\\begin\s*\{reviewcommentbox\}\s*(?:\[[^\]]*\]\s*)?\{([^{}]+)\}\s*\{([^{}]+)\}|\\(begin|end)\s*\{(reply|revisionbox)\}/g)) {
    const [,reviewer,id,label,type,env]=match;
    if(reviewer){
      finish();
      if(reviewers.has(reviewer))repeated.push(reviewer);
      reviewers.add(reviewer);active='';
    }else if(label) {
      finish();waiting=true;count++;active=label;
      if(labels.has(label))repeated.push(label);
      if(ids.has(id))repeated.push(id);
      labels.set(label,0);ids.add(id);
    }else if(env==='reply') {
      if(type==='begin'){
        if(!waiting || inReply)complain('有答复没有匹配的意见，请核对 reply 的顺序。','A reply is out of order. Check its matching comment.');
        waiting=false;answered++;inReply=true;
      }else {
        if(!inReply)complain('发现多余的 reply 结束标记。','Unexpected end of reply.');
        inReply=false;
      }
    }else if(type==='begin') {
      revisionCount++;
      if(!inReply)complain('有修改摘录不在 reply 内。','A revision is outside a reply.');
      if(active) labels.set(active,labels.get(active)+1);
    }
  }
  finish();
  const show=xs=>[...new Set(xs)].slice(0,10).map(x=>x.slice(0,80)).join(', ');
  if(!count)complain('未找到标准意见框。请确认选中了回复信主文件。','No standard comment boxes. Select the main ReplyTools file.');
  if(!reviewers.size)complain('缺少审稿人分节。','Missing reviewer section.');
  if(/\\begin\s*\{reply\}\s*(?:\\end\s*\{reply\}|\\begin\s*\{revisionbox\})/.test(body))
    complain('发现空白答复，请补充回答。','An empty reply needs an answer.');
  if(/\\begin\s*\{reviewcommentbox\}\s*(?:\[[^\]]*\]\s*)?\{[^{}]*\}\s*\{[^{}]*\}\s*\\end\s*\{reviewcommentbox\}/.test(body))
    complain('发现空白意见框，请补充原文。','An empty comment box needs the original text.');
  if(missing.length) complain('缺少对应答复 · '+show(missing),'Missing reply · '+show(missing));
  if(repeated.length)complain('重复编号或标签 · '+show(repeated),'Duplicate ID or label · '+show(repeated));
  for(const env of ['reviewcommentbox','reply','revisionbox','reviewoverview']){
    const occurrences=type=>body.match(new RegExp('\\\\'+type+'\\s*\\{'+env+'\\}','g'))?.length||0;
    if(occurrences('begin')!==occurrences('end'))complain(env+' 的开始和结束数量不一致。','Unmatched '+env+' environment.');
  }
  const targets=[];
  for(const [,kind,index,label] of body.matchAll(/\\(commentref|responseref|revisionref)\s*(?:\[(\d+)\])?\s*\{([^{}]+)\}/g)){
    if(!labels.has(label) || (kind==='revisionref'&&((index&&Number(index)===0)||labels.get(label)<Number(index||1))))targets.push(label+(index?' ['+index+']':''));
  }
  if(targets.length)complain('交叉引用的目标不存在 · '+show(targets),'Missing cross-reference target · '+show(targets));
  const preamble=clean.slice(0,Math.max(0,start));
  if(/\\(?:m(?:ref|sec|fig|tab|eq|page|figure|table|tablefrom|cite|bib|cref)|Mcref|ReviewMSref)\b/.test(body) && !/\\loadmanuscript\s*\{/.test(preamble))
    complain('使用了论文编号，请在导言区启用 \\loadmanuscript。','Enable \\loadmanuscript in the preamble for manuscript numbers.');
  if(/\\(?:mcite|mbib|rcite|replybib|msbib)\b/.test(body) && !/\\loadreplybib\s*\{/.test(body))
    complain('使用了文献命令，请在正文开头启用 \\loadreplybib。','Enable \\loadreplybib at the start of the document.');
  return {count,answered,revisionCount,findings};
}
if(typeof module!=='undefined')module.exports=inspectLetter;

let report=null;
function checkPage(){
  return `<div class="intro"><div><h1>${t('投稿前检查','Preflight check')}</h1>
      <p>${t('选择回复信主文件，检查占位符、编号和引用。也可以直接检查生成器里的草稿。','Check the main .tex file for placeholders, numbering and references, or inspect the current draft.')}</p></div></div>
    <section class="checker">
      <div class="filebox">
        <div><h2>${t('检查回复信源码','Inspect a letter')}</h2>
        <p>${t('只在本页读取 .tex 文本，不执行代码，不上传文件。','Reads .tex as local text. No execution or upload.')}</p></div>
        <div class="actions">${button('draft-check',t('检查当前草稿','Check draft'),'secondary compact')}
        ${button('pick-tex',icon('folder')+t('选择 .tex 文件','Select .tex file'),'primary compact')}</div>
        <input type="file" hidden id="texfile" accept=".tex,text/x-tex">
      </div>
      <div id="report" aria-live="polite"></div>
      <div class="caption">${t('此检查识别模板的常用写法。最终请编译 PDF，确认文献、标签、图表、分页和匿名要求。','This checks common template syntax. Compile the PDF to verify references, figures, pagination and anonymity.')}</div>
    </section>
    <section class="faq"><h2>${t('常见问题','Frequently asked questions')}</h2>${questions.map(([qz,qe,az,ae],i)=>`<details><summary>${esc(t(qz,qe))}${icon('plus',18)}</summary><p>${inline(t(az,ae))} ${i===1?ext(resources.xr,t('Overleaf 跨文档引用说明','Overleaf cross-reference guide')+icon('external',13)):''}</p></details>`).join('')}</section>`;
}
function showResult(){
  if(!report){$('report').innerHTML='';return;}
  if(!report.source)report=inspectLetter(Letter.render(draft));
  const {source,count,answered,revisionCount,findings}=report;
  $('report').innerHTML=`<div class="results ${findings.length?'warn':'ok'}">
    <div class="subrow"><strong>${esc(source||t('本页草稿','Current draft'))}</strong>
    ${button('clear-report',t('清除结果','Clear results'),'micro')}</div>
    <p>${t(count+' 条意见 · '+answered+' 个答复框 · '+revisionCount+' 处修改',
      count+' comments · '+answered+' reply blocks · '+revisionCount+' revisions')}</p>
    ${findings.length?`<ul>${findings.slice(0,24).map(pair=>`<li>${inline(t(...pair))}</li>`).join('')}</ul>`:`<div class="success">${icon('check')}${t('未发现上述常见结构问题，请继续核对 PDF。','No common structural issues found. Check the compiled PDF next.')}</div>`}
    </div>`;
}
