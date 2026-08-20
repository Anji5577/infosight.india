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
    //
    // Served UNOPTIMIZED, straight from /media, since 2026-08-20: the
    // client's Chrome showed every image blank while Safari was fine, and
    // the failures tracked exactly the optimizer's `/_next/image?url=...`
    // URLs — a shape privacy extensions commonly block as tracker-style.
    // The sources are already sized, compressed WebP, so the optimizer was
    // mostly re-encoding work; serving the files directly removes the whole
    // failure class. Revisit if a CDN/proxy is put in front in production.
    unoptimized: true,
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [480, 768, 960, 1280, 1440, 1920],
    imageSizes: [20, 96, 256, 384],
    // Next 15 requires an allowlist for any non-default quality.
    qualities: [50, 62, 75, 82, 90],
  },
  // The Sectors nav item points at /sectors, which has no page of its own —
  // the project index is where every sector is browsable, via its Category
  // filter. A redirect keeps the URL meaningful without inventing a page.
  async redirects() {
    return [{ source: '/sectors', destination: '/projects', permanent: false }]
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
