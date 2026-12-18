Which file should I open?  /  先打开哪个文件？

Open Linked_Letter.tex. Everything in this demo is fictional.
打开 Linked_Letter.tex。示例论文、日期和文献均为虚构。

With latexmk (also for Overleaf)
  Keep the files together. Set Linked_Letter.tex as the main document.
  The included latexmkrc builds the diagram and the selected demo paper first.
  To use numeric natbib, replace \loadmanuscript{Paper_IEEE} with
  \loadmanuscript{Paper_Elsevier}, then recompile.
  此包将图和两篇演示稿放在同一目录，latexmkrc 会先编译图及选中的论文。
  使用 Elsevier 时，在回复信中把 Paper_IEEE 改为 Paper_Elsevier。

Manual build with pdfLaTeX / 本地手动编译
  pdflatex Split.tex
  pdflatex Paper_IEEE.tex
  bibtex Paper_IEEE
  pdflatex Paper_IEEE.tex
  pdflatex Paper_IEEE.tex
  pdflatex Linked_Letter.tex
  bibtex Linked_Letter
  pdflatex Linked_Letter.tex
  pdflatex Linked_Letter.tex

The same source is [2] in the manuscript and [R1-1] in the first reply.
Section and table numbers follow the selected class.
The manuscript table is in Body.tex, so \mtablefrom takes Body.tex.
同一篇文献在原文中为 [2]，在第一条回复中为 [R1-1]。
表格写在 Body.tex 里，故提取表格时要填写 Body.tex。

Use the blank template for your submission. This latexmkrc handles only the demo.
正式撰写请使用空白包。这里的 latexmkrc 只识别示例文件名。
