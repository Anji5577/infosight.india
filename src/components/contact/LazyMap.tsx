'use client'

import { useState } from 'react'
import { site } from '@content/site'
import type { MediaAsset } from '@content/types'
import { Media } from '../Media'

/**
 * Office locator.
 *
 * Shows a static plate baked at build time by `npm run sync` — desaturated
 * tiles with a crimson mark on each of the three offices. Nothing is requested
 * from a third party until the visitor asks for the interactive map, which
 * keeps the embed's several hundred kilobytes and its cross-origin requests
 * off the critical path entirely.
 */
export function LazyMap({ plate }: { plate: MediaAsset | null }) {
  const [loaded, setLoaded] = useState(false)

  if (loaded) {
    return (
      <iframe
        src={site.mapEmbed}
        title="Infosight office locations on Google Maps"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="h-full w-full border-0"
      />
    )
  }

  return (
    <div className="relative h-full w-full">
      <Media
        asset={plate}
        alt="Infosight office locations: Dubai, Tadepalli in Andhra Pradesh, and Attibele near Bangalore"
        sizes="(min-width: 1440px) 1400px, 100vw"
        className="h-full w-full object-cover"
      />

      <button
        type="button"
        onClick={() => setLoaded(true)}
        className="group absolute inset-0 grid place-items-end justify-start p-5 sm:p-7"
      >
        <span
          className="inline-flex items-center gap-2.5 border px-4 py-3 transition-colors"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--rule-strong)',
            color: 'var(--text-primary)',
          }}
        >
          <svg width="13" height="13" viewBox="0 0 384 512" fill="currentColor" style={{ color: 'var(--accent)' }} aria-hidden>
            <path d="M172.268 501.67C26.97 291.031 0 269.413 0 192 0 85.961 85.961 0 192 0s192 85.961 192 192c0 77.413-26.97 99.031-172.268 309.67-9.535 13.774-29.93 13.773-39.464 0zM192 272c44.183 0 80-35.817 80-80s-35.817-80-80-80-80 35.817-80 80 35.817 80 80 80z" />
          </svg>
          <span className="meta" style={{ color: 'var(--text-primary)' }}>
            Open interactive map
          </span>
        </span>
      </button>

      {/* ODbL requires attribution wherever the tiles are shown. */}
      <p
        className="data-face absolute right-2 bottom-2 text-[0.625rem]"
        style={{ color: 'var(--text-muted)' }}
      >
        © OpenStreetMap contributors
      </p>
    </div>
  )
}
