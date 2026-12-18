/* Short, paired explanations. Add an entry to extend the command library or FAQ.
   Text is rendered as plain text. The last field of each command is LaTeX. */
const resources = {
  repo: 'https://github.com/DanyangXu-power/latex-response-letter',
  home: 'https://danyangxu-power.github.io/latex-response-letter/',
  overleaf: 'https://www.overleaf.com/docs?snip_uri=https%3A%2F%2Fdanyangxu-power.github.io%2Flatex-response-letter%2Fdownloads%2FReplyTools.zip',
  xr: 'https://www.overleaf.com/learn/how-to/Cross_referencing_with_the_xr_package_in_Overleaf'
};

const guideParts = [
  {
    name:['审稿意见','Comment'],
    title:['保留审稿人的原话','Quote the reviewer'],
    tip:['把原意见贴在蓝框里。R1-1 表示第一位审稿人的第一条意见，com:R1-1 是这条意见的唯一标签。',
         'Paste the original comment. R1-1 means the first comment from Reviewer 1. Use com:R1-1 as its unique label.'],
    hint:['复制到下一条时，同时改成 R1-2 和 com:R1-2。','For the next comment, change both IDs to R1-2 and com:R1-2.']
  },
  {
    name:['作者答复','Response'],
    title:['先正面回答，再说改了哪里','Answer the question first'],
    tip:['先给出结论，再说明你补了什么、依据是什么。若只需澄清，写完答复就可以结束这一条。',
         'Give a direct answer, then explain the evidence and what changed. A clarification can end here.'],
    hint:['有修改时，把 revisionbox 放在 \\end{reply} 前面。','Put any revisionbox before \\end{reply}.']
  },
  {
    name:['修改摘录','Revision'],
    title:['给出位置，贴出修改后的原文','Locate and quote the change'],
    tip:['方括号里写修订稿的章节、页码和行号。把改后的原文放进 \\rev{…}，它会在 PDF 中标红。',
         'Give the revised manuscript section, page and lines in brackets. Put the exact new wording inside \\rev{…} to mark it in red.'],
    hint:['同一条答复改了两处，就连续放两个 revisionbox。','Repeat revisionbox for a second change in the same reply.']
  }
];

const categories = [
  ['全部','All'],['意见与答复','Responses'],['稿件编号','Manuscript'],['图表公式','Figures & tables'],['参考文献','Citations']
];

