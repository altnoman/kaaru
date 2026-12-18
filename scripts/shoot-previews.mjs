// Screenshots every component's bare preview page, at its own preview size, into .cache/shots.
// These pictures are what image search compares a pasted image against (see build-visual-index).
//
//   node scripts/shoot-previews.mjs [base-url]      default http://localhost:3272
//
// Needs the dev or prod server running. Uses the Chromium that Playwright has cached on this
// machine, or CHROME_PATH when set.

import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"
import { chromium } from "playwright-core"

const base = process.argv[2] ?? "http://localhost:3272"
const out = ".cache/shots"
mkdirSync(out, { recursive: true })

function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH
  const root = join(homedir(), "Library/Caches/ms-playwright")
  const dirs = existsSync(root) ? readdirSync(root).filter((d) => d.startsWith("chromium_headless_shell-")).sort().reverse() : []
  for (const d of dirs) {
    const p = join(root, d, "chrome-headless-shell-mac-arm64/chrome-headless-shell")
    if (existsSync(p)) return p
  }
  return undefined
}

const registry = JSON.parse(readFileSync("public/registry.json", "utf8"))
const variants = registry.categories.flatMap((c) => c.variants.map((v) => ({ ...v, category: c.id })))
const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null

const browser = await chromium.launch({ executablePath: chromePath() })
const page = await browser.newPage({ deviceScaleFactor: 1 })
let done = 0
for (const v of variants) {
  if (only && !only.test(v.id)) continue
  const { width, height } = v.preview
  const file = join(out, `${v.id.replace("/", "__")}.png`)
  if (existsSync(file) && !process.env.FORCE) {
    done++
    continue
  }
  await page.setViewportSize({ width: width + 48, height: height + 48 })
  await page.goto(`${base}/preview/${v.id}`, { waitUntil: "networkidle" })
  await page.evaluate(() => document.fonts.ready)
  // The component itself: the preview page's one child, or the whole page for full-bleed parts.
  // Walk down single children until the box is narrower or shorter than the page.
  const box = await page.evaluate(() => {
    const vw = innerWidth
    const vh = innerHeight
    let el = document.body
    for (let i = 0; i < 12; i++) {
      const kids = [...el.children].filter((c) => !(c instanceof HTMLScriptElement) && c.getBoundingClientRect().width > 0)
      if (kids.length !== 1) break
      el = kids[0]
      const r = el.getBoundingClientRect()
      if (r.width < vw - 40 || r.height < vh - 40) return { x: r.left, y: r.top, width: r.width, height: r.height }
    }
    return null
  })
  if (box && box.width > 8 && box.height > 8) await page.screenshot({ path: file, clip: box })
  else await page.screenshot({ path: file })
  done++
  if (done % 50 === 0) console.log(`${done} shot`)
}
await browser.close()
console.log(`done: ${done} of ${variants.length}`)
