# 维护 ReplyTools

网站发布目录是 `docs/`。它只需要一个 HTML 页面，用户下载后断网也能打开。维护时改源文件，再生成页面和下载包。不要直接修改生成的 HTML 或 ZIP。

## 找到要改的地方

| 想改什么 | 修改这里 |
| --- | --- |
| 颜色、分页、封面、引用与文献命令 | `template/replytools.sty` |
| 初始人数、模板结构和 TeX 输出 | `src/letter.js` 的 `blank`、`commentSource`、`render` |
| 交互示例的英文回复 | `examples/Example.tex`。示例第一个意见框、答复与摘录的英文正文各保留一行 |
| 提示语、命令卡片、常见问题 | `src/content.js`，中文和英文成对维护 |
| 导航、使用指南、生成器、投稿前检查 | `src/ui.js`、`src/guide.js`、`src/editor.js`、`src/check.js` |
| 配色、字号、移动布局 | `src/style.css`，主要颜色集中在开头 |
| 下载逻辑与 ZIP | `src/app.js`、`src/zip.js`、`tools/build.cjs` |
| 同项目的论文自动编译 | `extras/latexmkrc`。联动示例自用的版本在 `examples/crossrefs/` |
| 版本及变更记录 | `VERSION`、`CHANGELOG.md` |

如果另行部署，更新 `src/content.js` 内的 `resources`、`src/index.html` 中的备用链接和两份 README 地址。

## 修改文字或界面

安装 Node.js 18 或更高版本。在仓库根目录运行以下命令，无需安装 npm 依赖。

```sh
node tools/build.cjs
node tests/core.cjs
```

双击 `docs/index.html` 查看效果。切换中英文，用生成器导出一份测试稿，导入 JSON 后核对输入仍在。页面下方的离线下载会从空白页面生成，不携带输入内容。

## 修改模板、排版或示例

需要包含相关宏包的 TeX 环境、Python 3.10+ 和 PyMuPDF。先生成 TeX，验证后刷新演示 PDF，最后再把 PDF 嵌到指南里。

```sh
node tools/build.cjs --tex-only
python tools/verify_tex.py --pdf
node tools/build.cjs
node tests/core.cjs
```

`verify_tex.py` 在临时目录编译并检查空白包、单文件版、完整例信和两类联动示例。未传 `--pdf` 时不改仓库中的 PDF。`--quick` 可以跳过两种论文。改过题名或示例内容时，请一并更新有关的结果断言。

可选的浏览器测试需要本机有 Playwright 和 Chromium。也可以把 `CHROME_PATH` 指向 Chrome，或将 `REPLYTOOLS_WORK` 设为测试文件输出目录。

```sh
node tests/browser.cjs
node tests/browser.cjs https://danyangxu-power.github.io/latex-response-letter/
```

## 发布一个版本

1. 更新 `VERSION` 和 `CHANGELOG.md`，按上面的顺序生成、测试。若修改了草稿字段，在 `readDraft` 里兼容旧版 JSON。
2. 检查 `git status --short` 和 `git diff --stat`。只提交公开模板、虚构示例、网站和维护文件。别把个人论文、评审意见、草稿 JSON 或编译中间文件放入仓库。
3. 将核对过的源码和生成结果一起推到 `main`。本站由 GitHub Pages 从 `main` 的 `/docs` 发布。[GitHub Pages 发布目录设置](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
4. 在线检查指南、两个 ZIP、示例 PDF 和独立 TeX 文件。发布 Release 时，使用形如 `v1.0.1` 的标签，将 `docs/index.html` 以 `ReplyTools.html` 为附件名上传，同时附上 `docs/downloads/` 下的 ZIP、TeX 和 PDF。README 的离线下载链接固定使用这个附件名。

## 保持简单

- 基础 ZIP 始终只有一个 TeX 入口。新功能默认关闭，避免要求初学者准备论文和文献库。
- 在 `content.js` 的 `library` 中新增一条记录就能扩展搜索和复制列表。首项是类别序号，随后依次为中英文标题、中英文说明、LaTeX 代码。
- 页面不依赖外部脚本、字体或接口。填写内容、导入草稿、源码检查都在浏览器内完成。不要将真实用户内容放入示例、外链或错误报告。
