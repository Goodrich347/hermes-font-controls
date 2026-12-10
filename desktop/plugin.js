import { atom, PALETTE_AREA, Popover, PopoverContent, PopoverTrigger, STATUSBAR_AREAS, useValue } from '@hermes/plugin-sdk'
import { useEffect, useRef, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'

// Persian Hermes (font-controls) v2 — Persian + English typography for Hermes Desktop.
// v2.4: import font files from Finder (cached in IndexedDB, no system install needed),
// Rescan button, regenerated system font list.
// Lives in a statusbar chip (icon only) that opens a popover, like Glasswork.
// v2 adds independent sizes for the tab strip titles and the sidebar session
// titles, a redesigned panel, a shared settings store (pane + route stay in
// sync) and several fixes (custom English font reachable, scan cache, preview).

const ID = 'font-controls'
const VERSION = '2.5.1'
const NAME = 'Persian Hermes'
const $open = atom(false)
const STYLE_ID = 'hermes-font-controls-style'
const PANEL_STYLE_ID = 'hermes-font-controls-panel'
let pluginCtx

const DEFAULTS = {
  family: 'Abar Mid',
  body: '"Abar Mid", "Abar High", system-ui, -apple-system, sans-serif',
  heading: '"Abar High", "Abar Mid", system-ui, sans-serif',
  size: 16, // Hermes replies
  userSize: 0, // your own messages; 0 = same as replies
  lineHeight: 1.75,
  weight: 400,
  headingWeight: 700,
  separate: true, // English => Helvetica (latin-scoped face) by default
  englishFont: 'Helvetica',
  englishFontCustom: 'Inter',
  tabSize: 0, // 0 = app default (14px)
  sessionSize: 0, // 0 = app default (14px)
  chatWidth: '768px', // '100%' = Hermes full width; any CSS length works (e.g. 50rem)
  favorites: ['Abar Mid', 'System'], // Persian quick-switch chips (v2.5)
  favoritesEn: ['Helvetica', 'SF Pro', 'Avenir Next', 'Optima'] // English quick-switch chips (v2.5.1)
}
const MAX_FAVORITES = 10
const WIDTH_PRESETS = [
  { label: 'Claude', value: '680px' },
  { label: 'Gemini', value: '768px' },
  { label: 'Wide', value: '840px' },
  { label: 'Roomy', value: '960px' },
  { label: 'Full', value: '100%' }
]
const WIDTH_MIN = 480
const WIDTH_MAX = 1400
const APP_CHROME_SIZE = 14

const FONT_CANDIDATES = [
  "Abar High",
  "Abar Low",
  "Abar Mid",
  "Academy Engraved LET",
  "Al Bayan",
  "Al Nile",
  "Al Tarikh",
  "American Typewriter",
  "Andale Mono",
  "Anjoman",
  "Apple Braille",
  "Apple Chancery",
  "Apple Color Emoji",
  "Apple SD Gothic Neo",
  "Apple Symbols",
  "AppleGothic",
  "AppleMyungjo",
  "Arial",
  "Arial Black",
  "Arial Hebrew",
  "Arial Hebrew Scholar",
  "Arial Narrow",
  "Arial Rounded MT Bold",
  "Arial Unicode MS",
  "Avenir",
  "Avenir Next",
  "Avenir Next Condensed",
  "Ayuthaya",
  "Baghdad",
  "Bangla MN",
  "Bangla Sangam MN",
  "Base Neue Trial",
  "Baskerville",
  "Beirut",
  "Big Caslon",
  "Billie Eilish",
  "Bodoni 72",
  "Bodoni 72 Oldstyle",
  "Bodoni 72 Smallcaps",
  "Bodoni Ornaments",
  "Boldonse",
  "Bon Foyage DEMO",
  "Bradley Hand",
  "Brush Script MT",
  "Chalkboard",
  "Chalkboard SE",
  "Chalkduster",
  "Charter",
  "Cochin",
  "Cocogoose ProTrial",
  "CocogooseProLetterpressTrial",
  "CocogooseProTrial",
  "Comic Sans MS",
  "Coolvetica",
  "Copperplate",
  "Corsiva Hebrew",
  "Courier New",
  "Cx Mono Trial",
  "DIN Alternate",
  "DIN Condensed",
  "Damascus",
  "Dastkhat",
  "Dastkhat Bar",
  "Dastkhat Bar FaNum",
  "Dastkhat Bar NoEn",
  "Dastkhat BarDots",
  "Dastkhat BarDots FaNum",
  "Dastkhat BarDots NoEn",
  "Dastkhat Diamond",
  "Dastkhat Diamond FaNum",
  "Dastkhat Diamond NoEn",
  "Dastkhat Dots",
  "Dastkhat Dots FaNum",
  "Dastkhat Dots NoEn",
  "Dastkhat FaNum",
  "Dastkhat NoEn",
  "DecoType Naskh",
  "Devanagari MT",
  "Devanagari Sangam MN",
  "Didot",
  "Diwan Kufi",
  "Diwan Thuluth",
  "El Messiri",
  "Euphemia UCAS",
  "Farah",
  "Farisi",
  "Fira Code",
  "Futura",
  "GB18030 Bitmap",
  "Galvji",
  "Geeza Pro",
  "Geneva",
  "Georgia",
  "Gill Sans",
  "Gilroy",
  "Google Sans Flex",
  "Grantha Sangam MN",
  "Gujarati MT",
  "Gujarati Sangam MN",
  "Gurmukhi MN",
  "Gurmukhi MT",
  "Gurmukhi Sangam MN",
  "Harabara Mais Demo",
  "Hasklig",
  "Heiti SC",
  "Heiti TC",
  "Helvetica",
  "Helvetica Neue",
  "Herculanum",
  "Hiragino Maru Gothic ProN",
  "Hiragino Mincho ProN",
  "Hiragino Sans",
  "Hiragino Sans GB",
  "Hoefler Text",
  "ITF Devanagari",
  "ITF Devanagari Marathi",
  "Impact",
  "InaiMathi",
  "Inter",
  "Italiana",
  "JetBrains Mono",
  "Kailasa",
  "Kannada MN",
  "Kannada Sangam MN",
  "Kefa III",
  "Khmer MN",
  "Khmer Sangam MN",
  "Kohinoor Bangla",
  "Kohinoor Devanagari",
  "Kohinoor Gujarati",
  "Kohinoor Telugu",
  "Kokonor",
  "Krungthep",
  "KufiStandardGK",
  "Lao MN",
  "Lao Sangam MN",
  "Louis George Cafe",
  "Louis George Cafe Light",
  "Lucida Grande",
  "Luminari",
  "Malayalam MN",
  "Malayalam Sangam MN",
  "Marker Felt",
  "Menlo",
  "Microsoft Sans Serif",
  "Minion 3",
  "Mishafi",
  "Mishafi Gold",
  "Monaco",
  "Monaspace Argon Var",
  "Monaspace Krypton Var",
  "Monaspace Neon Var",
  "Monaspace Radon Var",
  "Monaspace Xenon Var",
  "Montserrat",
  "Mshtakan",
  "Mukta Mahee",
  "Muna",
  "Myanmar MN",
  "Myanmar Sangam MN",
  "Nadeem",
  "New Peninim MT",
  "Noteworthy",
  "Noto Nastaliq Urdu",
  "Noto Sans Batak",
  "Noto Sans Kannada",
  "Noto Sans NKo",
  "Noto Sans Oriya",
  "Noto Sans Sunuwar",
  "Noto Sans Syriac",
  "Noto Sans Tagalog",
  "Noto Serif Myanmar",
  "Optima",
  "Oriya MN",
  "Oriya Sangam MN",
  "PT Mono",
  "PT Sans",
  "PT Sans Caption",
  "PT Sans Narrow",
  "PT Serif",
  "PT Serif Caption",
  "Palatino",
  "Papyrus",
  "Party LET",
  "Peyda",
  "Phosphate",
  "PingFang HK",
  "PingFang MO",
  "PingFang SC",
  "PingFang TC",
  "Plantagenet Cherokee",
  "ROSSTEN",
  "Raanana",
  "Ray",
  "Rosie Brown Serif Demo",
  "STIX Two Math",
  "STIX Two Text",
  "STSong",
  "Sana",
  "Sathu",
  "Savoye LET",
  "Shree Devanagari 714",
  "SignPainter",
  "Silom",
  "Sinhala MN",
  "Sinhala Sangam MN",
  "Skia",
  "Snell Roundhand",
  "Songti SC",
  "Songti TC",
  "Space Grotesk",
  "Suisse Int'l Condensed Trial",
  "Suisse Int'l Mono Trial",
  "Suisse Intl Trial",
  "Suisse Neue Trial",
  "Suisse Screen Trial",
  "Suisse Works Trial",
  "Sukhumvit Set",
  "Symbol",
  "Tahoma",
  "Tamil MN",
  "Tamil Sangam MN",
  "Telugu MN",
  "Telugu Sangam MN",
  "Tenor Sans",
  "Thonburi",
  "Times New Roman",
  "Trattatello",
  "Trebuchet MS",
  "Verdana",
  "Vicenza",
  "Vilaka Font Demo Version",
  "Waseem",
  "Webdings",
  "Wingdings",
  "Wingdings 2",
  "Wingdings 3",
  "Zapf Dingbats",
  "Zapfino"
]

const EN_FONTS = [
  { value: 'Helvetica', label: 'Helvetica', srcs: "local('Helvetica'), local('Helvetica Neue')" },
  { value: 'Helvetica Neue', label: 'Helvetica Neue', srcs: "local('Helvetica Neue')" },
  { value: 'Arial', label: 'Arial', srcs: "local('Arial')" },
  { value: 'SF Pro', label: 'SF Pro', srcs: "local('-apple-system'), local('SF Pro Text')" },
  { value: 'Avenir', label: 'Avenir', srcs: "local('Avenir')" },
  { value: 'Avenir Next', label: 'Avenir Next', srcs: "local('Avenir Next')" },
  { value: 'Futura', label: 'Futura', srcs: "local('Futura')" },
  { value: 'Gill Sans', label: 'Gill Sans', srcs: "local('Gill Sans')" },
  { value: 'Optima', label: 'Optima', srcs: "local('Optima')" },
  { value: 'Verdana', label: 'Verdana', srcs: "local('Verdana')" },
  { value: 'Tahoma', label: 'Tahoma', srcs: "local('Tahoma')" },
  { value: 'Century Gothic', label: 'Century Gothic', srcs: "local('Century Gothic')" },
  { value: 'Georgia', label: 'Georgia (serif)', srcs: "local('Georgia')" },
  { value: 'Garamond', label: 'Garamond (serif)', srcs: "local('Garamond')" },
  { value: 'Baskerville', label: 'Baskerville (serif)', srcs: "local('Baskerville')" },
  { value: 'Palatino', label: 'Palatino (serif)', srcs: "local('Palatino')" },
  { value: 'Times New Roman', label: 'Times New Roman', srcs: "local('Times New Roman')" },
  { value: 'Menlo', label: 'Menlo (mono)', srcs: "local('Menlo')" },
  { value: 'Monaco', label: 'Monaco (mono)', srcs: "local('Monaco')" },
  { value: 'Courier New', label: 'Courier New (mono)', srcs: "local('Courier New')" },
  { value: 'Courier', label: 'Courier (mono)', srcs: "local('Courier')" },
  { value: 'American Typewriter', label: 'American Typewriter', srcs: "local('American Typewriter')" },
  { value: 'Copperplate', label: 'Copperplate', srcs: "local('Copperplate')" },
  { value: 'Chalkboard', label: 'Chalkboard', srcs: "local('Chalkboard')" },
  { value: 'Snell Roundhand', label: 'Snell Roundhand (script)', srcs: "local('Snell Roundhand')" },
  { value: '__custom__', label: 'Custom…' }
]


const WEIGHTS = [
  { label: 'Thin 100', value: 100 },
  { label: 'ExtraLight 200', value: 200 },
  { label: 'Light 300', value: 300 },
  { label: 'Regular 400', value: 400 },
  { label: 'Medium 500', value: 500 },
  { label: 'SemiBold 600', value: 600 },
  { label: 'Bold 700', value: 700 },
  { label: 'ExtraBold 800', value: 800 },
  { label: 'Black 900', value: 900 },
  { label: 'ExtraBlack 950', value: 950 }
]

const FAMILY_SUFFIXES = ['', ' High', ' Mid', ' Low', ' Text', ' Display', ' X']

// ---------- font detection ----------
// document.fonts.check() returns true even for missing fonts; a width probe
// against monospace is the reliable test. Script-aware so Persian-only fonts
// never land in the English list.
let probeEl = null
const FA_PROBE = 'ببببببببببmmmmmmllli'
const EN_PROBE = 'mmmmmmllliWWW000III'
function probeWidth(family, script) {
  if (!family) return false
  try {
    if (!probeEl) {
      probeEl = document.createElement('span')
      probeEl.style.cssText = 'position:absolute;left:-9999px;top:-9999px;visibility:hidden;white-space:nowrap;font-size:72px;'
      document.body.appendChild(probeEl)
    }
    probeEl.textContent = script === 'en' ? EN_PROBE : FA_PROBE
    probeEl.style.fontFamily = `"${family}", monospace`
    const w1 = probeEl.offsetWidth
    probeEl.style.fontFamily = 'monospace'
    return w1 !== probeEl.offsetWidth
  } catch (e) {
    return false
  }
}

function familyRoot(name) {
  return FAMILY_SUFFIXES.reduce((r, s) => (s && r.endsWith(s) ? r.slice(0, -s.length) : r), name || '')
}
function detectFamilies(name) {
  const root = familyRoot(name)
  return FAMILY_SUFFIXES.map(s => root + s).filter(v => probeWidth(v))
}

const scanCache = { fa: null, en: null }
function probeInstalled(script) {
  const names = new Set(FONT_CANDIDATES)
  EN_FONTS.forEach(f => { if (f.value !== '__custom__') names.add(f.value) })
  importedFamilies().forEach(n => names.add(n))
  const out = []
  names.forEach(n => { if (probeWidth(n, script)) out.push(n) })
  return out.sort((a, b) => a.localeCompare(b))
}


// ---------- imported font files (Finder -> IndexedDB cache) ----------
// The renderer cannot enumerate system fonts (Hermes denies the local-fonts
// permission), so users can add font files directly. Raw bytes live in
// IndexedDB (localStorage is ~5MB and base64 would bloat it), and are
// registered as FontFace objects on every start.
const DB_NAME = 'hermes-font-controls'
const DB_STORE = 'fonts'
const LATIN_RANGE = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'
const MAX_FONT_BYTES = 20 * 1024 * 1024
const $imported = atom([]) // [{ id, family, weight, style, variable, wMin, wMax, fileName, size }]
const $importMsg = atom('')
const importedRecs = new Map() // id -> full record (with data)
const importedFaces = new Map() // id -> FontFace
const aliasFaces = new Map() // alias family -> { family, faces: FontFace[] }
let fileInput = null

function idbRun(mode, fn) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB_NAME, 1)
    open.onupgradeneeded = () => {
      const db = open.result
      if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE, { keyPath: 'id' })
    }
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction(DB_STORE, mode)
      const req = fn(tx.objectStore(DB_STORE))
      tx.oncomplete = () => { db.close(); resolve(req ? req.result : undefined) }
      tx.onerror = tx.onabort = () => { db.close(); reject(tx.error) }
    }
  })
}

