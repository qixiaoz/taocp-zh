# 计算机程序设计艺术 · TAOCP 中文阅读版

Donald E. Knuth（高德纳）著，卷 1 至卷 4B。使用 VitePress、Teek 和 KaTeX 排版。

[打开全书目录](https://epower233.github.io/taocp-zh/) · [卷 1 · §1.3.3](https://epower233.github.io/taocp-zh/volume1/sec-1-3-3.html) · [卷 4B · 习题 400](https://epower233.github.io/taocp-zh/volume4b/sec-7-2-2-2.html#ex-7-2-2-2-400)

| 分册 | 内容 |
| --- | --- |
| [卷 1　基本算法](https://epower233.github.io/taocp-zh/volume1/) | 基本概念、信息结构 |
| [卷 2　半数值算法](https://epower233.github.io/taocp-zh/volume2/) | 随机数、算术 |
| [卷 3　排序与查找](https://epower233.github.io/taocp-zh/volume3/) | 排序、查找 |
| [卷 4A　组合算法（一）](https://epower233.github.io/taocp-zh/volume4a/) | 布尔基础、按位技巧、二元决策图与组合生成 |
| [卷 4B　组合算法（二）](https://epower233.github.io/taocp-zh/volume4b/) | 再论数学准备、回溯程序设计、舞蹈链与可满足性 |

## 阅读与查找

- 点 **Aa** 调整字号、黑体或宋体、行距。浏览器会记住偏好。手机上可在顶部工具栏打开 **本节目录**。
- 按 **Ctrl + K** 或 **⌘ + K** 搜索。可以输入词语、节号或 §1.2.3 答案 10。习题和答案可以互相跳转，长节还可以在目录里输入题号。
- 点独立公式放大、查看或复制 LaTeX。点插图可缩放和平移，按 **Esc** 回到原处。
- 窄屏上的宽表会按列组或步骤重新排列。用 **查看原表** 查看所有列。较大的矩阵、图示或程序仍可在局部左右滚动。
- 长章按阅读进度加载。需要在整节内查找时，可从 **Aa** 选择 **载入本节全文**。**单页与打印版** 包含整节内容，无需 JavaScript。

## 本地预览

使用 Node.js 22 或更新版本，在仓库根目录运行以下命令。

```sh
npm ci
npm test
npm run build
npm run preview
```

开发时可用 `npm run dev` 实时预览。开发服务器直接呈现整章，搜索使用最近一次构建的索引。改过正文后请重新构建，再检查搜索、长章加载和打印版。

构建默认从网站根目录提供内容。部署到子目录时，将 `PAGES_BASE_PATH` 设为包含首尾斜线的路径，如 `/taocp-zh/`。可用 `BOOK_BUILD_WORKERS` 调整同时生成的页面数。

## 排版与校验

正文保存在 `volume1` 至 `volume4b`。能用文字、表格、代码和数学记号表达的内容优先保留原生结构。矩阵、二行排列、行列式需要按含义分别排版。插图放在 `public/figures` 下，图文对应关系见 `.vitepress/figure-manifest.json`。

分式按版面留出的高度处理。正文里的短商如 `n/3` 可以保留斜线，让相邻行的基线间距一致。独占一行的答案，以及连乘、积分等已有高度的公式，优先使用横分数线。分子或分母过长时先在加减号或完整因子之间折行，保留括号、上下限和式号。可对照[卷 1 §1.2.5 答案 24](https://epower233.github.io/taocp-zh/volume1/answers/1-2-5.html#ans-1-2-5-24)和[卷 1 §1.3.3](https://epower233.github.io/taocp-zh/volume1/sec-1-3-3.html)复查分式和正文的相对字号。

以下命令适用于默认根路径构建。用子目录构建时，校验命令中的 `--base` 应与 `PAGES_BASE_PATH` 一致。

```sh
python -m pip install lxml
python .vitepress/verify-dist.py .vitepress/dist --base / --figure-manifest .vitepress/figure-manifest.json
```

校验程序会重组延迟加载的正文，检查锚点、站内引用、搜索结果目标、插图资源及转换为原生表格的内容。修改排版后还应在手机与桌面宽度下复查有代表性的公式、插图、表格和分问，特别留意上下标、换行、图注和原书数据。
