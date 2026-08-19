import type { Metadata } from 'next'
import { site, teamCapability } from '@content/site'
import { orderedServices, serviceHero, serviceTitle } from '@/lib/content'
import { PageHeader } from '@/components/PageHeader'
import { Reveal } from '@/components/Reveal'
import { CapabilityIndex } from '@/components/home/CapabilityIndex'
import { ContactCTA } from '@/components/ContactCTA'

export const metadata: Metadata = {
  title: 'Services',
  description:
    'Acoustics, Security, Security Risk Assessment, IT/ICT, IBMS, Audio-Visual, Sustainability & Green Building and Project Management — eight ELV design disciplines under one consultancy.',
  alternates: { canonical: '/services' },
}

export default function ServicesPage() {
  const disciplineLinks = orderedServices.map((service) => ({
    slug: service.slug,
    title: serviceTitle(service),
    kicker: service.kicker,
    image: serviceHero(service.slug)?.asset ?? service.image,
  }))

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
      { '@type': 'ListItem', position: 2, name: 'Services', item: `${site.url}/services` },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      {/* The header and the index are one block. They were two sections whose
          headings said the same thing — an h1 reading "Eight disciplines, one
          integrated design." and, 500px below it, an h2 reading "The eight
          disciplines." The h2 is gone; the counter it carried annotates the
          list directly. */}
      <PageHeader
        eyebrow="Disciplines"
        route="/services"
        title="Eight disciplines, one integrated design."
        lead={teamCapability}
      >
        <Reveal className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <p className="meta data-face text-right lg:col-span-8">01 — 08</p>
        </Reveal>
        <Reveal delay={60} className="mt-5 block pb-16">
          <CapabilityIndex services={disciplineLinks} />
        </Reveal>
      </PageHeader>

      <ContactCTA />
    </>
  )
}
