import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { DomUtils, parseDocument } from 'htmlparser2'
import { renderToString } from 'katex'
import { normalizeFloorPaths } from './math-svg.mjs'
import { bookRendering, partsOf } from './reading-build.mjs'
import { paperTables } from './paper-tables.mjs'
import { buildSearch } from './search/build.mjs'
import { search } from './search/engine.mjs'

function scratch(t) {
  const root = mkdtempSync(join(tmpdir(), 'taocp-test-'))
  t.after(() => {
    if (dirname(root) === tmpdir()) rmSync(root, { recursive: true, force: true })
  })
  return root
}

const body = '<p>' + '甲乙丙丁'.repeat(1900) + '</p>\n'

test('tall floor signs have complete paths without empty moveto commands', () => {
  const tex = String.raw`\left\lfloor\frac{\begin{gathered}1\\2\\3\\4\end{gathered}}{5}\right\rfloor`
  const html = normalizeFloorPaths(renderToString(tex, { displayMode: true, output: 'html' }))
  const strokes = [...html.matchAll(/<path d="([^"]+)"/g)]
  assert.equal(strokes.length, 2)
  for (const [, d] of strokes) {
    assert.doesNotMatch(d, /M\s*M/)
    assert.match(d, /^M.+z\s+M.+z$/)
  }
  assert.equal(normalizeFloorPaths(html), html)
  assert.equal(normalizeFloorPaths('<span>MM319</span>'), '<span>MM319</span>')
})

test('the factorial bounds have a fraction on each side of the first product in both rows', () => {
  const source = readFileSync(new URL('../volume1/answers/1-2-5.md', import.meta.url), 'utf8')
  const answer = source.split('id="ans-1-2-5-24"')[1].split('id="ans-1-2-5-25"')[0]
  const math = renderToString(answer.split('$$')[1], { displayMode: true, output: 'mathml' })
  const tree = parseDocument(math, { xmlMode: true })
  const rows = DomUtils.findAll(el => el.name === 'mtr', tree.children)
  // Check the mathematical grouping independently of TeX spacing and line wrapping.
  const term = el => {
    if (el.type === 'text') return el.data
    if (el.name === 'msup') return term(el.children[0]) + '^{' + term(el.children[1]) + '}'
    return el.children.map(term).join('')
  }
  const runs = rows.map(row => DomUtils.findAll(
    el => el.name === 'mfrac' || el.name === 'munderover', row.children
  ).map(el => [el.name, ...el.children.map(term)]))
  const product = ['munderover', '∏', 'k=1', 'n−1']
  assert.deepEqual(runs, [
    [['mfrac', 'n^{n}', 'n!'], product, ['mfrac', '(k+1)^{k}', 'k^{k}'], product],
    [['mfrac', 'n!', 'n^{n+1}'], product, ['mfrac', 'k^{k+1}', '(k+1)^{k+1}'], product],
  ])
})

test('paper tables retain every data cell once and repeat only the row keys', () => {
  const fields = (row, count) =>
    Array.from({ length: count }, (_, i) => `<td>${row}/${i}</td>`).join('')
  const parameters = '<td>row</td><td colspan="2">parameter</td>'
  const rows = Array.from({ length: 30 }, (_, i) => '<tr>' + parameters + fields(i, 15) + '</tr>')
  const bounds = '<tr><td colspan="13">bound</td>' + fields(30, 5) + '</tr>'
  const html = paperTables('<table class="spectral-table">' + rows.join('') + bounds + '</table>')
  assert.equal(html.match(/<table /g).length, 3)
  assert.equal(html.match(/>parameter</g).length, 90)
  assert.equal(html.match(/colspan="3">bound/g).length, 1)
  const data = [...html.matchAll(/<td>(\d+\/\d+)<\/td>/g)]
  assert.equal(data.length, 455)
  assert.equal(new Set(data.map((cell) => cell[1])).size, 455)

  const pair = '<th colspan="2">pair</th>'
  const keys = '<th>name</th><td>OK</td>'
  const header = '<tr><th rowspan="2">name</th><th rowspan="2">OK</th>' + pair.repeat(50) + '</tr>'
  const matrix = Array.from({ length: 50 }, (_, i) => '<tr>' + keys + fields(i, 100) + '</tr>')
  const circuit = paperTables('<table id="sat-stuck-faults">' + header +
    '<tr>' + '<th>0</th><th>1</th>'.repeat(50) + '</tr>' + matrix.join('') + '</table>')
  assert.equal(circuit.match(/id="sat-stuck-faults"/g).length, 1)
  assert.equal(circuit.match(/<table /g).length, 5)
  assert.equal(circuit.match(/>pair</g).length, 50)
  assert.equal(circuit.match(/<td>OK<\/td>/g).length, 250)
  assert.equal(new Set(circuit.match(/<td>\d+\/\d+<\/td>/g)).size, 5000)
})