// Reads family / weight / style / variable range straight from the sfnt tables.
// WOFF/WOFF2/TTC are compressed or multi-face: fall back to the file name.
function parseFontMeta(buf, fileName) {
  const base = String(fileName || 'Font').replace(/\.[^.]+$/, '')
  const meta = {
    family: base.replace(/\[.*\]$/, '').replace(/[-_ ](VariableFont.*|Variable|Regular|Bold|Light|Medium|Thin|Black|SemiBold|Semibold|ExtraBold|ExtraLight|Heavy|Book|Italic|Hairline)$/i, '').trim() || base,
    weight: 400, style: 'normal', variable: false, wMin: 100, wMax: 900
  }
  try {
    const v = new DataView(buf)
    const tag = v.getUint32(0)
    if (tag !== 0x00010000 && tag !== 0x4F54544F && tag !== 0x74727565) return meta
    const n = v.getUint16(4)
    const tables = {}
    for (let i = 0; i < n; i++) {
      const p = 12 + i * 16
      const t = String.fromCharCode(v.getUint8(p), v.getUint8(p + 1), v.getUint8(p + 2), v.getUint8(p + 3))
      tables[t] = v.getUint32(p + 8)
    }
    if (tables.name != null) {
      const o = tables.name
      const count = v.getUint16(o + 2)
      const strOff = o + v.getUint16(o + 4)
      const found = {}
      const isEn = {}
      for (let i = 0; i < count; i++) {
        const r = o + 6 + i * 12
        const pid = v.getUint16(r), eid = v.getUint16(r + 2), lid = v.getUint16(r + 4)
        const nid = v.getUint16(r + 6), len = v.getUint16(r + 8), off = v.getUint16(r + 10)
        if (nid !== 1 && nid !== 2 && nid !== 16 && nid !== 17) continue
        let s = ''
        if (pid === 3 || pid === 0) { for (let k = 0; k + 1 < len; k += 2) s += String.fromCharCode(v.getUint16(strOff + off + k)) }
        else if (pid === 1 && eid === 0) { for (let k = 0; k < len; k++) s += String.fromCharCode(v.getUint8(strOff + off + k)) }
        else continue
        s = s.replace(/\u0000/g, '').trim()
        if (!s) continue
        const en = pid !== 3 || lid === 0x409
        if (!found[nid] || (en && !isEn[nid])) { found[nid] = s; isEn[nid] = en }
      }
      const fam = found[16] || found[1]
      if (fam) meta.family = fam
      if (/italic|oblique/i.test(found[17] || found[2] || '')) meta.style = 'italic'
    }
    if (tables['OS/2'] != null) {
      const w = v.getUint16(tables['OS/2'] + 4)
      if (w >= 1 && w <= 1000) meta.weight = w
    }
    if (tables.fvar != null) {
      const f = tables.fvar
      const axesOff = f + v.getUint16(f + 4)
      const axisCount = v.getUint16(f + 8)
      const axisSize = v.getUint16(f + 10)
      for (let i = 0; i < axisCount; i++) {
        const a = axesOff + i * axisSize
        if (v.getUint32(a) === 0x77676874) { // 'wght'
          meta.variable = true
          meta.wMin = Math.round(v.getInt32(a + 4) / 65536)
          meta.wMax = Math.round(v.getInt32(a + 12) / 65536)
        }
      }
    }
  } catch (e) { /* keep the file-name guess */ }
  return meta
}

