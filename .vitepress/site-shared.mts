import { fileURLToPath } from 'node:url'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { DefaultTheme, UserConfig } from 'vitepress'
import footnote from 'markdown-it-footnote'
import { katex } from '@mdit/plugin-katex'
import htmlTableInline from './html-table-inline.mts'
import readableTables from './readable-tables.mts'
import alertTitleInline from './alert-title-inline.mts'
import headingLinks from './heading-links.mts'
import figureLayout from './figure-layout.mts'
import mathReader from './math-reader.mts'
import { normalizeFloorPaths } from './math-svg.mjs'
import { alignedMath } from './aligned-math.mts'
import bookProse from './book-prose.mts'
import { bookRendering } from './reading-build.mjs'
import settings from './book-settings.json'

const base = process.env.PAGES_BASE_PATH || '/'
const root = fileURLToPath(new URL('..', import.meta.url))

const mixalGrammar = {
  name: 'mixal',
  scopeName: 'source.mixal',
  aliases: ['mmix', 'mmixal'],
  patterns: [
    { match: '^\\*.*$', name: 'comment.line.asterisk.mixal' },
    {
      match: '^([A-Za-z0-9_@$:]{1,12})?(\\s+)(EQU|ORIG|CON|ALF|END|IS|GREG|LOC|BYTE|WYDE|TETRA|OCTA|PREFIX)\\b(.*)$',
      captures: {
        1: { name: 'entity.name.function.label.mixal' },
        3: { name: 'keyword.control.directive.mixal' },
        4: { name: 'meta.directive.args.mixal' },
      },
    },
    {
      match: '^([A-Za-z0-9_@$:]{1,12})?(\\s+)([A-Z0-9]{2,8})\\b(\\s+[^\\s]+)?(\\s+.*)?$',
      captures: {
        1: { name: 'entity.name.function.label.mixal' },
        3: { name: 'keyword.mnemonic.mixal' },
        4: { name: 'variable.parameter.operand.mixal' },
        5: { name: 'comment.line.trailing.mixal' },
      },
    },
  ],
}

