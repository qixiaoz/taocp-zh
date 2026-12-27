"""Verify built VitePress dist/ HTML pages, internal links, fragments, images, and SVG hygiene."""
from __future__ import annotations

import argparse
import base64
import hashlib
import json
import re
import sys
from collections import Counter, defaultdict
from functools import lru_cache
from html import unescape
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
from typing import NamedTuple
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

RASTER_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".tif", ".tiff", ".avif"}
RASTER_DATA = re.compile(r"data:image/(?:png|jpe?g|webp|gif|bmp|tiff?|avif)(?:[;,])", re.I)
VECTOR_CONTENT = {"circle", "ellipse", "line", "path", "polygon", "polyline", "rect", "text", "use"}
VECTOR_DEFINITIONS = {"defs", "clipPath", "mask", "pattern", "symbol", "marker"}
HEADING = re.compile(r"h([1-6])$")
BOOK_PAGE = re.compile(r"volume(?:[123]|4[ab])/.+\.html$")
PART_FILE = re.compile(r"[0-9a-f]{24}\.txt$")
SECTION = re.compile(r"<!--.*?-->|</?section\b[^>]*>", re.DOTALL | re.I)


def check(ok, reason: str) -> None:
    if not ok:
        raise ValueError(reason)


class _Tags(HTMLParser):
    """Read attributes with normal HTML entity decoding, including escaped JSON."""
    def __init__(self, text: str):
        super().__init__()
        self.tags = []
        self.feed(text)
        self.close()

    def handle_starttag(self, tag, attrs):
        self.tags.append(dict(attrs))


def part_ids(text: str) -> list[str]:
    # Use the existing figure-validator dependency when available. A bare Python
    # invocation without a figure manifest still supports both site layouts.
    try:
        from lxml import html
    except ImportError:
        return [a["id"] for a in _Tags(text).tags if a.get("id")]
    root = html.fragment_fromstring(text.encode("utf-8"), create_parent="div",
                                    parser=html.HTMLParser(encoding="utf-8", huge_tree=True))
    return [value for value in root.xpath(".//*[@id]/@id") if value]


def restore_html(file: Path, dist=None, used: set[str] | None = None, loader_links=None) -> str:
    """Recover the original contiguous article without re-serializing its HTML."""
    source = file.read_bytes().decode("utf-8")
    if not any(marker in source for marker in ("book-part", "data-piece=", "book-pending")):
        return source
    # Section nesting is significant: a chapter's footnotes are a section too.
    stack, parts = [], []
    for tag in SECTION.finditer(source):
        token = tag[0]
        if token.startswith("<!--"):
            continue
        if token.startswith("</"):
            check(stack, "Stray closing section in reading page.")
            start, attrs = stack.pop()
            if attrs is not None:
                parts.append((start, tag, attrs))
            continue
        attrs = _Tags(token).tags[0]
        classes = (attrs.get("class") or "").split()
        if "book-part" in classes or "book-pending" in classes or "data-book-part" in attrs or "data-piece" in attrs:
            check("book-part" in classes, "Reading section without book-part.")
            check(not any(a is not None for _, a in stack), "Nested book-part sections.")
        else:
            attrs = None
        stack.append((tag, attrs))
    check(not stack, "Unclosed reading section.")
    check(parts, "Missing book-part sections.")
    check(len(re.findall(r"\sdata-book-part\s*=", source)) == len(parts) - 1,
          "Reading part manifest count does not match section count.")
    if dist is None:
        volume = next((p for p in file.parents if re.fullmatch(r"volume(?:[123]|4[ab])", p.name)), None)
        dist = volume.parent if volume else file.parent
    result = [source[:parts[0][0].start()]]
    last = parts[0][0].start()
    seen_ids = set()
    for i, (start, end, attrs) in enumerate(parts):
        check(not source[last:start.start()].strip(), f"Unexpected HTML between reading sections before piece {i}.")
        check(attrs.get("data-piece") == str(i), f"Expected reading piece {i} in sequence.")
        pending = "book-pending" in attrs["class"].split()
        if i == 0:
            check(not pending and "data-book-part" not in attrs, "Piece 0 must be inline.")
            payload = source[start.end():end.start()]
            seen_ids.update(part_ids(payload) if len(parts) > 1 else ())
        else:
            check(pending and attrs.get("data-book-part"), f"Missing manifest for reading piece {i}.")
            # The fallback link is part of the shell. Keep checking its target
            # without counting the loader's caption as searchable book text.
            if loader_links is not None:
                for a in _Tags(source[start.end():end.start()]).tags:
                    if a.get("href"):
                        loader_links.append(("a", a["href"]))
            spec = json.loads(attrs["data-book-part"])
            check(isinstance(spec, list) and len(spec) == 3, f"Invalid manifest for reading piece {i}.")
            position, name, ids = spec
            check(type(position) is int and position == i, f"Incorrect manifest position at reading piece {i}.")
            check(isinstance(name, str) and PART_FILE.fullmatch(name), f"Invalid reading filename at piece {i}.")
            check(isinstance(ids, list) and all(isinstance(v, str) and v for v in ids) and len(set(ids)) == len(ids),
                  f"Expected ordered, unique IDs at reading piece {i}.")
            data = (dist / "reading" / name).read_bytes()
            check(hashlib.sha256(data).hexdigest()[:24] + ".txt" == name, f"Reading part checksum mismatch: {name}.")
            payload = data.decode("utf-8")
            check(part_ids(payload) == ids, f"Reading part ID list mismatch: {name} (piece {i}).")
            check(seen_ids.isdisjoint(ids), f"Repeated ID across reading pieces at {name}.")
            seen_ids.update(ids)
            if used is not None:
                used.add(name)
        check(payload.strip(), f"Empty reading piece {i}.")
        result.append(payload)
        last = end.end()
    result.append(source[last:])
    return "".join(result)


