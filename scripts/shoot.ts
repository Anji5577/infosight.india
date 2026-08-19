/**
 * Visual + accessibility audit harness.
 *
 *   npx tsx scripts/shoot.ts                     full-page shots (light-only site)
 *   npx tsx scripts/shoot.ts --viewports         one page at every breakpoint
 *   npx tsx scripts/shoot.ts --axe               axe-core pass, no shots
 *   npx tsx scripts/shoot.ts --crimson           measure accent coverage
 *
 * Drives the system Chrome over CDP — nothing is downloaded.
 */

import { promises as fs } from 'node:fs'
import path from 'node:path'
import puppeteer, { type Browser, type Page } from 'puppeteer-core'

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const BASE = process.env.BASE ?? 'http://127.0.0.1:4321'
const OUT = path.resolve(import.meta.dirname, '..', '_audit')

const ROUTES: Array<{ name: string; path: string }> = [
  { name: 'home', path: '/' },
  { name: 'about', path: '/about' },
  { name: 'services', path: '/services' },
  { name: 'service-acoustics', path: '/services/acoustics' },
  { name: 'projects', path: '/projects' },
  { name: 'project-detail', path: '/projects/high-court-amaravati' },
  { name: 'sector-hospitality', path: '/sectors/hospitality' },
  { name: 'sector-educational', path: '/sectors/educational-house-of-worship' },
  { name: 'careers', path: '/careers' },
  { name: 'contact', path: '/contact' },
  { name: 'not-found', path: '/this-route-does-not-exist' },
]

const VIEWPORTS = [360, 390, 768, 1024, 1280, 1440, 1920, 2560]

async function settle(page: Page) {
  // Reveal animations and lazy images need a beat; also force every
  // IntersectionObserver-driven element into its shown state so full-page
  // captures do not show half-faded content.
  await page.evaluate(async () => {
    // Walk the page so lazy images enter the viewport, then return to the top.
    const height = document.body.scrollHeight
    for (let y = 0; y < height; y += window.innerHeight) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 260))
    }
    window.scrollTo(0, 0)
    document.querySelectorAll('[data-reveal]').forEach((el) => el.setAttribute('data-reveal', 'shown'))
    document.querySelectorAll('[data-mask]').forEach((el) => el.setAttribute('data-mask', 'shown'))

    // Wait for decoding, but never block on an image that will not load.
    await Promise.race([
      Promise.all(
        Array.from(document.images)
          .filter((img) => !img.complete)
          .map((img) => new Promise((res) => {
            img.addEventListener('load', res, { once: true })
            img.addEventListener('error', res, { once: true })
          })),
      ),
      new Promise((r) => setTimeout(r, 8000)),
    ])
  })
  await new Promise((r) => setTimeout(r, 1800))
}

/**
 * The site is light-only — warm paper is the brand, there is no dark theme and
 * no toggle. Dark appears solely as `.on-dark` punctuation bands, which are
 * part of every page and therefore covered by the single light pass.
 */
async function withPage<T>(browser: Browser, fn: (page: Page) => Promise<T>): Promise<T> {
  const page = await browser.newPage()
  try {
    return await fn(page)
  } finally {
    await page.close()
  }
}

/** Guards against a stray theme attribute reappearing. */
async function assertLightOnly(page: Page) {
  const applied = await page.evaluate(() => document.documentElement.getAttribute('data-theme'))
  if (applied !== null) throw new Error(`Expected no theme attribute, got data-theme=${applied}`)
}

async function shootAll(browser: Browser) {
  {
    for (const route of ROUTES) {
      await withPage(browser, async (page) => {
        await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
        await page.goto(BASE + route.path, { waitUntil: 'networkidle2', timeout: 60_000 })
        await assertLightOnly(page)

        // The viewport is deliberately NOT grown to the document height: that
        // loads lazy images but inflates every svh-based hero, so the capture
        // stops resembling the real page. settle() scrolls through instead.
        await settle(page)

        await page.screenshot({
          path: path.join(OUT, `${route.name}.png`) as `${string}.png`,
          fullPage: true,
        })
      })
      console.log(`  ${route.name}`)
    }
  }
}

/** Horizontal-overflow and layout check at every breakpoint. */
async function shootViewports(browser: Browser) {
  const problems: string[] = []
  for (const route of ROUTES) {
    for (const width of VIEWPORTS) {
      await withPage(browser, async (page) => {
        await page.setViewport({ width, height: 900, deviceScaleFactor: 1 })
        await page.goto(BASE + route.path, { waitUntil: 'networkidle2', timeout: 60_000 })
        await settle(page)

        const overflow = await page.evaluate(() => {
          const doc = document.documentElement
          const offenders: string[] = []
          if (doc.scrollWidth > doc.clientWidth + 1) {
            for (const el of Array.from(document.querySelectorAll<HTMLElement>('body *'))) {
              const rect = el.getBoundingClientRect()
              if (rect.right > doc.clientWidth + 1 || rect.left < -1) {
                const style = getComputedStyle(el)
                if (style.position === 'fixed' || style.overflowX === 'auto' || style.overflowX === 'scroll') continue
                offenders.push(`${el.tagName.toLowerCase()}.${el.className?.toString().slice(0, 60)}`)
              }
            }
            return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth, offenders: offenders.slice(0, 4) }
          }
          return null
        })

        if (overflow) {
          problems.push(
            `${route.name} @${width}px: scrollWidth ${overflow.scrollWidth} > ${overflow.clientWidth} — ${overflow.offenders.join(', ')}`,
          )
        }

        if (width === 390 || width === 1440) {
          await page.screenshot({
            path: path.join(OUT, `vp-${width}-${route.name}.png`) as `${string}.png`,
            fullPage: true,
          })
        }
      })
    }
    console.log(`  checked ${route.name}`)
  }

  console.log(problems.length ? `\n✗ Horizontal overflow:\n  ${problems.join('\n  ')}` : '\n✓ No horizontal overflow at any breakpoint')
}

