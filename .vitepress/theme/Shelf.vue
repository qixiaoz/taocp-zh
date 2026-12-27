<script setup>
import { withBase } from 'vitepress'

const volumes = [
  {
    id: '1', name: '基本算法', figure: 'ch01-fig05',
    chapters: [['第 1 章', '基本概念', '1'], ['第 2 章', '信息结构', '2']],
    topics: '算法、数学准备、MIX 与程序设计技术，线性表、树、多链结构与动态存储分配。'
  },
  {
    id: '2', name: '半数值算法', figure: 'fig-4-1',
    chapters: [['第 3 章', '随机数', '3'], ['第 4 章', '算术', '4']],
    topics: '均匀随机数生成与统计检验，按位记数、浮点与多精度算术、素性测试、因子分解和多项式算术。'
  },
  {
    id: '3', name: '排序与查找', figure: 'network-figure47',
    chapters: [['第 5 章', '排序', '5'], ['第 6 章', '查找', '6']],
    topics: '排列的组合性质，内部、最优与外部排序，顺序查找、键比较与数字查找，散列和辅助键检索。'
  },
  {
    id: '4a', name: '组合算法（一）', figure: '7-2-1-1-seven-node-forest',
    chapters: [['第 7 章', '组合查找', '7'], ['§7.1', '0 与 1', '7-1'], ['§7.2', '生成组合对象', '7-2']],
    topics: '布尔代数、按位运算与二元决策图，生成所有元组、排列、组合、整数分划、集合分划与树。'
  },
  {
    id: '4b', name: '组合算法（二）', figure: 'backtrack-ex-16',
    chapters: [['', '再论数学准备', 'mpr'], ['§7.2.2', '回溯程序设计', '7-2-2']],
    topics: '离散概率、鞅与尾部不等式，'
  }
]

const page = (id, file = '') => withBase('/volume' + id + '/' + file)
</script>

<template>
  <main class="shelf">
    <header class="title-page">
      <div>
        <h1>计算机程序设计艺术</h1>
        <p class="english" lang="en">The Art of Computer Programming</p>
      </div>
      <div class="byline">
        <p><span lang="en">Donald E. Knuth</span>（高德纳）著</p>
        <p>中文在线阅读版 · 卷 1 至 4B</p>
      </div>
    </header>

    <nav class="volumes" aria-label="全书目录">
      <article v-for="book in volumes" :key="book.id" class="volume">
        <h2>
          <a :href="page(book.id)" class="volume-title">
            <img :src="withBase('/figures/v' + book.id + '/' + book.figure + '.svg')"
              alt="" width="72" height="56" decoding="async">
            <span class="number">卷 {{ book.id.toUpperCase() }}</span>
            <span>{{ book.name }}</span>
          </a>
        </h2>
        <div class="contents">
          <p class="chapters">
            <a v-for="[no, title, section] in book.chapters" :key="section"
              :href="page(book.id, 'sec-' + section + '.html')">
              <span v-if="no">{{ no }}</span>{{ title }}
            </a>
          </p>
          <p class="topics">{{ book.topics }}<template v-if="book.id === '4b'"><a
            :href="page('4b', 'sec-7-2-2-1.html')">§7.2.2.1 舞蹈链</a>（XC、XCC、MCC）与 <a
            :href="page('4b', 'sec-7-2-2-2.html')">§7.2.2.2 可满足性</a>（SAT）。</template></p>
        </div>
        <div class="references">
          <a :aria-label="'卷 ' + book.id.toUpperCase() + ' 目录'" :href="page(book.id)">目录</a>
          <a :aria-label="'卷 ' + book.id.toUpperCase() + ' 索引'"
            :href="page(book.id, book.id === '4b' ? 'sec-index.html' : 'indices.html')">索引</a>
        </div>
      </article>
    </nav>

    <footer>
      <nav aria-label="阅读参考">
        <a :href="page('1', 'frontmatter.html')">卷前导读</a>
        <a :href="page('1', 'frontmatter.html#习题说明')">习题说明</a>
        <a :href="page('2', 'sec-mix-reference.html')">MIX 指令参考表</a>
        <a href="https://www-cs-faculty.stanford.edu/~knuth/taocp.html"
          target="_blank" rel="noopener noreferrer">Knuth 官方主页<span aria-hidden="true"> ↗</span></a>
      </nav>
      <p>按关键词或题号检索，习题与答案可相互跳转。</p>
    </footer>
  </main>
</template>

