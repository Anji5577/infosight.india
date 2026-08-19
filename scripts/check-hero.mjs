/** Reproduces: does the hero keep auto-cycling after navigating away and back? */
import { launch } from 'puppeteer-core'
const B = 'http://127.0.0.1:4399'
const b = await launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const p = await b.newPage()
await p.setViewport({ width: 1440, height: 900 })

const caption = () => p.evaluate(() => document.querySelector('[aria-live="polite"] .display-sm')?.textContent?.trim() ?? 'n/a')

await p.goto(B + '/', { waitUntil: 'networkidle2' })
await new Promise(r => setTimeout(r, 1000))
const first = await caption()
await new Promise(r => setTimeout(r, 8000))
const second = await caption()
console.log('FRESH LOAD   :', first, '->', second, first !== second ? '✓ cycling' : '✗ STUCK')

// Client-side navigate away and back, the way a visitor would.
await p.evaluate(() => document.querySelector('a[href="/about"]')?.click())
await new Promise(r => setTimeout(r, 2500))
await p.evaluate(() => document.querySelector('a[href="/"]')?.click())
await new Promise(r => setTimeout(r, 1500))
const back1 = await caption()
await new Promise(r => setTimeout(r, 8000))
const back2 = await caption()
console.log('AFTER RETURN :', back1, '->', back2, back1 !== back2 ? '✓ cycling' : '✗ STUCK')


// Case 2: browser Back button (router cache restore).
await p.goto(B + '/', { waitUntil: 'networkidle2' })
await new Promise(r => setTimeout(r, 800))
await p.evaluate(() => document.querySelector('a[href="/about"]')?.click())
await new Promise(r => setTimeout(r, 2500))
await p.goBack({ waitUntil: 'networkidle2' })
await new Promise(r => setTimeout(r, 1500))
const bk1 = await caption()
await new Promise(r => setTimeout(r, 8000))
const bk2 = await caption()
console.log('BACK BUTTON  :', bk1, '->', bk2, bk1 !== bk2 ? '✓ cycling' : '✗ STUCK')

// Case 3: tab backgrounded, then returned — setInterval is throttled while hidden.
await p.goto(B + '/', { waitUntil: 'networkidle2' })
await new Promise(r => setTimeout(r, 800))
const other = await b.newPage()
await other.goto('about:blank')
await other.bringToFront()
await new Promise(r => setTimeout(r, 9000))
await p.bringToFront()
await new Promise(r => setTimeout(r, 600))
const hid1 = await caption()
await new Promise(r => setTimeout(r, 8500))
const hid2 = await caption()
console.log('AFTER HIDDEN :', hid1, '->', hid2, hid1 !== hid2 ? '✓ cycling' : '✗ STUCK')

await b.close()