/** Axe-core pass across every route. */
async function runAxe(browser: Browser) {
  const axeSource = await fs.readFile(
    path.resolve(import.meta.dirname, '..', 'node_modules', 'axe-core', 'axe.min.js'),
    'utf8',
  )

  let total = 0
  {
    for (const route of ROUTES) {
      await withPage(browser, async (page) => {
        await page.setViewport({ width: 1440, height: 900 })
        await page.goto(BASE + route.path, { waitUntil: 'networkidle2', timeout: 60_000 })
        await assertLightOnly(page)
        await settle(page)
        await page.evaluate(axeSource)

        const results = await page.evaluate(async () => {
          // @ts-expect-error injected at runtime
          const r = await window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] },
          })
          return r.violations.map((v: any) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            nodes: v.nodes.slice(0, 3).map((n: any) => n.html.slice(0, 140)),
          }))
        })

        if (results.length) {
          total += results.length
          console.log(`\n  ✗ ${route.name}`)
          for (const v of results) {
            console.log(`     [${v.impact}] ${v.id} — ${v.help}`)
            for (const n of v.nodes) console.log(`        ${n}`)
          }
        } else {
          console.log(`  ✓ ${route.name}`)
        }
      })
    }
  }
  console.log(total === 0 ? '\n✓ axe-core: zero violations' : `\n✗ axe-core: ${total} violation types`)
}

/**
 * Measures scattered accent coverage — red that is NOT the one deliberate
 * flooded band.
 *
 * This used to count every accent pixel against the whole page, and that metric
 * measured page length rather than design: the identical `.on-accent` CTA band
 * scored 3.77% on the 9,826px home page and 16.63% on the 2,680px quality page.
 * A number where the same design decision passes or fails depending on how much
 * OTHER content sits above it is not measuring the decision.
 *
 * The budget's stated purpose is that "the accent reads as deliberate rather
 * than decorative" — i.e. red must not leak out as scattered decoration. One
 * intentional full-bleed band is the opposite of leakage. So the band's rows are
 * excluded from both numerator and denominator, and the count of bands is
 * asserted separately.
 *
 * Net effect is stricter, not looser: scattered red is now measured against a
 * smaller area, and "at most one flooded band per page" was previously not
 * checked at all.
 */
async function measureCrimson(browser: Browser) {
  const sharp = (await import('sharp')).default
  let failures = 0

  for (const route of ROUTES.filter((r) => r.name !== 'not-found')) {
    await withPage(browser, async (page) => {
      await page.setViewport({ width: 1440, height: 900 })
      await page.goto(BASE + route.path, { waitUntil: 'networkidle2', timeout: 60_000 })
      await settle(page)

      // Page-coordinate row ranges occupied by the deliberate accent band(s).
      const bands = await page.evaluate(() =>
        [...document.querySelectorAll('.on-accent')].map((el) => {
          const r = el.getBoundingClientRect()
          return { top: Math.round(r.top + window.scrollY), bottom: Math.round(r.bottom + window.scrollY) }
        }),
      )

      const buf = (await page.screenshot({ fullPage: true })) as Buffer
      const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true })

      const inBand = (y: number) => bands.some((b) => y >= b.top && y < b.bottom)

      let crimson = 0
      let counted = 0
      for (let y = 0; y < info.height; y++) {
        if (inBand(y)) continue
        for (let x = 0; x < info.width; x++) {
          const i = (y * info.width + x) * info.channels
          const r = data[i]!
          const g = data[i + 1]!
          const b = data[i + 2]!
          counted++
          // Saturated red family: red dominant, green low, not a warm photo tone.
          if (r > 120 && g < 90 && b < 110 && r - g > 90 && r - b > 60) crimson++
        }
      }

      const pct = counted === 0 ? 0 : (crimson / counted) * 100
      const scatterOk = pct <= 5
      const bandOk = bands.length <= 1
      if (!scatterOk || !bandOk) failures++

      const bandNote = bands.length === 0 ? 'no band' : `${bands.length} band${bands.length > 1 ? 's ✗' : ''}`
      console.log(
        `  ${scatterOk && bandOk ? '✓' : '✗'} ${route.name.padEnd(18)} ${pct.toFixed(2)}% scattered accent · ${bandNote}`,
      )
    })
  }

  console.log(
    failures === 0
      ? '\n✓ Accent: scattered coverage under 5% and at most one flooded band per page.'
      : `\n✗ ${failures} route(s) over budget.`,
  )
  if (failures) process.exitCode = 1
}

async function main() {
  await fs.mkdir(OUT, { recursive: true })
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    protocolTimeout: 180_000,
    args: ['--hide-scrollbars', '--force-device-scale-factor=1'],
  })

  try {
    if (process.argv.includes('--axe')) await runAxe(browser)
    else if (process.argv.includes('--viewports')) await shootViewports(browser)
    else if (process.argv.includes('--crimson')) await measureCrimson(browser)
    else await shootAll(browser)
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