class Passage(NamedTuple):
    anchor: str
    title: str
    body: str
    heading: bool
    aliases: tuple[str, ...]


# Mirror the text contract in search/build.mjs, using the actual static article.
# No Markdown, search shards or browser-generated text enter this extraction.
SEARCH_TOKEN = re.compile(r"<!--.*?-->|<(/?)([\w:-]+)\b[^>]*>|[^<]+", re.S | re.ASCII)
SEARCH_HIDDEN = re.compile(
    r' class="[^"]*\b(?:katex|header-anchor|ignore-header|footnote-ref|footnote-backref|line-numbers-wrapper)\b',
    re.ASCII,
)
SEARCH_BREAKS = {"p", "div", "li", "dt", "dd", "br", "td", "th", "tr", "pre", "blockquote", "figure", "hr"}
LANDMARK = re.compile(r"^(?:p|idx|alg|thm|theorem|fig|prog|tab|table|lemma|lem|cor|item|ex|ans)-")
EXERCISE = re.compile(r"^(?:习题|答案)\s*[0-9]")
ENTITY = re.compile(r"&(amp|lt|gt|quot|apos|nbsp|#x[\da-f]+|#\d+);", re.I | re.ASCII)


def search_passages(source: str) -> list[Passage]:
    start = re.search(r"<main\b[^>]*>", source)
    end = source.find("</main>", start.end()) if start else -1
    check(start and end >= 0 and "vp-doc" in source[start.start():end], "Missing searchable <main> article.")
    rows = []
    title = anchor = head_id = skip = ""
    body, head_text, pending = [], [], []
    aliases = ()
    heading = False
    depth = 0

    def attribute(tag, name):
        m = re.search(' ' + name + '="([^"]*)"', tag)
        return m[1] if m else ""

    def plain(parts):
        text = ENTITY.sub(lambda m: unescape(m[0]), "".join(parts)).replace("\u200b", "").replace("\ufe0e", "")
        return re.sub(r"[\s\ufeff]+", " ", text).strip()

    def flush():
        nonlocal heading
        if not title:
            return
        text = plain(body)
        if heading or text:
            # JS slice counts UTF-16 code units. Adjacent pieces overlap by 96.
            data = text.encode("utf-16-le")
            while len(data) > 6400:
                rows.append(Passage(anchor, title, data[:6400].decode("utf-16-le", "surrogatepass"), heading, aliases))
                heading = False
                data = data[6208:]
            rows.append(Passage(anchor, title, data.decode("utf-16-le", "surrogatepass"), heading, aliases))
        body.clear()
        heading = False

    for token in SEARCH_TOKEN.finditer(source, start.start(), end):
        slash, name = token.groups()
        if skip:
            if name == skip:
                depth += -1 if slash else 1
                if depth == 0:
                    skip = ""
            continue
        if not name:
            if not token[0].startswith("<"):
                (head_text if head_id else body).append(token[0])
            continue
        if not slash and (name in {"svg", "button", "script", "style"} or
                          (name in {"span", "a", "div", "sup"} and SEARCH_HIDDEN.search(token[0]))):
            skip, depth = name, 1
            if not head_id and name == "span":
                body.append("…" if "katex" in token[0] else " ")
            continue
        if HEADING.fullmatch(name):
            if not slash:
                flush()
                head_id = unescape(attribute(token[0], "id"))
                head_text.clear()
            elif head_id:
                title = plain(head_text)
                aliases = tuple(pending) if EXERCISE.match(title) else ()
                pending.clear()
                anchor = aliases[0] if aliases else head_id
                heading, head_id = True, ""
            continue
        if head_id:
            continue
        if name == "a" and not slash:
            identifier = unescape(attribute(token[0], "id"))
            if identifier.startswith(("ex-", "ans-")):
                flush()
                pending.append(identifier)
            elif LANDMARK.match(identifier) and title and not EXERCISE.match(title) and "".join(body).strip():
                flush()
                anchor, aliases = identifier, ()
        if name == "img":
            body.extend((" ", attribute(token[0], "alt"), " "))
        if name in SEARCH_BREAKS:
            body.append(" ")
    flush()
    check(rows and rows[0].heading, "No searchable heading.")
    return rows


