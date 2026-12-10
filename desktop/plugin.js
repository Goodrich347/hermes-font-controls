import { host, PALETTE_AREA, ROUTES_AREA, SIDEBAR_NAV_AREA } from '@hermes/plugin-sdk'
import { useEffect, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'

const ID = 'font-controls'
let pluginCtx

const DEFAULTS = {
  family: 'Abar Mid',
  body: '"Abar Mid", "Abar High", system-ui, -apple-system, sans-serif',
  heading: '"Abar High", "Abar Mid", system-ui, sans-serif',
  size: 16,
  lineHeight: 1.75,
  weight: 400,
  headingWeight: 700,
  separate: true, // English => Helvetica (latin-scoped face) by default
  englishFont: 'Helvetica',
  englishFontCustom: 'Inter'
}

// Candidate fonts probed against the system for the picker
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
  "Billie Eilish ",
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
  "DIN Alternate",
  "DIN Condensed",
  "Damascus",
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
  "Noto Sans Myanmar",
  "Noto Sans NKo",
  "Noto Sans Oriya",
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
  "Rockwell",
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
  { value: '__custom__', label: 'سفارشی (نام فونت را بنویسید)' }
]

const PRESETS = [
  { label: 'Abar', value: 'Abar Mid' },
  { label: 'Vazirmatn', value: 'Vazirmatn' },
  { label: 'Estedad', value: 'Estedad' },
  { label: 'System', value: 'System' }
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

// Reliable font detection: measure rendered width against a monospace fallback.
// (document.fonts.check() returns true even for non-existent fonts — useless here.)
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
    const w2 = probeEl.offsetWidth
    return w1 !== w2
  } catch (e) {
    return false
  }
}

function detectFamilies(name) {
  const root = FAMILY_SUFFIXES.reduce((r, s) => (r.endsWith(s) ? r.slice(0, -s.length) : r), name || '')
  return FAMILY_SUFFIXES.map(s => root + s).filter(v => probeWidth(v))
}

function probeInstalled(script) {
  const names = new Set(FONT_CANDIDATES)
  EN_FONTS.forEach(f => { if (f.value !== '__custom__') names.add(f.value) })
  const out = []
  names.forEach(n => { if (probeWidth(n, script)) out.push(n) })
  return out.sort((a, b) => a.localeCompare(b))
}

function mountStyle(settings) {
  let el = document.getElementById('hermes-font-controls-style')
  if (!el) {
    el = document.createElement('style')
    el.id = 'hermes-font-controls-style'
    document.head.appendChild(el)
  }

  const en = EN_FONTS.find(f => f.value === settings.englishFont)
  const customFamily = settings.englishFontCustom && settings.englishFontCustom.trim()
  const latinSrcs = en
    ? (en.value === '__custom__'
        ? (customFamily ? `local('${customFamily}')` : "local('Helvetica')")
        : en.srcs)
    : (settings.englishFont && settings.englishFont !== '__custom__'
        ? `local('${settings.englishFont}')`
        : "local('Helvetica')")
  const faceName = 'font-controls-latin-' + String(settings.englishFont || 'x').replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 24)
  const latinFace = settings.separate
    ? `@font-face {
        font-family: '${faceName}';
        font-style: normal;
        font-weight: 100 900;
        src: ${latinSrcs};
        unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
      }`
    : ''

  const bodyStack = settings.separate
    ? `"${faceName}", ${settings.body}`
    : settings.body
  const headingStack = settings.separate
    ? `"${faceName}", ${settings.heading}`
    : settings.heading

  el.textContent = `
    ${latinFace}
    :root {
      color-scheme: dark;
      --hermes-user-font-size: ${settings.size}px;
      --hermes-user-line-height: ${settings.lineHeight};
      --hermes-user-weight: ${settings.weight};
      --hermes-user-heading-weight: ${settings.headingWeight};
      /* The chat's prose font comes from these app vars — override them so the
         selected stack (incl. the Helvetica latin face) actually reaches messages. */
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
    /* The chat text is the app's MARKDOWN (.aui-md), not generic .prose — target
       the real slots so family, size, line-height AND the body weight actually
       reach messages. Keep strong/h/headings substantive, code mono. */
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
    [data-slot="aui_assistant-message-content"] .aui-md :where(strong, b) {
      font-weight: 700 !important;
    }
    [data-slot="aui_assistant-message-content"] .aui-md :where(h1, h2, h3, h4, h5, h6) {
      font-family: ${headingStack} !important;
      font-weight: var(--hermes-user-heading-weight) !important;
    }
    code, pre, kbd, samp {
      /* Space Grotesk for code (user override, Aug 2026). NOT monospace — multi-line
         code won't column-align; remove the first face to revert to system mono. */
      font-family: "Space Grotesk", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
    }
  `
}

