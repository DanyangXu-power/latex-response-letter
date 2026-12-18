# ReplyTools · LaTeX response letters

**[Interactive guide](https://danyangxu-power.github.io/latex-response-letter/?lang=en) · [Blank ZIP](https://danyangxu-power.github.io/latex-response-letter/downloads/ReplyTools.zip) · [Open a blank project in Overleaf](https://www.overleaf.com/docs?snip_uri=https%3A%2F%2Fdanyangxu-power.github.io%2Flatex-response-letter%2Fdownloads%2FReplyTools.zip) · [Sample PDF](docs/downloads/Example.pdf) · [中文](README.md)**

A point-by-point response letter with an editor section, reviewer sections, revision excerpts, clickable bookmarks and printed `RL-` page numbers. It compiles independently of the paper. The linked examples use Elsevier’s `elsarticle` and IEEE’s `IEEEtran` with numeric citations.

## Start in three steps

1. Download the blank ZIP or [choose the number of comments](https://danyangxu-power.github.io/latex-response-letter/?lang=en#builder) per reviewer. Upload the ZIP to Overleaf, or extract it locally.
2. Edit `Response_Letter.tex`. Enter the title and replace each complete `\TODO{…}` with your wording. Leave optional cover fields empty to hide them.
3. Compile twice with pdfLaTeX. No paper or BibTeX run is required for the basic letter. To write Chinese, enable the commented `ctex` line and switch to XeLaTeX with CJK fonts.

For a [single-file version](docs/downloads/Response_Letter.tex), search for `% EDIT HERE`. It contains the full style.

## A working pattern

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

Copy a comment and reply together and update both IDs. Omit `revisionbox` for a clarification. Repeat it to quote multiple edits. Use `\responseref{com:R1-1}` or `\revisionref[2]{com:R1-1}` to link to a reply or its second revision. Printed `RL-` pages belong to the letter. Give paper page numbers in revision locations.

## Link to a manuscript

- Build the revised paper first. In the letter preamble, enable `\loadmanuscript{Manuscript}` to read `Manuscript.aux`. Use the paper’s original labels in `\mfig`, `\mtab`, `\msec` and `\meq`. For automated type names with `\mcref`, the paper needs `cleveref` after `hyperref`.
- In a reply, `\mfigure{Split.pdf}{fig:split}` inserts the original image. `\mtablefrom{Body.tex}{tab:split}` reads a table by its literal label. Point to the file containing the table and load any packages it requires. Use trusted sources only.
- To include full citations, fill `Ref.bib` and enable `\loadreplybib{Ref}` before `\makecover`. Run pdfLaTeX, BibTeX and pdfLaTeX twice. Use `\rcite{key}` for reviewer numbering such as [R1-1]. Add `\loadmanuscript` and use `\mcite{key}` for the paper’s original number such as [2]. Each reply lists its references locally.
- The original citation number reader supports IEEEtran and numeric natbib `.aux` entries. Author–year and Biber records are outside its scope. Full entries in the letter use `IEEEtran.bst`.

## Examples and privacy

[Basic example](docs/downloads/Example.zip) · [Two linked papers and a letter](docs/downloads/Crossrefs.zip) · [Offline HTML](https://github.com/DanyangXu-power/latex-response-letter/releases/latest/download/ReplyTools.html) · [Command reference](https://danyangxu-power.github.io/latex-response-letter/?lang=en#commands) · [Preflight](https://danyangxu-power.github.io/latex-response-letter/?lang=en#check)

Download and adapt the template for your own research correspondence. This is an independent template. Follow the journal’s instructions. All example material is fictional.

The builder processes text in the current tab. Export a private JSON draft before leaving and import it to resume. There is no autosave. The Overleaf link opens only the public blank package. Use a private project for your actual letter. Share a fictional minimal example when [reporting a problem](https://github.com/DanyangXu-power/latex-response-letter/issues).
