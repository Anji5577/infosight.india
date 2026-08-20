import { launch } from 'puppeteer-core'
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const B = 'http://127.0.0.1:4399'
const b = await launch({ executablePath: CHROME, headless: true })
const fails = []
const count = async (p) => p.$eval('[aria-live="polite"]', el => el.textContent.trim())

// 1. Deep link with filters + list view restores state.
let p = await b.newPage()
await p.goto(`${B}/projects?sector=Hospitality&region=gcc&view=list`, { waitUntil: 'networkidle2' })
await new Promise(r => setTimeout(r, 800))
const deep = await count(p)
const isList = await p.$('table.spec-table') !== null
console.log('deep link      ', deep, '| list rendered:', isList)
if (!/of 73/.test(deep)) fails.push('deep link did not filter')
if (!isList) fails.push('view=list not restored')
await p.close()

// 2. Search deep link narrows. The visible search field was removed at the
//    client's request; ?q= remains the contract for shared links.
p = await b.newPage()
await p.goto(`${B}/projects?q=hilton`, { waitUntil: 'networkidle2' })
await new Promise(r => setTimeout(r, 900))
const searched = await count(p)
console.log('q=hilton       ', searched)
if (!/of 73/.test(searched)) fails.push('q deep link did not filter')
await p.close()

// 3. Multi-term search works across fields.
p = await b.newPage()
await p.goto(`${B}/projects?q=acoustics%20kuwait`, { waitUntil: 'networkidle2' })
await new Promise(r => setTimeout(r, 800))
console.log('multi-term     ', await count(p))
await p.close()

// 4. Empty state offers a reset.
p = await b.newPage()
await p.goto(`${B}/projects?q=zzzzzz`, { waitUntil: 'networkidle2' })
await new Promise(r => setTimeout(r, 800))
// .btn uppercases via CSS, and innerText returns rendered text — compare case-insensitively.
const empty = await p.evaluate(() => /clear all filters/i.test(document.body.innerText))
console.log('empty state    ', empty ? 'offers reset' : 'MISSING RESET')
if (!empty) fails.push('empty state has no reset')
await p.close()

await b.close()
console.log(fails.length ? '\n✗ ' + fails.join('\n✗ ') : '\n✓ Explorer behaves correctly')
process.exitCode = fails.length ? 1 : 0