function stacksFor(family) {
  return {
    body: `"${family}", system-ui, -apple-system, sans-serif`,
    heading: `"${family}", system-ui, sans-serif`
  }
}

function FontPicker({ title, installed, scanning, onPick, onClose }) {
  const [query, setQuery] = useState('')
  const filtered = scanning ? [] : installed.filter(n => n.toLowerCase().includes(query.toLowerCase()))
  const inputStyle = { width: '100%', borderRadius: 6, border: '1px solid var(--ui-stroke-secondary, #3a3a3a)', background: 'transparent', padding: '6px 10px', fontSize: 13, color: 'var(--ui-text-primary, #eee)' }
  // Each row renders its font name in that font itself. A class-per-row stylesheet
  // rule (specificity beats the plugin's generic `button` rule) is the only way —
  // a `!important` inside a React inline style value is invalid and dropped.
  const rowCss = filtered.map((n, i) => `.fcp-r${i}{font-family:"${String(n).replace(/(["\\])/g, '\\$1')}",sans-serif !important}`).join('\n')

  return jsx('div', {
    style: { position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.65)', padding: 16 },
    onClick: onClose,
    children: jsxs('div', {
      style: { display: 'flex', flexDirection: 'column', gap: 10, width: 420, maxWidth: '90vw', height: 420, maxHeight: '80vh', borderRadius: 12, border: '1px solid var(--ui-stroke-secondary, #3a3a3a)', background: 'var(--ui-bg, #1c1c1e)', boxShadow: '0 20px 60px rgba(0,0,0,0.6)', padding: 14, color: 'var(--ui-text-primary, #eee)' },
      onClick: e => e.stopPropagation(),
      children: [
        jsx('style', { dangerouslySetInnerHTML: { __html: rowCss } }),
        jsxs('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, children: [
          jsx('div', { style: { fontWeight: 600, fontSize: 14 }, children: title }),
          jsx('button', {
            style: { border: 'none', background: 'transparent', color: 'var(--ui-text-tertiary, #999)', fontSize: 15, cursor: 'pointer', padding: '4px 8px', borderRadius: 6 },
            type: 'button', onClick: onClose, children: '✕'
          })
        ] }),
        jsx('input', { style: inputStyle, placeholder: 'جست‌وجو…', value: query, onChange: e => setQuery(e.target.value), autoFocus: true }),
        jsx('div', {
          style: { flex: 1, overflowY: 'auto', border: '1px solid var(--ui-stroke-secondary, #3a3a3a)', borderRadius: 8 },
          children: scanning
            ? jsx('div', { style: { padding: 12, fontSize: 12, color: 'var(--ui-text-tertiary, #999)' }, children: 'در حال بارگذاری فونت‌های سیستم…' })
            : filtered.length
            ? filtered.map((n, i) => jsx('button', {
                key: n,
                type: 'button',
                className: `fcp-r${i}`,
                style: { display: 'block', width: '100%', textAlign: 'left', border: 'none', background: 'transparent', padding: '7px 10px', fontSize: 13, color: 'var(--ui-text-primary, #eee)', cursor: 'pointer' },
                onMouseEnter: e => { e.currentTarget.style.background = 'var(--chrome-action-hover, rgba(255,255,255,0.08))' },
                onMouseLeave: e => { e.currentTarget.style.background = 'transparent' },
                onClick: () => onPick(n),
                children: n
              }, n))
            : jsx('div', { style: { padding: 12, fontSize: 12, color: 'var(--ui-text-tertiary, #999)' }, children: 'فونتی یافت نشد' })
        }),
        jsx('div', { style: { display: 'flex', justifyContent: 'flex-end' }, children: jsx('button', {
          style: { border: '1px solid var(--ui-stroke-secondary, #3a3a3a)', background: 'transparent', color: 'var(--ui-text-primary, #eee)', padding: '6px 14px', borderRadius: 8, fontSize: 13, cursor: 'pointer' },
          type: 'button', onClick: onClose, children: 'انصراف'
        }) })
      ]
    })
  })
}

