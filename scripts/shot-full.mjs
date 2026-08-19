/**
 * Full-page captures of whole routes, for looking at a page as a composition
 * rather than a viewport.
 *
 *   W=1440 H=900 TAG=1440 OUT=_audit/look node scripts/shot-full.mjs / /about
 *   node scripts/slice.mjs _audit/look/home-1440.png _audit/slice 1500
 *
 * The viewport stays realistic and the page is scrolled to trigger lazy loads
 * before `fullPage` is used — growing the viewport to document height instead
 * inflates every `svh` hero and makes the review meaningless. Reveal, mask and
 * split attributes are forced to `shown` last, so revealed content is not
 * photographed as blank space.
 */
import { launch } from 'puppeteer-core'
import { mkdirSync } from 'node:fs'

const BASE = process.env.BASE || 'http://127.0.0.1:4399'
// Dated by default. An undated capture folder is how a four-day-old screenshot
// gets reviewed as the current site — see _audit/README.md.
const STAMP = new Date().toISOString().slice(0, 10)
const OUT = process.env.OUT || `_audit/${STAMP}`
const W = Number(process.env.W || 1440)
const H = Number(process.env.H || 900)
const TAG = process.env.TAG || String(W)
const routes = process.argv.slice(2)

mkdirSync(OUT, { recursive: true })

const b = await launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--force-color-profile=srgb'],
})
const p = await b.newPage()
await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }])
await p.setViewport({ width: W, height: H, deviceScaleFactor: 1 })

for (const route of routes) {
  const name = (route === '/' ? 'home' : route.replace(/^\//, '').replace(/\//g, '-'))
  await p.goto(BASE + route, { waitUntil: 'networkidle2', timeout: 60000 })
  const docH = await p.evaluate(() => document.body.scrollHeight)
  for (let y = 0; y < docH; y += Math.round(H * 0.8)) {
    await p.evaluate((v) => scrollTo(0, v), y)
    await new Promise((r) => setTimeout(r, 110))
  }
  await p.evaluate(() => scrollTo(0, 0))
  await new Promise((r) => setTimeout(r, 400))
  await p.evaluate(() => {
    document.querySelectorAll('[data-reveal]').forEach((e) => e.setAttribute('data-reveal', 'shown'))
    document.querySelectorAll('[data-mask]').forEach((e) => e.setAttribute('data-mask', 'shown'))
    document.querySelectorAll('[data-split]').forEach((e) => e.setAttribute('data-split', 'shown'))
  })
  await new Promise((r) => setTimeout(r, 600))
  await p.screenshot({ path: `${OUT}/${name}-${TAG}.png`, fullPage: true })
  console.log(name, TAG, docH + 'px')
}
await b.close()
