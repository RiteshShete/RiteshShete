// Generates every SVG in ../assets. Text is converted to outlines, so the files render the same everywhere
// (GitHub's image proxy cannot load web fonts). Run: npm install && npm run build
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import opentype from 'opentype.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.join(here, '..', 'assets')
fs.mkdirSync(OUT, { recursive: true })

// ---------- tokens ----------
const C = {
  bg0: '#070B18',
  bg1: '#0B1020',
  surface: '#111830',
  surface2: '#18213F',
  line: '#26325E',
  text: '#EEF1F8',
  muted: '#9AA5C4',
  teal: '#2EE6C9',
  violet: '#A98BFF',
}

// ---------- fonts (OFL, from @fontsource devDependencies) ----------
const load = (pkg, file) => opentype.loadSync(path.join(here, 'node_modules', '@fontsource', pkg, 'files', file))
const HG = {
  400: load('hanken-grotesk', 'hanken-grotesk-latin-400-normal.woff'),
  500: load('hanken-grotesk', 'hanken-grotesk-latin-500-normal.woff'),
  600: load('hanken-grotesk', 'hanken-grotesk-latin-600-normal.woff'),
  700: load('hanken-grotesk', 'hanken-grotesk-latin-700-normal.woff'),
}
const MONO = load('jetbrains-mono', 'jetbrains-mono-latin-500-normal.woff')

