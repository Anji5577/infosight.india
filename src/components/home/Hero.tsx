'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { HeroSlide } from '@content/hero'
import { site } from '@content/site'
import { Media } from '../Media'
import { Seq, Sequence } from '../motion/Sequence'

const DURATION = 7000

/**
 * The opening: a full-viewport rotating photograph, in colour, with the title
 * over it.
 *
 * An earlier pass replaced this with a paper composition beside a 44%-wide
 * duotone panel. The client rejected it — they chose these photographs in
 * colour and want the full-bleed opening back — so the photograph carries the
 * frame again and the type sits on it.
 *
 * Legibility over colour photography is a harder problem than over a duotone,
 * because there is no ink clamp putting a ceiling on how bright a pixel can
 * be. The worst case is a frame that is pure white behind the headline, so the
 * scrim under the text block never drops below `--scrim-floor` and reaches it
 * at a fixed distance from the top of that block rather than at a percentage
 * of the hero's height. `scripts/check-hero-contrast.mjs` samples the real
 * rendered pixels behind the headline on every slide, so this is measured
 * rather than assumed.
 *
 * Slides cross-fade — never slide-push — with a slow Ken Burns drift on the
 * active frame. Autoplay and every transform stop under
 * `prefers-reduced-motion`, where the hero becomes a single static frame.
 */
