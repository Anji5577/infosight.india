'use client'

import { useEffect, useRef, useState } from 'react'
import type { Stat } from '@content/stats'
import { statNameOverrides } from '@content/overrides'
import { StatIcon } from './StatIcon'

/**
 * Splits "500" / "10+" / "GCC & Beyond" into a countable number and its
 * surrounding characters, so non-numeric stats render verbatim.
 */
function parseStat(value: string): { target: number | null; prefix: string; suffix: string } {
  const match = value.match(/^(\D*)(\d+)(\D*)$/)
  if (!match) return { target: null, prefix: '', suffix: value }
  return { target: Number(match[2]), prefix: match[1], suffix: match[3] }
}

/**
 * Counts up to `target` once the band scrolls into view.
 *
 * The final value is the initial state, not zero — so the real number is what
 * renders on the server, without JavaScript, under reduced motion, and any
 * time requestAnimationFrame is throttled. The animation only ever runs when
 * the element is genuinely on screen, which is exactly when rAF is live.
 */
function useCountUp(target: number | null, start: boolean) {
  const [value, setValue] = useState(target ?? 0)

  useEffect(() => {
    if (!start || target === null) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    const duration = 1400
    const begin = performance.now()

    const tick = (now: number) => {
      const t = Math.min((now - begin) / duration, 1)
      // Ease-out expo — decelerates into the final value.
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t)
      setValue(Math.round(target * eased))
      if (t < 1) frame = requestAnimationFrame(tick)
    }

    setValue(0)
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      // Never leave a partial number on screen if this unmounts mid-count.
      setValue(target)
    }
  }, [target, start])

  return value
}

/**
 * The three figures that describe the practice as a whole, in the order the
 * client's own site presents them. Matched by name rather than by index or id,
 * and anything unmatched falls through to the breakdown row — so a renamed or
 * newly added stat is mis-grouped at worst, never dropped.
 */
const HEADLINE = ['Years of Experience', 'Projects Delivered', 'Global Reach']

function StatItem({ stat, start, scale }: { stat: Stat; start: boolean; scale: 'lead' | 'sub' }) {
  const { target, prefix, suffix } = parseStat(stat.status)
  const value = useCountUp(target, start)

  // "GCC & Beyond" is a stat too, and it cannot be set at the same size as
  // "500" without running off its column. The split is not a compromise —
  // a numeral at plot scale beside a phrase at reading scale is the same
  // scale contrast the rest of the page is built on.
  const numeric = target !== null
  const figure = numeric
    ? scale === 'lead'
      ? 'stat-figure'
      : 'stat-figure-sub'
    : 'stat-phrase'

  /* Cell order follows the client's own site: mark, then the figure, then what
     it counts — centred. It previously ran icon → label → figure, left-aligned,
     which made the reader collect the caption before the number it captions.
     The card, its radius and its drop shadow are deliberately NOT taken from
     that reference: AGENT.md rules out card radius over 4px and shadows, and
     the figures read on paper without them. */
  return (
    <div className="flex flex-col items-center text-center">
      <StatIcon name={stat.name} className="stat-icon" />
      {/* Instrument Serif ships no tabular figures — measured: "111" renders
          56.77px and "888" 104.47px at this size, and disabling `tnum` gives
          byte-identical widths, so `.numeral` is inert on this face. A counter
          running 0 → 500 therefore changed width by ~48px as it counted. The
          box is reserved at the widest possible rendering of the final digit
          count instead ("0" is the widest glyph, so Nch never under-reserves),
          and the cell is centred, so the surplus is split invisibly. */}
      <p
        className={`${figure} numeral mt-3`}
        style={{
          color: 'var(--text-primary)',
          ...(numeric && target !== null
            ? { minWidth: `${String(target).length}ch`, textAlign: 'center' as const }
            : null),
        }}
      >
        {numeric ? `${prefix}${value}${suffix}` : suffix}
      </p>
      {/* `statNameOverrides` corrects the API's "MIxed Uses" at the display
          layer. Uppercasing hid it on screen but not in the accessibility tree
          or the RSC payload. */}
      <p className="micro mt-3">{statNameOverrides[stat.name.trim()] ?? stat.name.trim()}</p>
    </div>
  )
}

export function StatsBand({ stats }: { stats: Stat[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [start, setStart] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setStart(true)
        observer.disconnect()
      },
      { threshold: 0.25 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const headline = HEADLINE.map((name) => stats.find((x) => x.name.trim() === name)).filter(
    (x): x is Stat => Boolean(x),
  )
  const breakdown = stats.filter((x) => !HEADLINE.includes(x.name.trim()))

  return (
    /* Light, not the espresso band this used to be, and split into two rows
       rather than one flat grid of seven.

       The split carries a real relationship that the flat grid lost: the four
       figures below are categories WITHIN the projects delivered above, which
       is how the client's own site presents them. Seven equal cells implied
       seven independent totals — 500 + 250 + 100 + 10 + 100, which is not what
       the numbers mean. */
    <section className="band-alt">
      {/* The same observer that starts the counters drives the band's arrival
          choreography: label row, then the three lead figures in step, the
          bridge, then the four categories. The reduced-motion CSS makes every
          [data-seq-item] simply present, counters included. */}
      <div ref={ref} data-seq={start ? 'shown' : ''} className="shell section-sm">
        <div
          data-seq-item=""
          style={{ '--seq-i': 0 } as React.CSSProperties}
          className="flex items-baseline justify-between gap-6"
        >
          <p className="micro">By the numbers</p>
          <p className="micro">Infosight · record to date</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-3">
          {headline.map((stat, i) => (
            <div key={stat.id} data-seq-item="" style={{ '--seq-i': 1 + i } as React.CSSProperties}>
              <StatItem stat={stat} start={start} scale="lead" />
            </div>
          ))}
        </div>

        {breakdown.length > 0 && headline.length > 0 ? (
          <>
            <p
              data-seq-item=""
              style={{ '--seq-i': 4 } as React.CSSProperties}
              className="stat-bridge micro"
            >
              All these projects are included
            </p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:gap-x-10 lg:grid-cols-4">
              {breakdown.map((stat, i) => (
                <div key={stat.id} data-seq-item="" style={{ '--seq-i': 5 + i } as React.CSSProperties}>
                  <StatItem stat={stat} start={start} scale="sub" />
                </div>
              ))}
            </div>
          </>
        ) : null}

        {/* Where the figures come from. It used to fill a spare cell in the
            grid; with 3 + 4 there is no spare cell, so it reads as a footnote,
            which is what it always was. */}
        <p className="micro mx-auto mt-12 max-w-[54ch] text-center">
          Figures as published by the practice. Project, country and discipline counts elsewhere on
          this site are computed from the project record.
        </p>
      </div>
    </section>
  )
}
