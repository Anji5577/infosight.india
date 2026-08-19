import { launch } from 'puppeteer-core'
const [route, name, hoverText, y] = process.argv.slice(2)
const b = await launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const p = await b.newPage()
await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }])
await p.setViewport({ width: 1440, height: 900 })
await p.goto('http://127.0.0.1:4399' + route, { waitUntil: 'networkidle2', timeout: 60000 })
await new Promise(r => setTimeout(r, 800))
if (hoverText) {
  const el = await p.evaluateHandle((t) => [...document.querySelectorAll('nav[aria-label="Primary"] a')].find(a => a.textContent.trim() === t), hoverText)
  await el.asElement()?.hover()
  await new Promise(r => setTimeout(r, 900))
}
if (y) await p.evaluate(v => scrollTo(0, Number(v)), y)
await new Promise(r => setTimeout(r, 400))
await p.screenshot({ path: `_audit/${name}.png` })
console.log('shot', name)
await b.close()
