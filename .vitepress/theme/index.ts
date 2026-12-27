import Teek from 'vitepress-theme-teek'
import 'vitepress-theme-teek/theme-chalk/index.css'
import 'katex/dist/katex.min.css'
import './custom.css'
import './plates.css'
import './math-reader.css'
import './aligned-math.css'
import './tables.css'
import './facsimiles.css'
import './printouts.css'
import './sequences.css'
import './notation.css'
import './catalogue.css'
import './stream.css'
import ReaderLayout from './ReaderLayout.vue'

export default {
  extends: Teek,
  Layout: ReaderLayout,
  enhanceApp() {
    if (typeof window === 'undefined') return
    const { pathname, search, hash } = window.location
    // VitePress uses the article pathname to produce the SSR class name.
    const path = pathname.replace(/%2b/gi, '+')
    if (path !== pathname) window.history.replaceState(window.history.state, '', path + search + hash)
  },
}
