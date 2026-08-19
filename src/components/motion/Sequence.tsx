'use client'

import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useRef,
  type CSSProperties,
  type ElementType,
  type ReactElement,
  type ReactNode,
} from 'react'

type SeqKind = 'rise' | 'rule' | 'uncover'

/**
 * A choreographed arrival.
 *
 * `Reveal` fires per element, so a composition made of six Reveals arrives as
 * six unrelated drifts at whatever cadence the scroll produces. `Sequence`
 * fires once, from the container, and hands each member an index — the CSS
 * turns that index into a delay, so the rule draws, then the eyebrow, then the
 * headline, then the image uncovers. One motion causes the next.
 *
 * Members are marked with `<Seq>`; anything else inside renders untouched.
 * Under `prefers-reduced-motion` the CSS makes every member simply present.
 */
export function Sequence({
  children,
  as: Tag = 'div',
  className,
  style,
  /** Gap between members, ms. 80 is the house cadence; SplitLines matches it. */
  step = 80,
  /** Delay before the first member, ms. */
  start = 0,
}: {
  children: ReactNode
  as?: ElementType
  className?: string
  style?: CSSProperties
  step?: number
  start?: number
}) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.setAttribute('data-seq', 'shown')
          observer.unobserve(entry.target)
        }
      },
      // Matches Reveal: fires slightly before the container is fully in view,
      // and anything already on screen at load shows without a scroll event.
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag
      ref={ref}
      data-seq=""
      className={className}
      style={
        {
          ...style,
          '--seq-step': `${step}ms`,
          '--seq-start': `${start}ms`,
        } as CSSProperties
      }
    >
      {children}
    </Tag>
  )
}

/**
 * One member of a `Sequence`. `i` is its position in the cascade — members may
 * share an index to arrive together, and indices need not be contiguous.
 */
export function Seq({
  children,
  i = 0,
  kind = 'rise',
  as: Tag = 'div',
  className,
  style,
  /** Rise distance for `kind="rise"`. */
  rise,
}: {
  /** Optional: a `kind="rule"` member is a drawn hairline with no content. */
  children?: ReactNode
  i?: number
  kind?: SeqKind
  as?: ElementType
  className?: string
  style?: CSSProperties
  rise?: number
}) {
  return (
    <Tag
      data-seq-item={kind}
      className={className}
      style={
        {
          ...style,
          '--seq-i': i,
          ...(rise === undefined ? null : { '--seq-rise': `${rise}px` }),
        } as CSSProperties
      }
    >
      {children}
    </Tag>
  )
}

/**
 * Applies sequence membership to an existing element instead of wrapping it.
 *
 * Wrapping is not always free: a `<Seq>` around a grid child inserts a div
 * between the grid and the item and silently drops it out of the grid. This
 * clones the child and merges the attributes onto it instead.
 */
export function asSeq(child: ReactNode, i: number, kind: SeqKind = 'rise'): ReactNode {
  const only = Children.only(child)
  if (!isValidElement(only)) return only
  const element = only as ReactElement<{ style?: CSSProperties }>
  return cloneElement(element, {
    'data-seq-item': kind,
    style: { ...element.props.style, '--seq-i': i },
  } as Partial<{ style?: CSSProperties }>)
}
