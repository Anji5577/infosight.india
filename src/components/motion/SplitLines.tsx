'use client'

import { useEffect, useRef, type ElementType, type ReactNode } from 'react'

/**
 * Gap between one masked line and the next, ms. The same 80 that `Sequence`
 * staggers its members by — a heading arriving line by line and a composition
 * arriving element by element are the same cadence, and before this they ran
 * at 90 and at 70/80/85/90 respectively.
 */
const SPLIT_STAGGER = 80

/**
 * Line-masked heading reveal.
 *
 * Award-level sites almost never fade a heading in as one block — they split it
 * into lines and slide each out from behind a mask, staggered. It reads as type
 * being *set* rather than a div appearing.
 *
 * Splitting happens after layout so the line breaks are the real ones, and it
 * re-splits on resize. The DOM text is preserved verbatim: each line is a
 * `<span>` of the original words, so the accessible name is unchanged and
 * selection still works.
 */
export function SplitLines({
  children,
  as: Tag = 'span',
  className,
  style,
  delay = 0,
}: {
  children: ReactNode
  as?: ElementType
  className?: string
  /** Forwarded — headings over photography carry an explicit colour. */
  style?: React.CSSProperties
  delay?: number
}) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      node.setAttribute('data-split', 'shown')
      return
    }

    const original = node.textContent ?? ''

    const split = () => {
      // Rebuild from the original text every time so re-splitting is idempotent.
      node.textContent = ''
      const words = original.split(/\s+/).filter(Boolean)
      const probes: HTMLSpanElement[] = []
      for (const word of words) {
        const span = document.createElement('span')
        span.textContent = word
        span.style.display = 'inline-block'
        node.append(span, document.createTextNode(' '))
        probes.push(span)
      }

      // Group words by their rendered vertical offset — the real line breaks.
      const lines: string[][] = []
      let lastTop: number | null = null
      probes.forEach((span, i) => {
        const top = span.offsetTop
        if (lastTop === null || Math.abs(top - lastTop) > 2) {
          lines.push([])
          lastTop = top
        }
        lines[lines.length - 1]!.push(words[i]!)
      })

      node.textContent = ''
      lines.forEach((line, i) => {
        const mask = document.createElement('span')
        mask.className = 'split-line'
        const inner = document.createElement('span')
        inner.className = 'split-line-inner'
        inner.style.transitionDelay = `${delay + i * SPLIT_STAGGER}ms`
        inner.textContent = line.join(' ')
        mask.append(inner)
        node.append(mask)
        if (i < lines.length - 1) node.append(document.createTextNode(' '))
      })
    }

    split()

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.setAttribute('data-split', 'shown')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -5% 0px', threshold: 0.1 },
    )
    observer.observe(node)

    let resizeTimer: ReturnType<typeof setTimeout>
    const onResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        const wasShown = node.getAttribute('data-split') === 'shown'
        split()
        if (wasShown) node.setAttribute('data-split', 'shown')
      }, 180)
    }
    window.addEventListener('resize', onResize)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', onResize)
      clearTimeout(resizeTimer)
    }
  }, [delay])

  return (
    <Tag ref={ref} data-split="" className={className} style={style}>
      {children}
    </Tag>
  )
}
