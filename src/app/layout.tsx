import type { Metadata, Viewport } from 'next'
import { site } from '@content/site'
import { orderedServices, sectors, serviceShort, serviceTitle } from '@/lib/content'
import { instrumentSerif, inter } from '@/lib/fonts'
import { Footer } from '@/components/Footer'
import { SmoothScroll } from '@/components/motion/SmoothScroll'
import { Header } from '@/components/Header'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.legalName} — ELV Design Consultancy`,
    template: `%s — ${site.name}`,
  },
  description:
    'Infosight is a design consultancy specialising in Acoustics, Security, SRA, IT/ICT, IBMS, Audio-Visual, Sustainability and Project Management for hospitality, government and mixed-use developments across the GCC, India and Africa.',
  applicationName: site.name,
  authors: [{ name: site.legalName }],
  keywords: [
    'ELV design consultancy',
    'acoustics consultant',
    'security design consultant',
    'IBMS design',
    'audio visual design',
    'ICT consultant',
    'security risk assessment',
    'GCC',
    'Dubai',
    'India',
  ],
  openGraph: {
    type: 'website',
    siteName: site.legalName,
    locale: 'en',
    url: site.url,
    title: `${site.legalName} — ELV Design Consultancy`,
    description: site.tagline,
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
  alternates: { canonical: '/' },
}

/**
 * Warm paper is the brand, so the browser chrome matches it regardless of the
 * visitor's OS setting — the site does not follow `prefers-color-scheme`.
 */
export const viewport: Viewport = {
  themeColor: '#f0eee8',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const serviceLinks = orderedServices.map((s) => ({
    slug: s.slug,
    title: serviceTitle(s),
    short: serviceShort(s),
    kicker: s.kicker,
    image: s.image,
  }))

  const sectorLinks = sectors.map((s) => ({ slug: s.slug, label: s.label, count: s.count }))

  const organisationLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${site.url}/#organization`,
    name: site.legalName,
    alternateName: site.name,
    url: site.url,
    slogan: site.tagline,
    foundingDate: String(site.founded),
    description:
      'Design consultancy for Acoustics, Security, Security Risk Assessment, IT/ICT, IBMS, Audio-Visual, Sustainability and Project Management.',
    areaServed: ['AE', 'SA', 'IN', 'OM', 'KW', 'QA', 'EG', 'GH', 'IQ', 'BH', 'TZ'],
    sameAs: [site.linkedin],
    address: [
      {
        '@type': 'PostalAddress',
        streetAddress: '1402, BB1 Tower, Mazaya Business Avenue, Jumeirah Lake Towers',
        addressLocality: 'Dubai',
        addressCountry: 'AE',
      },
      {
        '@type': 'PostalAddress',
        streetAddress: 'Infosight, NH16, Tadepalli, Guntur District',
        addressRegion: 'Andhra Pradesh',
        postalCode: '520012',
        addressCountry: 'IN',
      },
      {
        '@type': 'PostalAddress',
        streetAddress: 'No.6, J S Complex, Attibele, Sarjapur',
        addressLocality: 'Bangalore',
        addressRegion: 'Karnataka',
        postalCode: '562107',
        addressCountry: 'IN',
      },
    ],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'sales',
        telephone: '+971505141005',
        email: 'suresh@info-sight.net',
        areaServed: 'AE',
      },
      {
        '@type': 'ContactPoint',
        contactType: 'sales',
        telephone: '+919035727034',
        email: 'vamsi@info-sight.net',
        areaServed: 'IN',
      },
    ],
  }

  return (
    <html lang="en" className={`${inter.variable} ${instrumentSerif.variable}`} suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organisationLd) }}
        />
      </head>
      <body>
        <SmoothScroll />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header
          services={serviceLinks}
          sectors={sectorLinks}
        />
        {/* Reading progress: a 1px dimension line under the header rule, drawn
            by scroll position itself (native scroll-driven animation; browsers
            without support, and reduced motion, never see it). */}
        <div className="scroll-progress" aria-hidden />
        <main id="main">{children}</main>
        <Footer />
        {/* Paper grain over the whole document. Fixed, non-blended, inert —
            see .grain-overlay in globals.css for why it is not mix-blended. */}
        <div className="grain-overlay" aria-hidden />
      </body>
    </html>
  )
}
