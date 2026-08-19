import { launch } from 'puppeteer-core'
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const [route, name, clickText, yStr] = process.argv.slice(2)
const b = await launch({ executablePath: CHROME, headless: true })
const p = await b.newPage()
await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }])
await p.setViewport({ width: 1440, height: 900 })
await p.goto('http://127.0.0.1:4399' + route, { waitUntil: 'networkidle2', timeout: 60000 })
if (clickText) {
  await p.evaluate((t) => { const el = [...document.querySelectorAll('button')].find(b=>b.textContent.trim()===t); if (el) el.click() }, clickText)
  await new Promise(r => setTimeout(r, 900))
}
// Walk the page so lazy images load, then force reveal/mask state — otherwise
// captures show empty space where revealed content will be.
const H = await p.evaluate(() => document.body.scrollHeight)
for (let y = 0; y < H; y += 700) { await p.evaluate(v => scrollTo(0, v), y); await new Promise(r => setTimeout(r, 130)) }
await p.evaluate(() => {
  document.querySelectorAll('[data-reveal]').forEach(e => e.setAttribute('data-reveal', 'shown'))
  document.querySelectorAll('[data-mask]').forEach(e => e.setAttribute('data-mask', 'shown'))
})
await p.evaluate((y) => scrollTo(0, Number(y)), yStr || '900')
await new Promise(r => setTimeout(r, 1200))
await p.screenshot({ path: `_audit/${name}.png`, fullPage: false })
console.log('shot', name)
await b.close()
