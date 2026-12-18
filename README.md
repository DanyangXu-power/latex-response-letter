# ReplyTools · LaTeX 审稿回复信

**[打开交互指南](https://danyangxu-power.github.io/latex-response-letter/) · [下载空白 ZIP](https://danyangxu-power.github.io/latex-response-letter/downloads/ReplyTools.zip) · [在 Overleaf 打开空白模板](https://www.overleaf.com/docs?snip_uri=https%3A%2F%2Fdanyangxu-power.github.io%2Flatex-response-letter%2Fdownloads%2FReplyTools.zip) · [示例 PDF](docs/downloads/Example.pdf) · [English](README.en.md)**

用同一份回复信逐条回复编辑和审稿人。可配合 Elsevier 的 `elsarticle` 和 IEEE 的 `IEEEtran` 数字引用稿件使用。回复信单独编译，自带可点击的目录、书签和 `RL-` 页码。

## 第一次使用

1. 下载上面的空白 ZIP，或在[生成器](https://danyangxu-power.github.io/latex-response-letter/#builder)里按审稿人设置意见数量。把 ZIP 整包上传到 Overleaf，或在本地解压。
2. 只改 `Response_Letter.tex`。填写 `\PaperTitle`，其他封面信息可留空。将每个 `\TODO{…}` **连命令一起**替换为自己的文字。
3. 用 pdfLaTeX 编译两遍。基础版无需论文、文献库或 BibTeX。写中文时启用主文件里的 `ctex` 并改用 XeLaTeX。生成器检测到中文会自动加上相应设置。

想只下载一个文件，可以用[独立版 .tex](docs/downloads/Response_Letter.tex) 并搜索 `% EDIT HERE`。排版宏已嵌入。正式撰写请把模板另存到自己的私有项目中。

## 一条完整的回复

```tex
\reviewersection{R1}{Reviewer 1}

\begin{reviewcommentbox}{R1-1}{com:R1-1}
Please clarify how the test set was selected.
\end{reviewcommentbox}
\begin{reply}
We now state which observations were held out for testing.
\begin{revisionbox}[Section 2, p.~4, lines 8--10]
\rev{We reserved October to December for testing.}
\end{revisionbox}
\end{reply}
```

- 新增意见时，复制 `reviewcommentbox` 和 `reply` 这一整组。把下一条改成 `R1-2`、`com:R1-2`。
- 只需解释时，删掉 `revisionbox`。改了两处就放两个。其他答复可用 `\revisionref[2]{com:R1-1}` 定位到第二处。
- 蓝色为意见，绿色标题为答复，红色为修改摘录。`RL-2` 指回复信第 2 页，修改位置应写修订稿本身的页码。

## 需要沿用论文编号时

| 目标 | 写法 | 准备 |
| --- | --- | --- |
| 引用论文的章节、图表或公式 | `\msec{sec:data}`、`\mfig{fig:split}`、`\mtab{tab:split}`、`\meq{eq:error}` | 先编译论文，再在回复信导言区启用 `\loadmanuscript{Manuscript}` |
| 插入原图或原表 | `\mfigure{Split.pdf}{fig:split}`、`\mtablefrom{Body.tex}{tab:split}` | 提供图片、实际包含该表格的源文件和所需宏包。需要自动题名时论文应加载 `hyperref` |
| 保留论文文献号，例如 [2] | `\mcite{demoB}` | 同时启用 `\loadmanuscript` 和 `\loadreplybib{Ref}` |
| 按审稿人编号，例如 [R1-1] | `\rcite{demoB}` | 只需启用 `\loadreplybib{Ref}` 并提供相应文献条目 |

`Manuscript` 是论文主文件名，不带扩展名。将对应的 `.aux` 放在回复信可读取的位置。论文和回复信在同一项目时，可在[命令速查](https://danyangxu-power.github.io/latex-response-letter/#commands)查看可选的 `latexmkrc` 配置和[跨文档引用说明](https://www.overleaf.com/learn/how-to/Cross_referencing_with_the_xr_package_in_Overleaf)。

文献命令放在 `reply` 内。每条答复末尾会列出对应的完整文献。`\mcite` 支持 IEEEtran 和数字型 natbib 的 `.aux` 记录，未适配作者年份制或 Biber。回复信的完整条目统一使用 `IEEEtran.bst`。启用文献时，先运行 pdfLaTeX，再运行 `bibtex Response_Letter`，最后运行两遍 pdfLaTeX。

## 下载与更新

| 文件 | 用途 |
| --- | --- |
| [空白项目](docs/downloads/ReplyTools.zip) | 正式撰写用。两个审稿人各一条意见，可增删 |
| [入门示例](docs/downloads/Example.zip) | 虚构的三条回复，含总评、解释和多处修改 |
| [论文联动示例](docs/downloads/Crossrefs.zip) | 打开 `Linked_Letter.tex`。配有两种论文类、演示文献和构建说明 |
| [离线指南](https://github.com/DanyangXu-power/latex-response-letter/releases/latest/download/ReplyTools.html) | 下载后双击打开。内置模板、示例、生成器、命令和检查工具 |

欢迎下载、修改模板，用于自己的论文回复信。该项目由作者独立制作，投稿请以期刊要求为准。示例数据和文献仅用于教学。

网页只在当前标签页处理填写内容，没有自动保存。离开前请导出 JSON 草稿，后续可以重新导入。网页的 Overleaf 链接只指向公开空白包，定制项目请自行导入。反馈时请使用虚构示例，避免将稿件、真实评审意见或个人信息贴到公开仓库。

[投稿前检查](https://danyangxu-power.github.io/latex-response-letter/#check) · [更新记录](CHANGELOG.md) · [维护指南](MAINTENANCE.md) · [反馈问题](https://github.com/DanyangXu-power/latex-response-letter/issues)
