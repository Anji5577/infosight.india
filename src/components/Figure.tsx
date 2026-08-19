import type { MediaAsset } from '@content/types'
import { Masked } from './Masked'
import { Media } from './Media'

/**
 * An image with a credit. The credit is a hairline-ruled line naming the
 * project, its country and its real scope of work — the cheapest luxury signal
 * available, and here it doubles as evidence: every photograph on the site is
 * a job the practice actually did.
 */
export function Figure({
  asset,
  alt,
  credit,
  detail,
  ratio = 'aspect-[4/3]',
  sizes = '100vw',
  priority = false,
  objectPosition,
  className,
}: {
  asset: MediaAsset | null
  alt: string
  /** Primary credit line — normally "Project Name, Country". */
  credit: string
  /** Secondary line — normally the scope of work. */
  detail?: string
  ratio?: string
  sizes?: string
  priority?: boolean
  objectPosition?: string
  className?: string
}) {
  return (
    <figure className={className}>
      <Masked className={`frame ${ratio}`}>
        <Media
          asset={asset}
          alt={alt}
          sizes={sizes}
          priority={priority}
          className="h-full w-full object-cover"
          objectPosition={objectPosition}
        />
      </Masked>
      <figcaption
        className="mt-3 flex flex-col gap-0.5 border-t pt-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
        style={{ borderColor: 'var(--rule)' }}
      >
        <span className="meta" style={{ color: 'var(--text-secondary)' }}>
          {credit}
        </span>
        {detail ? (
          <span className="data-face text-[0.6875rem] tracking-[0.06em]" style={{ color: 'var(--text-muted)' }}>
            {detail}
          </span>
        ) : null}
      </figcaption>
    </figure>
  )
}