function library(publisher) {
  const ieee=publisher==='IEEE';
  return [
  [1,'新增一条意见','Add a comment',
   '放在对应审稿人的分节里。显示编号与标签要一起改，标签全文唯一。',
   'Insert in the relevant reviewer section. Change both IDs and keep labels unique.',
   String.raw`\begin{reviewcommentbox}[Short topic]{R1-2}{com:R1-2}
\TODO{Original comment}
\end{reviewcommentbox}
\begin{reply}
\TODO{Your response}
\end{reply}`],
  [1,'编辑与审稿人分节','Editor and reviewer sections',
   '每节另起一页。按决定信的顺序放置分节，并在每一节下面填写意见。',
   'Each section starts a new page. Follow the decision letter and add the comments below each heading.',
   String.raw`\reviewersection{E}{Editor}
% Editor comments and replies

\reviewersection{R1}{Reviewer 1}
% Reviewer 1 comments and replies`],
  [1,'总体评价和总答复','General assessment and response',
   '放在分节标题之后、第一条编号意见之前。没有总评就整段省略。',
   'Place after the section heading and before the first numbered comment. Omit if unnecessary.',
   String.raw`\begin{reviewoverview}
\TODO{General comment}
\end{reviewoverview}
\generalresponse \TODO{General response}`],
  [1,'标出修改原文','Quote revised text',
   '放在 reply 内。多段可以分别标红。无需修改正文时，直接省略此框。',
   'Put inside reply. Mark separate paragraphs individually. Omit when no text changed.',
   String.raw`\begin{revisionbox}[Section 2, p.~4, lines 8--10]
\rev{\TODO{Revised text}}
\end{revisionbox}`],
  [1,'跳转到意见、答复或修改','Link to a comment, response or revision',
   '填意见标签。第二个修改框用 [2]。括号中的 RL 页码属于回复信。',
   'Use the comment label. The optional [2] targets the second revision. RL page numbers refer to the letter.',
   String.raw`\commentref{com:R1-1}
\responseref{com:R1-1}
\revisionref{com:R1-1}
\revisionref[2]{com:R1-1}`],
  [1,'保留子问题编号','Keep the reviewer’s sub-numbering',
   '显示编号可带括号。标签用简单的字母、数字、冒号和连字符。可选短标题只出现在书签中。',
   'The printed number can contain parentheses. Keep a simple, unique label. The optional topic appears in bookmarks.',
   String.raw`\begin{reviewcommentbox}[Data split]{R1-1(1)}{com:R1-1-1}
\TODO{Original sub-comment}
\end{reviewcommentbox}`],
  [2,'接入修订稿','Load the revised paper',
   '先编译修订稿，再在回复信导言区启用此行。参数是论文主文件名，不带 .tex。确保同名 .aux 可读。',
   'Compile the revised paper first. Add this to the letter preamble. Omit .tex and make the matching .aux available.',
   String.raw`\loadmanuscript{Manuscript}`],
  [2,'引用章节、页码与编号','Refer to sections, pages and numbers',
   '直接填原稿的标签，不加 ms-。只要编号就用 \\mref，只有最后一行尝试跳转到外部 PDF。',
   'Use the original labels without ms-. Use \\mref for the bare number. Only the last line requests an external PDF link.',
   String.raw`\msec{sec:method}
\mpage{sec:method}
\mref{eq:error}
\ReviewMSref{eq:error}`],
  [2,'自动识别引用类型','Infer reference types',
   '要求修订稿在 hyperref 之后加载 cleveref 并重新编译。没有类型信息时，改用 \\mfig 等明确类型的命令。',
   'Load cleveref after hyperref in the revised paper and rebuild it. Otherwise use explicit commands such as \\mfig.',
   String.raw`\mcref{fig:split,tab:results}
\Mcref{eq:error}`],
  [2,ieee?'IEEE 论文设置':'Elsevier 论文设置',ieee?'IEEE paper setup':'Elsevier paper setup',
   '仅说明演示论文的编号来源。回复信继续用 article。保留你期刊提供的论文类和文献样式。',
   'This shows the demo paper’s numbering source. Keep article for the letter. Follow your journal’s paper class and style.',
   ieee ? String.raw`% Paper_IEEE.tex
\documentclass[journal]{IEEEtran}
% ... paper body ...
\bibliographystyle{IEEEtran}
\bibliography{Demo}` : String.raw`% Paper_Elsevier.tex
\documentclass[preprint,12pt,numbers]{elsarticle}
% ... paper body ...
\bibliographystyle{elsarticle-num}
\bibliography{Demo}`],
  [3,'只引用图、表、公式编号','Cite figure, table and equation numbers',
   '只在正文写编号，无需再次插入图表。编号来自修订稿的 .aux。',
   'Use in running text without inserting the assets. Numbers come from the revised paper’s .aux.',
   String.raw`\mfig{fig:split}
\mtab{tab:results}
\meq{eq:error}`],
  [3,'原位插入论文图片','Insert a manuscript figure',
   '先接入修订稿。依次填图片路径、原标签。若原图题为空或需要改写，可在末尾加 [Short caption.]。',
   'Load the paper first. Supply the image path and original label. Append [Short caption.] if a caption is missing or needs a rewrite.',
   String.raw`\mfigure[width=.75\linewidth]
  {figures/split.pdf}{fig:split}`],
  [3,'按标签提取整张表','Extract a table by label',
   '填真正写有 table 或 table* 的源文件。标签必须唯一且直接写在表内，回复信也要加载表格用到的宏包。',
   'Point to the source that contains the table or table*. Use one literal label inside it and load any required packages in the letter.',
   String.raw`\mtablefrom{Body.tex}{tab:split}`],
  [3,'复用独立表格文件','Reuse a separate table file',
   '文件里只保留 tabular 等表格内容，去掉外层 table、caption 和 label。可在末尾手动指定表题。',
   'Keep only tabular material in the file. Remove table, caption and label. A final optional argument sets a custom title.',
   String.raw`\mtable{tables/results.tex}{tab:results}[Results]`],
  [3,'沿用原公式编号','Keep the original equation number',
   '把修改后的公式写在无编号环境里。\\tag 取原稿编号，避免在回复信里重新计数。',
   'Use an unnumbered environment. The tag reuses the manuscript number without advancing a local counter.',
   String.raw`\begin{equation*}
  \rev{e_t = |y_t - \hat{y}_t|}
  \tag{\mref{eq:error}}
\end{equation*}`],
  [4,'启用文献库','Enable BibTeX',
   '将条目放进 Ref.bib。取消主文件中这一行的注释，位置在 \\begin{document} 后、\\makecover 前。回复信文献条目使用 IEEEtran 样式。',
   'Add entries to Ref.bib. Uncomment this between \\begin{document} and \\makecover. Full entries in the letter use the IEEEtran style.',
   String.raw`\loadreplybib{Ref}`],
  [4,'沿用论文文献编号','Keep manuscript citations',
   '在 reply 里使用。需同时启用 \\loadmanuscript 和 \\loadreplybib。支持 IEEEtran 和数字型 natbib 的 .aux，不读取作者年份标签。',
   'Use inside reply with both \\loadmanuscript and \\loadreplybib. Reads IEEEtran and numeric natbib .aux records. Author–year labels are unsupported.',
   String.raw`The original source is \mcite{demoB}.`],
  [4,'按审稿人给文献编号','Number references per reviewer',
   '只需启用 \\loadreplybib。同一审稿人复用原编号，下一位从 1 开始。完整条目自动列在本条答复下。',
   'Only \\loadreplybib is needed. Keys keep their number for the same reviewer. The next reviewer starts at 1. Entries appear under each reply.',
   String.raw`See \rcite{demoB,demoA}.`],
  [4,'在指定位置列出文献','Place full entries inline',
   '第一行使用论文原编号，第二行用审稿人编号。同一列表中的同一文献不会在本条答复末尾重复。',
   'The first line keeps the original number, the second the reviewer number. Entries placed here are skipped in their corresponding end lists.',
   String.raw`\mbib{demoB}
\replybib{demoA}`]
  ];
}