function faceDescriptors(rec, extra) {
  return {
    weight: rec.variable ? `${rec.wMin} ${rec.wMax}` : String(rec.weight || 400),
    style: rec.style || 'normal',
    ...(extra || {})
  }
}

async function registerImported(rec) {
  const old = importedFaces.get(rec.id)
  if (old) { try { document.fonts.delete(old) } catch (e) {} }
  const face = new FontFace(rec.family, rec.data.slice(0), faceDescriptors(rec))
  await face.load()
  document.fonts.add(face)
  importedFaces.set(rec.id, face)
  importedRecs.set(rec.id, rec)
}

function importedFamilies() {
  const s = new Set()
  importedRecs.forEach(r => s.add(r.family))
  return s
}

function publishImported() {
  const list = []
  importedRecs.forEach(r => list.push({ id: r.id, family: r.family, weight: r.weight, style: r.style, variable: r.variable, wMin: r.wMin, wMax: r.wMax, fileName: r.fileName, size: r.size }))
  list.sort((a, b) => a.family.localeCompare(b.family) || (a.weight - b.weight))
  $imported.set(list)
}

function invalidateScan() {
  scanCache.fa = null
  scanCache.en = null
}

function clearAliases(name) {
  const keys = name ? [name] : Array.from(aliasFaces.keys())
  keys.forEach(k => {
    const a = aliasFaces.get(k)
    if (a) a.faces.forEach(f => { try { document.fonts.delete(f) } catch (e) {} })
    aliasFaces.delete(k)
  })
}

// An imported font cannot be reached through CSS local(), so the latin-scoped
// English face is registered as FontFace objects under the alias name instead.
function ensureLatinAlias(alias, family) {
  const cur = aliasFaces.get(alias)
  if (cur && cur.family === family) return
  clearAliases()
  const faces = []
  importedRecs.forEach(rec => {
    if (rec.family !== family) return
    try {
      const f = new FontFace(alias, rec.data.slice(0), faceDescriptors(rec, { unicodeRange: LATIN_RANGE }))
      document.fonts.add(f)
      f.load().catch(() => {})
      faces.push(f)
    } catch (e) {}
  })
  aliasFaces.set(alias, { family, faces })
}

async function loadImported() {
  let recs = []
  try { recs = (await idbRun('readonly', s => s.getAll())) || [] } catch (e) { return }
  for (const rec of recs) {
    try { await registerImported(rec) } catch (e) { /* corrupt entry: skip */ }
  }
  publishImported()
  invalidateScan()
  mountStyle(current)
}

async function importFiles(files) {
  const added = []
  const errors = []
  for (const file of files) {
    try {
      if (!/\.(ttf|otf|woff2?)$/i.test(file.name)) { errors.push(`${file.name}: not a font file`); continue }
      if (file.size > MAX_FONT_BYTES) { errors.push(`${file.name}: larger than 20MB`); continue }
      const data = await file.arrayBuffer()
      const meta = parseFontMeta(data, file.name)
      const rec = {
        id: `${meta.family}|${meta.variable ? 'var' : meta.weight}|${meta.style}`,
        ...meta, fileName: file.name, size: file.size, data, addedAt: Date.now()
      }
      await registerImported(rec)
      await idbRun('readwrite', s => s.put(rec))
      added.push(meta.family)
    } catch (e) {
      errors.push(`${file.name}: ${(e && e.message) || 'could not load'}`)
    }
  }
  publishImported()
  invalidateScan()
  clearAliases()
  mountStyle(current)
  return { added, errors }
}

async function removeImportedFamily(family) {
  const ids = []
  importedRecs.forEach((r, id) => { if (r.family === family) ids.push(id) })
  for (const id of ids) {
    const face = importedFaces.get(id)
    if (face) { try { document.fonts.delete(face) } catch (e) {} }
    importedFaces.delete(id)
    importedRecs.delete(id)
    try { await idbRun('readwrite', s => s.delete(id)) } catch (e) {}
  }
  clearAliases()
  publishImported()
  invalidateScan()
  mountStyle(current)
  $importMsg.set(`Removed ${family}`)
}

// The <input> lives on <body>, not inside the popover: opening Finder blurs the
// window and may close the popover, which would unmount an in-popover input
// together with its change handler.
function openFontFiles() {
  if (!fileInput) {
    fileInput = document.createElement('input')
    fileInput.type = 'file'
    fileInput.multiple = true
    fileInput.accept = '.ttf,.otf,.woff,.woff2'
    fileInput.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;'
    document.body.appendChild(fileInput)
  }
  fileInput.value = ''
  fileInput.onchange = () => {
    const files = Array.from(fileInput.files || [])
    if (!files.length) return
    $importMsg.set('Importing…')
    importFiles(files).then(({ added, errors }) => {
      const fams = Array.from(new Set(added))
      const parts = []
      if (fams.length) parts.push(`Added ${fams.join(', ')}`)
      if (errors.length) parts.push(errors.join(' · '))
      $importMsg.set(parts.join(' — ') || 'Nothing imported')
      $open.set(true)
    })
  }
  fileInput.click()
}

// ---------- shared settings store (pane + route stay in sync) ----------
let current = DEFAULTS
const listeners = new Set()
let saveTimer = null
function normalize(saved) {
  const s = saved && typeof saved === 'object' ? { ...DEFAULTS, ...saved } : { ...DEFAULTS }
  s.tabSize = Number(s.tabSize) || 0
  s.sessionSize = Number(s.sessionSize) || 0
  s.userSize = Number(s.userSize) || 0
  s.chatWidth = cleanWidth(s.chatWidth)
  // An empty saved list stays empty; only a missing list gets the seed.
  s.favorites = Array.isArray(s.favorites)
    ? s.favorites.filter(x => typeof x === 'string' && x.trim()).slice(0, MAX_FAVORITES)
    : DEFAULTS.favorites.slice()
  s.favoritesEn = Array.isArray(s.favoritesEn)
    ? s.favoritesEn.filter(x => typeof x === 'string' && x.trim() && x !== '__custom__').slice(0, MAX_FAVORITES)
    : DEFAULTS.favoritesEn.slice()
  return s
}
function setSettings(next, persist = true) {
  current = next
  mountStyle(next)
  listeners.forEach(fn => fn(next))
  if (!persist || !pluginCtx) return
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    Promise.resolve(pluginCtx.storage.set('settings', current)).catch(() => {})
  }, 200)
}
function update(patch) { setSettings({ ...current, ...patch }) }
function useSettings() {
  const [s, setS] = useState(current)
  useEffect(() => {
    listeners.add(setS)
    setS(current)
    return () => { listeners.delete(setS) }
  }, [])
  return s
}

function cleanWidth(w) {
  const v = String(w == null ? '' : w).trim()
  if (!v) return DEFAULTS.chatWidth
  if (/^\d+(\.\d+)?$/.test(v)) return v + 'px'
  // Allow only plain CSS lengths / percentages — nothing that can break out of the rule.
  return /^\d+(\.\d+)?(px|rem|em|vw|%|ch)$/.test(v) ? v : DEFAULTS.chatWidth
}
function widthPx(w) {
  const m = /^(\d+(?:\.\d+)?)px$/.exec(w || '')
  return m ? Math.round(Number(m[1])) : null
}

