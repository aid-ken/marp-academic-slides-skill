#!/usr/bin/env node
/**
 * fit-check.mjs — Detect overflow in Marp slides using real browser rendering.
 *
 * Each slide is rendered in an isolated 1280×720 page with the real theme CSS.
 * scrollHeight > 720 means content bleeds past the slide boundary.
 * Overflowing slides get annotated screenshots (red line at y=720).
 *
 * Usage:
 *   node fit-check.mjs <deck.md> [options]
 *
 * Options:
 *   --theme <path>        Theme CSS (default: ../../theme/academic-tml.css)
 *   --margin <n>          Tolerance in px — below this is still "OK" (default: 8)
 *   --tight <n>           Near-miss warning threshold px (default: 24)
 *   --all-screenshots     Screenshot every slide, not just overflowing ones
 *   --out <dir>           Output directory (default: <deck-dir>/out)
 *
 * Environment:
 *   CHROME_PATH           Path to Chrome/Chromium executable
 *                         (default: /Applications/Google Chrome.app/...)
 *
 * Exit codes:
 *   0  — all slides OK
 *   1  — one or more OVERFLOW slides
 *   2  — usage error / file not found
 */

import { Marp }    from '@marp-team/marp-core'
import puppeteer   from 'puppeteer-core'
import {
  readFile, writeFile, mkdir, unlink, access,
} from 'node:fs/promises'
import { resolve, dirname, join, relative } from 'node:path'
import { fileURLToPath }                    from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// ── CLI ──────────────────────────────────────────────────────────────────────
const argv = process.argv.slice(2)
let inputFile = null, themePath = null, outDir = null
let margin = 8, tightPx = 24, allShots = false

for (let i = 0; i < argv.length; i++) {
  if      (argv[i] === '--theme')           themePath = argv[++i]
  else if (argv[i] === '--margin')          margin    = parseInt(argv[++i], 10)
  else if (argv[i] === '--tight')           tightPx   = parseInt(argv[++i], 10)
  else if (argv[i] === '--all-screenshots') allShots  = true
  else if (argv[i] === '--out')             outDir    = argv[++i]
  else if (!argv[i].startsWith('--'))       inputFile = argv[i]
}

if (!inputFile) {
  process.stderr.write(
    'Usage: node fit-check.mjs <deck.md> [--theme <css>] [--margin 8]\n' +
    '       [--tight 24] [--all-screenshots] [--out <dir>]\n'
  )
  process.exit(2)
}

// ── Resolve paths ─────────────────────────────────────────────────────────────
inputFile = resolve(inputFile)
const baseDir     = dirname(inputFile)
const defaultTheme = resolve(__dirname, '../../theme/academic-tml.css')
themePath  = resolve(themePath ?? defaultTheme)
outDir     = resolve(outDir    ?? join(baseDir, 'out'))
const screenshotsDir = join(outDir, 'screenshots')
const chromePath = process.env.CHROME_PATH ??
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

// Verify inputs exist
for (const [label, path] of [['Deck', inputFile], ['Theme CSS', themePath]]) {
  try { await access(path) } catch {
    process.stderr.write(`${label} not found: ${path}\n`)
    process.exit(2)
  }
}
try { await access(chromePath) } catch {
  process.stderr.write(
    `Chrome not found at: ${chromePath}\n` +
    `Set the CHROME_PATH environment variable to your Chrome executable.\n`
  )
  process.exit(1)
}

// ── Render with marp-core ─────────────────────────────────────────────────────
const markdown = await readFile(inputFile, 'utf8')
let   themeCSS = await readFile(themePath, 'utf8')

// Ensure @theme declaration so marp-core can match the theme name in frontmatter
if (!themeCSS.match(/\/\*\s*@theme\s+[\w-]+/)) {
  const guessName = themePath.split(/[/\\]/).pop().replace(/\.css$/i, '')
  themeCSS = `/* @theme ${guessName} */\n` + themeCSS
}

const marp = new Marp({ html: true })
marp.themeSet.add(themeCSS)
const { html: slidesHtml, css: marpCss } = marp.render(markdown)