export const common: UserConfig = {
  base,
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: base + 'figures/v4a/7-2-1-1-seven-node-forest.svg' }]],
  lang: 'zh-CN',
  srcExclude: ['README.md'],
  router: { prefetchLinks: false },
  outDir: process.env.BOOK_OUT_DIR,
  title: settings.title,
  description: '《计算机程序设计艺术》（卷 1 基本算法、卷 2 半数值算法、卷 3 排序与查找、卷 4A 组合算法（一）、卷 4B 组合算法（二））在线阅读版',
  markdown: {
    math: false,
    lineNumbers: true,
    languages: [mixalGrammar as any],
    languageAlias: {
      fortran: 'fortran-fixed-form',
    },
    config(md) {
      const macros = {
        '\\lcm': '\\operatorname{lcm}',
        '\\textasciicircum': '\\text{\\^{}}',
      }
      md.use(katex, {
        output: 'html',
        throwOnError: true,
        logger: () => 'ignore',
        transformer: mathReader,
        macros,
      })
      for (const name of ['math_inline', 'math_block']) {
        const renderMath = md.renderer.rules[name]
        if (!renderMath) continue
        md.renderer.rules[name] = (tokens, idx, opts, env, renderer) => {
          const raw = md.utils.escapeHtml(tokens[idx].content.trim())
          const original = renderMath(tokens, idx, opts, env, renderer)
          const html = name === 'math_block' ? alignedMath(tokens[idx].content.trim(), original, macros) : original
          return normalizeFloorPaths(html).replace(/^<([a-z]+) v-pre/i, (_, tag) => '<' + tag + ' v-pre data-tex="' + raw + '"')
        }
      }
      md.use(footnote)
      md.use(htmlTableInline)
      md.use(readableTables)
      md.use(alertTitleInline)
      md.use(figureLayout)
      md.use(bookProse)
      if (settings.readerTitleLinks) md.use(headingLinks, root)

      bookRendering(md, root, base)
      const origCodeInline = md.renderer.rules.code_inline
      md.renderer.rules.code_inline = (tokens, idx, options, env, self) => {
        const content = tokens[idx].content
        if (content.includes('{{') || content.includes('}}')) {
          tokens[idx].attrSet('v-pre', '')
        }
        if (/ {2}/.test(content)) {
          const existing = tokens[idx].attrGet('style')
          tokens[idx].attrSet('style', existing ? `${existing};white-space:pre-wrap` : 'white-space:pre-wrap')
          tokens[idx].attrSet('v-pre', '')
        }
        return origCodeInline
          ? origCodeInline(tokens, idx, options, env, self)
          : self.renderToken(tokens, idx, options)
      }
    },
  },
  postRender({ teleports }) {
    if (teleports?.['#tk-popover-container']) {
      teleports.body = (teleports.body ?? '') + '<div id="tk-popover-container" data-allow-mismatch="children"></div>'
    }
  },
  vite: {
    // Keep Teek's controls, saved preferences and coarse-pointer handling.
    // Its hover component assumes every direct child is a paragraph. The
    // reader puts a whole chapter (and lazy placeholders) in one child.
    optimizeDeps: { exclude: ['vitepress-theme-teek'] },
    plugins: [{
      name: 'book-spotlight',
      enforce: 'pre',
      resolveId(id, importer) {
        if (id === './components/spotlight-hover.vue2.mjs' &&
            importer?.split(/[?#]/, 1)[0].replaceAll('\\', '/').endsWith('/theme-enhance/src/spotlight.vue2.mjs')) {
          return resolve(root, '.vitepress/theme/BookSpotlight.vue')
        }
      },
    }, {
      // Local previews reuse the last search index while editing Markdown.
      name: 'book-search-preview',
      apply: 'serve',
      configureServer(server) {
        const prefix = base + 'book-search/'
        const directory = resolve(root, process.env.BOOK_OUT_DIR || '.vitepress/dist', 'book-search')
        server.middlewares.use(async (req, res, next) => {
          const url = req.url?.split('?', 1)[0]
          if (!url?.startsWith(prefix)) return next()
          const file = url.slice(prefix.length)
          if (!/^(?:index|(?:text|keys)\/\d+)\.json$/.test(file)) return next()
          try {
            const data = await readFile(resolve(directory, file))
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.setHeader('Cache-Control', 'no-store')
            res.end(data)
          } catch {
            res.statusCode = 404
            res.end('Build the search index with npm run build first.')
          }
        })
      },
    }],
    ssr: { noExternal: ['vitepress-theme-teek'] },
    build: { assetsInlineLimit: 0, rollupOptions: { treeshake: false } },
    resolve: { alias: [{ find: /^vitepress\/theme$/, replacement: 'vitepress/theme-without-fonts' }] },
  },
  themeConfig: {
    teekHome: false,
    articleAnalyze: { enabled: false, showInfo: false, showCreateDate: false, imageViewer: { enabled: false } },
    articleUpdate: { enabled: false },
    breadcrumb: { enabled: false },
    backTop: { enabled: false },
    image: { enabled: false },
    themeEnhance: { enabled: true, themeColor: { disabledInMobile: true } },
    codeBlock: { enabled: true, collapseHeight: 700 },
    anchorScroll: false,
    i18nRouting: false,
    socialLinks: settings.github ? [{ icon: 'github', link: settings.github }] : [],

  },
}

export function readingTheme(sidebar: DefaultTheme.Sidebar, zh: boolean) {
  return {
    sidebar,
    outline: false as const,
    docFooter: zh ? { prev: '上一页', next: '下一页' } : { prev: 'Previous page', next: 'Next page' },
    ...(zh
      ? {
          sidebarMenuLabel: '目录',
          returnToTopLabel: '返回顶部',
          darkModeSwitchLabel: '主题',
          lightModeSwitchTitle: '切换到浅色模式',
          darkModeSwitchTitle: '切换到暗色模式',
        }
      : {}),
  }
}
