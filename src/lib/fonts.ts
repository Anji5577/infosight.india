import localFont from 'next/font/local'

/**
 * Two families, self-hosted as WOFF2. No runtime request ever leaves the origin.
 *
 * Latin subset only. `next/font/local` has no per-source `unicode-range`, so
 * listing latin and latin-ext as two sources for the same weight made the
 * browser download BOTH — about 90KB of preloaded font competing with the LCP
 * image on every page. The content contains no character above U+00FF (checked
 * across content/ and src/), and the latin subset already covers U+0000–00FF,
 * so latin-ext bought nothing.
 */

export const inter = localFont({
  src: [
    { path: '../../public/fonts/inter-normal-latin.woff2', weight: '100 900', style: 'normal' },
  ],
  variable: '--font-inter',
  display: 'swap',
  preload: true,
  fallback: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
})

export const instrumentSerif = localFont({
  src: [
    { path: '../../public/fonts/instrument-serif-normal-latin.woff2', weight: '400', style: 'normal' },
    { path: '../../public/fonts/instrument-serif-italic-latin.woff2', weight: '400', style: 'italic' },
  ],
  variable: '--font-instrument-serif',
  display: 'swap',
  preload: true,
  fallback: ['Iowan Old Style', 'Georgia', 'serif'],
})
