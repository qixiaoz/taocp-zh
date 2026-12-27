<script lang="ts" setup>
import Teek from 'vitepress-theme-teek'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { onContentUpdated, useData, withBase } from 'vitepress'
import BookSearch from '../search/BookSearch.vue'
import BookGuide from './BookGuide.vue'
import PlateViewer from './PlateViewer.vue'
import MathViewer from './MathViewer.vue'
import { mountReader } from './stream'

type Entry = [number,string,string]
const Layout = Teek.Layout
const { page } = useData()
const inBook = computed(() => !page.value.isNotFound && /^volume[1-4]/.test(page.value.relativePath))
const entries = shallowRef<Entry[]>([])
const current = ref('')
const panel = ref<HTMLDialogElement>()
const guide = ref<InstanceType<typeof BookGuide>>()
const textPanel = ref<HTMLDialogElement>()
const localNav = shallowRef<HTMLElement | null>(null)
const narrow = ref(false)
const offline = ref(false)
const textSize = ref(0)
const serif = ref(false)
const loose = ref(false)
const remaining = ref(0)
const loading = ref(false)
const failed = ref(false)
const printLink = computed(() => inBook.value && import.meta.env.PROD
  ? withBase('/print/' + page.value.relativePath.replace(/\.md$/, '.html')) : '')
function readAll() {
  window.dispatchEvent(new Event('book:all'))
}
function windowSize() {
  narrow.value = window.matchMedia('(max-width: 959px)').matches
  track()
}
function reload() {
  window.location.reload()
}
function network() {
  const retry = offline.value && navigator.onLine && page.value.isNotFound
  offline.value = !navigator.onLine
  if (retry) reload()
}
let root: HTMLElement | null = null
let headings: HTMLElement[] = []
let cleanup: (() => void) | undefined
let frame = 0

function typography(delta = 0) {
  const doc = document.documentElement
  textSize.value = Math.max(-2, Math.min(6, textSize.value + delta))
  doc.style.setProperty('--book-adjust', textSize.value + 'px')
  doc.dataset.bookFace = serif.value ? 'serif' : 'sans'
  if (loose.value) doc.style.setProperty('--book-leading', '2.12')
  else doc.style.removeProperty('--book-leading')
  try {
    localStorage.setItem('taocp:font', JSON.stringify([textSize.value, serif.value, loose.value]))
  } catch {}
}

function refreshHeadings() {
  headings = Array.from(root?.querySelectorAll<HTMLElement>('h2[id],h3[id]') || [])
  track()
}
function track() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    // The last heading above the reading line. No per-equation scroll handlers.
    const items = headings
    if (!root || !items.length || !root.isConnected) return
    // The last answer may be shorter than the viewport. A link to it can
    // reach the end of the page before its heading reaches the reading line.
    if ((window.scrollY > 0 || location.hash) &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3) {
      let anchor: HTMLElement | null = null
      try { anchor = document.getElementById(decodeURIComponent(location.hash.slice(1))) } catch {}
      const heading = anchor?.matches('h2,h3') ? anchor : anchor?.closest('.book-anchor')?.nextElementSibling
      if (heading?.matches('h2[id],h3[id]') && heading.getBoundingClientRect().top > 60) {
        current.value = heading.id
      } else {
        current.value = items[items.length - 1].id
      }
      return
    }
    let left = 0, right = items.length
    while (left < right) {
      const mid = (left + right) >> 1
      const el = items[mid]
      if (el.getBoundingClientRect().top < 152) left = mid + 1
      else right = mid
    }
    current.value = items[Math.max(0, left - 1)].id
  })
}
async function mount() {
  await nextTick()
  localNav.value = document.querySelector<HTMLElement>('.VPLocalNav .container')
  const article = document.querySelector<HTMLElement>('.vp-doc .reading-text')
  if (article === root) return
  panel.value?.close()
  textPanel.value?.close()
  cleanup?.()
  root = article
  entries.value = JSON.parse(root?.dataset.outline || '[]')
  current.value = ''
  headings = []
  remaining.value = 0
  loading.value = failed.value = false
  if (!root) return
  cleanup = mountReader(root, refreshHeadings, (count, busy, error) => {
    remaining.value = count
    loading.value = busy
    failed.value = error
  })
  refreshHeadings()
}
function openGuide() {
  guide.value?.prepare()
  panel.value?.showModal()
  nextTick(() => {
    if (panel.value) panel.value.scrollTop = 0
    const selected = panel.value?.querySelector<HTMLElement>('[aria-current="location"]')
    selected?.scrollIntoView({ block: 'nearest' })
  })
}
onContentUpdated(mount)
onMounted(() => {
  windowSize()
  network()
  try {
    const [size, face, leading] = JSON.parse(localStorage.getItem('taocp:font') || '[]')
    if (Number.isInteger(size)) {
      textSize.value = size
      serif.value = !!face
      loose.value = !!leading
      typography()
    }
  } catch {}
  mount()
  window.addEventListener('scroll', track, { passive: true })
  window.addEventListener('resize', windowSize)
  window.addEventListener('offline', network)
  window.addEventListener('online', network)
  window.addEventListener('hashchange', track)
})
onBeforeUnmount(() => {
  cleanup?.()
  cancelAnimationFrame(frame)
  window.removeEventListener('scroll', track)
  window.removeEventListener('resize', windowSize)
  window.removeEventListener('offline', network)
  window.removeEventListener('online', network)
  window.removeEventListener('hashchange', track)
})
</script>