const questions=[
  ['第一次编译目录为空怎么办？','Why is the contents list empty?',
   '用同一个主文件连续编译两次。只写意见和答复时不需要 BibTeX。若改动影响分页，再编译一次，直到目录和页码稳定。',
   'Compile the same main file twice. Basic letters do not need BibTeX. If pagination changes, compile again until page numbers settle.'],
  ['图表或公式显示 ??，怎么办？','Why do references show ??',
   '编译修订稿，核对 .aux 文件名和标签大小写。用 \\loadmanuscript{Manuscript} 读取 Manuscript.aux。Overleaf 不同主文件的输出可能隔离，可把本地生成的 .aux 以正确文件名放入回复信项目，或用 latexmkrc 先构建论文。论文更新后同步刷新 .aux。',
   'Build the revised paper. Check label case and the .aux name. \\loadmanuscript{Manuscript} reads Manuscript.aux. On Overleaf, supply a matching .aux or use latexmkrc to build the paper first. Refresh the .aux after edits.'],
  ['为什么有 [2] 和 [R1-1] 两种编号？','Why both [2] and [R1-1]?',
   '\\mcite 取修订稿中的数字，\\rcite 给当前审稿人的回复文献顺序编号。两者都从 Ref.bib 取完整条目。在 reply 内引用。作者年份制或 biblatex / Biber 项目可先用普通文字写明原文出处。',
   '\\mcite keeps the paper’s number. \\rcite assigns numbers per reviewer. Both use Ref.bib for full entries. Cite within reply. For author–year or biblatex / Biber projects, describe the original citation in plain text.'],
  ['文献条目提示 pending 怎么办？','How do I fix a pending entry?',
   '确认 Ref.bib 有同名键并已启用 \\loadreplybib{Ref}。本地按 pdfLaTeX → BibTeX → pdfLaTeX → pdfLaTeX 编译回复信。使用 \\mcite 还要先把原论文的文献编译完整。',
   'Check the key in Ref.bib and enable \\loadreplybib{Ref}. Run pdfLaTeX, BibTeX, then pdfLaTeX twice on the letter. For \\mcite, build the manuscript bibliography first.'],
  ['自动取表找不到标签，或者图题为空？','A missing table or caption?',
   '把 \\label 放在 \\caption 后。\\mtablefrom 要指向包含实际表格的 .tex 文件。复杂表格可改为独立 tabular 配合 \\mtable。论文开启 hyperref 后重新编译，或在 \\mfigure、\\mtablefrom 末尾用方括号补写题名。',
   'Place \\label after \\caption and point \\mtablefrom at the actual table source. For complex tables use a separate tabular with \\mtable. Rebuild the paper with hyperref or append a caption in brackets.'],
  ['能用中文、公式和百分号吗？','Can I use Chinese, formulas and percent signs?',
   '生成器按纯文本处理，自动转义 %、& 和 _。填写中文后请选 XeLaTeX，并安装 ctex 与中文字体。公式和引用命令请下载后在 TeX 源文件中直接写。手写百分号用 \\%。',
   'The builder escapes plain text such as %, & and _. For Chinese use XeLaTeX with ctex and Chinese fonts. Add equations and LaTeX commands in the downloaded source. In TeX write \\% for a percent sign.'],
  ['双匿名审稿时怎样隐藏作者？','How do I hide author names?',
   '将 PaperAuthors 留空，作者行会自动消失。投稿前按期刊要求检查稿号、正文、文件名、PDF 属性和附件中的身份信息。',
   'Leave PaperAuthors empty to omit the author line. Check the ID, text, filenames, PDF properties and attachments against the journal’s instructions.'],
  ['在哪里保存草稿？','Where are drafts saved?',
   '页面只在当前标签页内处理表单文本，不会自动保存。点击“导出草稿”下载 JSON，之后用“导入草稿”继续。草稿是明文文件，请妥善保管。Overleaf 按钮只打开公开空白包。',
   'The form stays in this tab and is not autosaved. Export a JSON draft and import it to continue. Store this plain-text file privately. The Overleaf link only opens the public blank project.']
];
