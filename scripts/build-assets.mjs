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
  const gridLines = []
  for (let x = 0; x <= W; x += 80) gridLines.push('<path d="M' + x + ' 0V' + H + '" stroke="' + C.line + '" stroke-opacity=".35"/>')
  for (let y = 0; y <= H; y += 80) gridLines.push('<path d="M0 ' + y + 'H' + W + '" stroke="' + C.line + '" stroke-opacity=".35"/>')

  const l1 = 'I design products.'
  const l2 = 'Then I build them.'
  const maxW = 920
  const size = Math.min(100, (maxW / Math.max(width(HG[700], l1, 100, -0.02), width(HG[700], l2, 100, -0.02))) * 100)
  const left = 96
  const base = 232

  const cell = 132
  const gap = 14
  const ax = 1086
  const ay = (H - (cell * 3 + gap * 2)) / 2
  const at = (c, r) => [ax + c * (cell + gap), ay + r * (cell + gap)]
  const art = []
  const box = (c, r, inner) => {
    const [x, y] = at(c, r)
    art.push('<g transform="translate(' + x + ' ' + y + ')"><rect width="' + cell + '" height="' + cell + '" rx="14" fill="' + C.surface + '" fill-opacity=".72" stroke="' + C.line + '"/>' + inner + '</g>')
  }
  const s_ = cell
  box(0, 0, '<path d="M0 ' + s_ + 'A' + s_ + ' ' + s_ + ' 0 0 1 ' + s_ + ' 0V' + s_ + 'Z" fill="' + C.teal + '"/>')
  box(1, 0, '<circle cx="' + s_ / 2 + '" cy="' + s_ / 2 + '" r="40" fill="none" stroke="' + C.text + '" stroke-width="2.5"/><circle cx="' + s_ / 2 + '" cy="' + s_ / 2 + '" r="14" fill="' + C.teal + '"/>')
  box(2, 0, '<rect x="28" y="28" width="76" height="76" rx="22" fill="' + C.violet + '"/>')
  box(0, 1, '<rect x="24" y="24" width="84" height="84" rx="12" fill="none" stroke="' + C.teal + '" stroke-width="2" stroke-dasharray="7 7"/><path d="M66 24V108M24 66H108" stroke="' + C.teal + '" stroke-opacity=".55"/><circle cx="66" cy="66" r="4" fill="' + C.teal + '"/>')
  box(1, 1, '<rect x="24" y="24" width="84" height="84" rx="22" fill="url(#bnG)"/><circle cx="66" cy="66" r="15" fill="' + C.bg1 + '"/><circle cx="66" cy="66" r="6" fill="' + C.text + '"/>')
  box(2, 1, '<path d="M18 ' + (s_ / 2 + 22) + 'A48 48 0 0 1 114 ' + (s_ / 2 + 22) + 'Z" fill="none" stroke="' + C.text + '" stroke-width="2.5"/><path d="M34 ' + (s_ / 2 + 22) + 'A32 32 0 0 1 98 ' + (s_ / 2 + 22) + '" fill="none" stroke="' + C.violet + '" stroke-width="2.5"/>')
  const dots = []
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) dots.push('<circle cx="' + (26 + i * 20) + '" cy="' + (26 + j * 20) + '" r="' + ((i + j) % 3 === 0 ? 4.5 : 2.5) + '" fill="' + ((i + j) % 3 === 0 ? C.teal : C.muted) + '" fill-opacity="' + ((i + j) % 3 === 0 ? 1 : 0.55) + '"/>')
  box(0, 2, dots.join(''))
  box(1, 2, '<path d="M' + s_ + ' ' + s_ + 'A' + s_ + ' ' + s_ + ' 0 0 1 0 0V' + s_ + 'Z" fill="' + C.violet + '" fill-opacity=".9"/>')
  box(2, 2, '<rect x="24" y="24" width="84" height="84" rx="10" fill="' + C.text + '"/><circle cx="66" cy="66" r="24" fill="' + C.teal + '"/>')
  const [wx, wy] = at(0, 1)
  const arrow = '<path d="M' + (wx + cell + 1) + ' ' + (wy + cell / 2) + 'h' + (gap - 2) + '" stroke="' + C.teal + '" stroke-width="2.5" stroke-linecap="round"/>'

  const body = '<rect width="' + W + '" height="' + H + '" fill="url(#bnBg)"/><rect width="' + W + '" height="' + H + '" fill="url(#bnGlowA)"/><rect width="' + W + '" height="' + H + '" fill="url(#bnGlowB)"/>' +
    gridLines.join('') +
    '<rect x="' + left + '" y="72" width="60" height="60" rx="16" fill="none" stroke="' + C.teal + '" stroke-width="2.5"/>' +
    T(HG[700], 'RS', left + 30, 112, 28, { anchor: 'middle', ls: -0.02 }) +
    label('PRODUCT DESIGNER', left + 84, 110, { size: 22, fill: C.muted }) +
    T(HG[700], l1, left, base + 64, size, { ls: -0.02 }) +
    T(HG[700], l2, left, base + 64 + size * 1.02, size, { ls: -0.02, fill: 'url(#bnG)' }) +
    art.join('') + arrow
  const defs = '<linearGradient id="bnBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + C.bg0 + '"/><stop offset="1" stop-color="' + C.bg1 + '"/></linearGradient>' +
    glow('bnGlowA', C.teal, 0.2).replace('<radialGradient id="bnGlowA">', '<radialGradient id="bnGlowA" cx="0.88" cy="0.95" r="0.55">') +
    glow('bnGlowB', C.violet, 0.22).replace('<radialGradient id="bnGlowB">', '<radialGradient id="bnGlowB" cx="0.97" cy="0.05" r="0.45">') +
    gradTealViolet('bnG')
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
// 3. ICONS for "What I work on" (descriptions are real text in the README)
// =====================================================================
function icons() {
  const glyph = (kind, color) => {
    const a = 'fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"'
    switch (kind) {
      case 'rings': return '<circle cx="24" cy="24" r="20" ' + a + '/><circle cx="24" cy="24" r="11" ' + a + '/><circle cx="24" cy="24" r="2.5" fill="' + color + '"/>'
      case 'flow': return '<circle cx="9" cy="12" r="5" ' + a + '/><circle cx="39" cy="12" r="5" ' + a + '/><circle cx="24" cy="38" r="5" ' + a + '/><path d="M14 12H34M11 17L21 33M37 17L27 33" ' + a + '/>'
      case 'grid': return '<rect x="5" y="5" width="16" height="16" rx="4" ' + a + '/><rect x="27" y="5" width="16" height="16" rx="4" ' + a + '/><rect x="5" y="27" width="16" height="16" rx="4" ' + a + '/><rect x="27" y="27" width="16" height="16" rx="8" fill="' + color + '"/>'
      case 'bars': return '<path d="M6 42V30M18 42V18M30 42V26M42 42V8" fill="none" stroke="' + color + '" stroke-width="6" stroke-linecap="round"/>'
      case 'spark': return '<path d="M24 4C25 16 32 23 44 24C32 25 25 32 24 44C23 32 16 25 4 24C16 23 23 16 24 4Z" ' + a + '/>'
      default: return '<path d="M17 12L5 24L17 36M31 12L43 24L31 36M27 8L21 40" ' + a + '/>'
    }
  }
  const kinds = ['rings', 'flow', 'grid', 'bars', 'spark', 'code']
  const names = ['Product design and strategy', 'UX research and interaction design', 'Design systems', 'Enterprise applications', 'AI-powered experiences', 'AI-assisted development']
  kinds.forEach((k, i) => {
    const color = i % 2 === 0 ? C.teal : C.violet
    const body = '<rect x="1" y="1" width="78" height="78" rx="22" fill="' + C.surface + '" stroke="' + C.line + '"/><g transform="translate(16 16)">' + glyph(k, color) + '</g>'
    write('icon-' + (i + 1) + '.svg', svg(80, 80, names[i], body))
  })
}

// =====================================================================
// 6. CLOSING
// =====================================================================
function closing() {
  const W = 900
  const H = 220
  const body = '<rect x="1" y="1" width="' + (W - 2) + '" height="' + (H - 2) + '" rx="28" fill="url(#clBg)" stroke="' + C.line + '"/><rect x="1" y="1" width="' + (W - 2) + '" height="' + (H - 2) + '" rx="28" fill="url(#clGlow)"/>' +
    label('LET US TALK', 48, 62, { size: 17 }) +
    T(HG[700], 'A product that has to work', 48, 124, 46, { ls: -0.025 }) +
    T(HG[700], 'for real people?', 48, 176, 46, { ls: -0.025, fill: 'url(#clG)' })
  const defs = '<linearGradient id="clBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + C.surface + '"/><stop offset="1" stop-color="' + C.bg0 + '"/></linearGradient>' +
    '<radialGradient id="clGlow" cx="0.1" cy="1" r="0.7"><stop offset="0" stop-color="' + C.teal + '" stop-opacity=".16"/><stop offset="1" stop-color="' + C.teal + '" stop-opacity="0"/></radialGradient>' + gradTealViolet('clG')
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
icons()
closing()