// ---------- text helpers ----------
function assertGlyphs(font, s) {
  for (const ch of s) if (ch !== ' ' && font.charToGlyphIndex(ch) === 0) throw new Error(`Missing glyph "${ch}" in "${s}"`)
}
const width = (font, s, size, ls = 0) => font.getAdvanceWidth(s, size, { letterSpacing: ls })
function T(font, s, x, y, size, o = {}) {
  assertGlyphs(font, s)
  const ls = o.ls ?? 0
  const w = width(font, s, size, ls)
  const x0 = o.anchor === 'middle' ? x - w / 2 : o.anchor === 'end' ? x - w : x
  const d = font.getPath(s, x0, y, size, { letterSpacing: ls }).toPathData(1)
  const fill = o.fill ?? C.text
  return `<path d="${d}" fill="${fill}"${o.opacity ? ` fill-opacity="${o.opacity}"` : ''}/>`
}
function wrap(font, s, size, max, ls = 0) {
  const lines = []
  let line = ''
  for (const word of s.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (width(font, next, size, ls) > max && line) {
      lines.push(line)
      line = word
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}
// A paragraph: returns { svg, h }.
function P(font, s, x, y, size, max, lh, o = {}) {
  const lines = wrap(font, s, size, max, o.ls ?? 0)
  return { svg: lines.map((l, i) => T(font, l, x, y + i * lh, size, o)).join(''), h: lines.length * lh }
}
const label = (s, x, y, o = {}) => T(MONO, s, x, y, o.size ?? 13, { ls: 0.12, fill: o.fill ?? C.teal, anchor: o.anchor })

// the owner's artwork, embedded as a data URI so the SVG is self-contained on GitHub
const art = (f) => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(here, 'art', f)).toString('base64')

// ---------- svg shell ----------
function svg(w, h, title, body, defs = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}">
<title>${title}</title>
<defs>${defs}</defs>
${body}
</svg>
`
}
const write = (name, content) => {
  fs.writeFileSync(path.join(OUT, name), content)
  console.log(`${name.padEnd(28)} ${(Buffer.byteLength(content) / 1024).toFixed(1)} kB`)
}
const gradTealViolet = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.teal}"/><stop offset="1" stop-color="${C.violet}"/></linearGradient>`
const glow = (id, color, op) => `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${op}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`

// =====================================================================
// 1. BANNER  (headline + artwork only; reading text lives in the README so it stays legible on phones)
// =====================================================================
function banner() {
  const W = 1600
  const H = 500
  const l1 = 'I design products.'
  const l2 = 'Then I build them.'
  const maxW = 920
  const size = Math.min(100, (maxW / Math.max(width(HG[700], l1, 100, -0.02), width(HG[700], l2, 100, -0.02))) * 100)
  const left = 96
  const base = 232
  // hero.jpg is the owner's own artwork (scripts/art). A left scrim keeps the headline readable over it.
  const body = '<image width="' + W + '" height="' + H + '" preserveAspectRatio="xMidYMid slice" xlink:href="' + art('hero.jpg') + '"/>' +
    '<rect width="' + W + '" height="' + H + '" fill="url(#bnScrim)"/>' +
    '<rect x="' + left + '" y="72" width="60" height="60" rx="16" fill="none" stroke="' + C.teal + '" stroke-width="2.5"/>' +
    T(HG[700], 'RS', left + 30, 112, 28, { anchor: 'middle', ls: -0.02 }) +
    label('PRODUCT DESIGNER', left + 84, 110, { size: 22, fill: C.muted }) +
    T(HG[700], l1, left, base + 64, size, { ls: -0.02 }) +
    T(HG[700], l2, left, base + 64 + size * 1.02, size, { ls: -0.02, fill: C.teal })
  const defs = '<linearGradient id="bnScrim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + C.bg0 + '" stop-opacity=".9"/><stop offset=".45" stop-color="' + C.bg0 + '" stop-opacity=".6"/><stop offset=".72" stop-color="' + C.bg0 + '" stop-opacity="0"/></linearGradient>'
  write('banner.svg', svg(W, H, 'Ritesh Shete. Product designer. I design products, then I build them.', body, defs))
}

// =====================================================================
// 2. SECTION HEADERS  (900 px base: text stays readable when GitHub scales the image down)
// =====================================================================
function sectionHeader(n, total, title, file, aria) {
  const W = 900
  const H = 64
  const body = '<rect x="1" y="1" width="' + (W - 2) + '" height="' + (H - 2) + '" rx="16" fill="' + C.surface + '" stroke="' + C.line + '"/>' +
    '<rect x="24" y="19" width="5" height="26" rx="2.5" fill="url(#sh)"/>' +
    label(String(n).padStart(2, '0'), 46, 40, { size: 17 }) +
    T(HG[700], title, 94, 43, 28, { ls: 0.06 }) +
    label(String(n).padStart(2, '0') + ' / ' + String(total).padStart(2, '0'), W - 26, 39, { size: 15, fill: C.muted, anchor: 'end' })
  write(file, svg(W, H, aria, body, '<linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.teal + '"/><stop offset="1" stop-color="' + C.violet + '"/></linearGradient>'))
}

// =====================================================================
// 6. CLOSING
// =====================================================================
function closing() {
  const W = 900
  const H = 220
  const body = '<clipPath id="clClip"><rect x="1" y="1" width="' + (W - 2) + '" height="' + (H - 2) + '" rx="28"/></clipPath>' +
    '<g clip-path="url(#clClip)"><image width="' + W + '" height="' + H + '" preserveAspectRatio="xMidYMid slice" xlink:href="' + art('closing.jpg') + '"/>' +
    '<rect width="' + W + '" height="' + H + '" fill="url(#clScrim)"/></g>' +
    '<rect x="1" y="1" width="' + (W - 2) + '" height="' + (H - 2) + '" rx="28" fill="none" stroke="' + C.line + '"/>' +
    label('LET US TALK', 48, 62, { size: 17 }) +
    T(HG[700], 'A product that has to work', 48, 124, 46, { ls: -0.025 }) +
    T(HG[700], 'for real people?', 48, 176, 46, { ls: -0.025, fill: C.teal })
  const defs = '<linearGradient id="clScrim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + C.bg0 + '" stop-opacity=".9"/><stop offset=".55" stop-color="' + C.bg0 + '" stop-opacity=".5"/><stop offset="1" stop-color="' + C.bg0 + '" stop-opacity="0"/></linearGradient>'
  write('closing.svg', svg(W, H, 'A product that has to work for real people? Let us talk.', body, defs))
}

// ---------- run ----------
banner()
const SECTIONS = [
  ['ABOUT', 'section-about.svg', 'About'],
  ['WHAT I WORK ON', 'section-work-on.svg', 'What I work on'],
  ['TOOLKIT', 'section-toolkit.svg', 'Toolkit'],
  ['HOW I WORK', 'section-approach.svg', 'How I work'],
]
SECTIONS.forEach(([t, f, a], i) => sectionHeader(i + 1, SECTIONS.length, t, f, a))
closing()