test('short pages and development previews stay in one piece', () => {
  assert.equal(partsOf(body).slices.length, 1)
  const large = body.repeat(18)
  assert.equal(partsOf(large, false).slices[0].content, large)
  assert.ok(partsOf(large).slices.length > 1)
})

test('splitting preserves markup, Unicode, links, outline, and complete typesetting units', () => {
  const groups = [
    '<a id="ex-1"></a><h2 id="s">标题 &amp; <b>步骤</b><a class="header-anchor">#</a></h2><p>正文😀</p>',
    '<figure id="fig"><img src="f.svg"><figcaption>图题</figcaption></figure>',
    '<p class="figure-caption--before">图题</p><p><img src="g.svg"></p>',
    '<p><img src="h.svg"></p><p class="figure-caption">图题</p>',
    '<p class="book-code-label">(1)</p><pre><code>a &lt; b\nc</code></pre>',
    '<div id="eq"><span class="katex-block">x</span></div><p class="book-number">(1)</p>',
    '<table id="tab"><tbody><tr><td>' + '字'.repeat(64000) + '</td></tr></tbody></table>',
  ]
  // Vary the preceding length to exercise both sides of each size threshold.
  for (let i = 1; i <= 13; i++) {
    const prefix = body.repeat(i)
    const html = '<!-- Intro -->\n' + groups.map((g) => prefix + g).join('\n') + body
    const { slices, toc } = partsOf(html)
    assert.deepEqual(toc, [[2, 's', '标题 & 步骤']])
    assert.deepEqual(
      slices.flatMap((s) => s.ids),
      ['ex-1', 's', 'fig', 'eq', 'tab']
    )
    assert.equal(slices.map((s) => s.content).join(''), html)
    for (const group of groups) assert.ok(slices.some((s) => s.content.includes(group)))
  }
})

test('the reading view and complete chapter use identical paths and content-addressed files', (t) => {
  const root = scratch(t)
  const md = { render: (value) => value }
  const saved = process.env.TAOCP_BUILD_STAGE
  try {
    process.env.TAOCP_BUILD_STAGE = root
    bookRendering(md, root, '/shelf/')
  } finally {
    if (saved === undefined) delete process.env.TAOCP_BUILD_STAGE
    else process.env.TAOCP_BUILD_STAGE = saved
  }
  const page = 'volume4b/sec-index'
  const source =
    '<h1 id="title">卷首</h1>' +
    body.repeat(9) +
    '<p id="end"><a href="/volume1/">见卷一</a><span v-pre>结束</span></p>'
  const render = (text) => md.render(text, { realPath: 'book.md', relativePath: page + '.md' })
  const shell = render(source)
  assert.match(shell, /href="\/shelf\/print\/volume4b\/sec-index\.html"/)
  const full = readFileSync(join(root, 'full', page + '.html'), 'utf8')
  assert.match(full, /href="\/shelf\/volume1\/"/)
  assert.ok(!full.includes(' v-pre'))
  const parts = [...shell.matchAll(/([a-f0-9]{24})\.txt/g)]
  assert.ok(parts.length > 0)
  for (const [file, key] of parts) {
    const html = readFileSync(join(root, 'parts', file), 'utf8')
    assert.equal(createHash('sha256').update(html).digest('hex').slice(0, 24), key)
    assert.ok(full.includes(html))
  }
  assert.throws(() => render(source + '<script>bad()</script>'), /Not a static reading block/)
})