// ---------- stylesheet ----------
const q = v => String(v).replace(/(["\\])/g, '\\$1')

function mountStyle(settings) {
  let el = document.getElementById(STYLE_ID)
  if (!el) {
    el = document.createElement('style')
    el.id = STYLE_ID
    document.head.appendChild(el)
  }

  const en = EN_FONTS.find(f => f.value === settings.englishFont)
  const customFamily = settings.englishFontCustom && settings.englishFontCustom.trim()
  const latinSrcs = en
    ? (en.value === '__custom__'
        ? (customFamily ? `local("${q(customFamily)}")` : "local('Helvetica')")
        : en.srcs)
    : (settings.englishFont && settings.englishFont !== '__custom__'
        ? `local("${q(settings.englishFont)}")`
        : "local('Helvetica')")
  const faceKey = settings.englishFont === '__custom__' ? 'c' + (customFamily || '') : settings.englishFont
  const faceName = 'font-controls-latin-' + String(faceKey || 'x').replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 24)
  const enFamily = settings.englishFont === '__custom__' ? (customFamily || '') : settings.englishFont
  const enImported = !!(settings.separate && enFamily && importedFamilies().has(enFamily))
  if (enImported) ensureLatinAlias(faceName, enFamily)
  else clearAliases()
  const latinFace = settings.separate && !enImported
    ? `@font-face {
        font-family: '${faceName}';
        font-style: normal;
        font-weight: 100 900;
        src: ${latinSrcs};
        unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
      }`
    : ''

  const bodyStack = settings.separate ? `"${faceName}", ${settings.body}` : settings.body
  const headingStack = settings.separate ? `"${faceName}", ${settings.heading}` : settings.heading
  const tab = Number(settings.tabSize) || 0
  const meSize = Number(settings.userSize) || settings.size
  const ses = Number(settings.sessionSize) || 0
  const cw = cleanWidth(settings.chatWidth)
  const widthCss = cw === '100%' ? `
    :root { --composer-width: 100% !important; }
    [data-slot="aui_thread-content"] { max-width: 100% !important; width: 100% !important; }
    [data-slot="composer-dock"] { width: calc(100% - 2rem + 10px) !important; }` : `
    :root { --composer-width: ${cw} !important; }
    [data-slot="aui_thread-content"] { max-width: var(--composer-width) !important; margin-inline: auto !important; width: 100% !important; }
    [data-slot="aui_intro"] > div { max-width: var(--composer-width) !important; margin-inline: auto !important; }
    [data-slot="composer-dock"] { width: calc(min(var(--composer-width), calc(100% - 2rem)) + 10px) !important; }`
  const curFamily = settings.family === 'System' ? 'system-ui, sans-serif' : `"${q(settings.family)}", system-ui, sans-serif`

  // Tab strip: zone tabs (portal), pane tabs, the single-session title chip and
  // the overflow list. Session titles: sidebar session rows.
  const tabCss = tab ? `
    [data-zone-tabstrip] [role="tab"],
    [data-slot="pane-tab-label"], [data-slot="pane-tab-label"] span,
    .portal-session-tab-title, .portal-tab-overflow-name, .portal-page-tab-label {
      font-size: ${tab}px !important;
    }` : ''
  const sessionCss = ses ? `
    .portal-session-title, [data-slot="session-title"], [data-slot="session-title"] span {
      font-size: ${ses}px !important;
      line-height: 1.4 !important;
    }` : ''

  el.textContent = `
    ${latinFace}
    :root {
      color-scheme: dark;
      --hermes-user-font-size: ${settings.size}px;
      --hermes-me-font-size: ${meSize}px;
      --hermes-user-line-height: ${settings.lineHeight};
      --hermes-user-weight: ${settings.weight};
      --hermes-user-heading-weight: ${settings.headingWeight};
      --dt-font-sans: ${bodyStack} !important;
      --font-sans: ${bodyStack} !important;
    }
    html, body, #root, button, input, textarea, select, [contenteditable="true"] {
      font-family: ${bodyStack} !important;
      font-weight: ${settings.weight} !important;
    }
    h1, h2, h3, h4, h5, h6 {
      font-family: ${headingStack} !important;
      font-weight: ${settings.headingWeight} !important;
    }
    [data-slot="aui_assistant-message-content"] .aui-md,
    [data-slot="aui_user-message-content"], [data-slot="aui_user-message-text"],
    [data-slot="aui_user-inline-text"], [data-slot="composer-rich-input"] {
      font-family: ${bodyStack} !important;
    }
    [data-slot="aui_assistant-message-content"] .aui-md :where(p, li, td, th, div, blockquote, ul, ol) {
      font-family: ${bodyStack} !important;
      font-weight: ${settings.weight} !important;
      font-size: var(--hermes-user-font-size) !important;
      line-height: var(--hermes-user-line-height) !important;
    }
    /* Your own messages get their own size (falls back to the reply size). */
    [data-slot="aui_user-message-text"], [data-slot="aui_user-inline-text"] {
      font-family: ${bodyStack} !important;
      font-weight: ${settings.weight} !important;
      font-size: var(--hermes-me-font-size) !important;
      line-height: var(--hermes-user-line-height) !important;
    }
    [data-slot="aui_assistant-message-content"] .aui-md :where(strong, b) {
      font-weight: 700 !important;
    }
    [data-slot="aui_assistant-message-content"] .aui-md :where(h1, h2, h3, h4, h5, h6) {
      font-family: ${headingStack} !important;
      font-weight: var(--hermes-user-heading-weight) !important;
    }
    ${tabCss}
    ${sessionCss}
    ${widthCss}
    code, pre, kbd, samp {
      /* Space Grotesk for code (user override, Aug 2026). Not monospace. */
      font-family: "Space Grotesk", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
    }
    /* live preview inside the panel */
    .fc-root .fc-cur-sample { font-family: ${curFamily} !important; }
    .fc-root .fc-pv-body {
      font-family: ${bodyStack} !important;
      font-size: ${settings.size}px !important;
      line-height: ${settings.lineHeight} !important;
      font-weight: ${settings.weight} !important;
    }
    .fc-root .fc-pv-head {
      font-family: ${headingStack} !important;
      font-weight: ${settings.headingWeight} !important;
      font-size: ${Math.round(settings.size * 1.25)}px !important;
    }
    .fc-root .fc-pv-me {
      font-family: ${bodyStack} !important;
      font-size: ${meSize}px !important;
      line-height: ${settings.lineHeight} !important;
      font-weight: ${settings.weight} !important;
    }
    .fc-root .fc-pv-tab { font-family: ${bodyStack} !important; font-size: ${tab || APP_CHROME_SIZE}px !important; }
    .fc-root .fc-pv-ses { font-family: ${bodyStack} !important; font-size: ${ses || APP_CHROME_SIZE}px !important; }
  `
}

const PANEL_CSS = `
.fc-root{--fc-ink:var(--ui-text-primary,#ececee);--fc-ink2:var(--ui-text-secondary,#a8acb3);--fc-ink3:color-mix(in srgb,var(--fc-ink) 52%,transparent);--fc-line:color-mix(in srgb,var(--fc-ink) 10%,transparent);--fc-fill:color-mix(in srgb,var(--fc-ink) 4%,transparent);--fc-fill2:color-mix(in srgb,var(--fc-ink) 8%,transparent);--fc-acc:var(--ui-accent,#4c7dff);--fc-solid:rgb(24,27,33);--fc-ui:"Space Grotesk","Abar Mid",-apple-system,system-ui,sans-serif;
  display:flex;flex-direction:column;gap:16px;padding:16px 14px 22px;color:var(--fc-ink);font-size:12.5px;line-height:1.45;direction:ltr;text-align:left;max-width:440px;box-sizing:border-box}
.fc-root.fc-root{font-family:var(--fc-ui) !important;font-weight:400 !important}
.fc-root :where(button,input,textarea,label,span,div,section,header,footer):not(.codicon){font-family:var(--fc-ui) !important;font-weight:inherit !important;box-sizing:border-box}
.fc-root button{outline:none}
.fc-root button:focus-visible,.fc-root input:focus-visible{box-shadow:0 0 0 2px color-mix(in srgb,var(--fc-acc) 60%,transparent)}
.fc-root .fc-head{display:flex;align-items:center;gap:11px;padding:0 2px}
.fc-root .fc-logo{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;flex:none;background:linear-gradient(135deg,color-mix(in srgb,var(--fc-acc) 70%,transparent),color-mix(in srgb,var(--fc-acc) 18%,transparent));color:#fff;font-size:16px;font-weight:600 !important;letter-spacing:-.02em}
.fc-root .fc-title{font-size:15px;font-weight:600 !important;line-height:1.2}
.fc-root .fc-sub{font-size:11.5px;color:var(--fc-ink3)}
.fc-root .fc-badge{margin-left:auto;font-size:10.5px;color:var(--fc-ink3);border:1px solid var(--fc-line);border-radius:999px;padding:2px 8px;font-variant-numeric:tabular-nums}
.fc-root .fc-sec{display:flex;flex-direction:column;gap:7px}
.fc-root .fc-sec-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:0 2px}
.fc-root .fc-sec-title{font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;color:var(--fc-ink2);font-weight:600 !important}
.fc-root .fc-sec-hint{font-size:11px;color:var(--fc-ink3)}
.fc-root .fc-card{display:flex;flex-direction:column;gap:14px;padding:13px;border-radius:13px;background:var(--fc-fill);border:1px solid var(--fc-line)}
.fc-root .fc-row{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:22px}
.fc-root .fc-row-r{display:flex;align-items:center;gap:6px;flex:none}
.fc-root .fc-field{display:flex;flex-direction:column;gap:6px}
.fc-root .fc-label{color:var(--fc-ink);font-size:12.5px;font-weight:500 !important}
.fc-root .fc-desc{color:var(--fc-ink3);font-size:11px;margin-top:1px}
.fc-root .fc-val{font-variant-numeric:tabular-nums;color:var(--fc-ink);font-size:11.5px;min-width:44px;text-align:center;padding:2px 7px;border-radius:6px;background:var(--fc-fill2)}
.fc-root .fc-val[data-dim]{color:var(--fc-ink3)}
.fc-root .fc-mini{border:1px solid var(--fc-line);background:transparent;color:var(--fc-ink3);font-size:10.5px;padding:2px 8px;border-radius:6px;cursor:pointer;transition:all .12s}
.fc-root .fc-mini:hover{color:var(--fc-ink);background:var(--fc-fill2)}
.fc-root .fc-mini[data-on]{color:var(--fc-acc);border-color:color-mix(in srgb,var(--fc-acc) 55%,transparent);background:color-mix(in srgb,var(--fc-acc) 10%,transparent)}
.fc-root .fc-chips{display:flex;flex-wrap:wrap;gap:6px}
.fc-root .fc-chip{border:1px solid var(--fc-line);background:transparent;color:var(--fc-ink2);padding:5px 12px;border-radius:999px;font-size:12px;cursor:pointer;transition:all .12s;white-space:nowrap}
.fc-root .fc-chip:hover{background:var(--fc-fill2);color:var(--fc-ink)}
.fc-root .fc-chip[data-on]{border-color:color-mix(in srgb,var(--fc-acc) 70%,transparent);background:color-mix(in srgb,var(--fc-acc) 20%,transparent);color:var(--fc-ink)}
.fc-root .fc-chip[data-missing]{opacity:.6;border-style:dashed}
.fc-root .fc-chip-sub{font-size:10px;color:var(--fc-ink3);margin-left:5px}
.fc-root .fc-btn{border:1px solid var(--fc-line);background:var(--fc-fill2);color:var(--fc-ink);padding:6px 12px;border-radius:8px;font-size:12px;cursor:pointer;font-weight:500 !important;transition:background .12s;white-space:nowrap}
.fc-root .fc-btn:hover{background:color-mix(in srgb,var(--fc-ink) 14%,transparent)}
.fc-root .fc-ghost{background:transparent;color:var(--fc-ink2)}
.fc-root .fc-cur{display:flex;align-items:center;gap:12px;padding:10px 10px 10px 12px;border-radius:11px;background:var(--fc-fill2)}
.fc-root .fc-cur-sample{font-size:24px;line-height:1;min-width:46px;text-align:center;color:var(--fc-ink);direction:rtl}
.fc-root .fc-cur-info{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.fc-root .fc-cur-name{font-size:13px;font-weight:600 !important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fc-root .fc-cur-meta{font-size:11px;color:var(--fc-ink3)}
.fc-root .fc-grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.fc-root .fc-dd{position:relative;display:flex;flex-direction:column;gap:5px}
.fc-root .fc-select{width:100%;display:flex;justify-content:space-between;align-items:center;gap:6px;padding:7px 10px;border-radius:8px;border:1px solid var(--fc-line);background:var(--fc-fill2);color:var(--fc-ink);font-size:12px;cursor:pointer;text-align:left}
.fc-root .fc-select:hover{border-color:color-mix(in srgb,var(--fc-ink) 22%,transparent)}
.fc-root .fc-caret{color:var(--fc-ink3);font-size:10px}
.fc-root .fc-menu{position:absolute;top:calc(100% + 4px);left:0;right:0;z-index:40;max-height:250px;overflow-y:auto;padding:4px;border-radius:10px;border:1px solid var(--fc-line);background:var(--fc-solid);box-shadow:0 16px 40px rgba(0,0,0,.55)}
.fc-root .fc-opt{display:flex;justify-content:space-between;align-items:center;width:100%;border:0;background:transparent;color:var(--fc-ink);padding:6px 8px;border-radius:6px;font-size:12px;cursor:pointer;text-align:left}
.fc-root .fc-opt:hover{background:var(--fc-fill2)}
.fc-root .fc-opt[data-on]{background:color-mix(in srgb,var(--fc-acc) 22%,transparent)}
.fc-root .fc-opt-num{color:var(--fc-ink3);font-variant-numeric:tabular-nums;font-size:11px}
.fc-root .fc-input{width:100%;border-radius:8px;border:1px solid var(--fc-line);background:var(--fc-fill);color:var(--fc-ink);padding:7px 10px;font-size:12px;outline:none}
.fc-root .fc-input:focus{border-color:color-mix(in srgb,var(--fc-acc) 70%,transparent)}
.fc-root .fc-mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace !important;font-size:11px;line-height:1.5;resize:vertical;min-height:44px;white-space:pre-wrap;word-break:normal;overflow-wrap:anywhere;display:block}
.fc-root .fc-danger:hover{color:#ff8a80;border-color:rgba(255,138,128,.45);background:rgba(255,138,128,.08)}
.fc-root .fc-danger[data-on]{color:#ff8a80;border-color:rgba(255,138,128,.6);background:rgba(255,138,128,.12)}
.fc-root .fc-adv{align-self:flex-start;display:flex;align-items:center;gap:6px}
.fc-root .fc-range{-webkit-appearance:none;appearance:none;width:100%;height:18px;background:transparent;margin:0;cursor:pointer}
.fc-root .fc-range::-webkit-slider-runnable-track{height:4px;border-radius:4px;background:linear-gradient(to right,var(--fc-acc) 0 var(--p,50%),var(--fc-fill2) var(--p,50%) 100%)}
.fc-root .fc-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:15px;height:15px;border-radius:50%;background:#fff;margin-top:-5.5px;box-shadow:0 0 0 3px color-mix(in srgb,var(--fc-acc) 32%,transparent),0 1px 3px rgba(0,0,0,.45);transition:transform .12s}
.fc-root .fc-range:hover::-webkit-slider-thumb{transform:scale(1.1)}
.fc-root .fc-range[data-auto]::-webkit-slider-runnable-track{background:var(--fc-fill2)}
.fc-root .fc-range[data-auto]::-webkit-slider-thumb{background:var(--fc-ink3);box-shadow:none}
.fc-root .fc-switch{position:relative;width:34px;height:20px;border-radius:10px;background:var(--fc-fill2);border:1px solid var(--fc-line);padding:0;cursor:pointer;transition:background .15s;flex:none}
.fc-root .fc-switch::after{content:'';position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;transition:transform .15s;box-shadow:0 1px 2px rgba(0,0,0,.4)}
.fc-root .fc-switch[data-on]{background:var(--fc-acc);border-color:transparent}
.fc-root .fc-switch[data-on]::after{transform:translateX(14px)}
.fc-root .fc-pv{display:flex;flex-direction:column;gap:12px;padding:13px;border-radius:13px;border:1px solid var(--fc-line);background:rgba(0,0,0,.18)}
.fc-root .fc-pv-chrome{display:flex;flex-direction:column;gap:8px;padding-bottom:12px;border-bottom:1px dashed var(--fc-line)}
.fc-root .fc-pv-tabs{display:flex;gap:4px;overflow:hidden}
.fc-root .fc-pv-tab{padding:5px 10px;border-radius:7px;background:var(--fc-fill2);color:var(--fc-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;unicode-bidi:plaintext;max-width:60%}
.fc-root .fc-pv-tab[data-dim]{background:transparent;color:var(--fc-ink3)}
.fc-root .fc-pv-ses{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 9px;border-radius:8px;background:var(--fc-fill)}
.fc-root .fc-pv-ses-t{unicode-bidi:plaintext;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:inherit !important}
.fc-root .fc-pv-ses-m{font-size:11px;color:var(--fc-ink3);flex:none}
.fc-root .fc-pv-text{unicode-bidi:plaintext;text-align:start;color:var(--fc-ink)}
.fc-root .fc-pv-me{align-self:flex-end;max-width:88%;padding:6px 11px;border-radius:13px;background:var(--fc-fill2);unicode-bidi:plaintext;text-align:start;color:var(--fc-ink)}
.fc-root .fc-pv-cap{font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--fc-ink3)}
.fc-root .fc-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 2px}
.fc-root .fc-note{font-size:11px;color:var(--fc-ink3)}
.fc-root .fc-overlay{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.62);padding:16px}
.fc-root .fc-modal{display:flex;flex-direction:column;gap:10px;height:min(560px,78vh);color:var(--fc-ink)}
.fc-root .fc-logo .codicon{font-family:codicon !important;font-size:18px;color:#fff}
.fc-pop{width:372px;max-width:92vw;padding:0 !important;border-radius:16px !important;overflow:hidden;background:rgb(22,25,32) !important;color:#f3f4f6;box-shadow:0 24px 48px -12px rgba(0,0,0,.75),0 0 0 1px rgba(255,255,255,.12) !important;border:0 !important}
.fc-pop-scroll{max-height:min(720px,82vh);overflow-y:auto;overscroll-behavior:contain}
.fc-pop .fc-root{max-width:none}
.fc-chip-btn{display:inline-flex;align-items:center;justify-content:center;width:22px;height:18px;border:0;padding:0;border-radius:5px;background:transparent;color:var(--ui-text-secondary,#a9adb5);cursor:pointer;transition:color .12s,background .12s}
.fc-chip-btn:hover,.fc-chip-btn[data-state=open]{color:var(--ui-text-primary,#eee);background:color-mix(in srgb,var(--ui-text-primary,#fff) 9%,transparent)}
.fc-chip-btn .codicon{font-size:13px}
.fc-root .fc-list{flex:1;overflow-y:auto;border-radius:10px;border:1px solid var(--fc-line);padding:4px}
.fc-root .fcp-row{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;border:0;background:transparent;color:var(--fc-ink);padding:8px 10px;border-radius:7px;cursor:pointer;text-align:left}
.fc-root .fcp-row:hover{background:var(--fc-fill2)}
.fc-root .fcp-row[data-on]{background:color-mix(in srgb,var(--fc-acc) 22%,transparent)}
.fc-root .fcp-name{font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fc-root .fcp-sample{font-size:14px;color:var(--fc-ink2);direction:rtl;flex:none}
.fc-root .fc-fav{display:inline-flex;align-items:center;border:1px solid var(--fc-line);border-radius:999px;overflow:hidden;transition:all .12s}
.fc-root .fc-fav[data-on]{border-color:color-mix(in srgb,var(--fc-acc) 70%,transparent);background:color-mix(in srgb,var(--fc-acc) 20%,transparent)}
.fc-root .fc-fav[data-missing]{opacity:.6;border-style:dashed}
.fc-root .fc-fav-main{border:0;background:transparent;color:var(--fc-ink2);padding:5px 4px 5px 12px;font-size:12px;cursor:pointer;white-space:nowrap;max-width:150px;overflow:hidden;text-overflow:ellipsis}
.fc-root .fc-fav[data-on] .fc-fav-main{color:var(--fc-ink)}
.fc-root .fc-fav-main:hover{color:var(--fc-ink)}
.fc-root .fc-fav-x{border:0;background:transparent;color:var(--fc-ink3);width:18px;height:18px;margin-right:5px;border-radius:50%;cursor:pointer;font-size:13px;line-height:1;padding:0;display:grid;place-items:center}
.fc-root .fc-fav-x:hover{color:#ff8a80;background:rgba(255,138,128,.14)}
.fc-root .fc-tools{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.fc-root .fc-msg{font-size:11px;color:var(--fc-ink3);overflow-wrap:anywhere}
.fc-root .fcp-wrap{display:flex;align-items:center;gap:4px}
.fc-root .fcp-wrap .fcp-row{flex:1;min-width:0}
.fc-root .fcp-left{display:flex;align-items:center;gap:7px;min-width:0}
.fc-root .fcp-tag{flex:none;font-size:9.5px;letter-spacing:.04em;color:var(--fc-acc);border:1px solid color-mix(in srgb,var(--fc-acc) 50%,transparent);border-radius:999px;padding:1px 6px}
.fc-root .fcp-del{flex:none;width:24px;height:24px;border:0;border-radius:6px;background:transparent;color:var(--fc-ink3);cursor:pointer;font-size:15px;line-height:1}
.fc-root .fcp-del:hover{color:#ff8a80;background:rgba(255,138,128,.1)}
.fc-root .fc-empty{padding:14px;font-size:12px;color:var(--fc-ink3);text-align:center}
`

function mountPanelStyle() {
  let el = document.getElementById(PANEL_STYLE_ID)
  if (!el) {
    el = document.createElement('style')
    el.id = PANEL_STYLE_ID
    document.head.appendChild(el)
  }
  el.textContent = PANEL_CSS
}

function stacksFor(family) {
  return {
    body: `"${family}", system-ui, -apple-system, sans-serif`,
    heading: `"${family}", system-ui, sans-serif`
  }
}

// ---------- tiny element helper (jsx for one child, jsxs for arrays) ----------
function el(type, props, children, key) {
  const p = children === undefined ? (props || {}) : { ...(props || {}), children }
  return Array.isArray(children) ? jsxs(type, p, key) : jsx(type, p, key)
}
const on = b => (b ? 'true' : undefined)

function useEscape(active, fn) {
  useEffect(() => {
    if (!active) return
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); fn() } }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [active])
}

