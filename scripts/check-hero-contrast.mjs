/**
 * Samples the ACTUAL rendered pixels behind hero text, on every slide.
 *
 *   BASE=http://127.0.0.1:4399 node scripts/check-hero-contrast.mjs
 *
 * Why this exists.
 *
 * While every photograph was duotoned, contrast over a hero was a property of
 * the treatment: the ink clamp put a ceiling on how bright any pixel could be,
 * so one number in check-contrast.ts covered every image the client might ever
 * supply. Photographs are back in full colour, so that ceiling is gone. The
 * arithmetic in check-contrast.ts proves the scrim is strong enough over a
 * pure-white frame, but it cannot prove the scrim is actually UNDER the text —
 * and that is the failure that has already happened once on this site: a
 * gradient tuned to one composition, a headline that later moved, and white
 * type on a bright sky with every gate still green.
 *
 * So this measures rather than reasons. For each hero it hides the text, keeps
 * everything else exactly as it renders, screenshots, and reads the real
 * pixels inside each text element's box. The reported ratio uses the WORST
 * (lightest) pixel in that box, not the average — an average passes happily
 * while a headline sits on a blown-out cloud.
 *
 * Every slide of the home rotation is checked, not just the first.
 */
import { launch } from 'puppeteer-core'
import { PNG } from 'pngjs'

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const BASE = process.env.BASE ?? 'http://127.0.0.1:4399'

/** Routes with a full-bleed photographic hero, and the text that sits on it. */
const ROUTES = [
  { route: '/', label: 'home', rotates: true },
  // /about no longer opens on a photograph — its hero became a text opener
  // at the client's request (2026-08-20).
  { route: '/projects/high-court-amaravati', label: 'project-detail', rotates: false },
  { route: '/services/acoustics', label: 'service-acoustics', rotates: false },
  { route: '/sectors/hospitality', label: 'sector-hospitality', rotates: false },
]

const VIEWPORTS = [
  { width: 1440, height: 900, tag: '1440' },
  { width: 390, height: 844, tag: '390' },
]

/**
 * Text that sits over the photograph.
 *
 * The site header is included deliberately. It renders transparent while the
 * page is at the top of a hero route, so its nav is white type directly on the
 * photograph — the single most exposed text on the site, and the part a
 * hero-only check would miss entirely.
 */
const TEXT_SELECTOR = 'header a, header button, section:first-of-type :is(h1, p, a.btn, span)'

const srgb = (c) => {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}
const lum = (r, g, b) => 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b)
const contrast = (a, b) => {
  const [hi, lo] = a > b ? [a, b] : [b, a]
  return (hi + 0.05) / (lo + 0.05)
}

const browser = await launch({ executablePath: CHROME, headless: true })
const failures = []
const rows = []