test('search returns the requested answer in a group and excludes math internals', async (t) => {
  const root = scratch(t)
  const folder = join(root, 'volume1', 'answers')
  mkdirSync(folder, { recursive: true })
  writeFileSync(
    join(folder, '1-2-3.html'),
    '<main><div class="vp-doc"><h1 id="a">解答</h1>' +
      '<a id="ans-1-2-3-9"></a><a id="ans-1-2-3-10"></a><h3 id="pair">答案 9, 10</h3>' +
      '<p>排列方法<span class="katex"><span>隐藏内容</span></span></p></div></main>'
  )
  await buildSearch(root, root)
  const read = (name) => JSON.parse(readFileSync(join(root, 'book-search', name + '.json'), 'utf8'))
  async function results(query, volume) {
    const output = []
    for await (const group of search(read, query, volume)) if (!group.preview) output.push(...group.hits)
    return output.map((item) => item.url)
  }
  assert.deepEqual(await results('1.2.3 答案 10'), ['/volume1/answers/1-2-3.html#ans-1-2-3-10'])
  assert.deepEqual(await results('排列方法'), ['/volume1/answers/1-2-3.html#ans-1-2-3-9'])
  assert.deepEqual(await results('排列方法', '3'), [])
  assert.deepEqual(await results('隐藏内容'), [])
})

test('named SVG panels use the view size, and only unsized plates can grow', (t) => {
  const root = scratch(t)
  const folder = join(root, 'public', 'figures')
  mkdirSync(folder, { recursive: true })
  writeFileSync(join(folder, 'pair.svg'),
    '<svg viewBox="0 0 600 200"><view id="a" viewBox="0 0 300 200"/>' +
    '<view id="b" viewBox="300,0,300,200"/><view id="whole" viewBox="0 0 600 200"/></svg>')
  const md = { render: html => html }
  bookRendering(md, root, '/')
  const render = (html) => md.render(html, { realPath: 'test.md', relativePath: 'volume3/test.md' })
  const image = (suffix = '', options = '') => `<img src="/figures/pair.svg${suffix}"${options}>`
  const html = render([
    image(), image('#a', ' width="120"'), image('#b', ' data-enlarge="whole"'),
    image('', ' height="30"'), image('', ' class="inline-diagram"'),
  ].join(''))
  const part = DomUtils.findOne(el => el.name === 'section', parseDocument(html).children)
  const source = parseDocument(JSON.parse(part.attribs['v-html']))
  const attrs = DomUtils.findAll(el => el.name === 'img', source.children).map(el => el.attribs)
  assert.deepEqual(attrs.map(a => [Number(a.width), Number(a.height)]), [
    [600, 200], [120, 80], [300, 200], [90, 30], [600, 200],
  ])
  assert.deepEqual(attrs.map(a => 'data-fluid-plate' in a), [true, false, false, false, false])
  assert.deepEqual(attrs.map(a => Number(a['data-plate-view']) || 0), [0, 1.5, 1.5, 0, 0])
  assert.equal(attrs[1].style, 'aspect-ratio:300/200')
  assert.equal(attrs[2].role, 'button')
  assert.equal(attrs[2]['data-enlarge-size'], '600')
  assert.equal(attrs[2]['data-enlarge-ratio'], '3')
  assert.throws(() => render(image('#a', ' data-enlarge="missing"')), /Missing SVG or named view/)
  assert.ok(!attrs[4].role && !attrs[4]['data-plate'])
  assert.throws(() => render(image('#missing')), /Missing SVG or named view/)
})

test('the lattice diagrams retain all nodes, with edge endpoints at their centres', () => {
  for (const [file, count] of [['fig60-kreweras', 28], ['fig62-stanley', 21]]) {
    const svg = readFileSync(new URL(`../public/figures/v4a/7-2-1-6-${file}-lattice.svg`, import.meta.url), 'utf8')
    const doc = parseDocument(svg, { xmlMode: true })
    const nodes = DomUtils.findAll(el => el.name === 'g' && el.attribs.transform, doc.children)
    const centres = new Map(nodes.map(el => [
      DomUtils.textContent(el).trim(), el.attribs.transform.match(/^translate\((.+)\)$/)[1],
    ]))
    assert.equal(centres.size, 14)
    assert.equal(new Set(centres.values()).size, 14)
    const edges = DomUtils.findAll(el => el.name === 'path', doc.children)
    assert.equal(edges.length, count)
    assert.equal(new Set(edges.map(el => el.attribs.d)).size, count)
    for (const { attribs } of edges) {
      const [a, b] = attribs['data-edge'].split(' ')
      assert.equal(attribs.d, `M${centres.get(a)}L${centres.get(b)}`)
    }
  }
})