const rowLabel = { fontSize: 12, fontWeight: 600, color: 'var(--ui-text-secondary, #aaa)', marginBottom: 4, marginTop: 8 }
const fieldStyle = { width: '100%', borderRadius: 6, border: '1px solid var(--ui-stroke-secondary, #3a3a3a)', background: 'transparent', padding: '6px 10px', fontSize: 12.5, color: 'var(--ui-text-primary, #eee)', fontFamily: 'inherit' }
const chipBtn = (on) => ({
  border: on ? '1px solid var(--ui-accent, #0053fd)' : '1px solid var(--ui-stroke-secondary, #3a3a3a)',
  background: on ? 'color-mix(in srgb, var(--ui-accent, #0053fd) 18%, transparent)' : 'transparent',
  color: on ? 'var(--ui-text-primary, #eee)' : 'var(--ui-text-secondary, #aaa)',
  padding: '4px 10px', borderRadius: 7, fontSize: 12, cursor: 'pointer'
})

function WeightPicker({ label, value, onChange }) {
  const [open, setOpen] = useState(false)
  const cur = WEIGHTS.find(w => w.value === value) || WEIGHTS[3]
  return jsxs('div', { style: { flex: 1, position: 'relative' }, children: [
    jsx('div', { style: { fontSize: 12, color: 'var(--ui-text-secondary, #aaa)', marginBottom: 2 }, children: label }),
    jsx('button', {
      type: 'button',
      onClick: () => setOpen(o => !o),
      style: { ...fieldStyle, textAlign: 'right', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', background: 'rgba(255,255,255,0.05)' },
      children: jsxs('span', { style: { display: 'flex', width: '100%', justifyContent: 'space-between', gap: 4 }, children: [
        jsx('span', { children: cur.label }),
        jsx('span', { style: { color: 'var(--ui-text-tertiary, #999)', fontSize: 11 }, children: open ? '▲' : '▼' })
      ] })
    }),
    open && jsx('div', {
      style: { position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, zIndex: 30, maxHeight: 230, overflowY: 'auto', border: '1px solid var(--ui-stroke-secondary, #3a3a3a)', borderRadius: 8, background: 'var(--ui-bg, #1c1c1e)', boxShadow: '0 12px 32px rgba(0,0,0,0.55)' },
      children: WEIGHTS.map(w => jsx('button', {
        key: w.value, type: 'button',
        onClick: () => { onChange(w.value); setOpen(false) },
        style: { display: 'block', width: '100%', textAlign: 'right', border: 'none', background: w.value === value ? 'rgba(0,83,253,0.2)' : 'transparent', color: 'var(--ui-text-primary, #eee)', padding: '7px 10px', fontSize: 12, cursor: 'pointer', fontWeight: `${w.value} !important` },
        children: w.label
      }, w.value))
    })
  ] })
}

function FontControls() {
  const [settings, setSettings] = useState(DEFAULTS)
  const [ready, setReady] = useState(false)
  const [picker, setPicker] = useState(null) // null | 'fa' | 'en'
  const [families, setFamilies] = useState([])
  const [installed, setInstalled] = useState(null) // null until scanned
  const [scanning, setScanning] = useState(false)
  const cachedInstalled = { fa: null, en: null }

  useEffect(() => {
    let active = true
    Promise.resolve(pluginCtx.storage.get('settings')).then(saved => {
      if (!active) return
      const next = saved && typeof saved === 'object' ? { ...DEFAULTS, ...saved } : DEFAULTS
      setSettings(next)
      setFamilies(detectFamilies(next.family))
      mountStyle(next)
      setReady(true)
    }).catch(() => {
      mountStyle(DEFAULTS)
      setFamilies(detectFamilies(DEFAULTS.family))
      setReady(true)
    })
    return () => { active = false }
  }, [])

  // Re-scan once all webfonts (e.g. embedded Abar) are loaded, then scan lazily
  useEffect(() => {
    let ok = true
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!ok) return
        cachedInstalled[picker] = null
        if (picker) { setInstalled(probeInstalled(picker)); setScanning(false) }
      }).catch(() => {})
    }
    return () => { ok = false }
  }, [picker])

  // Scan installed fonts the first time the picker opens (and cache it per script)
  useEffect(() => {
    if (!picker) return
    if (cachedInstalled[picker]) { setInstalled(cachedInstalled[picker]); return }
    setScanning(true)
    const t = setTimeout(() => {
      cachedInstalled[picker] = probeInstalled(picker)
      setInstalled(cachedInstalled[picker])
      setScanning(false)
    }, 30)
    return () => clearTimeout(t)
  }, [picker])

  // Close picker with Escape
  useEffect(() => {
    if (!picker) return
    const onKey = e => { if (e.key === 'Escape') setPicker(null) }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [picker])

  const update = patch => {
    const next = { ...settings, ...patch }
    setSettings(next)
    mountStyle(next)
    Promise.resolve(pluginCtx.storage.set('settings', next)).catch(() => {})
  }

  const applyFamily = (value, patch = {}) => {
    if (value === 'System') {
      setFamilies([])
      update({ family: 'System', body: 'system-ui, -apple-system, sans-serif', heading: 'system-ui, sans-serif', ...patch })
      return
    }
    setFamilies(detectFamilies(value))
    const stacks = stacksFor(value)
    update({ family: value, body: stacks.body, heading: stacks.heading, ...patch })
  }

  const en = EN_FONTS.find(f => f.value === settings.englishFont) || EN_FONTS[0]

  return jsxs('div', {
    style: { padding: 14, display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 340 },
    children: [
      // Presets
      jsx('div', { style: { fontSize: 12, fontWeight: 600, color: 'var(--ui-text-secondary, #aaa)', marginBottom: 6 }, children: 'پیش‌تنظیم' }),
      jsxs('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }, children: [
        ...PRESETS.map(p => jsx('button', {
          key: p.value, type: 'button',
          style: chipBtn(settings.family === p.value),
          onClick: () => applyFamily(p.value),
          children: p.label
        }, p.value))
      ] }),

      // Persian family
      jsx('div', { style: rowLabel, children: 'فونت فارسی' }),
      jsxs('div', { style: { display: 'flex', gap: 6, alignItems: 'center' }, children: [
        jsx('div', { style: { flex: 1, fontSize: 12.5, color: 'var(--ui-text-primary, #eee)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }, children: settings.family }),
        families.length > 1 && jsx('select', {
          value: settings.family,
          onChange: e => applyFamily(e.target.value),
          style: fieldStyle,
          children: families.map(f => jsx('option', { key: f, value: f }, f))
        }),
        jsx('button', { type: 'button', style: { border: '1px solid var(--ui-stroke-secondary, #3a3a3a)', background: 'transparent', color: 'var(--ui-text-primary, #eee)', padding: '4px 10px', borderRadius: 7, fontSize: 12, cursor: 'pointer' }, onClick: () => setPicker('fa'), children: 'انتخاب…' })
      ] }),

      // Body stack (editable)
      jsx('div', { style: rowLabel, children: 'استک بدنه (CSS)' }),
      jsx('input', {
        style: { ...fieldStyle, direction: 'ltr', textAlign: 'left', fontFamily: 'ui-monospace, monospace', fontSize: 11.5 },
        value: settings.body, spellCheck: false,
        onChange: e => update({ body: e.target.value })
      }),

      // Heading stack (editable)
      jsx('div', { style: rowLabel, children: 'استک تیتر (CSS)' }),
      jsx('input', {
        style: { ...fieldStyle, direction: 'ltr', textAlign: 'left', fontFamily: 'ui-monospace, monospace', fontSize: 11.5 },
        value: settings.heading, spellCheck: false,
        onChange: e => update({ heading: e.target.value })
      }),

      // English separation
      jsxs('label', { style: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, fontSize: 12.5, cursor: 'pointer', color: 'var(--ui-text-primary, #eee)' }, children: [
        jsx('input', { type: 'checkbox', checked: !!settings.separate, onChange: e => update({ separate: e.target.checked }) }),
        'فونت انگلیسی جداگانه'
      ] }),
      settings.separate && jsx('button', {
        type: 'button',
        onClick: () => setPicker('en'),
        style: { ...fieldStyle, flex: 1, marginTop: 6, textAlign: 'right', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 12px', background: 'rgba(255,255,255,0.05)' },
        children: jsxs('span', { style: { display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'space-between', gap: 6 }, children: [
          jsx('span', { style: { color: 'var(--ui-text-primary, #eee)' }, children: settings.englishFont === '__custom__' ? (settings.englishFontCustom || 'سفارشی') : (en && en.value === settings.englishFont ? en.label : settings.englishFont) }),
          jsx('span', { style: { color: 'var(--ui-text-tertiary, #999)', fontSize: 11 }, children: 'انتخاب ⌄' })
        ] })
      }),
      settings.separate && settings.englishFont === '__custom__' && jsx('input', {
        style: { ...fieldStyle, marginTop: 6, direction: 'ltr', textAlign: 'left' },
        placeholder: 'نام فونت انگلیسی…',
        value: settings.englishFontCustom,
        onChange: e => update({ englishFontCustom: e.target.value })
      }),

      // Size + line-height
      jsxs('div', { style: { display: 'flex', gap: 14, marginTop: 8 }, children: [
        jsxs('div', { style: { flex: 1 }, children: [
          jsx('div', { style: { fontSize: 12, color: 'var(--ui-text-secondary, #aaa)', marginBottom: 2 }, children: `اندازه: ${settings.size}px` }),
          jsx('input', { type: 'range', min: 12, max: 24, step: 1, value: settings.size, onChange: e => update({ size: Number(e.target.value) }), style: { width: '100%' } })
        ] }),
        jsxs('div', { style: { flex: 1 }, children: [
          jsx('div', { style: { fontSize: 12, color: 'var(--ui-text-secondary, #aaa)', marginBottom: 2 }, children: `ارتفاع خط: ${settings.lineHeight}` }),
          jsx('input', { type: 'range', min: 1.2, max: 2.5, step: 0.05, value: settings.lineHeight, onChange: e => update({ lineHeight: Number(e.target.value) }), style: { width: '100%' } })
        ] })
      ] }),

      // Weights — custom dropdowns (native selects pop up unreadable in the dark pane)
      jsxs('div', { style: { display: 'flex', gap: 8, marginTop: 8 }, children: [
        jsx(WeightPicker, { label: 'وزن بدنه', value: settings.weight, onChange: v => update({ weight: v }) }),
        jsx(WeightPicker, { label: 'وزن تیتر', value: settings.headingWeight, onChange: v => update({ headingWeight: v }) })
      ] }),

      // Live preview
      jsx('div', { style: { marginTop: 10, border: '1px solid var(--ui-stroke-secondary, #3a3a3a)', borderRadius: 8, padding: '10px 12px', background: 'var(--ui-bg-elevated, #141416)', lineHeight: 1.7, fontSize: 15, color: 'var(--ui-text-primary, #eee)' }, children:
        jsxs('div', { children: [
          jsx('div', { style: { fontWeight: 700 }, children: 'تیتر نمونه — Quick Brown Fox' }),
          jsx('div', { style: { marginTop: 4 }, children: 'متن فارسی نمونه: سلام! این یک تست فونت است. English mixed 123.' })
        ] })
      }),

      // Reset
      jsx('button', {
        type: 'button',
        style: { marginTop: 12, border: '1px solid var(--ui-stroke-secondary, #3a3a3a)', background: 'transparent', color: 'var(--ui-text-secondary, #aaa)', padding: '6px 12px', borderRadius: 8, fontSize: 12, cursor: 'pointer' },
        onClick: () => { applyFamily(DEFAULTS.family, { body: DEFAULTS.body, heading: DEFAULTS.heading, size: DEFAULTS.size, lineHeight: DEFAULTS.lineHeight, weight: DEFAULTS.weight, headingWeight: DEFAULTS.headingWeight, separate: DEFAULTS.separate, englishFont: DEFAULTS.englishFont, englishFontCustom: DEFAULTS.englishFontCustom }) },
        children: 'بازنشانی به پیش‌فرض'
      }),

      // Picker overlays
      picker && jsx(FontPicker, {
        title: picker === 'en' ? 'فونت انگلیسی' : 'فونت فارسی',
        installed: installed || [],
        scanning,
        onPick: name => {
          if (picker === 'en') update({ englishFont: name })
          else applyFamily(name)
          setPicker(null)
        },
        onClose: () => setPicker(null)
      })
    ]
  })
}

export default {
  id: ID, // must match the folder name
  name: 'Font Controls',
  register(ctx) {
    pluginCtx = ctx

    // Apply saved settings (or defaults) immediately — no need to open the pane.
    Promise.resolve(ctx.storage.get('settings')).then(saved => {
      const s = saved && typeof saved === 'object' ? { ...DEFAULTS, ...saved } : DEFAULTS
      mountStyle(s)
    }).catch(() => mountStyle(DEFAULTS))

    ctx.register({
      id: ID + '-pane',
      area: 'panes',
      title: 'فونت',
      data: { placement: 'right', width: 320 },
      render: () => jsx(FontControls, {})
    })

    // One-click access: sidebar row + a route page with the same controls + ⌘K.
    ctx.register({
      id: ID + '-route',
      area: ROUTES_AREA,
      data: { path: '/font' },
      render: () => jsx('div', { style: { maxWidth: 460, margin: '0 auto', padding: '24px 16px' }, children: jsx(FontControls, {}) })
    })
    ctx.register({
      id: ID + '-nav',
      area: SIDEBAR_NAV_AREA,
      data: { path: '/font', label: 'فونت', codicon: 'edit' }
    })
    ctx.register({
      id: ID + '-cmd',
      area: PALETTE_AREA,
      data: { id: 'font.open', label: 'باز کردن تنظیمات فونت', keywords: ['font', 'فونت', 'typography', 'typeface', 'font size', 'line height'], run: () => host.navigate('/font') }
    })
  }
}
