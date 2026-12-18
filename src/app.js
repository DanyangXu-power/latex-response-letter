/* Capture the unfilled document once. Offline copies never include form values. */
const offlineHTML='<!doctype html>\n'+document.documentElement.outerHTML;
function render(){
  renderNav();
  $('main').innerHTML=({guide, builder:editorPage, commands:commandPage, check:checkPage})[current()]();
  if(current()==='guide'){selectPart(part);selectCompile(compileMode);}
  if(current()==='builder')refreshEditor();
  if(current()==='commands'){numbers();entries();}
  if(current()==='check')showResult();
}
function clearMenu(){
  document.querySelectorAll('.menu').forEach(m=>m.hidden=true);
  document.querySelectorAll('[data-action="choices"]').forEach(b=>b.setAttribute('aria-expanded','false'));
}
function editAction(action,el){
  const key=el.dataset.group;
  const s=groupById(active)?.data, item=s?.items[focusIndex];
  switch(action){
    case 'open': return selectGroup(key);
    case 'inc': case 'dec': return adjust(key,groupById(key).data.items.length+(action==='inc'?1:-1));
    case 'add-group':
      if(draft.reviewers.length>=20)return;
      draft.reviewers.push(Letter.section());dirty=true;return selectGroup('R'+draft.reviewers.length,0,false);
    case 'add-editor':
      if(draft.editor)return;
      draft.editor=Letter.section(true);dirty=true;return selectGroup('E',0,false);
    case 'remove-group': {
      if(!safeDrop(groupById(key).data))return;
      const previous=groupById(active)?.data;
      if(key==='E')draft.editor=null;
      else if(draft.reviewers.length>1)draft.reviewers.splice(Number(key.slice(1))-1,1);
      dirty=true;
      const id=Letter.groups(draft).find(g=>g.data===previous)?.id;
      return selectGroup(id||'cover',id?focusIndex:0,false);
    }
    case 'add-item':
      if(s.items.length>=100)return;
      s.items.push(Letter.item(active!=='E'));dirty=true;
      return selectGroup(active,s.items.length-1,false);
    case 'remove-item':
      if(s.items.length===1||!safeDrop(item))return;
      s.items.splice(focusIndex,1);dirty=true;
      return selectGroup(active,Math.min(focusIndex,s.items.length-1),false);
    case 'add-rev':
      if(item.revisions.length>=20)return;
      item.revisions.push(Letter.revision());dirty=true;refreshEditor();
      return [...document.querySelectorAll('[data-field="location"]')].at(-1).focus();
    case 'remove-rev':
      if(!safeDrop(item.revisions[Number(el.dataset.rev)]))return;
      item.revisions.splice(Number(el.dataset.rev),1);dirty=true;return refreshEditor();
    case 'next':return move(1);
    case 'previous':return move(-1);
    case 'preview':case 'form':preview=action==='preview';return editArea();
    case 'save':
      saveAs('ReplyTools-draft.json',JSON.stringify(draft,null,2),'application/json');
      dirty=false;return toast(t('已导出本地草稿，请妥善保管。','Draft exported. Keep the file private.'));
    case 'import':return $('import').click();
    case 'reset':
      if(!confirm(t('恢复为初始模板？当前输入将被清空。','Reset to the blank template and clear your entries?')))return;
      draft=Letter.blank();dirty=false;report=null;return selectGroup('cover',0,false);
  }
}
document.addEventListener('click',event=>{
  const el=event.target.closest('[data-action]');
  const action=el?.dataset.action;
  if(action!=='choices')clearMenu();
  if(!action)return;
  switch(action){
    case 'choices':{
      const target=el.closest('.downloadset').querySelector('.menu');
      target.hidden=!target.hidden;
      el.setAttribute('aria-expanded',!target.hidden);
      return;
    }
    case 'lang':lang=lang==='zh'?'en':'zh';return render();
    case 'close':return $('popup').close();
    case 'part':
      selectPart(Number(el.dataset.part));
      if(el.matches('.region') && matchMedia('(max-width:760px)').matches){
        const step=document.querySelector('.step[aria-pressed=true]');
        step.focus({preventScroll:true});step.closest('.lessonsteps').scrollIntoView({block:'start'});
      }
      return;
    case 'mode':return selectCompile(Number(el.dataset.mode));
    case 'copy':return copyText(el.closest('.codebox').querySelector('code').textContent,el);
    case 'copy-pair':return copyText(firstPair,el);
    case 'pdf':return saveAs('Example.pdf',unpack(bundle.pdf),'application/pdf',true);
    case 'offline':return saveAs('ReplyTools.html',offlineHTML,'text/html;charset=utf-8');
    case 'blank':case 'blank-tex':return saveProject(Letter.blank(),action==='blank-tex',true);
    case 'project':case 'project-tex':return saveProject(draft,action==='project-tex');
    case 'example':
      return saveAs('Example.zip',makeZip({'Example.tex':bundle.example,'replytools.sty':bundle.files['replytools.sty']}),'application/zip');
    case 'crossrefs':return saveAs('Crossrefs.zip',unpack(bundle.advanced),'application/zip');
    case 'setup':return setupGuide();
    case 'latexmkrc':return saveAs('latexmkrc',bundle.latexmkrc,'application/octet-stream');
    case 'publisher':publisher=el.dataset.publisher;numbers();return entries();
    case 'filter':filter=Number(el.dataset.cat);return entries();
    case 'clear-search':query='';filter=0;$('search').value='';return entries();
    case 'pick-tex':return $('texfile').click();
    case 'draft-check':report=inspectLetter(Letter.render(draft));return showResult();
    case 'clear-report':report=null;return showResult();
    default:return editAction(action,el);
  }
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
    const b=document.querySelector('[data-action="choices"][aria-expanded="true"]');
    clearMenu();if(b)b.focus();
  }
});
document.addEventListener('input',event=>{
  const el=event.target;
  if(el.id==='search'){query=el.value;entries();}
  if(el.dataset.field){updateField(el);if(!report?.source)report=null;}
});
document.addEventListener('change',async event=>{
  const el=event.target;
  if(el.dataset.count) return adjust(el.dataset.count,el.valueAsNumber);
  if(el.id==='choose') return selectGroup(active,Number(el.value),false);
  if(el.id==='general') return generalChange(el);
  if(el.id!=='import'&&el.id!=='texfile')return;
  const file=el.files[0];el.value='';
  if(!file)return;
  if(file.size>5*1024*1024)return toast(t('请选择不超过 5 MB 的文件。','Choose a file of up to 5 MB.'));
  const text=await file.text();
  if(el.id==='texfile'){
    if(current()!=='check')return;
    report={source:file.name,...inspectLetter(text)};return showResult();
  }
  let incoming;
  try {incoming=Letter.readDraft(JSON.parse(text));}
  catch {return toast(t('无法读取，请使用此生成器导出的 JSON 草稿。','Choose a JSON draft exported by this builder.'));}
  if(dirty&&!confirm(t('导入会替换未保存的输入，继续吗？','Replace your unsaved entries with this draft?')))return;
  draft=incoming;dirty=false;report=null;active='cover';preview=false;focusIndex=0;
  if(current()!=='builder')location.hash='#builder';
  else refreshEditor();
  toast(t('已导入草稿。','Draft imported.'));
});
window.addEventListener('hashchange',()=>{
  clearMenu();render();window.scrollTo(0,0);$('main').focus({preventScroll:true});
});
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true;}});
render();