test('the grids in 7.2.2.1 keep their outermost dots and clues', () => {
  for (const [name, size, clues] of [
    ['411more2', 5, 25], ['411more3', 5, 25], ['415sig2', 5, 25], ['416item4', 14, 98],
  ]) {
    const svg = readFileSync(new URL(`../public/figures/v4b/dlx-logic-a${name}.svg`, import.meta.url), 'utf8')
    const doc = parseDocument(svg, { xmlMode: true })
    const dots = DomUtils.findAll(el => el.name === 'circle', doc.children)
    const axis = key => [...new Set(dots.map(el => Number(el.attribs[key])))].sort((a,b) => a-b)
    const x = axis('cx'), y = axis('cy')
    assert.equal(x.length, size + 1)
    assert.equal(y.length, size + 1)
    assert.equal(dots.length, x.length * y.length)
    assert.equal(new Set(dots.map(el => el.attribs.cx + ',' + el.attribs.cy)).size, dots.length)
    const cell = (points, v) => points.findIndex((p, i) => p < v && v < points[i + 1])
    const positions = DomUtils.findAll(el => el.name === 'text', doc.children).map(el => {
      const i = cell(x, Number(el.attribs.x)), j = cell(y, Number(el.attribs.y))
      assert.ok(i >= 0 && j >= 0)
      return i + ',' + j
    })
    assert.equal(positions.length, clues)
    assert.equal(new Set(positions).size, clues)
  }
})

test('the Hebrew transcription preserves the printed repeats discussed in answer 4', () => {
  const source = readFileSync(new URL('../volume4a/sec-7-2-1-7.md', import.meta.url), 'utf8')
  const table = source.split('<ol class="hebrew-rows">')[1].split('</ol>')[0]
  const rows = [...table.matchAll(/<div lang="he" dir="rtl">(.+?)<\/div>/g)]
    .map(m => m[1].match(/[א-ת]+/g))
  assert.equal(rows.length, 10)
  assert.ok(rows.every(row => row.length === 12))
  assert.equal(rows[0][0], 'דברים')
  assert.equal(rows[9][11], 'מירבד')
  const words = rows.flat()
  assert.equal(new Set(words).size, 112)
  assert.equal(rows[3].filter(w => w === 'במדיר').length, 2)
  assert.equal(rows[7].filter(w => w === 'ירדמב').length, 2)
  assert.equal(words.filter(w => w.startsWith('בד')).length, 12)
  assert.ok(!words.some(w => w.startsWith('בר')))
})

test('illustrated equation numbers stay next to the right diagrams in volume 1', () => {
  const folder = new URL('../volume1/', import.meta.url)
  let found = 0
  for (const file of readdirSync(folder).filter(f => f.startsWith('sec-') && f.endsWith('.md'))) {
    const source = readFileSync(new URL(file, folder), 'utf8')
    const figures = source.matchAll(/!\[式（([0-9]+)）.*?\]\(\/figures\/v1\/([^)]*\.svg)\)/g)
    for (const match of figures) {
      const [, n, svg] = match
      const tag = `<span class="book-number">(${n})</span>`
      const key = file.slice(4, -3)
      const anchor = `<a id="eq-${key}-${n}"></a>`
      assert.ok(source.slice(0, match.index).trimEnd().endsWith(anchor), file + ' ' + anchor)
      assert.ok(source.slice(match.index + match[0].length).trimStart().startsWith(tag), file + ' ' + tag)
      const drawing = readFileSync(new URL('../public/figures/v1/' + svg, import.meta.url), 'utf8')
      assert.ok(!drawing.includes(`>(${n})</text>`), svg)
      found++
    }
  }
  assert.equal(found, 65)
})