<template>
  <Layout>
    <template #teek-footer-info></template>
    <template #not-found>
      <main class="book-unavailable">
        <h1>{{ offline ? '网络已断开' : '暂时无法打开这一页' }}</h1>
        <p>{{ offline ? '网络恢复后会重新载入当前页面。' : '请检查链接，或从全书目录重新进入。' }}</p>
        <button type="button" @click="reload">重新载入</button>
        <a :href="withBase('/')">全书目录</a>
      </main>
    </template>
    <template #nav-bar-content-before><BookSearch /></template>
    <template #nav-bar-content-after>
      <Teleport v-if="inBook" :to="localNav || 'body'" :disabled="!narrow || !localNav">
        <button class="book-type-toggle" aria-haspopup="dialog" title="文字排版"
             aria-label="文字排版" @click="textPanel?.showModal()">Aa</button>
      </Teleport>
    </template>
    <template #aside-top>
      <BookGuide v-if="entries.length" :entries="entries" :current="current" />
    </template>
    <template #layout-bottom>
      <PlateViewer />
      <MathViewer />
      <Teleport v-if="localNav && entries.length" :to="localNav">
        <button class="local-guide-toggle" aria-haspopup="dialog" @click="openGuide">
          本节目录
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="m3 6 5 5 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </Teleport>
      <dialog ref="panel" class="reading-panel" aria-label="本节目录" @click.self="panel?.close()">
        <div class="panel-top">
          <strong>本节目录</strong>
          <button aria-label="关闭" @click="panel?.close()" autofocus>×</button>
        </div>
        <div class="panel-body">
          <BookGuide v-if="entries.length" ref="guide" :entries="entries" :current="current" mobile @choose="panel?.close()" />
        </div>
      </dialog>
      <dialog ref="textPanel" class="reading-panel book-type" aria-label="文字排版" @click.self="textPanel?.close()">
        <div class="panel-top">
          <strong>文字排版</strong>
          <button aria-label="关闭" @click="textPanel?.close()" autofocus>×</button>
        </div>
        <div class="panel-body">
          <p class="sample">计算机程序设计艺术<br>The Art of Computer Programming</p>
          <div class="book-row"><span>字号</span>
            <div>
              <button :disabled="textSize <= -2" aria-label="减小字号" @click="typography(-1)">A−</button>
              <button aria-label="默认字号" @click="typography(-textSize)">默认</button>
              <button :disabled="textSize >= 6" aria-label="增大字号" @click="typography(1)">A+</button>
            </div>
          </div>
          <div class="book-row"><span>字体</span>
            <div>
              <button :aria-pressed="!serif" @click="serif=false; typography()">黑体</button>
              <button :aria-pressed="serif" @click="serif=true; typography()">宋体</button>
            </div>
          </div>
          <div class="book-row"><span>行距</span>
            <div>
              <button :aria-pressed="!loose" @click="loose=false; typography()">标准</button>
              <button :aria-pressed="loose" @click="loose=true; typography()">宽松</button>
            </div>
          </div>
          <div v-if="printLink" class="book-actions">
            <button v-if="remaining" :disabled="loading" @click="readAll">
              {{ loading ? '正在载入…' : failed ? '重试载入全文' : '载入本节全文' }}
            </button>
            <a :href="printLink" target="_blank" rel="noopener">单页与打印版 ↗</a>
          </div>
        </div>
      </dialog>
    </template>
  </Layout>