def number_posting(key: str, documents: list[int]) -> tuple[int, str]:
    """Bucket and delta-coded posting for an exact 习题#n / 答案#n lookup."""
    h = 0x811C9DC5
    for char in key:
        h = ((h ^ ord(char)) * 0x01000193) & 0xFFFFFFFF
    data = bytearray()
    last = 0
    for doc in documents:
        value = (doc - last) * 4 + 3
        last = doc
        while value >= 128:
            data.append((value & 127) | 128)
            value >>= 7
        data.append(value)
    return (h ^ (h >> 16)) & 1023, base64.b64encode(data).decode("ascii")


def verify_search_index(dist: Path, pages, expected_count: int | None = None) -> None:
    directory = dist / "book-search"
    meta = json.loads((directory / "index.json").read_bytes())
    check(isinstance(meta, dict), "Expected a search manifest object.")
    routes = {"/" + re.sub(r"(^|/)index\.html$", r"\1", name): page
              for name, page in pages.items() if BOOK_PAGE.fullmatch(name)}
    if expected_count is None:
        root = Path(__file__).resolve().parent.parent
        expected_count = sum(1 for f in root.glob("volume*/**/*.md")
                             if BOOK_PAGE.fullmatch(f.relative_to(root).with_suffix(".html").as_posix()))
        if not expected_count:
            expected_count = len(routes)
    entries, headings, blocks = meta["pages"], meta["headings"], meta["blocks"]
    check(isinstance(entries, list) and len(entries) == len(routes) == expected_count,
          f"Expected exactly {expected_count} volume pages in search.")
    check(isinstance(headings, list) and isinstance(blocks, list) and blocks, "Missing search headings or text blocks.")
    docs, actual_headings, numbers = [], [], defaultdict(list)
    grouped = 0
    for page_info in entries:
        check(isinstance(page_info, list) and len(page_info) == 3, "Invalid search page entry.")
        first, url, title = page_info
        check(type(first) is int and first == len(docs), f"Wrong first document for search page {url}.")
        check(isinstance(url, str) and url in routes, f"Duplicate or missing search page {url}.")
        page = routes.pop(url)
        check(page.passages and page.passages[0].title == title, f"Incorrect page title for {url}.")
        for row in page.passages:
            pos = len(docs)
            for target in row.aliases or (row.anchor,):
                check(page.ids[target] == 1, f"Missing or ambiguous search target {url}#{target}.")
            if row.heading:
                if EXERCISE.match(row.title):
                    labels = re.findall(r"[0-9]+", row.title)
                    if len(row.aliases) > 1 or re.fullmatch(r"(习题|答案)\s*\d+(?:\s*[,、，]\s*\d+)+", row.title):
                        check([a.rsplit("-", 1)[-1] for a in row.aliases] == labels,
                              f"Grouped exercise numbers disagree with targets at {url}#{row.anchor}.")
                        grouped += 1
                    for n in set(labels):
                        numbers[row.title[:2] + "#" + n].append(pos)
                else:
                    actual_headings.append([pos, row.title, row.anchor])
            docs.append((url, row))
    check(not routes, "Missing pages from search.")
    check(headings == actual_headings and all(type(item[0]) is int for item in headings),
          "Search heading positions, titles or anchors differ from the rendered pages.")
    digest = hashlib.sha256()

    def shards(subdir, count):
        folder = directory / subdir
        expected = {str(i) + ".json" for i in range(count)}
        check({p.name for p in folder.glob("*.json")} == expected, f"Missing or extra book-search/{subdir} shards.")
        for i in range(count):
            raw = (folder / f"{i}.json").read_bytes()
            digest.update(raw)
            yield i, json.loads(raw)

    pos = 0
    for i, items in shards("text", len(blocks)):
        check(type(blocks[i]) is int and blocks[i] == pos, f"Noncontiguous search text block {i}, expected {pos}.")
        check(isinstance(items, list) and items, f"Empty search text block {i}.")
        for record in items:
            check(pos < len(docs), f"Extra documents in search text block {i}.")
            url, row = docs[pos]
            expected = [row.anchor, row.title, row.body]
            if len(row.aliases) > 1:
                expected.append(list(row.aliases))
            if record != expected:
                raise ValueError(f"Search text, anchor or group differs in block {i}, document {pos}, {url}#{row.anchor}.")
            pos += 1
    check(pos == len(docs), f"Search text ends at {pos}, expected {len(docs)} documents.")
    postings = defaultdict(dict)
    for key, ids in numbers.items():
        bucket, value = number_posting(key, ids)
        postings[bucket][key] = value
    for i, bucket in shards("keys", 1024):
        check(isinstance(bucket, dict), f"Invalid search key bucket {i}.")
        found = {k: v for k, v in bucket.items() if k.startswith(("习题#", "答案#"))}
        check(found == postings[i], f"Exercise or answer number lookup differs in search bucket {i}.")
    digest.update(json.dumps(entries, ensure_ascii=False, separators=(",", ":")).encode("utf-8"))
    check(meta["version"] == digest.hexdigest()[:12], "Stale search version or modified search data.")
    print(f"Verified search: {len(entries)} pages, {pos} passages, {len(blocks)} blocks, {grouped} grouped headings.")


