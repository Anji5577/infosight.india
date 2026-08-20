'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Media } from '../Media'
import type { ServiceLink } from '../Header'

/**
 * The eight disciplines as a plotted schedule.
 *
 * This is the composition prototyped as hero variant C (`_audit/proto/C.png`)
 * — it was too static to open a page, but as a section it is the densest,
 * most drawing-like block on the site. Numbers in the accent at 10px, titles
 * at display scale, a hairline per row, and a narrow photograph holding the
 * right margin. Density against void: the schedule is tight, the image column
 * is mostly empty and dimensioned rather than filled.
 *
 * Hovering or focusing a row swaps the photograph. It is decorative, so the
 * list works identically without it.
 */
export function CapabilityIndex({ services }: { services: ServiceLink[] }) {
  const [active, setActive] = useState(0)

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-8">
        {/* `.index-list`: while one row is under the pointer the others recede,
            so the schedule reads the hovered entry aloud. */}
        <ul className="index-list border-b" style={{ borderColor: 'var(--rule)' }}>
          {services.map((service, i) => (
            <li key={service.slug}>
              {/* A fixed track for the title rather than letting it size to its
                  own text. With `auto` the kicker started at a different x on
                  every row — 505px, 455px, 750px — and the schedule stopped
                  reading as a schedule. The kicker column takes what is left,
                  so a long name wraps inside its own track instead of pushing
                  the next column across. */}
              {/* `.index-row`: the whole entry indents one step on hover while
                  the arrow extends — the schedule acknowledges the pointer by
                  moving the entry, not by recolouring the ground. */}
              <Link
                href={`/services/${service.slug}`}
                prefetch={false}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="hairline index-row group grid grid-cols-[2rem_1fr_auto] items-baseline gap-x-4 border-t py-4 sm:grid-cols-[2.75rem_minmax(0,22rem)_1fr_auto] sm:gap-x-6 sm:py-6"
                style={{ borderColor: 'var(--rule)' }}
              >
                <span
                  className="micro transition-colors"
                  style={{ color: active === i ? 'var(--accent)' : 'var(--text-muted)' }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>

                {/* Card-title scale, not caption scale. At .display-sm the
                    eight disciplines — the practice's whole offer — sat one
                    register above the metadata beside them. */}
                <span className="display-md">{service.title}</span>

                <span className="micro col-span-full col-start-2 pt-1 sm:col-span-1 sm:col-start-3 sm:pt-0">
                  {service.kicker}
                </span>

                <span
                  className="col-start-3 self-center text-[color:var(--text-muted)] transition-[transform,color] duration-300 group-hover:translate-x-1 group-hover:text-[color:var(--accent)] group-focus-within:translate-x-1 group-focus-within:text-[color:var(--accent)]"
                  aria-hidden
                >
                  <svg width="20" height="10" viewBox="0 0 20 10" fill="none">
                    <path d="M0 5h18M14 1l4 4-4 4" stroke="currentColor" strokeWidth="1.2" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* The reference column. The photograph aligns with the schedule's first
          row — the dead half-column it used to hang below is gone — and the
          active row's numeral stands at plot scale behind the print's top
          edge, half tucked, the way a figure number sits on a drawing. */}
      <div className="hidden lg:col-span-4 lg:block">
        <div className="sticky top-28">
          <div className="relative mt-20">
            <span className="index-numeral" aria-hidden>
              <span key={active} className="index-numeral-inner">
                {String(active + 1).padStart(2, '0')}
              </span>
            </span>
            <div className="frame relative aspect-[4/5]">
              {/* `.index-media`: the incoming print settles from a slight
                  enlargement as it fades up — prints being laid on the sheet,
                  not a crossfade. */}
              {services.map((service, i) => (
                <div
                  key={service.slug}
                  className="index-media absolute inset-0"
                  data-active={active === i || undefined}
                  aria-hidden
                >
                  <Media
                    asset={service.image}
                    alt=""
                    sizes="(min-width: 1024px) 30vw, 100vw"
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
            <p className="micro mt-3 flex items-baseline justify-between gap-4">
              <span className="micro-ink">{services[active]?.title}</span>
              <span className="data-face" style={{ color: 'var(--accent)' }}>
                {String(active + 1).padStart(2, '0')} / {String(services.length).padStart(2, '0')}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