// ---------- components ----------
function Section({ title, hint, children }) {
  return el('section', { className: 'fc-sec' }, [
    el('div', { className: 'fc-sec-head' }, [
      el('span', { className: 'fc-sec-title' }, title),
      hint ? el('span', { className: 'fc-sec-hint' }, hint) : null
    ]),
    el('div', { className: 'fc-card' }, children)
  ])
}

function Slider({ label, desc, value, min, max, step, display, onChange, auto, onAuto, autoLabel = 'Auto', autoTitle = 'Use the app default size' }) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100))
  return el('div', { className: 'fc-field' }, [
    el('div', { className: 'fc-row' }, [
      el('div', {}, [
        el('div', { className: 'fc-label' }, label),
        desc ? el('div', { className: 'fc-desc' }, desc) : null
      ]),
      el('div', { className: 'fc-row-r' }, [
        onAuto ? el('button', { type: 'button', className: 'fc-mini', 'data-on': on(auto), title: autoTitle, onClick: onAuto }, autoLabel) : null,
        el('span', { className: 'fc-val', 'data-dim': on(auto) }, display)
      ])
    ]),
    el('input', {
      type: 'range', className: 'fc-range', min, max, step, value,
      'data-auto': on(auto), style: { '--p': pct + '%' },
      onChange: e => onChange(Number(e.target.value))
    })
  ])
}