def dist_candidates(route: str) -> tuple[str, ...]:
    rel = route.lstrip("/")
    if not rel or rel.endswith("/"):
        return (rel + "index.html",)
    return (rel, rel + ".html", rel + "/index.html")


class Page(HTMLParser):
    def __init__(self, file: Path, dist=None, *, search=False) -> None:
        super().__init__()
        self.ids: Counter[str] = Counter()
        self.urls: list[tuple[str, str]] = []
        self.svg_images: list[str] = []
        self.reading_files: set[str] = set()
        source = restore_html(file, dist, self.reading_files, self.urls)
        self.feed(source)
        self.close()
        self.passages = search_passages(source) if search else []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = dict(attrs)
        if identifier := attr_map.get("id"):
            self.ids[identifier] += 1
        if tag == "image":
            self.svg_images.append(attr_map.get("href") or attr_map.get("xlink:href") or "<image>")
        for key in ("href", "src"):
            val = attr_map.get(key)
            if val:
                self.urls.append((tag, val))


def required_text(record: dict, key: str) -> str:
    value = record.get(key)
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"Missing or empty {key!r}.")
    return value


def records_by_id(rows: list[dict]) -> dict[str, dict]:
    if not isinstance(rows, list):
        raise ValueError("Source figures and dispositions must be lists.")
    records = {}
    for row in rows:
        key = required_text(row, "id")
        if key in records:
            raise ValueError(f"Duplicate figure ID {key!r}.")
        records[key] = row
    return records


