/**
 * Lighthouse gate, mobile emulation.
 *
 *   BASE=http://127.0.0.1:4399 node scripts/check-lighthouse.mjs
 *
 * Runs each route in a fresh Chrome so one route's cache cannot flatter the
 * next, and fails the process if any category drops below target.
 */

import { launch } from 'puppeteer-core'
import lighthouse from 'lighthouse'

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const BASE = process.env.BASE ?? 'http://127.0.0.1:4321'
const ROUTES = ['/', '/projects', '/services/acoustics', '/contact']

const TARGETS = { performance: 95, accessibility: 95, 'best-practices': 95, seo: 95 }
const BUDGETS = { lcp: 2000, cls: 0.02 }

async function main() {
  const rows = []
  let failed = false

  for (const route of ROUTES) {
    const browser = await launch({
      executablePath: CHROME,
      headless: true,
      args: ['--remote-debugging-port=9222', '--no-first-run'],
    })

    try {
      const result = await lighthouse(
        BASE + route,
        { port: 9222, output: 'json', logLevel: 'error' },
        // Default mobile config: Moto G4 emulation with 4x CPU throttling.
        undefined,
      )
      if (!result) throw new Error('no lighthouse result')

      const { categories, audits } = result.lhr
      const scores = Object.fromEntries(
        Object.entries(categories).map(([k, v]) => [k, Math.round((v.score ?? 0) * 100)]),
      )

      const lcp = audits['largest-contentful-paint']?.numericValue ?? 0
      const cls = audits['cumulative-layout-shift']?.numericValue ?? 0

      const scoreOk = Object.keys(TARGETS).every((k) => scores[k] >= TARGETS[k])
      const budgetOk = lcp <= BUDGETS.lcp && cls <= BUDGETS.cls
      if (!scoreOk || !budgetOk) failed = true

      rows.push(
        `${scoreOk && budgetOk ? '✓' : '✗'} ${route.padEnd(22)} ` +
          `P ${String(scores.performance).padStart(3)}  ` +
          `A ${String(scores.accessibility).padStart(3)}  ` +
          `BP ${String(scores['best-practices']).padStart(3)}  ` +
          `SEO ${String(scores.seo).padStart(3)}  ` +
          `LCP ${(lcp / 1000).toFixed(2)}s  CLS ${cls.toFixed(3)}`,
      )
    } finally {
      await browser.close()
    }
  }

  console.log('\n' + rows.join('\n'))
  console.log(
    failed
      ? `\n✗ Below target (need ${TARGETS.performance}+ across all four, LCP <${BUDGETS.lcp / 1000}s, CLS <${BUDGETS.cls}).\n`
      : '\n✓ All routes meet the Lighthouse gate.\n',
  )
  if (failed) process.exitCode = 1
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
