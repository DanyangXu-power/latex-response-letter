"""Compile public examples in a temporary directory. No manuscript is needed.

Run from any directory with Python 3.10+, a full TeX installation and PyMuPDF.
Pass --pdf to refresh the downloadable demo. Pass --quick for the basic files.
"""
import argparse
import os
from pathlib import Path
from shutil import copyfile
import subprocess
from tempfile import TemporaryDirectory
import pymupdf as fitz

ROOT = Path(__file__).resolve().parents[1]
TEMPLATE, EXAMPLES = ROOT / "template", ROOT / "examples"
OPTIONS = ["-no-shell-escape", "-interaction=nonstopmode", "-halt-on-error", "-file-line-error"]
ENV = {**os.environ, "SOURCE_DATE_EPOCH": "1797552000", "FORCE_SOURCE_DATE": "1"}


def run(folder, *args):
    result = subprocess.run(args, cwd=folder, env=ENV, capture_output=True, timeout=100)
    if result.returncode:
        print((result.stdout+result.stderr).decode("utf-8", "replace")[-2600:])
        raise RuntimeError("Failed: " + " ".join(args))


def compile_doc(folder, stem, bib=False, engine="pdflatex", passes=2):
    print("Building", stem, "with", engine, flush=True)
    cmd = [engine, *OPTIONS, stem + ".tex"]
    run(folder, *cmd)
    if bib:
        run(folder, "bibtex", stem)
    for _ in range(2 if bib else passes-1):
        run(folder, *cmd)
    log = (folder / (stem+".log")).read_text("utf-8", errors="replace")
    for warning in ("undefined references", "multiply defined", "undefined citations",
                    "Citation ", "destination with the same identifier", "has been referenced but does not exist",
                    "not imported", "Unsupported manuscript", "Token not allowed in a PDF string",
                    "Overfull", "Missing character:", "Entry demo", "Rerun to get"):
        if warning.lower() in log.lower():
            excerpt = [l for l in log.splitlines() if warning.lower() in l.lower()]
            raise AssertionError((stem, excerpt[:6]))
    with fitz.open(folder / (stem + ".pdf")) as doc:
        content = [" ".join(p.get_text().split()) for p in doc]
        links = [link for page in doc for link in page.get_links()]
        toc = doc.get_toc()
        assert all(content) and all("??" not in s and "pending:" not in s for s in content)
        if "Letter" in stem or stem in ("Example", "Standalone", "Draft"):
            assert all("RL-" + str(i+1) in page for i, page in enumerate(content)), content
            assert len(toc) >= 5 and len(links) >= 2, (toc, links)
            assert all(l.get("page",0)>=0 for l in links if l["kind"]==fitz.LINK_GOTO)
            assert all(0 < page <= len(content) for _,_,page in toc)
            if stem not in ("Draft", "Response_Letter", "Standalone"):
                assert "Unfinished fields" not in log
        print("  ",len(content),"pages,",len(toc),"bookmarks,",len(links),"links", flush=True)
        return content


def check_example(work, save):
    copyfile(EXAMPLES/"Example.tex", work/"Example.tex")
    pages = compile_doc(work,"Example")
    assert len(pages)==3 and "Revision for Comment R1-1 (RL-2)" in pages[1], pages
    assert pages[2].count("Revision for Comment R2-1")==2
    assert "Manuscript ID" in pages[0] and "Reviewer 2" in pages[0]
    if save:
        copyfile(work/"Example.pdf",ROOT/"docs/downloads/Example.pdf")


def check_linked(work):
    samples=EXAMPLES/"crossrefs"
    for f in samples.iterdir():
        if f.is_file():
            copyfile(f, work/f.name)
    compile_doc(work,"Split", passes=1)
    for cls in ("IEEE","Elsevier"):
        name="Paper_"+cls
        compile_doc(work,name,bib=True)
        aux=(work/(name+".aux")).read_text("utf-8")
        expected=r"\bibcite{demoB}{" + ("2}" if cls=="IEEE" else "{2}")
        assert expected in aux, aux[-500:]
        letter=(samples/"Linked_Letter.tex").read_text("utf-8").replace("Paper_IEEE", name)
        if cls=="IEEE":
            letter=letter.replace(r"\end{document}",r"\mcref{eq:error,tab:units}.\end{document}")
        stem="Linked_Letter_"+cls
        (work/(stem+".tex")).write_text(letter,encoding="utf-8")
        result = compile_doc(work,stem,bib=True)
        full=" ".join(result)
        for phrase in ("numbered [2]", "[R1-1]", "[R1-1, R1-2]", "[R2-1]",
                       "Training and test periods.", "Months in each period", "Units of the forecast error",
                       "Revision for Comment R2-1 (RL-", "Response to Comment R1-1 (RL-",
                       "References in the revised manuscript", "References cited in this response",
                       "Table II" if cls=="IEEE" else "Table 2", "Eq. (1)", "MWh"):
            assert phrase in full, (phrase, full)
        assert "periods.." not in full
        assert full.count("Evaluation intervals")==3, full


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pdf",action="store_true")
    parser.add_argument("--quick",action="store_true")
    parser.add_argument("--examples-only",action="store_true")
    args=parser.parse_args()
    with TemporaryDirectory(prefix="replytools-") as tmp:
        work=Path(tmp)
        for f in TEMPLATE.iterdir():
            if f.suffix in (".tex",".sty",".bib"):
                copyfile(f,work/f.name)
        check_example(work,args.pdf)
        if not args.examples_only:
            blank=compile_doc(work,"Response_Letter")
            assert len(blank)==3 and "Manuscript ID:" not in blank[0] and "Revision:" not in blank[0]
            assert "Manuscript title" in blank[0] and "Comment R2-1" in blank[-1]
            with TemporaryDirectory(prefix="standalone-") as s:
                plain=Path(s)
                copyfile(ROOT/"docs/downloads/Response_Letter.tex", plain/"Standalone.tex")
                assert compile_doc(plain,"Standalone")==blank
        if not args.quick:
            check_linked(work)
    print("All checks passed.")


if __name__=="__main__":
    main()
