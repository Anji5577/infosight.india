import type { MetadataRoute } from 'next'
import { site } from '@content/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // The client's admin surface should never be indexed.
        disallow: ['/admin-login', '/admin-dashboard'],
      },
    ],
    sitemap: `${site.url}/sitemap.xml`,
  }
}
