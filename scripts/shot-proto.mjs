/**
 * Screenshots named sections of a standalone prototype page.
 *
 * Design alternatives are prototyped as flat HTML before anything is built in
 * the app — three hero compositions and four image treatments took minutes
 * this way and would have taken an hour each as real routes. The prototypes
 * live in `_audit/proto-src/`; serve that directory alongside `public/` so the
 * real fonts and media resolve:
 *
 *   cd public && python3 -m http.server 4500
 *   cp _audit/proto-src/hero.html public/_proto/hero.html   # temporarily
 *   node scripts/shot-proto.mjs /_proto/hero.html A B C
 *
 * They are kept OUT of `public/` in the committed tree so they never ship —
 * Next serves everything under public/ as a static route.
 */
import { launch } from 'puppeteer-core'
import { mkdirSync } from 'node:fs'

const file = process.argv[2] || '/_proto/hero.html'
const ids = process.argv.slice(3)
const OUT = process.env.OUT || '_audit/proto'
const W = Number(process.env.W || 1440)
const H = Number(process.env.H || 900)
mkdirSync(OUT, { recursive: true })

const b = await launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
})
const p = await b.newPage()
await p.setViewport({ width: W, height: H, deviceScaleFactor: 1 })
const BASE = process.env.PROTO_BASE || 'http://127.0.0.1:4500'
await p.goto(BASE + file, { waitUntil: 'networkidle2', timeout: 60000 })
await p.evaluate(() => document.fonts.ready)
await new Promise((r) => setTimeout(r, 800))
for (const id of ids) {
  const el = await p.$('#' + id)
  if (!el) { console.log('missing', id); continue }
  await el.screenshot({ path: `${OUT}/${id}.png` })
  console.log('shot', id)
}
await b.close()
