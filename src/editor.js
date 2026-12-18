let draft=Letter.blank(), active='cover', focusIndex=0, preview=false, dirty=false;
const groupById=key=>Letter.groups(draft).find(g=>g.id===key);
const nameOf=g=>g.id==='E'?t('编辑','Editor'):t('审稿人 '+g.id.slice(1),g.label);
const writable=()=>t('输入内容只保留在当前标签页。离开前请导出草稿。','Entries stay in this tab. Export a draft before leaving.');
const withText=o=>Object.values(o).some(x=>x!=null && (typeof x==='object'?withText(x):typeof x==='string'&&x.trim()));
const safeDrop=o=> !withText(o) || confirm(t('这里已有填写内容，仍要删除吗？','Delete the text already entered here?'));
const labels={
  title:['论文题目','Manuscript title'], journal:['期刊名称','Journal'],
  authors:['作者','Authors'], id:['稿件编号','Manuscript ID'], round:['返修轮次','Revision round'],
  opening:['开场白','Opening paragraph'], overview:['总体评价','General comment'], answer:['总答复','General response'],
  comment:['审稿意见','Original comment'], reply:['作者答复','Response'],location:['修改位置','Location'],text:['修改后的原文','Revised text']
};
function field(key,value,opts={}){
  const {placeholder='',rows=0,i='',wide=true}=opts;
  const tag=rows?'textarea':'input';
  const attrs=`data-field="${key}" data-index="${i}" spellcheck="false" autocomplete="off" placeholder="${esc(placeholder)}" maxlength="${rows?100000:500}"`;
  return `<label class="field ${wide?'wide':''}"><span>${t(...labels[key])}</span><${tag} ${attrs} ${rows?'rows="'+rows+'">'+esc(value)+'</textarea>':'value="'+esc(value)+'">'} </label>`;
}
function editorPage() {
  return `<div class="intro"><div><h1>${t('定制回复信','Build your letter')}</h1>
      <p>${t('设置每位审稿人的意见数即可下载。也可以先填写内容，留空处会生成占位符。','Set the comment counts and download, or add text first. Blank entries become placeholders.')}</p></div>
      <div class="actions">${button('save',icon('download')+t('导出草稿','Save draft'),'secondary')}${downloadTools(false)}</div></div>
    <div class="editor-grid">
      <aside class="structure" id="structure"></aside>
      <section class="editor" id="editarea"></section>
    </div>
    <div class="editbar"><div>${icon('lock',15)} ${writable()}</div>
      <div>${button('import',icon('upload',15)+t('导入草稿','Import draft'))} ${button('reset',icon('undo',15)+t('重置','Reset'))}</div>
    </div>`;
}
function structure(){
  const groups=Letter.groups(draft);
  const rows=groups.map(g=>{
    const size=g.data.items.length;
    const attrs=`data-group="${g.id}"`;
    const label=nameOf(g);
    return `<div class="groupRow ${g.id===active?'selected':''}">
      ${button('open',label,'groupname',attrs+` aria-pressed="${active===g.id}"`)}
      <div class="counter">
        ${glyphButton('dec','minus',t('减少意见数','Fewer comments')+' · '+label,attrs+(size===1?' disabled':''))}
        <input type="number" data-count="${g.id}" value="${size}" min="1" max="100" aria-label="${label+t('意见数',' comments')}">
        ${glyphButton('inc','plus',t('增加意见数','More comments')+' · '+label,attrs+(size>=100?' disabled':''))}
      </div>
      ${g.id==='E'||draft.reviewers.length>1?glyphButton('remove-group','trash',t('删除','Delete ')+label,attrs):'<span></span>'}
    </div>`;
  }).join('');
  $('structure').innerHTML=`<div class="cardhead"><h2>${t('回复信结构','Structure')}</h2></div>
    ${button('open',icon('file')+t('封面信息','Cover details'),'coverbtn',`data-group="cover" aria-pressed="${active==='cover'}"`)}
    <div class="tablehead"><span>${t('回复对象','Section')}</span><span>${t('意见数','Comments')}</span></div>
    ${rows}
    <div class="addgroups">${draft.editor?'':button('add-editor',icon('plus',15)+t('加入编辑','Add editor'))}
    ${draft.reviewers.length<20?button('add-group',icon('plus',15)+t('增加审稿人','Add reviewer')):''}</div>
    <div class="status" id="stats"></div>`;
  stats();
}
function stats(){
  const n=Letter.counts(draft);
  const cjk=Letter.needsCJK(draft);
  $('stats').innerHTML=`<b>${t('已答复 '+n.answered+' / '+n.items+' 条',n.answered+' of '+n.items+' answered')}</b>
    <span>${t(n.revisions+' 处修改',n.revisions+' revisions')}</span>
    <div class="meter"><i style="width:${Math.round(100*n.answered/n.items)}%"></i></div>
    <span>${t('编译器','Compiler')} · <strong>${cjk?'XeLaTeX':'pdfLaTeX'}</strong></span>`;
}
function cover(){
  return `<p class="caption">${t('只需填写题目，其他项可选。匿名审稿时可以将作者留空。','Only the title is needed for the cover. Leave authors empty for anonymous review.')}</p>
    <div class="fields">
    ${field('title',draft.title,{placeholder:t('填入修订稿题目','Title of the revised manuscript')})}
    ${field('journal',draft.journal,{wide:false})}
    ${field('id',draft.id,{wide:false,placeholder:t('如 DEMO-01','e.g. DEMO-01')})}
    ${field('authors',draft.authors,{wide:false})}
    ${field('round',draft.round,{wide:false,placeholder:t('如 1','e.g. 1')})}
    ${field('opening',draft.opening,{rows:3,placeholder:t('在这里简述修改，模板会自动加上称呼。','Summarize the changes here. A salutation will be added.')})}
    </div>`;
}
function commentForm(g){
  const s=g.data, item=s.items[focusIndex];
  const id=g.id+'-'+(focusIndex+1);
  const tabs=s.items.map((c,i)=>`<option value="${i}" ${i===focusIndex?'selected':''}>${c.reply.trim()?'✓ ':''}${g.id}-${i+1}${c.comment.trim()?' · '+esc(c.comment.trim().slice(0,36)):''}</option>`).join('');
  return `<div class="overview">
      <label class="toggle"><input type="checkbox" id="general" ${s.general?'checked':''}> ${t('加入总体评价和总答复','Include a general assessment and response')}</label>
      ${s.general?`<div class="fields">${field('overview',s.overview,{rows:2})}${field('answer',s.answer,{rows:2})}</div>`:''}
    </div>
    <div class="itembar">
      <label>${t('意见','Comment')}<select id="choose" aria-label="${t('选择意见','Choose comment')}">${tabs}</select></label>
      <div>${s.items.length<100?button('add-item',icon('plus',15)+t('新增意见','Add comment')):''}
      ${s.items.length>1?glyphButton('remove-item','trash',t('删除意见','Remove comment')+' '+id):''}</div>
    </div>
    <div class="fields">
    ${field('comment',item.comment,{rows:3,placeholder:t('粘贴这条意见的原文','Paste the reviewer’s words')})}
    ${field('reply',item.reply,{rows:4,placeholder:t('直接回答问题，再说明具体改动。','Answer the question and explain what changed.')})}
    </div>
    <div class="edits">
    ${item.revisions.map((r,i)=>`<div class="change">
      <div class="cardhead"><h3>${t('修改摘录 ','Revision ')}${i+1}</h3>${button('remove-rev',icon('trash',14)+t('移除','Remove'),'micro',`data-rev="${i}"`)}</div>
      <div class="fields">${field('location',r.location,{i,placeholder:'Section 2, p. 4, lines 8–10'})}
      ${field('text',r.text,{rows:3,i,placeholder:t('粘贴修订稿对应段落，编译后自动标红。','Paste the revised text. It will appear in red.')})}</div></div>`).join('')}
    <div class="addrev">${item.revisions.length<20?button('add-rev',icon('plus',15)+t('添加修改摘录','Add revision')):''}
    <small>${t('只作解释时可移除全部摘录。','Remove all revisions for a clarification only.')}</small></div>
    </div>`;
}
function editArea(){
  const g=groupById(active);
  const title=g?nameOf(g):t('封面信息','Cover details');
  const code=preview?Letter.render(draft):'';
  const visible=preview?(code.length>70000?`<div class="codebox"><pre tabindex="0"><code>${esc(code)}</code></pre></div>`:codeBlock(code,'Response_Letter.tex')):(g?commentForm(g):cover());
  const isLast=g&&g.id==='R'+draft.reviewers.length&&focusIndex===g.data.items.length-1;
  $('editarea').innerHTML=`<div class="subrow"><h2>${preview?t('整封信源码','Full source'):title}</h2>
      <div class="switcher">${button('form',icon('edit',14)+t('填写','Edit'),'',`aria-pressed="${!preview}"`)}
       ${button('preview',icon('code',14)+t('TeX 预览','TeX preview'),'',`aria-pressed="${preview}"`)}</div></div>
    ${visible}
    <div class="formnote">${icon('info',15)} <span>${preview?t('这是 ZIP 内的主文件，编译时请保留同包的 replytools.sty。','This is the main file from the ZIP. Keep replytools.sty alongside it.'):
      t('按纯文本输入，特殊字符会自动转义。请在下载后的 .tex 里添加公式和引用命令。','Enter plain text. Special characters are escaped. Add equations and citation commands to the downloaded .tex.')}</span></div>
    <div class="pageturn">
      ${preview?button('project-tex',icon('file',16)+t('单文件 .tex','Standalone .tex')):g?button('previous',icon('back',15)+t('上一项','Previous')):'<span></span>'}
      ${preview||isLast?button('project',icon('download')+t('下载我的模板','Download project'),'primary compact'):
        button('next',(g?t('下一项','Next'):t('开始逐条填写','Start responding'))+icon('arrow',16),'secondary compact')}
    </div>`;
}
function refreshEditor(scroll=false) {
  structure();editArea();
  if(scroll) $('editarea').scrollIntoView({block:'start'});
}
function selectGroup(id,index=0,scroll=true) {
  active=id;focusIndex=index;preview=false;
  refreshEditor(scroll&&(matchMedia('(max-width:760px)').matches||$('editarea').getBoundingClientRect().top<0));
}
function move(delta) {
  const groups=Letter.groups(draft);
  const at=groups.findIndex(g=>g.id===active);
  const dest=groups[at+delta];
  const i=focusIndex+delta;
  if(at>=0 && i>=0 && i<groups[at].data.items.length) selectGroup(active,i);
  else selectGroup(dest?.id||'cover',delta===-1&&dest?dest.data.items.length-1:0);
  $('editarea').scrollIntoView({block:'start'});
}
function adjust(id,n) {
  const s=groupById(id).data;
  if(!Number.isInteger(n)||n<1||n>100){
    toast(t('每节可以设置 1 到 100 条意见。','Use 1 to 100 comments per section.'));structure();return;
  }
  const old=s.items.length;
  if(n===old) return;
  if(n<old && !safeDrop(s.items.slice(n))){structure();return;}
  if(n<old)s.items.length=n;
  while (s.items.length<n) s.items.push(Letter.item(id!=='E'));
  dirty=true;
  if(active===id) focusIndex=Math.min(focusIndex,n-1);
  refreshEditor();
}
function updateField(el) {
  const field=el.dataset.field;
  if(!field)return;
  if(active==='cover') draft[field]=el.value;
  else {
    const s=groupById(active).data;
    if(field==='answer'||field==='overview') s[field]=el.value;
    else {
      const item=s.items[focusIndex];
      if(field==='comment'||field==='reply') {
        item[field]=el.value;
        $('choose').options[focusIndex].text=(item.reply.trim()?'✓ ':'')+active+'-'+(focusIndex+1)
          +(item.comment.trim()?' · '+item.comment.trim().slice(0,36):'');
      } else item.revisions[Number(el.dataset.index)][field]=el.value;
    }
  }
  dirty=true;stats();
}
function generalChange(el){
  const s=groupById(active).data;
  if(!el.checked && !safeDrop([s.overview,s.answer])){el.checked=true;return;}
  s.general=el.checked;
  if(!s.general){s.overview='';s.answer='';}
  dirty=true;editArea();
}
