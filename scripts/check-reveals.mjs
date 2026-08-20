/**
 * The reveal gate: loads pages like a visitor and FORCES NOTHING.
 *
 * Every screenshot script in this repo sets `[data-mask]` / `[data-seq]` to
 * `shown` before capturing (AGENT.md tells them to — unrevealed content
 * photographs as blank), and the reduced-motion checks drop the clips
 * entirely. So no gate ever verified that the reveal machinery actually
 * fires for a real visitor with motion allowed. That is exactly how the
 * Masked deadlock shipped: Chrome folds an element's own clip-path into its
 * intersection rect, the observer on the clipped node never reached its
 * threshold, and every masked image loaded, decoded — and was never painted.
 *
 * Two checks, both with motion allowed and zero forcing:
 *
 *   1. Scroll each route end to end; every [data-mask] and [data-seq] the
 *      viewport has passed must have resolved to `shown`.
 *   2. Watch one project card scroll into view and sample its computed
 *      clip-path per frame: the wipe must INTERPOLATE (several distinct
 *      inset values), not jump from inset(100%) to inset(0) — a jump means
 *      the images appeared but the transition silently died.
 *
 *   BASE=http://127.0.0.1:4399 node scripts/check-reveals.mjs
 */
import { launch } from 'puppeteer-core'

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const B = process.env.BASE || 'http://127.0.0.1:4399'
const ROUTES = ['/', '/projects', '/about', '/services/acoustics']

const b = await launch({ executablePath: CHROME, headless: true })
const fails = []

// ---- 1 · every reveal the viewport passed must have fired ---------------
for (const route of ROUTES) {
  const p = await b.newPage()
  await p.setViewport({ width: 1440, height: 900 })
  await p.goto(B + route, { waitUntil: 'networkidle2' })
  // Scroll like a reader: one step at a time, letting observers fire.
  await p.evaluate(async () => {
    const step = 500
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 120))
    }
  })
  await new Promise((r) => setTimeout(r, 600))
  const stuck = await p.evaluate(() =>
    ['data-mask', 'data-seq'].flatMap((attr) =>
      [...document.querySelectorAll(`[${attr}]`)]
        .filter((el) => el.getAttribute(attr) !== 'shown')
        .map((el) => `${attr}: ${el.className.toString().slice(0, 48)}`),
    ),
  )
  console.log(`${stuck.length === 0 ? '✓' : '✗'} ${route.padEnd(22)} ${stuck.length} unrevealed after full scroll`)
  for (const s of stuck.slice(0, 4)) console.log(`    stuck → ${s}`)
  if (stuck.length > 0) fails.push(`${route}: ${stuck.length} reveals never fired`)
  await p.close()
}

// ---- 2 · the wipe interpolates, it does not jump ------------------------
{
  const p = await b.newPage()
  await p.setViewport({ width: 1440, height: 900 })
  await p.goto(`${B}/projects`, { waitUntil: 'networkidle2' })
  const samples = await p.evaluate(async () => {
    const masks = [...document.querySelectorAll('[data-mask]')]
    // Pick one below the fold so the scroll, not the load, triggers it.
    const target = masks.find((el) => el.getBoundingClientRect().top > window.innerHeight) ?? masks[0]
    const seen = []
    const record = () => {
      const clip = getComputedStyle(target).clipPath
      if (seen[seen.length - 1] !== clip) seen.push(clip)
    }
    record()
    target.scrollIntoView({ block: 'center' })
    for (let i = 0; i < 30; i++) {
      record()
      await new Promise((r) => requestAnimationFrame(r))
      await new Promise((r) => setTimeout(r, 40))
    }
    record()
    return seen
  })
  const ok = samples.length >= 4
  console.log(`${ok ? '✓' : '✗'} wipe interpolation     ${samples.length} distinct clip states`)
  console.log(`    ${samples.slice(0, 6).join('  →  ')}`)
  if (!ok) fails.push(`wipe jumped: only ${samples.length} clip states (${samples.join(' → ')})`)
  await p.close()
}

await b.close()
console.log(fails.length ? '\n✗ ' + fails.join('\n✗ ') : '\n✓ Every reveal fires unforced, and the wipe animates.')
process.exitCode = fails.length ? 1 : 0
