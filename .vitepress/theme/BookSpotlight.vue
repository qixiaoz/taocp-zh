<script setup lang="ts">
import { onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import { useRoute } from 'vitepress'
import { useNamespace, useStorage } from 'vitepress-theme-teek'
import { spotlightAt } from './spotlight'

const props = defineProps<{ enabled: boolean }>()
const ns = useNamespace('theme-enhance')
const mode = useStorage(ns.storageKey('spotlightStyle'), 'aside')
const route = useRoute()
const style = shallowRef<Record<string, string>>()
let point: { x: number, y: number } | undefined
let frame = 0
let resize: ResizeObserver | undefined
let cleanup: AbortController | undefined

function clear() {
  point = undefined
  style.value = undefined
  cancelAnimationFrame(frame)
  frame = 0
}

function update() {
  if (!point || frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    const box = point && props.enabled && spotlightAt(point.x, point.y)
    if (!box) {
      style.value = undefined
      return
    }
    const pad = mode.value === 'under' ? 3 : 0
    const left = mode.value === 'under' ? box.left - pad : Math.max(3, box.left - 12)
    style.value = {
      left: left + 'px', top: box.top + 'px',
      width: (box.right - left + pad) + 'px', height: (box.bottom - box.top) + 'px',
    }
  })
}

function observe() {
  resize?.disconnect()
  const doc = document.querySelector('.VPDoc main .vp-doc')
  if (doc) resize?.observe(doc)
}

onMounted(() => {
  cleanup = new AbortController()
  const opts = { signal: cleanup.signal, passive: true }
  document.addEventListener('mousemove', e => {
    point = { x: e.clientX, y: e.clientY }
    update()
  }, opts)
  document.addEventListener('scroll', update, { ...opts, capture: true })
  document.addEventListener('mouseleave', clear, opts)
  document.addEventListener('visibilitychange', clear, opts)
  document.addEventListener('focusin', update, opts)
  document.addEventListener('keydown', clear, opts)
  window.addEventListener('blur', clear, opts)
  window.addEventListener('resize', update, opts)
  resize = new ResizeObserver(update)
  observe()
})
watch(() => route.path, () => { clear(); observe() }, { flush: 'post' })
watch(mode, update)
watch(() => props.enabled, clear)
onBeforeUnmount(() => {
  cleanup?.abort()
  resize?.disconnect()
  clear()
})
</script>

<template>
  <Teleport v-if="style" to="body">
    <div aria-hidden="true" data-reader-spotlight :style="style"
         :class="[ns.join('spotlight-hover'), ns.join('spotlight-hover__' + mode)]" />
  </Teleport>
</template>

<style>
[data-reader-spotlight] {
  position: fixed;
  pointer-events: none;
  border-radius: 5px;
  z-index: 3;
}
[data-reader-spotlight].tk-spotlight-hover__aside::before { left: 0; width: 3px }
[data-reader-spotlight].tk-spotlight-hover__under { background-color: var(--vp-c-brand-soft); z-index: 3 }
@media print { [data-reader-spotlight] { display: none } }
</style>
