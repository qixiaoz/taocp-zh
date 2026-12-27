import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { keys, shard, words } from './terms.mjs'

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
const decode = s => s.replace(/&(amp|lt|gt|quot|apos|nbsp|#x[\da-f]+|#\d+);/gi, (_, name) =>
  entities[name] ?? String.fromCodePoint(parseInt(name.slice(name[1] === 'x' ? 2 : 1), name[1] === 'x' ? 16 : 10)))
const plain = s => decode(s).replace(/[\u200b\ufe0e]/g, '').replace(/\s+/g, ' ').trim()
const attr = (tag, name) => tag.match(new RegExp(' ' + name + '="([^"]*)"'))?.[1] ?? ''
const breaks = /^(?:p|div|li|dt|dd|br|td|th|tr|pre|blockquote|figure|hr)$/
const hidden = / class="[^"]*\b(?:katex|header-anchor|ignore-header|footnote-ref|footnote-backref|line-numbers-wrapper)\b/
const landmarks = /^(?:p|idx|alg|thm|theorem|fig|prog|tab|table|lemma|lem|cor|item|ex|ans)-/
const exercise = /^(习题|答案)\s*\d/

// Consume only VitePress's rendered document, before any deferred page splitting.
// Skip entire KaTeX/SVG subtrees (including nested spans), keeping ordinary code,
// tables and image descriptions. IDs are taken from the HTML, never slugified again.
function passages(html, file) {
  const main = html.match(/<main\b[^>]*>/)?.index
  const end = html.indexOf('</main>', main)
  if (main == null || end < 0 || !html.slice(main, end).includes('vp-doc')) {
    throw new Error('Search needs the full rendered <main> in ' + file)
  }
  const rows = []
  let anchor = '', title = '', body = '', heading = false, headId = '', headText = ''
  let skip = '', depth = 0, aliases = [], pending = []
  function flush() {
    if (!title) return
    let text = plain(body)
    if (heading || text) {
      // Bound JSON blocks even for long reference tables with few anchors.
      while (text.length > 3200) {
        rows.push({ anchor, title, text: text.slice(0, 3200), heading, aliases })
        heading = false
        text = text.slice(3104)
      }
      rows.push({ anchor, title, text, heading, aliases })
    }
    body = ''
    heading = false
  }
  for (const [token, slash, name] of html.slice(main, end).matchAll(/<!--[\s\S]*?-->|<(\/?)([\w:-]+)\b[^>]*>|[^<]+/g)) {
    if (skip) {
      if (name === skip && (depth += slash ? -1 : 1) === 0) skip = ''
      continue
    }
    if (!name) {
      if (token[0] === '<') continue
      if (headId) headText += token
      else body += token
      continue
    }
    if (!slash && (/^(?:svg|button|script|style)$/.test(name) ||
      (/^(?:span|a|div|sup)$/.test(name) && hidden.test(token)))) {
      skip = name
      depth = 1
      if (!headId && name === 'span') body += token.includes('katex') ? '…' : ' '
      continue
    }
    if (/^h[1-6]$/.test(name)) {
      if (!slash) {
        flush()
        headId = decode(attr(token, 'id'))
        headText = ''
      } else if (headId) {
        title = plain(headText)
        aliases = exercise.test(title) ? pending : []
        pending = []
        anchor = aliases[0] || headId
        heading = true
        headId = ''
      }
      continue
    }
    if (headId) continue
    if (name === 'a' && !slash) {
      const id = decode(attr(token, 'id'))
      if (!landmarks.test(id)) continue
      // The printed page may change inside an exercise. Keep its dedicated anchor.
      if (/^(?:ex|ans)-/.test(id)) {
        flush()
        pending.push(id)
      } else if (title && !exercise.test(title) && body.trim()) {
        flush()
        anchor = id
        aliases = []
      }
    }
    if (name === 'img') body += ' ' + attr(token, 'alt') + ' '
    if (breaks.test(name)) body += ' '
  }
  flush()
  if (!rows.length || !rows[0].heading) throw new Error('No searchable heading in ' + file)
  return rows
}

// Store sorted document ID deltas as varints, with two low bits of term frequency.
// Plain JSON shards work on static hosts without any custom MIME/encoding setup.
function addDocument(postings, row, id) {
  const counts = new Map()
  const text = row.heading ? row.title + ' ' + row.text : row.text
  for (const word of words(text)) {
    for (const key of keys(word, true)) {
      if (key.length <= 80) counts.set(key, Math.min(3, (counts.get(key) ?? -1) + 1))
    }
  }
  if (row.heading && exercise.test(row.title)) {
    for (const n of row.title.match(/\d+/g)) counts.set(row.title.slice(0, 2) + '#' + n, 3)
  }
  for (const [key, freq] of counts) {
    let list = postings.get(key)
    if (!list) postings.set(key, list = { last: 0, bytes: [] })
    let n = (id - list.last) * 4 + freq
    list.last = id
    while (n >= 128) {
      list.bytes.push((n & 127) | 128)
      n >>>= 7
    }
    list.bytes.push(n)
  }
}

export async function buildSearch(root, dist, { outputDir = join(dist, 'book-search') } = {}) {
  const input = resolve(root, dist)
  const out = resolve(root, outputDir)
  mkdirSync(join(out, 'text'), { recursive: true })
  mkdirSync(join(out, 'keys'), { recursive: true })
  const hash = createHash('sha256')
  const pages = [], headings = [], blocks = [], postings = new Map()
  let docs = 0, block = [], bytes = 0
  function save(file, data) {
    hash.update(data)
    writeFileSync(join(out, file + '.json'), data)
  }
  function flushBlock() {
    if (!block.length) return
    save('text/' + blocks.length, '[' + block.join(',') + ']')
    blocks.push(docs - block.length)
    block = []
    bytes = 0
  }
  for (const volume of readdirSync(input).filter(name => /^volume(?:[123]|4[ab])$/.test(name)).sort()) {
    const files = readdirSync(join(input, volume), { recursive: true })
      .filter(name => name.endsWith('.html')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    for (const file of files) {
      const url = '/' + volume + '/' + file.replaceAll('\\', '/').replace(/(^|\/)index\.html$/, '$1')
      const rows = passages(readFileSync(join(input, volume, file), 'utf8'), file)
      pages.push([docs, url, rows[0].title])
      for (const row of rows) {
        if (row.heading && !exercise.test(row.title)) headings.push([docs, row.title, row.anchor])
        addDocument(postings, row, docs)
        const record = [row.anchor, row.title, row.text]
        if (row.aliases.length > 1) record.push(row.aliases)
        const data = JSON.stringify(record)
        if (bytes + Buffer.byteLength(data) > 12288) flushBlock()
        block.push(data)
        bytes += Buffer.byteLength(data) + 1
        docs++
      }
    }
  }
  if (!pages.length) throw new Error('No volume HTML found for search in ' + input)
  flushBlock()
  const buckets = Array.from({ length: 1024 }, () => Object.create(null))
  for (const [key, { bytes }] of postings) buckets[shard(key)][key] = Buffer.from(bytes).toString('base64')
  buckets.forEach((bucket, i) => save('keys/' + i, JSON.stringify(bucket)))
  const version = hash.update(JSON.stringify(pages)).digest('hex').slice(0, 12)
  const manifest = { version, pages, headings, blocks }
  writeFileSync(join(out, 'index.json'), JSON.stringify(manifest))
  console.log('Search:', pages.length, 'pages,', docs, 'passages,', blocks.length, 'text blocks.')
}