function WidthInput({ value }) {
  const [text, setText] = useState(value)
  useEffect(() => { setText(value) }, [value])
  const apply = () => update({ chatWidth: cleanWidth(text) })
  return el('div', { className: 'fc-row' }, [
    el('input', {
      className: 'fc-input fc-mono', style: { minHeight: 0 }, spellCheck: false, value: text,
      placeholder: 'Custom: 768px, 50rem, 80%', onChange: e => setText(e.target.value),
      onKeyDown: e => { if (e.key === 'Enter') apply() }, onBlur: () => { if (text !== value) apply() }
    }),
    el('button', { type: 'button', className: 'fc-btn', onClick: apply }, 'Apply')
  ])
}

function Switch({ checked, onChange, label }) {
  return el('button', { type: 'button', role: 'switch', 'aria-checked': !!checked, 'aria-label': label, className: 'fc-switch', 'data-on': on(checked), onClick: () => onChange(!checked) })
}

function WeightPicker({ label, value, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const cur = WEIGHTS.find(w => w.value === value)
  useEscape(open, () => setOpen(false))
  useEffect(() => {
    if (!open) return
    const onDown = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', onDown, true)
    return () => document.removeEventListener('mousedown', onDown, true)
  }, [open])
  return el('div', { className: 'fc-dd', ref }, [
    el('span', { className: 'fc-label' }, label),
    el('button', { type: 'button', className: 'fc-select', onClick: () => setOpen(o => !o) }, [
      el('span', {}, cur ? cur.label : String(value)),
      el('span', { className: 'fc-caret' }, open ? '▲' : '▼')
    ]),
    open ? el('div', { className: 'fc-menu' }, WEIGHTS.map(w => el('button', {
      type: 'button', className: 'fc-opt', 'data-on': on(w.value === value),
      onClick: () => { onChange(w.value); setOpen(false) }
    }, [el('span', {}, w.label.replace(/ \d+$/, '')), el('span', { className: 'fc-opt-num' }, String(w.value))], w.value))) : null
  ])
}

function FontPicker({ title, script, current: cur, onPick, onClose }) {
  const [query, setQuery] = useState('')
  const [list, setList] = useState(scanCache[script])
  const [tick, setTick] = useState(0)
  const imported = useValue($imported)
  const msg = useValue($importMsg)
  const impSet = new Set(imported.map(r => r.family))
  useEscape(true, onClose)
  useEffect(() => () => { $importMsg.set('') }, [])
  useEffect(() => {
    let alive = true
    const scan = () => { if (!alive) return; scanCache[script] = probeInstalled(script); setList(scanCache[script]) }
    let t = null
    if (!scanCache[script]) t = setTimeout(scan, 30)
    // Embedded faces (Abar) only register once used; rescan after fonts settle.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(scan, 60)).catch(() => {})
    return () => { alive = false; if (t) clearTimeout(t) }
  }, [script, imported, tick])
  const rescan = () => { invalidateScan(); setList(null); setTick(x => x + 1) }

  const ql = query.trim().toLowerCase()
  const filtered = (list || []).filter(n => n.toLowerCase().includes(ql))
  // Each row renders in its own font: a class-per-row rule with !important
  // (inline styles can't carry !important, and the app forces button fonts).
  const rowCss = filtered.map((n, i) => `.fc-root .fcp-r${i}{font-family:"${q(n)}",sans-serif !important}`).join('\n')

  return el('div', { className: 'fc-root fc-pick' },
    el('div', { className: 'fc-modal', role: 'dialog', 'aria-label': title }, [
      el('style', { dangerouslySetInnerHTML: { __html: rowCss } }),
      el('div', { className: 'fc-row' }, [
        el('div', {}, [
          el('div', { className: 'fc-title' }, title),
          el('div', { className: 'fc-sub' }, list ? `${filtered.length} of ${list.length} installed fonts` : 'Scanning installed fonts…')
        ]),
        el('button', { type: 'button', className: 'fc-btn fc-ghost', onClick: onClose, 'aria-label': 'Back' }, '← Back')
      ]),
      el('div', { className: 'fc-tools' }, [
        el('button', { type: 'button', className: 'fc-btn', onClick: openFontFiles, title: 'Pick .ttf / .otf / .woff files from Finder' }, '+ Add font file'),
        el('button', { type: 'button', className: 'fc-mini', onClick: rescan, title: 'Scan installed fonts again' }, 'Rescan'),
        imported.length ? el('span', { className: 'fc-msg' }, `${impSet.size} imported`) : null
      ]),
      msg ? el('div', { className: 'fc-msg' }, msg) : null,
      el('input', { className: 'fc-input', placeholder: 'Search fonts…', value: query, onChange: e => setQuery(e.target.value), autoFocus: true, spellCheck: false }),
      el('div', { className: 'fc-list' },
        !list
          ? el('div', { className: 'fc-empty' }, 'Scanning installed fonts…')
          : filtered.length
          ? filtered.map((n, i) => {
              const isImp = impSet.has(n)
              const row = el('button', {
                type: 'button', className: 'fcp-row', 'data-on': on(n === cur), onClick: () => onPick(n)
              }, [
                el('span', { className: 'fcp-left' }, [
                  el('span', { className: 'fcp-name fcp-r' + i }, n),
                  isImp ? el('span', { className: 'fcp-tag' }, 'Imported') : null
                ]),
                script === 'fa' ? el('span', { className: 'fcp-sample fcp-r' + i }, 'سلام ۱۲۳') : (n === cur ? el('span', { className: 'fc-opt-num' }, '✓') : null)
              ], isImp ? undefined : n)
              return isImp
                ? el('div', { className: 'fcp-wrap' }, [
                    row,
                    el('button', { type: 'button', className: 'fcp-del', title: `Remove imported ${n}`, 'aria-label': `Remove imported ${n}`, onClick: () => removeImportedFamily(n) }, '×')
                  ], n)
                : row
            })
          : el('div', { className: 'fc-empty' }, 'No matching font')
      ),
      el('div', { className: 'fc-foot' }, [
        el('span', { className: 'fc-note' }, 'Esc to go back'),
        el('button', { type: 'button', className: 'fc-btn', onClick: onClose }, 'Cancel')
      ])
    ])
  )
}

function applyFamily(value) {
  if (value === 'System') {
    update({ family: 'System', body: 'system-ui, -apple-system, sans-serif', heading: 'system-ui, sans-serif' })
    return
  }
  const st = stacksFor(value)
  update({ family: value, body: st.body, heading: st.heading })
}

// One chip per family: picking another cut of Abar replaces the Abar chip.
function addFavorite(name) {
  if (!name) return
  const root = familyRoot(name)
  const favs = (current.favorites || []).filter(f => f !== name && !(name !== 'System' && f !== 'System' && familyRoot(f) === root))
  favs.unshift(name)
  update({ favorites: favs.slice(0, MAX_FAVORITES) })
}
function removeFavorite(name) {
  update({ favorites: (current.favorites || []).filter(f => f !== name) })
}
function addFavoriteEn(name) {
  if (!name || name === '__custom__') return
  const favs = (current.favoritesEn || []).filter(f => f !== name)
  favs.unshift(name)
  update({ favoritesEn: favs.slice(0, MAX_FAVORITES) })
}
function removeFavoriteEn(name) {
  update({ favoritesEn: (current.favoritesEn || []).filter(f => f !== name) })
}
function enFavLabel(name) {
  const f = EN_FONTS.find(x => x.value === name)
  return f && f.value === name ? f.label.replace(/ \((serif|mono|script)\)$/, '') : name
}
// Curated entries resolve through local() aliases (SF Pro -> -apple-system),
// so only probe names that are not in the curated list.
function enMissing(name) {
  if (EN_FONTS.some(f => f.value === name)) return false
  return !probeWidth(name, 'en')
}
function FavChip({ id, label, active, missing, onApply, onRemove }) {
  return el('div', { className: 'fc-fav', 'data-on': on(active), 'data-missing': on(missing) }, [
    el('button', {
      type: 'button', className: 'fc-fav-main',
      title: missing ? `${id} is not available on this Mac` : id,
      onClick: onApply
    }, missing ? [label, el('span', { className: 'fc-chip-sub' }, 'missing')] : label),
    el('button', {
      type: 'button', className: 'fc-fav-x', title: `Remove ${label} from favorites`, 'aria-label': `Remove ${label} from favorites`,
      onClick: onRemove
    }, '×')
  ])
}

function favLabel(name) {
  if (name === 'System') return 'System'
  const root = familyRoot(name)
  return root && root !== name && detectFamilies(name).length > 1 ? root : name
}

function enLabel(s) {
  if (s.englishFont === '__custom__') return (s.englishFontCustom || '').trim() || 'Custom'
  const f = EN_FONTS.find(x => x.value === s.englishFont)
  return f && f.value === s.englishFont ? f.label : s.englishFont
}

function FontControls() {
  const s = useSettings()
  const [picker, setPicker] = useState(null) // null | 'fa' | 'en'
  const [families, setFamilies] = useState([])
  const [avail, setAvail] = useState({})
  const [adv, setAdv] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const imported = useValue($imported)
  useEffect(() => {
    if (!confirmReset) return
    const t = setTimeout(() => setConfirmReset(false), 3000)
    return () => clearTimeout(t)
  }, [confirmReset])
  const onReset = () => {
    if (!confirmReset) { setConfirmReset(true); return }
    setConfirmReset(false)
    setSettings({ ...DEFAULTS })
  }

  useEffect(() => { setFamilies(s.family === 'System' ? [] : detectFamilies(s.family)) }, [s.family])
  useEffect(() => {
    let alive = true
    const run = () => {
      if (!alive) return
      const a = {}
      ;(current.favorites || []).forEach(n => { a[n] = n === 'System' || probeWidth(n, 'fa') })
      setAvail(a)
    }
    run()
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run).catch(() => {})
    return () => { alive = false }
  }, [(s.favorites || []).join('|'), imported.length])

  const root = familyRoot(s.family)
  const favOn = n => s.family === n || (n !== 'System' && familyRoot(n) === root && families.includes(s.family))
  const tabV = s.tabSize || APP_CHROME_SIZE
  const sesV = s.sessionSize || APP_CHROME_SIZE

  if (picker) {
    return el(FontPicker, {
      title: picker === 'en' ? 'English font' : 'Persian font',
      script: picker,
      current: picker === 'en' ? s.englishFont : s.family,
      onPick: name => {
        if (picker === 'en') { update({ englishFont: name }); addFavoriteEn(name) }
        else { applyFamily(name); addFavorite(name) }
        setPicker(null)
      },
      onClose: () => setPicker(null)
    })
  }

  return el('div', { className: 'fc-root' }, [
    // Header
    el('header', { className: 'fc-head' }, [
      el('div', { className: 'fc-logo' }, el('i', { className: 'codicon codicon-text-size' })),
      el('div', {}, [
        el('div', { className: 'fc-title' }, NAME),
        el('div', { className: 'fc-sub' }, 'Fonts, sizes & chat width')
      ]),
      el('span', { className: 'fc-badge' }, 'v' + VERSION)
    ]),

    // Persian font
    el(Section, { title: 'Persian font', hint: 'Chat + interface' }, [
      (s.favorites || []).length
        ? el('div', { className: 'fc-chips' }, s.favorites.map(n => {
            const label = favLabel(n)
            const missing = avail[n] === false
            return el('div', { className: 'fc-fav', 'data-on': on(favOn(n)), 'data-missing': on(missing) }, [
              el('button', {
                type: 'button', className: 'fc-fav-main',
                title: missing ? `${n} is not available on this Mac` : n,
                onClick: () => applyFamily(n)
              }, missing ? [label, el('span', { className: 'fc-chip-sub' }, 'missing')] : label),
              el('button', {
                type: 'button', className: 'fc-fav-x', title: `Remove ${label} from favorites`, 'aria-label': `Remove ${label} from favorites`,
                onClick: () => removeFavorite(n)
              }, '×')
            ], n)
          }))
        : el('div', { className: 'fc-sec-hint' }, 'Pick a font with Browse… and it will stay here for quick switching.'),
      el('div', { className: 'fc-cur' }, [
        el('div', { className: 'fc-cur-sample' }, 'سلام'),
        el('div', { className: 'fc-cur-info' }, [
          el('div', { className: 'fc-cur-name' }, s.family),
          el('div', { className: 'fc-cur-meta' }, families.length > 1 ? `${families.length} cuts available` : 'Active face')
        ]),
        el('button', { type: 'button', className: 'fc-btn', onClick: () => setPicker('fa') }, 'Browse…')
      ]),
      families.length > 1 ? el('div', { className: 'fc-field' }, [
        el('span', { className: 'fc-label' }, 'Cut'),
        el('div', { className: 'fc-chips' }, families.map(f => el('button', {
          type: 'button', className: 'fc-chip', 'data-on': on(f === s.family), onClick: () => applyFamily(f)
        }, f.slice(familyRoot(f).length).trim() || 'Regular', f)))
      ]) : null
    ]),

    // English font
    el(Section, { title: 'English font', hint: 'Latin letters & numbers' }, [
      el('div', { className: 'fc-row' }, [
        el('div', {}, [
          el('div', { className: 'fc-label' }, 'Separate English face'),
          el('div', { className: 'fc-desc' }, s.separate ? `Latin text uses ${enLabel(s)}` : 'Latin text uses the Persian font')
        ]),
        el(Switch, { checked: !!s.separate, label: 'Separate English face', onChange: v => update({ separate: v }) })
      ]),
      s.separate ? el('div', { className: 'fc-chips' }, [
        ...(s.favoritesEn || []).map(n => el(FavChip, {
          id: n, label: enFavLabel(n), active: s.englishFont === n, missing: enMissing(n),
          onApply: () => update({ englishFont: n }), onRemove: () => removeFavoriteEn(n)
        }, undefined, n)),
        el('button', { type: 'button', className: 'fc-chip', 'data-on': on(s.englishFont === '__custom__'), onClick: () => update({ englishFont: '__custom__' }) }, 'Custom…', '__custom__')
      ]) : null,
      s.separate ? el('div', { className: 'fc-row' }, [
        el('div', { className: 'fc-cur-info' }, [
          el('div', { className: 'fc-cur-name' }, enLabel(s)),
          el('div', { className: 'fc-cur-meta' }, 'Current English font')
        ]),
        el('button', { type: 'button', className: 'fc-btn', onClick: () => setPicker('en') }, 'Browse…')
      ]) : null,
      s.separate && s.englishFont === '__custom__' ? el('input', {
        className: 'fc-input', placeholder: 'Installed font name, e.g. Inter', spellCheck: false,
        value: s.englishFontCustom || '', onChange: e => update({ englishFontCustom: e.target.value })
      }) : null
    ]),

    // Chat text
    el(Section, { title: 'Chat text', hint: 'Messages' }, [
      el(Slider, { label: 'Hermes replies', desc: 'Text written by Hermes', value: s.size, min: 12, max: 24, step: 1, display: `${s.size}px`, onChange: v => update({ size: v }) }),
      el(Slider, {
        label: 'My messages', desc: 'What you send', value: s.userSize || s.size, min: 12, max: 24, step: 1,
        auto: !s.userSize, autoLabel: 'Same', autoTitle: 'Follow the Hermes replies size',
        display: `${s.userSize || s.size}px`,
        onChange: v => update({ userSize: v }), onAuto: () => update({ userSize: 0 })
      }),
      el(Slider, { label: 'Line height', value: s.lineHeight, min: 1.2, max: 2.5, step: 0.05, display: Number(s.lineHeight).toFixed(2), onChange: v => update({ lineHeight: v }) }),
      el('div', { className: 'fc-grid2' }, [
        el(WeightPicker, { label: 'Body weight', value: s.weight, onChange: v => update({ weight: v }) }),
        el(WeightPicker, { label: 'Heading weight', value: s.headingWeight, onChange: v => update({ headingWeight: v }) })
      ])
    ]),

    // Interface titles (new in v2)
    el(Section, { title: 'Interface titles', hint: 'Independent of chat text' }, [
      el(Slider, {
        label: 'Tab titles', desc: 'Top tab strip & pane tabs',
        value: tabV, min: 11, max: 18, step: 0.5, auto: !s.tabSize,
        display: `${tabV}px`,
        onChange: v => update({ tabSize: v }), onAuto: () => update({ tabSize: 0 })
      }),
      el(Slider, {
        label: 'Session titles', desc: 'Chat list in the sidebar',
        value: sesV, min: 11, max: 18, step: 0.5, auto: !s.sessionSize,
        display: `${sesV}px`,
        onChange: v => update({ sessionSize: v }), onAuto: () => update({ sessionSize: 0 })
      })
    ]),

    // Chat width (absorbed from the standalone chat-width plugin)
    el(Section, { title: 'Chat width', hint: 'Messages + composer' }, [
      el('div', { className: 'fc-chips' }, WIDTH_PRESETS.map(w => el('button', {
        type: 'button', className: 'fc-chip', 'data-on': on(s.chatWidth === w.value), title: w.value,
        onClick: () => update({ chatWidth: w.value })
      }, [w.label, el('span', { className: 'fc-chip-sub' }, w.value === '100%' ? '100%' : w.value.replace('px', ''))], w.value))),
      el(Slider, {
        label: 'Width', desc: s.chatWidth === '100%' ? 'Full width (Hermes default)' : (widthPx(s.chatWidth) ? 'Drag to fine-tune' : 'Custom CSS width'),
        value: widthPx(s.chatWidth) || (s.chatWidth === '100%' ? WIDTH_MAX : 768), min: WIDTH_MIN, max: WIDTH_MAX, step: 10,
        auto: s.chatWidth === '100%',
        display: s.chatWidth === '100%' ? 'Full' : s.chatWidth,
        onChange: v => update({ chatWidth: v + 'px' })
      }),
      el(WidthInput, { value: s.chatWidth })
    ]),

    // Live preview
    el('section', { className: 'fc-sec' }, [
      el('div', { className: 'fc-sec-head' }, [el('span', { className: 'fc-sec-title' }, 'Preview'), el('span', { className: 'fc-sec-hint' }, 'Live')]),
      el('div', { className: 'fc-pv' }, [
        el('div', { className: 'fc-pv-chrome' }, [
          el('span', { className: 'fc-pv-cap' }, 'Tabs'),
          el('div', { className: 'fc-pv-tabs' }, [
            el('span', { className: 'fc-pv-tab' }, 'بهبود فونت هرمس'),
            el('span', { className: 'fc-pv-tab', 'data-dim': 'true' }, 'Market dashboard')
          ]),
          el('span', { className: 'fc-pv-cap' }, 'Sessions'),
          el('div', { className: 'fc-pv-ses' }, [
            el('span', { className: 'fc-pv-ses-t' }, 'بررسی پلاگین فونت فارسی'),
            el('span', { className: 'fc-pv-ses-m' }, '8m')
          ])
        ]),
        el('div', { className: 'fc-pv-me' }, 'پیام من: فونت چت رو درشت تر کن 🙂'),
        el('div', { className: 'fc-pv-text fc-pv-head' }, 'تیتر نمونه Quick Brown Fox'),
        el('div', { className: 'fc-pv-text fc-pv-body' }, 'سلام حسن! این یک متن نمونه برای بررسی فونت است؛ با English words و اعداد ۱۲۳۴ و 2026 در یک خط.')
      ])
    ]),

    // Advanced
    el('section', { className: 'fc-sec' }, [
      el('button', { type: 'button', className: 'fc-btn fc-ghost fc-adv', 'aria-expanded': adv, onClick: () => setAdv(a => !a) }, [el('span', { className: 'fc-caret' }, adv ? '▼' : '▶'), 'Advanced · CSS stacks']),
      adv ? el('div', { className: 'fc-card' }, [
        el('div', { className: 'fc-field' }, [
          el('span', { className: 'fc-label' }, 'Body stack'),
          el('textarea', { className: 'fc-input fc-mono', rows: 2, spellCheck: false, value: s.body, onChange: e => update({ body: e.target.value }) })
        ]),
        el('div', { className: 'fc-field' }, [
          el('span', { className: 'fc-label' }, 'Heading stack'),
          el('textarea', { className: 'fc-input fc-mono', rows: 2, spellCheck: false, value: s.heading, onChange: e => update({ heading: e.target.value }) })
        ])
      ]) : null
    ]),

    // Footer
    el('footer', { className: 'fc-foot' }, [
      el('span', { className: 'fc-note' }, 'Applies instantly · saved automatically'),
      el('button', { type: 'button', className: 'fc-btn fc-ghost fc-danger', 'data-on': on(confirmReset), onClick: onReset }, confirmReset ? 'Click again to reset' : 'Reset all')
    ])
  ])
}