for (const { route, label, rotates } of ROUTES) {
  for (const { width, height, tag } of VIEWPORTS) {
    const page = await browser.newPage()
    await page.setViewport({ width, height })
    await page.goto(BASE + route, { waitUntil: 'networkidle2', timeout: 60000 })

    // Reveal/sequence members start transparent; force them shown so their
    // boxes are real and in their final position.
    await page.evaluate(() => {
      for (const el of document.querySelectorAll('[data-reveal]')) el.setAttribute('data-reveal', 'shown')
      for (const el of document.querySelectorAll('[data-seq]')) el.setAttribute('data-seq', 'shown')
      for (const el of document.querySelectorAll('[data-split]')) el.setAttribute('data-split', 'shown')
    })
    await new Promise((r) => setTimeout(r, 900))

    const slideCount = rotates
      ? await page.evaluate(() => document.querySelectorAll('[role="tab"]').length || 1)
      : 1

    for (let slide = 0; slide < slideCount; slide++) {
      if (rotates && slide > 0) {
        await page.evaluate((i) => document.querySelectorAll('[role="tab"]')[i]?.click(), slide)
        // The cross-fade is 1400ms; wait it out so the sampled frame is settled.
        await new Promise((r) => setTimeout(r, 1700))
      }

      // Collect the boxes and inks, then hide the text so the screenshot shows
      // only what is behind it. `visibility` keeps layout identical.
      const targets = await page.evaluate((sel) => {
        const hero = document.querySelector('main > :first-child, body section')
        const header = document.querySelector('header')
        const out = []
        for (const el of document.querySelectorAll(sel)) {
          const inHeader = header?.contains(el)
          if (!hero?.contains(el) && !inHeader) continue
          // A header that has gone opaque is no longer over the photograph.
          if (inHeader) {
            const bg = getComputedStyle(header).backgroundColor
            const alpha = Number(bg.match(/[\d.]+/g)?.[3] ?? 1)
            if (alpha > 0.05) continue
          }
          if (el.getClientRects().length === 0) continue
          // Closed mega-menu and mobile-nav panels still have boxes — they are
          // translated or faded out, not removed. checkVisibility() accounts
          // for display, visibility and opacity on the whole ancestor chain.
          if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
          // The closed mega-menu panels are `max-height: 0; overflow: hidden`,
          // which checkVisibility() does not account for — their links still
          // report full-size boxes. They are also aria-hidden, and content
          // hidden from assistive technology is not part of the visible
          // contrast surface, so that is the honest test to use.
          if (el.closest('[aria-hidden="true"]')) continue
          if (!el.textContent?.trim()) continue
          // Only leaf text, so a wrapper's box does not swallow its children's.
          if (el.querySelector('h1, p, span, a')) continue
          const r = el.getBoundingClientRect()
          if (r.width < 4 || r.height < 4) continue
          if (r.bottom < 0 || r.top > window.innerHeight) continue
          const cs = getComputedStyle(el)
          out.push({
            box: {
              x: Math.max(0, Math.round(r.x)),
              y: Math.max(0, Math.round(r.y)),
              w: Math.round(Math.min(r.width, window.innerWidth - r.x)),
              h: Math.round(Math.min(r.height, window.innerHeight - r.y)),
            },
            color: cs.color,
            tag: el.tagName.toLowerCase(),
            text: el.textContent.trim().slice(0, 28),
          })
          // Hide the GLYPHS ONLY. `visibility: hidden` also hides the
          // element's own background, so a button with an opaque fill was
          // being measured against the photograph behind the button rather
          // than against the fill its text actually sits on — every header
          // button failed at ~1.1:1 while being perfectly legible.
          // Save the element's OWN inline colour before overwriting it.
          // Clearing `style.color` on restore wipes a colour React authored
          // inline, and React will not re-apply it without a re-render — the
          // hero kicker silently fell back to --text-muted for every slide
          // after the first, and the checker then reported its own damage as
          // a page failure.
          el.dataset.heroProbe = el.style.color || 'none'
          el.style.color = 'transparent'
        }
        return out
      }, TEXT_SELECTOR)

      // `.btn` transitions `color` over 240ms, so a screenshot taken straight
      // after hiding the glyphs catches them mid-fade and samples the type
      // itself as though it were the backdrop. Every button "failed" at ~2.5:1
      // for exactly this reason.
      await page.addStyleTag({
        content: '*,*::before,*::after{transition:none !important;animation:none !important}',
      })
      await new Promise((r) => setTimeout(r, 120))

      const shot = await page.screenshot({ type: 'png' })
      const png = PNG.sync.read(Buffer.from(shot))

      await page.evaluate(() => {
        for (const el of document.querySelectorAll('[data-hero-probe]')) {
          const prev = el.dataset.heroProbe
          el.style.color = prev === 'none' ? '' : prev
          delete el.dataset.heroProbe
        }
      })

      for (const t of targets) {
        const parsed = t.color.match(/\d+(\.\d+)?/g)?.map(Number) ?? [255, 255, 255]
        const inkAlpha = parsed.length > 3 ? parsed[3] : 1
        // Fully transparent ink is not text anyone can read; skip it.
        if (inkAlpha === 0) continue

        const rawInkL = lum(parsed[0], parsed[1], parsed[2])

        // Inset the sample region. A bounding box includes the element's own
        // border and its antialiased edge, and on a bordered button those are
        // the lightest pixels in the box by a wide margin — the ghost button's
        // 42%-white border was being reported as the backdrop its glyphs sit
        // on. Glyphs never reach the edge; every .btn here has >=14px padding.
        const INSET = 5
        const x0 = t.box.x + Math.min(INSET, Math.floor(t.box.w / 3))
        const y0 = t.box.y + Math.min(INSET, Math.floor(t.box.h / 3))
        const x1 = t.box.x + t.box.w - Math.min(INSET, Math.floor(t.box.w / 3))
        const y1 = t.box.y + t.box.h - Math.min(INSET, Math.floor(t.box.h / 3))

        let worst = null
        let worstL = null
        for (let y = y0; y < y1; y++) {
          for (let x = x0; x < x1; x++) {
            const i = (png.width * y + x) << 2
            const l = lum(png.data[i], png.data[i + 1], png.data[i + 2])
            // "Worst" means whichever direction hurts this ink: the lightest
            // backdrop for light text, the darkest for dark text.
            const worseThan = rawInkL > 0.5 ? l > (worstL ?? -1) : l < (worstL ?? 2)
            if (worstL === null || worseThan) {
              worstL = l
              worst = [png.data[i], png.data[i + 1], png.data[i + 2]]
            }
          }
        }
        if (worstL === null) continue

        // Semi-transparent ink is not its own colour: rgba(250,250,248,0.55)
        // over a dark frame renders as mid-grey, and treating it as white
        // overstates the ratio by more than a full point. Composite it over
        // the same worst-case pixel it will actually be drawn on.
        const inkL =
          inkAlpha >= 1
            ? lum(parsed[0], parsed[1], parsed[2])
            : lum(
                inkAlpha * parsed[0] + (1 - inkAlpha) * worst[0],
                inkAlpha * parsed[1] + (1 - inkAlpha) * worst[1],
                inkAlpha * parsed[2] + (1 - inkAlpha) * worst[2],
              )

        const r = contrast(inkL, worstL)
        // 3:1 is the AA threshold for large text; the headline qualifies.
        const large = t.tag === 'h1'
        const min = large ? 3 : 4.5
        const ok = r >= min
        const line = `${label} @${tag} slide ${slide + 1}/${slideCount} — ${t.tag} "${t.text}" ${r.toFixed(2)}:1 (needs ${min}) ink ${t.color} on worst rgb(${worst.join(',')})`
        rows.push((ok ? '  ✓ ' : '  ✗ ') + line)
        if (!ok) failures.push(line)
      }
    }

    await page.close()
    console.log(`  checked ${label} @${tag}`)
  }
}

await browser.close()

console.log('\n' + rows.join('\n'))
console.log(
  failures.length === 0
    ? `\n✓ Hero text clears AA over every sampled frame (${rows.length} measurements).\n`
    : `\n✗ ${failures.length} hero text element(s) below threshold:\n  ` + failures.join('\n  ') + '\n',
)
process.exitCode = failures.length ? 1 : 0