</template>

<style>
.book-unavailable { padding: max(15vh,120px) 20px; text-align: center }
.book-unavailable h1 { font-size: 24px; font-weight: 600; line-height: 1.5 }
.book-unavailable p { color: var(--vp-c-text-2); margin: 1em auto }
.book-unavailable :is(button,a) { display: inline-block; margin: 0 .5em; color: var(--vp-c-brand-1) }
.book-type-toggle {
  font: 600 18px/1.35 Georgia, serif;
  color: var(--vp-c-text-2);
  flex: none;
  width: 36px;
  height: 36px;
  margin-left: 8px;
  border-radius: 6px;
}
.book-type-toggle:hover { background: var(--vp-c-bg-soft); color: var(--vp-c-brand-1) }
.local-guide-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  order: 1;
  gap: 4px;
  height: 46px;
  padding: 0 12px;
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-c-text-2);
}
.VPLocalNav .VPLocalNavOutlineDropdown { order: 3 }
@media (min-width:960px) and (max-width:1279px) {
  .Layout .VPLocalNav.empty:has(.local-guide-toggle) { display: block }
  .Layout .VPLocalNav .local-guide-toggle { padding-left: 40px }
  html:has(.local-guide-toggle) { --book-offset: calc(var(--vp-nav-height) + 66px) }
}
@media (max-width:959px) {
  .book-type-toggle { margin-left: 0; order: 2; height: 44px; width: 44px }
  .VPLocalNav .local-guide-toggle { padding-inline: 6px }
}
html:has(.reading-panel[open]) { overflow: hidden }
.reading-panel {
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  padding: 0;
  border: 1px solid var(--vp-c-divider);
  width: min(390px, calc(100vw - 28px));
  max-height: min(84dvh, 760px);
  position: fixed;
  inset: 0;
  margin: auto;
  border-radius: 14px;
  box-shadow: var(--vp-shadow-4);
  overscroll-behavior-y: contain;
}
.reading-panel::backdrop { background: rgba(8,11,23,.48) }
.reading-panel .panel-top {
  position: sticky;
  inset-block-start: 0;
  background: var(--vp-c-bg);
  border-bottom: 1px solid var(--vp-c-divider);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px 8px 20px;
  font-size: 16px;
  z-index: 1;
}
.reading-panel .panel-top button { font-size: 25px; width: 38px; height: 38px }
.reading-panel .panel-body { padding: 18px 20px 22px }
.book-type .book-row { display: flex; justify-content: space-between; align-items: center; font-size: 14px; margin-top: 16px }
.book-type .book-row > div {
  display: flex;
  width: 74%;
  border: 1px solid var(--vp-c-divider);
  border-radius: 7px;
}
.book-type .book-row button { flex: 1; line-height: 38px; border-radius: 6px }
.book-type .book-row button:disabled { opacity: .35 }
.book-type .book-row [aria-pressed="true"] { background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); font-weight: 600 }
.book-type .sample { font: var(--taocp-body-size)/var(--book-leading) var(--book-body); text-wrap: balance }
.book-actions {
  margin-top: 22px;
  padding-top: 14px;
  border-top: 1px solid var(--vp-c-divider);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-evenly;
  color: var(--vp-c-brand-1);
  gap: 8px;
  font-size: 14px;
  line-height: 2.4;
}
.book-actions button:disabled { color: var(--vp-c-text-2); cursor: progress }
.book-actions button:hover, .book-actions a:hover { text-decoration: underline; text-underline-offset: .24em }
</style>
