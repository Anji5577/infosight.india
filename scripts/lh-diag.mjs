import { launch } from 'puppeteer-core'
import lighthouse from 'lighthouse'
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const route = process.argv[2] || '/'
const browser = await launch({ executablePath: CHROME, headless: true, args: ['--remote-debugging-port=9223'] })
const r = await lighthouse('http://127.0.0.1:4399' + route, { port: 9223, output: 'json', logLevel: 'error' })
const a = r.lhr.audits
console.log('LCP element:', JSON.stringify(a['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.snippet ?? 'n/a').slice(0,200))
console.log('FCP', (a['first-contentful-paint'].numericValue/1000).toFixed(2)+'s', ' LCP', (a['largest-contentful-paint'].numericValue/1000).toFixed(2)+'s', ' TBT', Math.round(a['total-blocking-time'].numericValue)+'ms', ' SI', (a['speed-index'].numericValue/1000).toFixed(2)+'s')
console.log('\nTop opportunities:')
for (const k of Object.keys(a)) {
  const x = a[k]
  if (x.details?.type === 'opportunity' && x.numericValue > 100) console.log(' ', k, Math.round(x.numericValue)+'ms')
}
console.log('\nHeaviest resources:')
const items = a['network-requests']?.details?.items ?? []
items.sort((p,q)=>(q.transferSize||0)-(p.transferSize||0))
for (const i of items.slice(0,8)) console.log('  ', Math.round((i.transferSize||0)/1024)+'KB', i.resourceType, String(i.url).replace('http://127.0.0.1:4399',''). slice(0,90))
const img = items.find(i => i.resourceType === 'Image')
if (img) {
  console.log('\nLCP image timing:')
  console.log('   start', (img.networkRequestTime/1000).toFixed(2)+'s', ' end', (img.networkEndTime/1000).toFixed(2)+'s', ' ', Math.round((img.transferSize||0)/1024)+'KB')
}
console.log('\nRender-blocking:', (a['render-blocking-resources']?.details?.items||[]).map(i=>i.url.slice(-40)).join(', ') || 'none')
console.log('Total transfer:', Math.round(items.reduce((s,i)=>s+(i.transferSize||0),0)/1024)+'KB over', items.length, 'requests')
await browser.close()
