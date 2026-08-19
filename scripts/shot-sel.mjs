import { launch } from 'puppeteer-core'
const [route, name, selector] = process.argv.slice(2)
const b = await launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const p = await b.newPage()
await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }])
await p.setViewport({ width: 1440, height: 900 })
await p.goto('http://127.0.0.1:4399' + route, { waitUntil: 'networkidle2', timeout: 60000 })
const H = await p.evaluate(() => document.body.scrollHeight)
for (let y = 0; y < H; y += 700) { await p.evaluate(v => scrollTo(0, v), y); await new Promise(r => setTimeout(r, 120)) }
await p.evaluate(() => {
  document.querySelectorAll('[data-reveal]').forEach(e => e.setAttribute('data-reveal', 'shown'))
  document.querySelectorAll('[data-mask]').forEach(e => e.setAttribute('data-mask', 'shown'))
  document.querySelectorAll('[data-split]').forEach(e => e.setAttribute('data-split', 'shown'))
})
// Selector may be a CSS selector or text: prefix to find by content.
await p.evaluate((sel) => {
  let el = null
  if (sel.startsWith('text:')) {
    const needle = sel.slice(5).toLowerCase()
    el = [...document.querySelectorAll('section, div')].find(n => n.textContent.trim().toLowerCase().startsWith(needle))
  } else {
    el = document.querySelector(sel)
  }
  if (el) el.scrollIntoView({ block: 'center' })
}, selector)
await new Promise(r => setTimeout(r, 1200))
await p.screenshot({ path: `_audit/${name}.png` })
console.log('shot', name)
await b.close()
