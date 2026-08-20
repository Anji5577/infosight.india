/** Focused horizontal-overflow check on the widest new surfaces. */
import { launch } from 'puppeteer-core'
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const B = process.env.BASE ?? 'http://127.0.0.1:4399'
const ROUTES = ['/', '/projects', '/projects?view=list', '/services', '/about', '/sectors/hospitality', '/projects/high-court-amaravati', '/contact']
const WIDTHS = [360, 390, 768, 1280, 1920, 2560]
const b = await launch({ executablePath: CHROME, headless: true })
const bad = []
for (const route of ROUTES) {
  for (const w of WIDTHS) {
    const p = await b.newPage()
    await p.setViewport({ width: w, height: 900 })
    await p.goto(B + route, { waitUntil: 'networkidle2', timeout: 60000 })
    await new Promise(r => setTimeout(r, 500))
    const o = await p.evaluate(() => {
      const d = document.documentElement

      /**
       * Two passes, because `body { overflow-x: clip }` makes the first one
       * blind.
       *
       * Clip is what stops one stray element putting a scrollbar on the whole
       * page, but it also means content can run off the right edge and be
       * silently cut with `scrollWidth` still reporting a clean page. A
       * project caption did exactly that: unbreakable on a 390px phone,
       * chopped mid-word, and this gate passed it.
       *
       * Pass 1 is the real document scroll. Pass 2 looks for text that is
       * wider than the box it sits in — overflow that clip is hiding.
       */
      /** Deliberately allowed to be wider than its box. */
      const contained = (el) => el.closest('.scroll-x') || el.closest('[aria-hidden="true"]')

      /**
       * A clipping or scrolling ancestor means this element was never meant to
       * fit — the Ken Burns frame inside the hero plate, or a spec table inside
       * its own scroller.
       */
      const clipAncestor = (el) => {
        for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
          const ox = getComputedStyle(n).overflowX
          if (ox === 'hidden' || ox === 'clip' || ox === 'auto' || ox === 'scroll') return true
        }
        return false
      }

      // Pass 1 — real document overflow. Only meaningful when the page
      // actually scrolls sideways; otherwise every element inside a legitimate
      // scroller or clipped frame reports as an offender.
      const offenders = []
      if (d.scrollWidth > d.clientWidth + 1) {
        for (const el of document.querySelectorAll('body *')) {
          const r = el.getBoundingClientRect()
          if (r.right > d.clientWidth + 1 || r.left < -1) {
            const st = getComputedStyle(el)
            if (st.position === 'fixed' || st.overflowX === 'auto' || st.overflowX === 'scroll') continue
            offenders.push('escapes: ' + el.tagName.toLowerCase() + '.' + String(el.className).slice(0, 44))
          }
        }
      }

      // Pass 2 — overflow that pass 1 cannot see, because `body { overflow-x:
      // clip }` swallows it. Clip is what stops one stray element scrolling the
      // whole page, but it also lets text run off the right edge and be cut
      // silently with scrollWidth still clean. A project caption did exactly
      // that at 390px and this gate passed it.
      const clipped = []
      for (const el of document.querySelectorAll('p, h1, h2, h3, h4, li, dd, dt, td, th, figcaption')) {
        if (contained(el) || clipAncestor(el)) continue
        // Screen-reader-only content is clipped by definition — the 1px box
        // IS the technique. This check hunts visible text being cut.
        if (el.classList.contains('visually-hidden')) continue
        // 2px absorbs sub-pixel rounding on fractional layouts.
        if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2) {
          clipped.push(
            `clipped: ${el.tagName.toLowerCase()}.${String(el.className).slice(0, 34)} ` +
              `(${el.scrollWidth}>${el.clientWidth})`,
          )
        }
      }

      const all = [...offenders, ...clipped]
      if (all.length === 0) return null
      return { sw: d.scrollWidth, cw: d.clientWidth, offenders: all.slice(0, 4) }
    })
    if (o) bad.push(`${route} @${w}: doc ${o.sw}/${o.cw} — ${o.offenders.join(' | ')}`)
    await p.close()
  }
  console.log('  checked', route)
}
await b.close()
console.log(bad.length ? '\n✗ Overflow:\n  ' + bad.join('\n  ') : '\n✓ No horizontal overflow')
process.exitCode = bad.length ? 1 : 0
