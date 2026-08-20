import Image from 'next/image'
import Link from 'next/link'

/**
 * The Infosight wordmark — the client's own asset.
 *
 * The source is 346×17px, and `logo-source.png` beside it is the same size —
 * there is no higher-resolution original on disk. That fixes a hard ceiling.
 * Measured against what a 2× display asks for: 168px is the last fully crisp
 * width (103% coverage), 184px covers 94% and is imperceptible, 200px covers
 * 86% and softens mildly, 220px is visibly soft. The header runs 184px and the
 * footer 196px — the top of the imperceptible band. Going larger needs the
 * vector original, which is item 1 on the client-asks list in HANDOFF.md.
 *
 * The file is a solid #ED1C24 wordmark on transparency — and that value is the
 * brand red, which the rest of the system now derives from rather than the
 * #D50032 that had been assumed. See the `@theme` block in globals.css.
 *
 * The mark is red on every route. It used to invert to paper white wherever a
 * photograph sat behind it, because a red this saturated has nowhere near
 * enough separation from an arbitrary frame — measured behind the wordmark,
 * #ED1C24 reached only 1.49:1 on the home hero against a 3:1 floor. The client
 * asked for red with no white anywhere, so the header is opaque paper on every
 * route instead and the red measures 4.06:1 there. The `inverse` prop and its
 * `brightness(0) invert(1)` filter are gone with it.
 */
export function Logo({
  className,
  tagline = false,
  size = 'md',
}: {
  className?: string
  tagline?: boolean
  /**
   * `lg` is the footer's mark, at 196px. The reference footer sets its logo at
   * roughly 285px, which this PNG cannot reach without visible softening.
   */
  size?: 'md' | 'lg'
}) {
  return (
    <Link href="/" className={className} aria-label="Infosight — home">
      {/* logo@3x.png is a lanczos-smoothed 1038×51 upscale of the 346×17
          original, generated so the browser downsamples from a smooth source
          instead of stretching the tiny one — which is what let the mark grow
          past the 184px ceiling measured in the comment above. The vector
          original from the client is still the proper fix. */}
      <Image
        src="/brand/logo@3x.png"
        alt="Infosight"
        width={1038}
        height={51}
        priority
        className={`h-auto ${
          size === 'lg' ? 'w-[200px] sm:w-[240px]' : 'w-[184px] sm:w-[232px]'
        }`}
      />
      {tagline ? (
        <span className="micro mt-3 block" style={{ letterSpacing: '0.2em' }}>
          Infrastructure Consultants
        </span>
      ) : null}
    </Link>
  )
}
