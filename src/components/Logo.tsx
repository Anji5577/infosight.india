import Image from 'next/image'
import Link from 'next/link'

/**
 * The Infosight wordmark — the client's own asset.
 *
 * The source is 346×17px. At 156px wide it still carries 2.2× the pixels a 2×
 * display needs, which is the practical ceiling — beyond about 173px it would
 * start to soften, so it is capped below that.
 *
 * The file is a solid #ED1C24 wordmark on transparency — and that value is the
 * brand red, which the rest of the system now derives from rather than the
 * #D50032 that had been assumed. See the `@theme` block in globals.css.
 *
 * On paper it reads as itself. Over a full-bleed photograph it cannot: a red
 * this saturated has nowhere near enough separation from an arbitrary frame,
 * and the wordmark disappeared entirely over the darker heroes. `inverse`
 * recolours it to paper white for those. `brightness(0) invert(1)` drives every
 * pixel to black and then flips it, preserving the alpha channel — so it works
 * on this PNG without shipping a second asset. A vector original remains on the
 * client-asks list and would make this unnecessary.
 */
export function Logo({
  className,
  tagline = false,
  inverse = false,
  size = 'md',
}: {
  className?: string
  tagline?: boolean
  inverse?: boolean
  /**
   * `lg` is the footer's mark. 180px against a 346px source is 1.92x the
   * pixels a 2x display needs — under the 2.2x the header runs at, and the
   * practical ceiling for this PNG. The reference footer sets its logo at
   * roughly 285px; that needs the vector original, which is on the client-asks
   * list.
   */
  size?: 'md' | 'lg'
}) {
  return (
    <Link href="/" className={className} aria-label="Infosight — home">
      <Image
        src="/brand/logo.png"
        alt="Infosight"
        width={346}
        height={17}
        priority
        className={`h-auto transition-[filter] duration-300 ${
          size === 'lg' ? 'w-[160px] sm:w-[180px]' : 'w-[136px] sm:w-[156px]'
        }`}
        style={inverse ? { filter: 'brightness(0) invert(1)' } : undefined}
      />
      {tagline ? (
        <span className="micro mt-3 block" style={{ letterSpacing: '0.2em' }}>
          Infrastructure Consultants
        </span>
      ) : null}
    </Link>
  )
}
