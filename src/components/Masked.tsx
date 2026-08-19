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
 */
export function Masked({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.setAttribute('data-mask', 'shown')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    )

    observer.observe(node)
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
