import Image from 'next/image'
import type { MediaAsset } from '@content/types'

type MediaProps = {
  asset: MediaAsset | null
  alt: string
  /** Layout hint passed to next/image so the right derivative is served. */
  sizes?: string
  priority?: boolean
  className?: string
  /** Focal point, for sources where the subject sits off-centre. */
  objectPosition?: string
  /**
   * AVIF is what actually gets served here. At the default q=75 the hero
   * weighs 59KB; at 62 it is 24KB with no visible difference on photographic
   * architectural renders, and image weight is what drives LCP on this site.
   */
  quality?: number
}

/**
 * Every image on the site goes through here. Assets are local files under
 * /public/media produced by `npm run sync`; the 20px LQIP is inlined as a
 * data URI so the blur-up costs no extra request.
 */
export function Media({
  asset,
  alt,
  sizes = '100vw',
  priority = false,
  className,
  objectPosition,
  quality,
}: MediaProps) {
  // 62 was measured against 75 (visibly identical, ~55% smaller) and against
  // 50 for heroes specifically — 50 moved LCP by 0.05s, inside run-to-run
  // variance, so it was reverted. Image bytes are no longer the constraint;
  // compressing further would cost quality for nothing.
  /* 62 was tuned for AVIF on incidental imagery and is too aggressive for the
     two places that carry the site: full-bleed heroes and project renders.
     Compression artefacts in an architectural render read as cheap instantly,
     so `priority` images (every hero) and anything a caller marks land at 82.
     Everything else stays at 62. */
  const resolvedQuality = quality ?? (priority ? 82 : 62)
  if (!asset) {
    // A missing asset is a content problem, not a layout one — hold the space
    // rather than collapsing the grid.
    return <div className={className} aria-hidden style={{ backgroundColor: 'var(--surface-sunken)' }} />
  }

  return (
    <Image
      src={asset.src}
      alt={alt}
      width={asset.width}
      height={asset.height}
      sizes={sizes}
      quality={resolvedQuality}
      priority={priority}
      fetchPriority={priority ? 'high' : 'auto'}
      loading={priority ? 'eager' : 'lazy'}
      // An empty LQIP means this image was excluded from blur-up to keep the
      // payload down; fall back to no placeholder rather than an empty string,
      // which next/image would reject.
      placeholder={asset.lqip ? 'blur' : 'empty'}
      blurDataURL={asset.lqip || undefined}
      className={className}
      style={objectPosition ? { objectPosition } : undefined}
    />
  )
}