def local_asset(record: dict) -> str:
    asset = required_text(record, "asset")
    path = PurePosixPath(asset)
    if path.is_absolute() or path.as_posix() != asset or ".." in path.parts or any(c in asset for c in "\\:#?"):
        raise ValueError(f"Use a dist-relative asset path, received {asset!r}.")
    return asset


def has_vector_content(svg) -> bool:
    # Definition-only drawings require a visible <use> or other drawable node.
    for node in svg:
        if not isinstance(node.tag, str):
            continue
        tag = node.tag.rsplit("}", 1)[-1]
        if tag in VECTOR_DEFINITIONS:
            continue
        if tag in VECTOR_CONTENT or has_vector_content(node):
            return True
    return False


@lru_cache(maxsize=2)
def _article_id_map(article) -> dict[str, list]:
    mapping: dict[str, list] = {}
    for el in article.iter():
        eid = el.get("id")
        if eid:
            mapping.setdefault(eid, []).append(el)
    return mapping


def figure_nodes(article, fragment: str):
    targets = _article_id_map(article).get(fragment, [])
    if len(targets) != 1:
        raise ValueError("Expected one target ID in the rendered article.")
    target = targets[0]
    heading = HEADING.fullmatch(target.tag)
    yield from target.iter()
    if heading:
        for sibling in target.itersiblings():
            sibling_heading = HEADING.fullmatch(sibling.tag) if isinstance(sibling.tag, str) else None
            if sibling_heading and sibling_heading[1] <= heading[1]:
                break
            yield from sibling.iter()


def verify_native_record(nodes, kind: str, record: dict) -> None:
    """Require the right semantic element, and match migrated content exactly."""
    def candidate(node):
        if kind == "native-table":
            return node.tag == "table" and node.xpath(".//tr[th or td]")
        if kind == "native-code":
            return node.tag == "code" and node.getparent().tag == "pre"
        if kind == "native-pre":
            return node.tag == "pre"
        if kind == "native-math":
            return "katex-display" in node.get("class", "").split()
        return False

    digests = set()
    for node in nodes:
        if candidate(node):
            compact = "".join(node.text_content().split())
            if compact:
                digests.add(hashlib.sha256(compact.encode("utf-8")).hexdigest())
    if not digests:
        raise ValueError(f"Missing nonempty {kind} element at the target.")
    if required_text(record, "text_sha256") not in digests:
        raise ValueError(f"Rendered content does not match the reviewed {kind} text.")