// ── Extract <section> blocks (Marp never nests <section>) ────────────────────
const sections = [...slidesHtml.matchAll(/<section([^>]*)>([\s\S]*?)<\/section>/g)]
  .map(m => `<section${m[1]}>${m[2]}</section>`)

if (sections.length === 0) {
  process.stderr.write('No slides found in rendered output.\n')
  process.exit(1)
}
console.log(`\nChecking ${sections.length} slides  ›  ${inputFile}\n`)

// ── Standalone page template ───────────────────────────────────────────────────
// We write each section as a self-contained 1280×720 page so:
//  - relative image paths resolve from <baseDir>
//  - Google Fonts / KaTeX CSS loads correctly (network required for fonts)
function makeSlideHtml(sectionHtml) {
  return `<!DOCTYPE html>
<html lang="ja"><head>
<meta charset="utf-8">
<style>
html, body { margin: 0; padding: 0; background: white; }
${marpCss}
/* Twemoji: marp-core emits <img class="emoji"> but the 1em rule is absent from output CSS */
img.emoji {
  height: 1em !important;
  width: 1em !important;
  vertical-align: -0.1em;
  display: inline !important;
}
[data-marp-fitting] { max-width: 100%; max-height: 100%; }
</style>
</head><body>
<div class="marpit">
<svg id="marpit-svg" xmlns="http://www.w3.org/2000/svg"
     viewBox="0 0 1280 720" width="1280" height="720">
<foreignObject id="marpit-fo" width="1280" height="720">
<html xmlns="http://www.w3.org/1999/xhtml">
<head><meta charset="utf-8"/></head>
<body style="margin:0;padding:0;">
${sectionHtml}
</body>
</html>
</foreignObject>
</svg>
</div>
</body></html>`
}

// ── Launch browser ─────────────────────────────────────────────────────────────
await mkdir(screenshotsDir, { recursive: true })

const browser = await puppeteer.launch({
  executablePath: chromePath,
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--allow-file-access-from-files',
    '--disable-web-security',     // allow local file <link> resolving
  ],
  headless: 'new',
})
const page   = await browser.newPage()
const tmpHtml = join(baseDir, '.marp-fit-slide.html')  // in baseDir for relative paths

// ── Measure each slide ────────────────────────────────────────────────────────
const report    = []
let   hasOverflow = false