test('the remaining bitmaps are named originals, with separate checks for redrawn plates', () => {
  const manifest = JSON.parse(readFileSync(new URL('figure-manifest.json', import.meta.url), 'utf8'))
  const expected = [
    'v2/p155-western-cartoon.png', 'v3/boesset-melody.png', 'v3/history-figure94-hollerith-source.png',
    'v4a/frontispiece-hommage-a-bach.png', 'v4a/7-2-1-7-fig64-llull-deus-and-virtues.png',
    'v4a/7-2-1-7-fig65-llull-concentric-diagrams.png', 'v4a/7-2-1-7-fig66-kircher-complete-bipartite.png',
    'v4b/dlx-tiles-a135photo.png', 'v4b/dlx-polyform-a279.png', 'v4b/dlx-polyform-q279.png', 'v4b/frontispiece.png',
  ].map(file => `figures/${file}`).sort()
  const kept = manifest.dispositions.flatMap(row => row.kind === 'raster' ? [row] : row.facsimile ? [row.facsimile] : [])
  assert.deepEqual(kept.map(r => r.asset).sort(), expected)
  assert.equal(new Set(kept.map(r => r.reason)).size, kept.length)
  assert.deepEqual(manifest.approved_site_images, [])
  const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
  const cards = read('volume4a/sec-7.md').match(/<table class="court-cards"[\s\S]*?<\/table>/)[0]
  const doc = parseDocument(cards)
  const rows = DomUtils.findAll(e => e.name === 'tr', doc.children)
    .map(row => DomUtils.findAll(e => e.name === 'td', row.children).map(e => DomUtils.textContent(e)))
  assert.deepEqual(rows.map(row => row.join(' ')), ['J♦ A♥ K♠ Q♣', 'Q♠ K♣ A♦ J♥', 'A♣ J♠ Q♥ K♦', 'K♥ Q♦ J♣ A♠'])
  const lines = [...rows, ...rows.map((_, i) => rows.map(r => r[i])), rows.map((r, i) => r[i]), rows.map((r, i) => r[3 - i])]
  for (const line of lines) for (const index of [0, 1]) assert.equal(new Set(line.map(s => s[index])).size, 4)
  const chart = read('public/figures/v3/chart-a-tape-activity.svg')
  const page = read('volume3/sec-5-4-6.md')
  assert.equal([...chart.matchAll(/<g id="s\d+-t[1-6]"/g)].length, 60)
  assert.equal([...chart.matchAll(/data-op="W"/g)].length, 1111)
  assert.equal([...chart.matchAll(/data-op="C"/g)].length, 10)
  for (let i = 1; i <= 10; i++) for (const half of ['a', 'b']) {
    assert.ok(chart.includes(`<view id="s${i}${half}"`))
    assert.ok(page.includes(`chart-a-tape-activity.svg#s${i}${half}"`))
  }
})

test('figure 95 keeps every vertex and weighted segment in each of its ten projections', () => {
  const cases = {
    a1: [2043, 25768], g4: [3502, 9407], b2: [260, 714], k6: [896, 17552], c5: [1980, 19360],
    m1: [1064, 4342], m2: [814, 4042], t3: [3752, 213064], s3: [5175, 96411], x3: [1652, 20345],
  }
  for (const [key, [vertices, segments]] of Object.entries(cases)) {
    const svg = readFileSync(new URL(`../public/figures/v4b/sat-fig95-${key}.svg`, import.meta.url), 'utf8')
    const nodes = new Set()
    for (const [, x, y] of svg.matchAll(/<circle id="v\d+" cx="(\d+)" cy="(\d+)"/g)) nodes.add(`${x} ${y}`)
    assert.equal(nodes.size, vertices, key)
    let count = 0
    const seen = new Set()
    for (const [, path] of svg.matchAll(/<path d="([^"]+)"/g)) {
      for (const chain of path.split('M').slice(1)) {
        const points = chain.match(/\d+ \d+/g)
        assert.ok(points.length >= 2)
        for (const point of points) assert.ok(nodes.has(point), `${key} ${point}`)
        for (let i = 1; i < points.length; i++) {
          const a = points[i - 1], b = points[i]
          assert.notEqual(a, b)
          seen.add(a < b ? `${a}/${b}` : `${b}/${a}`)
          count++
        }
      }
    }
    assert.equal(count, segments, key)
    assert.equal(seen.size, segments, key)
  }
})
