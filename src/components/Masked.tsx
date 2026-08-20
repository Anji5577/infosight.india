'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Masked image reveal.
 *
 * The image wipes in from its bottom edge upward behind a clip-path inset,
 * rather than fading. It reads as a print being pulled from a drawer, which
 * suits the drawing-set idea far better than an opacity fade — and because it
 * is a single compositor-friendly property, it costs nothing to animate.
 *
 * Under `prefers-reduced-motion` the CSS removes the clip entirely, so the
 * image is simply present.
 *
 * THE OBSERVER WATCHES THE PARENT, NOT THE CLIPPED NODE. Chrome folds an
 * element's own `clip-path` into the intersection rect it reports, so the
 * node carrying `inset(100% 0 0 0)` measures 0×0 even in the middle of the
 * viewport — its intersection ratio can never reach the 0.06 threshold, the
 * observer never fires, and the clip is never removed. A deadlock: the site's
 * images loaded, decoded, and were never painted (Safari does not fold the
 * clip, which is why it never showed there). The clip stays on `[data-mask]`
 * — moving it to a child was tried and silently kills the wipe, because
 * `.frame img` sets `transition: transform` at higher specificity and drops
 * clip-path from the transitioned properties.
 */
export function Masked({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const watched = node.parentElement ?? node
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          node.setAttribute('data-mask', 'shown') // node, NOT entry.target
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    )

    observer.observe(watched)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      data-mask=""
      className={className}
      style={delay ? ({ '--mask-delay': `${delay}ms` } as React.CSSProperties) : undefined}
    >
      {children}
    </div>
  )
}
