/** Targeted light-theme captures for design review. */
import path from 'node:path'
import puppeteer from 'puppeteer-core'

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const BASE = process.env.BASE ?? 'http://127.0.0.1:4321'
const OUT = path.resolve(import.meta.dirname, '..', '_audit')
const ROUTES = [
  ['home', '/'],
  ['about', '/about'],
  ['services', '/services'],
  ['acoustics', '/services/acoustics'],
  ['careers', '/careers'],
  ['contact', '/contact'],
  ['sector', '/sectors/hospitality'],
  ['project', '/projects/high-court-amaravati'],
]

async function main() {
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 180_000 })
for (const [name, route] of ROUTES) {
  const page = await browser.newPage()
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }])
  await page.setViewport({ width: 1440, height: 900 })
  await page.goto(BASE + route!, { waitUntil: 'networkidle2', timeout: 60_000 })
  // Keep a realistic viewport. Growing it to the document height (the usual
  // trick for loading lazy images) also inflates every svh-based hero, so the
  // capture stops resembling what a visitor sees. Scroll through instead and
  // let Chrome capture beyond the viewport.
  const h = await page.evaluate(() => document.body.scrollHeight)
  for (let y = 0; y < h; y += 700) {
    await page.evaluate((v) => window.scrollTo(0, v), y)
    await new Promise((r) => setTimeout(r, 160))
  }
  await page.evaluate(() => {
    window.scrollTo(0, 0)
    document.querySelectorAll('[data-reveal]').forEach((el) => el.setAttribute('data-reveal', 'shown'))
    document.querySelectorAll('[data-mask]').forEach((el) => el.setAttribute('data-mask', 'shown'))
  })
  await new Promise((r) => setTimeout(r, 2500))
  await page.screenshot({ path: path.join(OUT, `L-${name}.png`) as `${string}.png`, fullPage: true })
  console.log('shot', name, `${h}px`)
  await page.close()
}
await browser.close()
}

main().catch((e) => { console.error(e); process.exit(1) })