export function Hero({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0)
  const [motion, setMotion] = useState(true)

  /**
   * Which slides have been mounted so far.
   *
   * Every frame is absolutely positioned over the viewport, so `loading="lazy"`
   * does nothing for them — the browser considers all of them to be in view and
   * fetches the lot on first paint, which was destroying LCP. Only the current
   * slide and the one after it are mounted; each stays mounted once seen, so
   * the cross-fade back to an earlier slide is still instant.
   */
  const [mounted, setMounted] = useState<Set<number>>(() => new Set([0]))

  useEffect(() => {
    setMounted((prev) => {
      const next = (index + 1) % slides.length
      if (prev.has(index) && prev.has(next)) return prev
      const updated = new Set(prev)
      updated.add(index)
      updated.add(next)
      return updated
    })
  }, [index, slides.length])

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setMotion(!query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  /**
   * Slide advance.
   *
   * Driven by requestAnimationFrame against a timestamp rather than
   * setInterval. A bare interval can stall or drift when the tab is
   * backgrounded, restored from the back/forward cache, or throttled — and it
   * reported as "the hero stopped cycling after I navigated away and came
   * back". rAF pauses cleanly when hidden and resumes on return, and because
   * the elapsed time is measured rather than assumed, the cadence is correct
   * however long the gap was.
   *
   * `visibilitychange` and `pageshow` both reset the clock so returning to the
   * tab never dumps a queued advance immediately, and a bfcache restore
   * re-arms the loop rather than leaving it dead.
   */
  useEffect(() => {
    if (!motion || slides.length < 2) return

    let frame = 0
    let last = performance.now()

    const tick = (now: number) => {
      if (now - last >= DURATION) {
        last = now
        setIndex((i) => (i + 1) % slides.length)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    const restart = () => {
      last = performance.now()
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(tick)
    }

    document.addEventListener('visibilitychange', restart)
    window.addEventListener('pageshow', restart)

    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', restart)
      window.removeEventListener('pageshow', restart)
    }
    // `index` is deliberately a dependency: a manual selection re-arms the
    // clock, so the slide chosen by hand gets its full dwell time — and the
    // timer marker, which is keyed to the index, stays truthful.
  }, [motion, slides.length, index])

  const active = slides[index]

  return (
    <section className="hero-full on-dark">
      {/* ------------------------------------------------- the frames ---
          Full colour. Frames stay mounted once seen so the browser never
          re-decodes on rotation. */}
      {/* `.hero-parallax`: the one licensed scroll-scrubbed hero. As the page
          scrolls away the photograph holds a fraction of its position (native
          scroll-driven animation, off the main thread; inert under reduced
          motion and absent in browsers without support).

          Tapping the photograph advances to the next frame — a supplementary
          gesture at the client's request. The labelled tab controls below
          remain the accessible way to choose a slide, so this layer stays
          out of the accessibility tree. */}
      <div
        className="hero-full-media hero-parallax cursor-pointer"
        onClick={() => setIndex((i) => (i + 1) % slides.length)}
        aria-hidden
      >
        {slides.map((slide, i) => (
          /* The incoming frame is wiped on left-to-right (`.hero-slide-in`) —
             the plotter laying the next print — over a slow crossfade that
             lets the outgoing frame linger beneath it. Reduced motion gets the
             plain fade. */
          <div
            key={slide.id}
            className={`absolute inset-0 ${motion && i === index ? 'hero-slide-in' : ''}`}
            style={{
              opacity: i === index ? 1 : 0,
              zIndex: i === index ? 2 : 1,
              transition: 'opacity 1200ms cubic-bezier(0.16,1,0.3,1)',
            }}
            aria-hidden={i !== index}
          >
            <div className={motion && i === index ? 'ken-burns h-full w-full' : 'h-full w-full'}>
              {mounted.has(i) ? (
                <Media
                  asset={slide.image}
                  alt={`${slide.title}, ${slide.location}`}
                  sizes="100vw"
                  priority={i === 0}
                  className="h-full w-full object-cover"
                />
              ) : null}
            </div>
          </div>
        ))}
      </div>

      {/* ---------------------------------------------------- the type ---
          The scrim lives on this element, so it always covers exactly the
          text and always reaches its floor before the text begins. */}
      <Sequence className="hero-full-body scrim-body" step={80}>
        <div className="shell">
          <Seq i={1} as="p" className="micro" style={{ color: 'var(--text-inverse)' }}>
            {site.kicker}
          </Seq>

          {/* The tagline that used to sit here at ~95px is gone at the
              client's request: the photograph carries the opening on its own.
              The page's <h1> moved to the capability section's heading, which
              is real copy already on the page — the axe gate runs
              `best-practice`, so a page with no <h1> is a hard failure, and a
              visually hidden one would put the visible and machine-readable
              headlines in disagreement. */}
          <Seq i={3} className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/projects" className="btn btn-primary">
              View Our Work
            </Link>
            <Link
              href="/services"
              className="btn btn-ghost"
              style={{ borderColor: 'rgb(250 248 245 / 0.42)', color: 'var(--text-inverse)' }}
            >
              Our Services
            </Link>
          </Seq>

          {/* ------------------------------------------- caption + rail --- */}
          <Seq
            i={4}
            className="hero-full-rail flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
          >
            <div aria-live="polite" aria-atomic className="min-h-[3.5rem]">
              {/* Keyed on the slide: the caption arrives with each frame
                  rather than swapping mid-word. Reduced motion renders it
                  simply present. */}
              {/* The "Selected project · NN / NN" counter is gone at the
                  client's request — the timed markers alongside already say
                  where the rotation stands. */}
              <div key={active?.id ?? index} className="hero-caption">
                <p className="display-sm">{active?.title}</p>
                <p className="micro mt-3">{active?.location}</p>
              </div>
            </div>

            {/* Each marker is a hairline track; the active one fills over the
                slide's exact dwell time, so the rotation reads as timed. The
                fill is keyed to the index — a new slide restarts the draw, and
                the advance effect above re-arms its clock on the same index. */}
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Hero slides">
              {slides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Show ${slide.title}`}
                  onClick={() => setIndex(i)}
                  className="grid h-11 place-items-center px-0.5"
                >
                  <span
                    className="hero-tab"
                    style={{ '--hero-dur': `${DURATION}ms` } as React.CSSProperties}
                  >
                    {i === index ? (
                      <span
                        key={index}
                        className="hero-tab-fill"
                        style={motion ? undefined : { animation: 'none', transform: 'scaleX(1)' }}
                      />
                    ) : null}
                  </span>
                </button>
              ))}
            </div>
          </Seq>
        </div>
      </Sequence>

      <style>{`
        @keyframes kenburns {
          from { transform: scale(1); }
          to   { transform: scale(1.06); }
        }
        .ken-burns { animation: kenburns 9s cubic-bezier(0.16,1,0.3,1) forwards; }
      `}</style>
    </section>
  )
}
