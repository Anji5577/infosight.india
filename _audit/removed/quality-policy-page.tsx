import type { Metadata } from 'next'
import { qualityPillars, qualityPremise, site } from '@content/site'
import { PageHeader } from '@/components/PageHeader'
import { SheetRef } from '@/components/SheetRef'
import { CoreValues } from '@/components/CoreValues'
import { Reveal } from '@/components/Reveal'
import { SplitLines } from '@/components/motion/SplitLines'
import { ContactCTA } from '@/components/ContactCTA'

export const metadata: Metadata = {
  title: 'Quality Policy',
  description: qualityPremise,
  alternates: { canonical: '/quality-policy' },
}

export default function QualityPolicyPage() {
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
      { '@type': 'ListItem', position: 2, name: 'Quality Policy', item: `${site.url}/quality-policy` },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <PageHeader
        eyebrow="Quality"
        sheet={5}
        title="Fewer reworks. Higher productivity. Lower cost."
        lead="We believe in achieving our quality objectives through a management system that everyone in the practice is accountable to."
      />

      <section className="section-sm rule-top">
        <div className="shell grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Sticky — see the equivalent block on /about. */}
          {/* 294 × 154px carrying a 17px eyebrow — 137px of blank. The sheet
              mark drops to the foot so the margin is bracketed at both ends. */}
          <div className="lg:col-span-3 lg:flex lg:flex-col">
            <Reveal>
              <p className="eyebrow">Quality management</p>
            </Reveal>
            <div
              className="mt-10 hidden border-t pt-3 lg:mt-auto lg:block"
              style={{ borderColor: 'var(--rule)' }}
            >
              <SheetRef sheet={5} />
            </div>
          </div>
          <div className="lg:col-span-8 lg:col-start-5">
            <Reveal delay={60}>
              <p className="lead measure">{qualityPremise}</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* The five pillars, numbered rather than carded — this is a policy
          document, and it should read like one. */}
      <section className="band-alt section-sm" style={{ paddingBottom: 0 }}>
        <div className="shell">
          <div className="mb-10 flex items-start justify-between pt-3">
            <SheetRef sheet={5} section="SEC. 01" />
            <span className="sheet-ref">Quality policy</span>
          </div>
          <Reveal className="mb-12">
            <SplitLines as="h2" className="display-lg block max-w-[14ch]">The policy.</SplitLines>
          </Reveal>

          {/* A policy document, set as one. Ruled rows, clause references and a
              tabular grid — the most drawing-set surface on the site. */}
          <Reveal delay={40}>
            <div className="scroll-x">
              <table className="spec-table min-w-[44rem]">
                <caption className="visually-hidden">
                  Quality policy clauses and the commitment each one carries
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className="w-[6rem]">
                      Clause
                    </th>
                    <th scope="col" className="w-[16rem]">
                      Principle
                    </th>
                    <th scope="col">Commitment</th>
                  </tr>
                </thead>
                <tbody>
                  {qualityPillars.map((pillar, i) => (
                    <tr key={pillar.title}>
                      <td className="data-face text-[0.75rem]" style={{ color: 'var(--accent)' }}>
                        QP · {String(i + 1).padStart(2, '0')}
                      </td>
                      <th scope="row" className="display-sm font-normal">
                        {pillar.title}
                      </th>
                      <td className="body-lg measure" style={{ color: 'var(--text-secondary)' }}>
                        {pillar.text}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      </section>

      {/* The policy table and the core values are one continuous bone band, so
          the space between them is an internal gap, not two section paddings
          meeting. Measured before: 86px + 86px = 173px of accidental emptiness.
          The table's section drops its bottom padding and this one carries a
          single 96px step. A hairline at the midpoint would have made the void
          deliberate, but a rule whose only job is to announce a section is the
          thing ART-DIRECTION.md removed. */}
      <section className="band-alt">
        <div className="pt-24 pb-[clamp(3rem,6vw,6rem)]">
          <CoreValues />
        </div>
      </section>
      <ContactCTA />
    </>
  )
}