<style scoped>
.shelf {
  --serif: Georgia, "Times New Roman", "Songti SC", "Noto Serif CJK SC", "Source Han Serif SC", SimSun, serif;
  --accent: #8d432e;
  --rule: var(--vp-c-divider);
  max-width: 1180px;
  margin: 0 auto;
  padding: clamp(24px, 3vw, 40px) clamp(24px, 4vw, 48px) 0;
  color: var(--vp-c-text-1);
  line-height: 1.65;
}
.dark .shelf { --accent: #eba88b; }
.title-page {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 14px;
  padding-bottom: 22px;
  font-family: var(--serif);
}
h1 {
  font-size: clamp(28px, 3.1vw, 38px);
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: .045em;
}
.english {
  margin-top: 3px;
  font-size: clamp(18px, 1.9vw, 23px);
  font-style: italic;
  line-height: 1.4;
  color: var(--vp-c-text-2);
}
.byline { text-align: end; font-size: 16px; }
.byline span { font-size: 18px; }
.byline p + p {
  margin-top: 5px;
  font: 14px/1.6 var(--vp-font-family-base);
  color: var(--vp-c-text-2);
}
.volumes {
  border-top: 3px double currentColor;
  border-bottom: 1px solid currentColor;
}
.volume {
  display: grid;
  grid-template-columns: 298px minmax(0, 1fr) auto;
  gap: 18px;
  align-items: center;
  padding: 15px 0;
}
.volume + .volume { border-top: 1px solid var(--rule); }
.volume-title {
  display: grid;
  grid-template-columns: 72px 46px 1fr;
  align-items: center;
  gap: 12px;
  font: 700 21px/1.45 var(--serif);
  white-space: nowrap;
}
.volume-title img {
  display: block;
  width: 100%;
  height: 56px;
  object-fit: contain;
}
.number {
  font-weight: 400;
  font-size: 17px;
  color: var(--accent);
}
.chapters, .references, footer nav { display: flex; align-items: baseline; }
.chapters {
  flex-wrap: wrap;
  column-gap: 22px;
  font-weight: 500;
  font-size: 16px;
}
.chapters a { white-space: nowrap; }
.chapters span {
  margin-right: .5em;
  font: 15px/1 var(--serif);
  color: var(--accent);
}
.topics, footer p {
  color: var(--vp-c-text-2);
  font-size: 14px;
  text-wrap: pretty;
}
.topics { margin-top: 3px; text-wrap: balance; }
.references, footer nav, .topics a { color: var(--vp-c-brand-1); }
.references { gap: 15px; font-size: 15px; white-space: nowrap; }
.references a, footer nav a { padding-block: 5px; }
.shelf a { text-decoration: none; }
.shelf a:hover {
  color: var(--vp-c-brand-1);
  text-decoration: underline;
  text-underline-offset: .22em;
}
.shelf a:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}
footer { padding-top: 14px; }
footer nav {
  flex-wrap: wrap;
  column-gap: 25px;
  margin-bottom: 5px;
  font-size: 15px;
}

@media (max-width: 1050px) {
  .volume { grid-template-columns: 258px minmax(0, 1fr) auto; gap: 14px; }
  .volume-title { grid-template-columns: 56px 42px 1fr; gap: 9px; font-size: 19px; }
  .volume-title img { height: 49px; }
  .chapters { column-gap: 15px; font-size: 15px; }
}
@media (max-width: 850px) {
  .volume { grid-template-columns: minmax(0, 1fr) auto; gap: 3px 10px; padding-block: 11px; }
  .volume-title { grid-template-columns: 49px 44px 1fr; gap: 12px; font-size: 20px; }
  .volume-title img { width: 49px; height: 39px; }
  .references { grid-row: 1; grid-column: 2; }
  .contents { grid-column: 1/-1; margin-left: 61px; }
}
@media (max-width: 640px) {
  .shelf { padding: 16px clamp(15px, 4vw, 24px) 0; }
  .title-page { display: block; padding-bottom: 14px; }
  h1 { font-size: clamp(25px, 6.8vw, 30px); }
  .english { font-size: clamp(17px, 4.6vw, 20px); }
  .byline { text-align: start; display: flex; gap: 0 10px; flex-wrap: wrap; margin-top: 4px; }
  .byline, .byline span, .byline p + p { font-size: 13px; }
  .byline p + p { margin: 0; }
  .volume { padding-block: 9px; gap: 2px 10px; }
  .volume-title { grid-template-columns: 36px 37px 1fr; gap: 8px; font-size: 18px; }
  .volume-title img { width: 36px; height: 28px; }
  .volume:first-child img {
    filter: drop-shadow(0 0 var(--vp-c-text-1)) drop-shadow(0 0 var(--vp-c-text-1));
  }
  .number, .references { font-size: 14px; }
  .references a { padding-block: 3px; }
  .contents { margin: 0; }
  .chapters, footer nav { font-size: 14px; column-gap: 12px; line-height: 1.55; }
  .chapters span { font-size: 14px; }
  .topics, footer p { margin-top: 1px; font-size: 13px; line-height: 1.55; }
}
@media (max-width: 430px) {
  footer nav { display: grid; grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 374px) {
  .byline, .byline span, .byline p + p { font-size: 12px; }
  .volume { padding-block: 7px; }
  .volume-title { grid-template-columns: 31px 35px 1fr; gap: 6px; font-size: 16px; }
  .volume-title img { width: 31px; }
  .chapters { font-size: 13px; column-gap: 7px; }
  .chapters span { font-size: 13px; margin-right: .35em; }
  .references { gap: 10px; }
}
@media (max-width: 374px) and (max-height: 680px) {
  .shelf { padding-top: 12px; }
  .title-page { padding-bottom: 9px; }
  .volume { padding-block: 5px; }
}
</style>
