import type { Metadata } from 'next'
import Link from 'next/link'
import { offices, sectionLeads, site } from '@content/site'
import { PageHeader } from '@/components/PageHeader'
import { countryFacets } from '@/lib/content'
import { Reveal } from '@/components/Reveal'
import { ContactForm } from '@/components/forms/ContactForm'
import { LazyMap } from '@/components/contact/LazyMap'
import { officePlate } from '@content/office-plate'

export const metadata: Metadata = {
  title: 'Contact',
  description: `${sectionLeads.contact} Offices in Dubai, Andhra Pradesh and Karnataka.`,
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
      { '@type': 'ListItem', position: 2, name: 'Contact', item: `${site.url}/contact` },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <PageHeader
        eyebrow="Contact"
        route="/contact"
        title="Tell us what you are building."
        lead="Thank you for your interest. Please fill out the form below to inquire about our work."
      />

      <section className="band-alt section-sm">
        <div className="shell grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-7">
            <Reveal>
              <ContactForm />
            </Reveal>

            <Reveal delay={120}>
              <div className="margin-note mt-14 grid grid-cols-1 gap-8 sm:grid-cols-3">
                <div>
                  <p className="sheet-ref">01</p>
                  <p className="meta mt-3">Design enquiries</p>
                  <p className="mt-3 text-[0.875rem]" style={{ color: 'var(--text-secondary)' }}>
                    Acoustics, Security, SRA, IT/ICT, IBMS, AV, Sustainability and Project Management.
                  </p>
                </div>
                <div>
                  <p className="sheet-ref">02</p>
                  <p className="meta mt-3">Where we work</p>
                  <p className="mt-3 text-[0.875rem]" style={{ color: 'var(--text-secondary)' }}>
                    {countryFacets.length} countries across the GCC, India and Africa.
                  </p>
                </div>
                <div>
                  <p className="sheet-ref">03</p>
                  <p className="meta mt-3">Careers</p>
                  <p className="mt-3 text-[0.875rem]" style={{ color: 'var(--text-secondary)' }}>
                    Open roles are listed on the{' '}
                    <Link
                      href="/careers"
                      className="border-b transition-colors hover:text-[var(--accent)]"
                      style={{ borderColor: 'var(--rule-strong)' }}
                    >
                      careers sheet
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <Reveal delay={60}>
              <p className="eyebrow">Offices</p>
              {/* The sector table's language: --rule-strong across the top,
                  --rule between rows and under the last one, a constant row
                  height, and the reference's own first column — an ordinal in
                  the accent, tabular.

                  The ordinal replaces a map pin repeated three times. Three
                  identical glyphs carry no information beyond "this is a
                  place", which the heading already said; an ordinal says which
                  of how many, which is what the # column does on /about. It
                  also puts the accent on something countable. */}
              <ol className="ruled mt-3">
                {offices.map((office, i) => (
                  <li key={office.region} className="ruled-row-lg">
                    <h2 className="display-sm flex items-baseline gap-3">
                      <span className="meta data-face" style={{ color: 'var(--accent)' }}>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {office.region}
                    </h2>
                    <address className="mt-3 not-italic" style={{ color: 'var(--text-secondary)' }}>
                      <p className="text-[0.9375rem] leading-relaxed">{office.lines.join(', ')}</p>
                      <p className="mt-3 flex flex-col gap-1 text-[0.9375rem]">
                        <a href={`tel:${office.phoneHref}`} className="numeral transition-colors hover:text-[var(--text-primary)]">
                          {office.phone}
                        </a>
                        <a href={`mailto:${office.email}`} className="transition-colors hover:text-[var(--text-primary)]">
                          {office.email}
                        </a>
                      </p>
                    </address>
                    {/* Each office queries its own address. All three used to
                        share `site.mapQuery`, one generic search, so "Get
                        directions" under the Bangalore office opened the same
                        result as the one under Dubai. */}
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        [site.legalName, ...office.lines].join(', '),
                      )}`}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="meta mt-4 inline-block border-b pb-0.5"
                      style={{ borderColor: 'var(--rule-strong)', color: 'var(--text-primary)' }}
                    >
                      Get directions
                    </a>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="pb-24">
        <div className="shell">
          <p className="eyebrow mb-3">Where we work</p>
          <div className="frame aspect-[16/10] sm:aspect-[21/9]">
            <LazyMap plate={officePlate} />
          </div>
        </div>
      </section>
    </>
  )
}
