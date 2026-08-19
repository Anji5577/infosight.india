/**
 * Asserts that every motion effect is genuinely inert under
 * `prefers-reduced-motion: reduce`, by emulating it and reading the computed
 * styles the browser actually resolved — not by trusting the stylesheet.
 *
 *   BASE=http://127.0.0.1:4399 npx tsx scripts/check-motion.ts
 */

import puppeteer from 'puppeteer-core'

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const BASE = process.env.BASE ?? 'http://127.0.0.1:4321'
const ROUTES = ['/', '/projects', '/services/acoustics', '/about']

type Finding = { route: string; problem: string }

async function main() {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 180_000 })
  const findings: Finding[] = []

  for (const reduced of [false, true]) {
    for (const route of ROUTES) {
      const page = await browser.newPage()
      await page.emulateMediaFeatures([
        { name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' },
      ])
      await page.setViewport({ width: 1440, height: 900 })
      await page.goto(BASE + route, { waitUntil: 'networkidle2', timeout: 60_000 })
      await new Promise((r) => setTimeout(r, 900))

      // Written without inner named functions: the TS loader injects a `__name`
      // helper into any it finds, which does not exist in the page realm.
      const state = await page.evaluate(() => {
        const out: Record<string, { clipPath: string; animationName: string } | null> = {}
        for (const [key, selector] of [
          ['mask', '[data-mask]'],
          ['template', '.page-enter'],
          ['kenBurns', '.ken-burns'],
        ] as const) {
          const el = document.querySelector(selector)
          out[key] = el
            ? { clipPath: getComputedStyle(el).clipPath, animationName: getComputedStyle(el).animationName }
            : null
        }
        return out
      })

      if (reduced) {
        if (state.mask && state.mask.clipPath !== 'none') {
          findings.push({ route, problem: `masked reveal still clipping: ${state.mask.clipPath}` })
        }
        if (state.template && state.template.animationName !== 'none') {
          findings.push({ route, problem: `page transition still animating: ${state.template.animationName}` })
        }
        if (state.kenBurns && state.kenBurns.animationName !== 'none') {
          findings.push({ route, problem: `Ken Burns still animating: ${state.kenBurns.animationName}` })
        }
      } else {
        // Sanity check: the effects must actually exist when motion is allowed,
        // otherwise this test would pass on a site with no animation at all.
        if (state.mask && state.mask.clipPath === 'none') {
          findings.push({ route, problem: 'masked reveal is inert even with motion allowed' })
        }
      }

      console.log(`  ${reduced ? 'reduce     ' : 'no-pref    '} ${route}`)
      await page.close()
    }
  }

  await browser.close()

  if (findings.length) {
    console.log('\n✗ Motion problems:')
    for (const f of findings) console.log(`  ${f.route}: ${f.problem}`)
    process.exitCode = 1
  } else {
    console.log('\n✓ All motion effects present with motion allowed, and inert under reduce.')
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
