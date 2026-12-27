const STOPWORDS = new Set([
  '的', '了', '是', '在', '和', '与', '为', '之', '以', '而', '于', '及', '则', '或',
  '也', '都', '就', '将', '把', '从', '对', '由', '被', '其', '它', '这', '那', '个',
  '一', '不', '有', '中', '上', '下', '当', '若', '设', '令', '使', '得', '到', '可',
  '能', '要', '会', '只', '但', '并', '且', '又', '再', '已', '很', '更', '最', '所',
  '如', '等', '即', '各', '每', '某', '该', '此', '我', '们', '我们', '可以', '如果',
  '那么', '因此', '其中', '对于', '一个', '一种', '这个', '那个', '它们', '这些',
  'the', 'of', 'and', 'to', 'in', 'is', 'for', 'that', 'with', 'as', 'be', 'on', 'by',
  'at', 'an', 'or', 'it', 'are', 'from', 'this', 'we',
])

const segmenter =
  typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('zh-Hans', { granularity: 'word' })
    : null

export function tokenizeZh(text: string): string[] {
  const normalized = text.normalize('NFKC').toLowerCase()
  const raw = segmenter
    ? Array.from(segmenter.segment(normalized))
        .filter((part) => part.isWordLike)
        .map((part) => part.segment)
    : (normalized.match(/\p{Script=Han}|[\p{L}\p{N}_]+/gu) ?? [])

  const out: string[] = []
  for (const w of raw) {
    if (STOPWORDS.has(w)) continue
    if (/^[a-z0-9_]$/.test(w)) continue
    if (/^\d{1,2}$/.test(w)) continue
    out.push(w)
  }
  return out
}