// Icon-only statusbar chip; the button sits directly under PopoverTrigger
// (no Tip wrapper) so the popover anchors to the chip, not the page top.
function StatusChip() {
  const open = useValue($open)
  return jsxs(Popover, {
    open,
    onOpenChange: v => $open.set(Boolean(v)),
    children: [
      jsx(PopoverTrigger, {
        asChild: true,
        children: jsx('button', {
          type: 'button', className: 'fc-chip-btn', title: NAME, 'aria-label': NAME,
          children: jsx('i', { className: 'codicon codicon-text-size' })
        })
      }),
      jsx(PopoverContent, {
        align: 'end', side: 'top', sideOffset: 8, className: 'fc-pop',
        style: { width: 372, maxWidth: '92vw' },
        children: jsx('div', { className: 'fc-pop-scroll', children: jsx(FontControls, {}) })
      })
    ]
  })
}

export default {
  id: ID, // must match the folder name
  name: NAME,
  version: VERSION,
  register(ctx) {
    pluginCtx = ctx
    mountPanelStyle()
    mountStyle(current)

    // Apply saved settings immediately — no need to open the pane.
    Promise.resolve(ctx.storage.get('settings'))
      .then(saved => setSettings(normalize(saved), false))
      .catch(() => setSettings({ ...DEFAULTS }, false))
      .then(() => loadImported())
      .catch(() => {})

    if (typeof ctx.onDispose === 'function') {
      ctx.onDispose(() => {
        clearTimeout(saveTimer)
        listeners.clear()
        if (probeEl) { probeEl.remove(); probeEl = null }
        if (fileInput) { fileInput.remove(); fileInput = null }
        importedFaces.forEach(f => { try { document.fonts.delete(f) } catch (e) {} })
        importedFaces.clear()
        importedRecs.clear()
        clearAliases()
        const p = document.getElementById(PANEL_STYLE_ID)
        if (p) p.remove()
      })
    }

    ctx.register({
      id: ID + '-chip',
      area: STATUSBAR_AREAS.right,
      render: () => jsx(StatusChip, {})
    })
    ctx.register({
      id: ID + '-cmd',
      area: PALETTE_AREA,
      data: { id: 'font.open', label: NAME + ': fonts & chat width', keywords: ['import font', 'add font file', 'font', 'فونت', 'persian', 'width', 'chat width', 'عرض', 'typography', 'typeface', 'font size', 'line height', 'tab', 'session title'], run: () => $open.set(true) }
    })
  }
}
