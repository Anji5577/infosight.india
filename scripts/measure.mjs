import { launch } from 'puppeteer-core'
const b = await launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const cases = [
  ['projects  mobile', '/projects', 390],
  ['sector    mobile', '/sectors/hospitality', 390],
  ['home      mobile', '/', 390],
  ['projects  desktop', '/projects', 1440],
  ['sector    desktop', '/sectors/hospitality', 1440],
  ['services  desktop', '/services', 1440],
  ['educational (1 proj)', '/sectors/educational-house-of-worship', 1440],
]
for (const [label, url, w] of cases) {
  const p = await b.newPage()
  await p.setViewport({ width: w, height: 844, isMobile: w < 768 })
  await p.goto('http://127.0.0.1:4399' + url, { waitUntil: 'networkidle2' })
  await new Promise(r => setTimeout(r, 1500))
  const m = await p.evaluate(() => ({ h: document.body.scrollHeight, imgs: document.images.length }))
  console.log(`${label.padEnd(22)} ${String(m.h).padStart(6)}px  ~${String(Math.round(m.h/844)).padStart(2)} screens  ${String(m.imgs).padStart(3)} images`)
  await p.close()
}
await b.close()
