import { defineConfig } from 'vitepress'
import sidebar from './book-sidebar.json'
import settings from './book-settings.json'
import { common, readingTheme } from './site-shared.mts'

export default defineConfig({
  ...common,
  lang: settings.lang,
  themeConfig: {
    ...common.themeConfig,
    nav: [
      { text: '卷 1<span class="volume-detail"> · 基本算法</span>', link: '/volume1/', activeMatch: '^/volume1/' },
      { text: '卷 2<span class="volume-detail"> · 半数值</span>', link: '/volume2/', activeMatch: '^/volume2/' },
      { text: '卷 3<span class="volume-detail"> · 排序查找</span>', link: '/volume3/', activeMatch: '^/volume3/' },
      { text: '卷 4A<span class="volume-detail"> · 组合（一）</span>', link: '/volume4a/', activeMatch: '^/volume4a/' },
      { text: '卷 4B<span class="volume-detail"> · 组合（二）</span>', link: '/volume4b/', activeMatch: '^/volume4b/' },
    ],
    ...readingTheme(sidebar, true),
  },
})
