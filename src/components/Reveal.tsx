'use client'

import { useEffect, useRef, type ElementType, type ReactNode } from 'react'

type RevealProps = {
  children: ReactNode
  /** Stagger in ms. Kept at or below 60ms per item by the callers. */
  delay?: number
  as?: ElementType
  className?: string
}

/**
 * Scroll reveal: opacity plus a 20px rise, nothing else. Uses a single
 * IntersectionObserver per element and unobserves on first entry, so it costs
 * nothing after the element has appeared. Under `prefers-reduced-motion` the
 * CSS collapses this to a short opacity fade.
 */
export function Reveal({ children, delay = 0, as: Tag = 'div', className }: RevealProps) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    // If the element is already in view on load, show it without waiting for a
    // scroll event — otherwise above-the-fold content flashes empty.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.setAttribute('data-reveal', 'shown')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag
      ref={ref}
      data-reveal=""
      className={className}
      style={delay ? ({ '--reveal-delay': `${delay}ms` } as React.CSSProperties) : undefined}
    >
      {children}
    </Tag>
  )
}
