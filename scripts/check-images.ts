/** Verifies every image on a page actually decodes — not just its LQIP. */
import puppeteer from 'puppeteer-core'

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const BASE = process.env.BASE ?? 'http://127.0.0.1:4321'
const ROUTES = ['/', '/projects', '/services', '/about', '/services/acoustics', '/projects/high-court-amaravati']

async function main() {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 180_000 })
  let failures = 0

  for (const route of ROUTES) {
    const page = await browser.newPage()
    await page.setViewport({ width: 1440, height: 900 })
    await page.goto(BASE + route, { waitUntil: 'networkidle2', timeout: 60_000 })

    const height = await page.evaluate(() => document.body.scrollHeight)
    for (let y = 0; y < height; y += 700) {
      await page.evaluate((v) => window.scrollTo(0, v), y)
      await new Promise((r) => setTimeout(r, 260))
    }
    await new Promise((r) => setTimeout(r, 2500))

    const stats = await page.evaluate(() => {
      const imgs = Array.from(document.images)
      return {
        total: imgs.length,
        decoded: imgs.filter((i) => i.complete && i.naturalWidth > 50).length,
        placeholder: imgs.filter((i) => i.currentSrc.startsWith('data:')).map((i) => i.alt.slice(0, 60)),
        broken: imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src),
        remote: imgs.filter((i) => /^https?:\/\//.test(i.currentSrc) && !i.currentSrc.includes('127.0.0.1') && !i.currentSrc.includes('localhost')).map((i) => i.currentSrc),
      }
    })

    const ok = stats.placeholder.length === 0 && stats.broken.length === 0 && stats.remote.length === 0
    if (!ok) failures++
    console.log(`${ok ? '✓' : '✗'} ${route.padEnd(34)} ${stats.decoded}/${stats.total} decoded`)
    if (stats.placeholder.length) console.log(`    still LQIP: ${stats.placeholder.slice(0, 5).join(' | ')}`)
    if (stats.broken.length) console.log(`    broken: ${stats.broken.slice(0, 5).join(' | ')}`)
    if (stats.remote.length) console.log(`    HOTLINKED: ${stats.remote.slice(0, 5).join(' | ')}`)

    await page.close()
  }

  await browser.close()
  if (failures) process.exitCode = 1
}

main()