def verify_figure_manifest(manifest_path, dist, base, pages, rasters, svg_with_bitmap, issues) -> set[str]:
    """Validate declared source coverage and the actual representation near each target."""
    try:
        from lxml import html
    except ImportError as error:
        raise ValueError("Install lxml to verify a figure manifest.") from error

    manifest = json.loads(manifest_path.read_text(encoding="utf-8-sig"))
    policy = manifest.get("policy")
    if manifest.get("version") != 1 or policy not in {"svg-only", "explicit-raster"}:
        raise ValueError("Expected a version 1 figure manifest with policy svg-only or explicit-raster.")
    required_text(manifest, "source_inventory_evidence")
    source = records_by_id(manifest["source_figures"])
    dispositions = records_by_id(manifest["dispositions"])
    if not source or not dispositions:
        raise ValueError("Figure manifest source_figures and dispositions must not be empty (0/0 bypass disallowed).")
    allowed_rasters = set()
    raster_paths = set(rasters)
    bitmap_svgs = set(svg_with_bitmap)

    @lru_cache(maxsize=2)
    def primary_article(page):
        doc = html.fromstring(restore_html(dist / page, dist).encode("utf-8"),
                              parser=html.HTMLParser(encoding="utf-8", huge_tree=True))
        articles = doc.xpath('//*[contains(concat(" ", normalize-space(@class), " "), " vp-doc ")]')
        if not articles:
            raise ValueError("Missing .vp-doc article.")
        return articles[0]

    for item in manifest.get("approved_site_images", []):
        asset = local_asset(item)
        required_text(item, "reason")
        if policy != "explicit-raster" or asset not in raster_paths:
            issues[("invalid-approved-raster", "-", asset)] += 1
        else:
            allowed_rasters.add(asset)

    for key in sorted(source.keys() - dispositions.keys()):
        issues[("missing-figure-disposition", "-", key)] += 1
    for key in sorted(dispositions.keys() - source.keys()):
        issues[("unknown-figure-id", "-", key)] += 1
    valid = 0
    for key in sorted(source.keys() & dispositions.keys(), key=lambda k: (str(dispositions[k].get("route")), k)):
        src = source[key]
        row = dispositions[key]
        route = row.get("route", "-")
        try:
            required_text(src, "document")
            required_text(src, "label")
            if type(src.get("page")) is not int or src["page"] < 1:
                raise ValueError("Source figure needs a one-based physical PDF page.")
            required_text(row, "evidence")
            route = required_text(row, "route")
            if not route.startswith("/") or route.startswith("//") or any(c in route for c in "\\:#?"):
                raise ValueError("Use a project-relative route beginning with / without the deployment base.")
            page = next((name for name in dist_candidates(unquote(route)) if name in pages), None)
            if page is None:
                raise ValueError("Route does not exist in the build.")
            fragment = required_text(row, "fragment")
            nodes = list(figure_nodes(primary_article(page), fragment))
            kind = row.get("kind")
            if kind in {"native-table", "native-code", "native-math", "native-pre"}:
                verify_native_record(nodes, kind, row)
            elif kind in {"svg", "raster"}:
                asset = local_asset(row)
                target_url = base + asset
                sources = {
                    unquote(urlsplit(urljoin(base + page, node.get("src"))).path)
                    for node in nodes if node.tag == "img" and node.get("src")
                    and not (urlsplit(node.get("src")).scheme or urlsplit(node.get("src")).netloc)
                }
                if target_url not in sources or not (dist / asset).is_file():
                    raise ValueError(f"Declared asset {asset!r} is missing or not displayed at the target.")
                # A historical plate can supply both a native reading and a facsimile.
                # Validate these in the same section as the primary illustration.
                for table in row.get("transcriptions", []):
                    verify_native_record(nodes, "native-table", table)
                if "facsimile" in row:
                    original = local_asset(row["facsimile"])
                    required_text(row["facsimile"], "reason")
                    if kind != "svg" or policy != "explicit-raster" or original not in raster_paths:
                        raise ValueError("Expected an explicitly declared facsimile alongside the SVG.")
                    if base + original not in sources:
                        raise ValueError("Missing original alongside the redrawn figure.")
                    allowed_rasters.add(original)
                if kind == "svg":
                    if PurePosixPath(asset).suffix.lower() != ".svg" or asset in bitmap_svgs:
                        raise ValueError("Expected a bitmap-free SVG asset.")
                    svg = ElementTree.parse(dist / asset).getroot()
                    if svg.tag.rsplit("}", 1)[-1] != "svg" or not has_vector_content(svg):
                        raise ValueError("SVG file has no drawing structure.")
                else:
                    required_text(row, "reason")
                    if policy != "explicit-raster" or asset not in raster_paths:
                        raise ValueError("Raster requires explicit-raster policy and this exact built image path.")
                    allowed_rasters.add(asset)
            elif kind == "inline-svg":
                if not any(node.tag == "svg" and not node.xpath("ancestor::mjx-container | .//image")
                           and has_vector_content(node) for node in nodes):
                    raise ValueError("Missing bitmap-free inline SVG drawing at the target.")
            else:
                raise ValueError("Expected native-table, native-code, native-math, native-pre, svg, inline-svg or raster.")
        except (ValueError, OSError, ElementTree.ParseError) as error:
            issues[("invalid-figure-disposition", str(route), f"{key}: {error}")] += 1
        else:
            valid += 1
    print(f"Verified figure dispositions: {valid}/{len(source)} (policy: {policy})")
    return allowed_rasters


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dist", type=Path, help="Path to .vitepress/dist")
    parser.add_argument("--base", default="/", help="Configured base path, e.g. '/' or '/my-book/'")
    parser.add_argument("--report", type=Path, help="Optional TSV report output path")
    parser.add_argument("--allow-raster", action="store_true", help="Legacy projects where unrestricted raster was approved")
    parser.add_argument("--figure-manifest", type=Path, help="Verify source-figure coverage and exact rendered representations")
    parser.add_argument(
        "--bilingual-map",
        type=Path,
        default=None,
        help="Optional .vitepress/bilingual-map.json path to verify every paired ZH/EN route exists in dist/",
    )
    args = parser.parse_args()
    if args.figure_manifest and args.allow_raster:
        parser.error("A figure manifest requires per-asset raster policy and cannot use --allow-raster.")

    dist = args.dist.resolve()
    base = args.base
    if not base.startswith("/"):
        base = "/" + base
    if not base.endswith("/"):
        base += "/"

    if not dist.is_dir():
        print(f"ERROR: dist directory not found: {dist}")
        return 1

    if not (dist / "index.html").is_file():
        print("ERROR: index.html missing in dist")
        return 1

    issues: Counter[tuple[str, str, str]] = Counter()
    totals: Counter[str] = Counter()
    has_search = (dist / "book-search/index.json").is_file()
    pages = {}
    for file in sorted(dist.rglob("*.html")):
        name = file.relative_to(dist).as_posix()
        try:
            pages[name] = Page(file, dist, search=has_search and bool(BOOK_PAGE.fullmatch(name)))
        except (ValueError, OSError, IndexError, TypeError) as error:
            issues[("invalid-reading-page", name, str(error)[:400])] += 1
    used = {filename for page in pages.values() for filename in page.reading_files}
    for part in sorted((dist / "reading").glob("*.txt")):
        if part.name not in used:
            issues[("orphan-reading-part", "-", part.name)] += 1
    if used:
        print(f"Verified reading files: {len(used)}.")
        if not has_search:
            issues[("missing-book-search", "book-search/index.json", "-")] += 1
    if has_search:
        try:
            verify_search_index(dist, pages)
        except (ValueError, OSError, KeyError, TypeError, IndexError) as error:
            issues[("invalid-book-search", "book-search/index.json", str(error)[:400])] += 1

    for name, page in pages.items():
        if args.figure_manifest:
            for image in page.svg_images:
                issues[("image-in-inline-svg", name, image[:220])] += 1
        for tag, url in page.urls:
            u = urlsplit(url)
            if args.figure_manifest and tag == "img" and (u.scheme or u.netloc):
                issues[("non-local-image", name, url[:220])] += 1
            if tag == "a" and u.netloc and "qixiaoz.github.io" in u.netloc.lower():
                issues[("hardcoded-upstream-url", name, url[:220])] += 1
            if u.scheme or u.netloc:
                continue
            if tag == "a" and u.path and not u.path.endswith("/") and "." not in PurePosixPath(u.path).name:
                # Extensionless relative link (e.g. ./sec-7-1-1#p-78) 404s on static hosts without cleanUrls
                issues[("extensionless-html-link", name, url[:220])] += 1
            resolved = urlsplit(urljoin(base + name, url))
            route = unquote(resolved.path)
            if not route.startswith(base):
                issues[("outside-base", name, url)] += 1
                continue
            rel = route.removeprefix(base)
            path = next((r for r in dist_candidates(rel) if (dist / r).is_file()), None)
            if path is None:
                issues[("missing-file", name, url)] += 1
            elif path in pages and resolved.fragment:
                matches = pages[path].ids[unquote(resolved.fragment)]
                if matches == 0:
                    issues[("missing-fragment", name, url)] += 1
                elif matches > 1:
                    issues[("ambiguous-fragment", name, url)] += 1
            totals["image" if tag == "img" else "other"] += 1

    # SVG hygiene: check embedded <image> bitmaps and dark-mode prefers-color-scheme
    svg_files = sorted(dist.rglob("*.svg"))
    svg_with_bitmap = []
    svg_no_dark = []
    for svg in svg_files:
        text = svg.read_text(encoding="utf-8", errors="ignore")
        if re.search(r"<(?:\w+:)?image\b", text, re.I) or RASTER_DATA.search(text):
            svg_with_bitmap.append(svg.relative_to(dist).as_posix())
        if "prefers-color-scheme" not in text:
            svg_no_dark.append(svg.relative_to(dist).as_posix())

    rasters = [
        f.relative_to(dist).as_posix()
        for f in sorted(dist.rglob("*"))
        if f.is_file() and f.suffix.lower() in RASTER_EXTS
    ]

    print(f"HTML pages: {len(pages)}, SVG files: {len(svg_files)}, Raster files: {len(rasters)}, Checked refs: {dict(totals)}")
    print(f"SVG with embedded <image>: {len(svg_with_bitmap)}, SVG without prefers-color-scheme: {len(svg_no_dark)}")
    if svg_with_bitmap:
        print("  Embedded bitmap SVGs (first 5):", svg_with_bitmap[:5])
    if svg_no_dark:
        print("  No dark-mode SVGs (first 5):", svg_no_dark[:5])
    if rasters and not args.allow_raster:
        print("  Raster files in dist (first 5):", rasters[:5])

    if args.figure_manifest:
        try:
            allowed = verify_figure_manifest(args.figure_manifest, dist, base, pages, rasters, svg_with_bitmap, issues)
        except (ValueError, OSError, KeyError, TypeError, AttributeError) as error:
            parser.exit(2, f"ERROR: Invalid figure manifest: {error}\n")
        for path in sorted(set(rasters) - allowed):
            issues[("unapproved-raster", "-", path)] += 1
        for path in svg_with_bitmap:
            issues[("bitmap-in-svg", "-", path)] += 1

    if args.bilingual_map:
        if not args.bilingual_map.is_file():
            issues[("missing-bilingual-map", "-", str(args.bilingual_map))] += 1
        else:
            bmap = json.loads(args.bilingual_map.read_text(encoding="utf-8-sig"))
            paired_routes = set()
            for key in ("zhToEn", "enToZh", "zh_to_en", "en_to_zh"):
                for source, target in bmap.get(key, {}).items():
                    paired_routes.update((source, target))
            for pair in bmap.get("pairs", []):
                paired_routes.update((pair.get("zh_route"), pair.get("en_route")))
            paired_routes.discard(None)
            if not paired_routes:
                issues[("empty-bilingual-map", "-", str(args.bilingual_map))] += 1
            for route in sorted(paired_routes):
                candidates = dist_candidates(route) + dist_candidates(unquote(route))
                if not any(candidate in pages for candidate in candidates):
                    issues[("missing-bilingual-route", "-", route)] += 1
            print(f"Checked bilingual routes: {len(paired_routes)}")

    by_kind = Counter(kind for kind, _, _ in issues)
    print("Link/Fragment/Asset issues:", dict(by_kind))
    for kind in sorted(by_kind):
        samples = [(name, url) for k, name, url in issues if k == kind][:5]
        print(f"  {kind}: {samples}")

    if args.report:
        args.report.parent.mkdir(parents=True, exist_ok=True)
        lines = ["类别\tHTML 页面\t链接\t次数\n"] + [
            f"{kind}\t{name}\t{url}\t{count}\n" for (kind, name, url), count in sorted(issues.items())
        ]
        args.report.write_text("".join(lines), encoding="utf-8-sig")

    has_error = bool(issues or (not (args.figure_manifest or args.allow_raster) and (svg_with_bitmap or rasters)))
    return 1 if has_error else 0


if __name__ == "__main__":
    sys.exit(main())
