import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The audit harness runs a production build while `next dev` is serving the
  // preview. Sharing .next corrupts the dev server's module graph, so audit
  // builds get their own directory:
  //   NEXT_DIST_DIR=.next-audit npx next build && NEXT_DIST_DIR=.next-audit npx next start
  distDir: process.env.NEXT_DIST_DIR || '.next',
  images: {
    // All project/service imagery is downloaded to /public/media by
    // `npm run sync` and served locally — nothing is hotlinked in production.
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [480, 768, 960, 1280, 1440, 1920],
    imageSizes: [20, 96, 256, 384],
    // Next 15 requires an allowlist for any non-default quality.
    qualities: [50, 62, 75, 90],
  },
  async headers() {
    return [
      {
        source: '/media/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/fonts/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ]
  },
}

export default nextConfig