try {
  for (const [idx, sectionHtml] of sections.entries()) {
    await writeFile(tmpHtml, makeSlideHtml(sectionHtml), 'utf8')
    await page.setViewport({ width: 1280, height: 720 })
    await page.goto(`file://${tmpHtml}`, { waitUntil: 'networkidle2', timeout: 25000 })

    // ── Measure ──
    const meas = await page.evaluate(() => {
      const sec = document.querySelector('section')
      if (!sec) return { scrollH: 720, title: '', overflowChild: null }

      const title    = (sec.querySelector('h1, h2')?.textContent ?? '').trim().slice(0, 60)
      const scrollH  = sec.scrollHeight   // > 720 if content overflows

      // Find first direct child whose bottom exceeds 720 px
      const secTop = sec.getBoundingClientRect().top
      let overflowChild = null
      for (const child of sec.children) {
        const r = child.getBoundingClientRect()
        if ((r.bottom - secTop) > 720 && !overflowChild) {
          const tag = child.tagName.toLowerCase()
          const cls = (child.className?.toString() ?? '').trim().split(/\s+/)[0]
          overflowChild = cls ? `${tag}.${cls}` : tag
        }
      }
      return { scrollH, title, overflowChild }
    })

    const overflowPx = Math.max(0, meas.scrollH - 720)
    const remaining  = 720 - meas.scrollH
    const status =
      overflowPx > margin ? 'OVERFLOW' :
      remaining  < tightPx ? 'TIGHT'    : 'OK'

    if (status === 'OVERFLOW') hasOverflow = true

    // ── Screenshot (OVERFLOW slides, or --all-screenshots) ──
    let screenshotFile = null
    if (status === 'OVERFLOW' || allShots) {
      const shotH = Math.max(740, meas.scrollH + 20)   // show a bit past the boundary

      await page.setViewport({ width: 1280, height: shotH })
      // Reload at new viewport (reuses tmpHtml)
      await page.goto(`file://${tmpHtml}`, { waitUntil: 'networkidle2', timeout: 25000 })

      // Expand SVG/foreignObject so overflow content is visible
      await page.evaluate((h) => {
        const svg = document.querySelector('#marpit-svg')
        if (svg) { svg.setAttribute('viewBox', `0 0 1280 ${h}`); svg.setAttribute('height', h) }
        const fo = document.querySelector('#marpit-fo')
        if (fo) fo.setAttribute('height', h)
        const sec = document.querySelector('section')
        if (sec) { sec.style.height = h + 'px'; sec.style.overflow = 'visible' }
      }, shotH)

      // Inject annotated red boundary line at y=720
      await page.evaluate(() => {
        const line = document.createElement('div')
        line.style.cssText =
          'position:fixed;top:720px;left:0;width:100%;height:3px;' +
          'background:#ff0000;z-index:99999;pointer-events:none;'
        document.body.appendChild(line)
        const label = document.createElement('div')
        label.textContent = '▶ slide boundary (720px)'
        label.style.cssText =
          'position:fixed;top:724px;left:8px;font:bold 12px monospace;' +
          'color:#ff0000;background:rgba(255,255,255,0.8);padding:1px 4px;' +
          'z-index:99999;pointer-events:none;'
        document.body.appendChild(label)
      })

      screenshotFile = join(screenshotsDir, `slide-${String(idx + 1).padStart(2, '0')}.png`)
      await page.screenshot({ path: screenshotFile, fullPage: false })
    }

    report.push({
      slide:          idx + 1,
      title:          meas.title,
      status,
      overflow_px:    overflowPx,
      content_px:     meas.scrollH,
      remaining_px:   remaining,
      overflow_child: meas.overflowChild,
      screenshot:     screenshotFile
        ? relative(process.cwd(), screenshotFile)
        : null,
    })
  }
} finally {
  await browser.close()
  await unlink(tmpHtml).catch(() => {})
}

// ── Console table ─────────────────────────────────────────────────────────────
const W = { n: 3, st: 12, title: 52, detail: 13, child: 28 }
const hdr = [
  '#'.padEnd(W.n),
  'Status'.padEnd(W.st),
  'Title'.padEnd(W.title),
  'px'.padEnd(W.detail),
  'Overflow element'.padEnd(W.child),
].join('  ')
console.log(hdr)
console.log('─'.repeat(hdr.length))

for (const r of report) {
  const icon   = r.status === 'OVERFLOW' ? '🔴' : r.status === 'TIGHT' ? '🟡' : '✅'
  const detail = r.overflow_px > 0
    ? `+${r.overflow_px}px OVER`
    : `${r.remaining_px}px free`
  console.log([
    String(r.slide).padEnd(W.n),
    `${icon} ${r.status}`.padEnd(W.st + 2),
    r.title.slice(0, W.title).padEnd(W.title),
    detail.padEnd(W.detail),
    (r.overflow_child ?? '').padEnd(W.child),
  ].join('  '))
}

// ── Write report.json ─────────────────────────────────────────────────────────
const nOver  = report.filter(r => r.status === 'OVERFLOW').length
const nTight = report.filter(r => r.status === 'TIGHT').length
const nOK    = sections.length - nOver - nTight

await mkdir(outDir, { recursive: true })
const reportPath = join(outDir, 'report.json')
await writeFile(reportPath, JSON.stringify({
  deck:            inputFile,
  margin,
  tight_threshold: tightPx,
  summary:         { total: sections.length, overflow: nOver, tight: nTight, ok: nOK },
  slides:          report,
}, null, 2), 'utf8')

console.log(`\n${nOver > 0 ? '❌' : '✅'}  ${nOver} OVERFLOW  ${nTight} TIGHT  ${nOK} OK`)
console.log(`Report     : ${reportPath}`)
if (nOver > 0 || allShots) console.log(`Screenshots: ${screenshotsDir}/`)

process.exit(hasOverflow ? 1 : 0)
