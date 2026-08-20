import Link from 'next/link'
import { clients } from '@content/clients'
import { heroSlides } from '@content/hero'
import { differentiators, sectionLeads, trackRecordBand, whoWeAre } from '@content/site'
import { disciplineImages } from '@content/discipline-images'
import {
  fullBleedHeroSlides,
  orderedServices,
  serviceTitle,
} from '@/lib/content'
import { Hero } from '@/components/home/Hero'
import { CapabilityIndex } from '@/components/home/CapabilityIndex'
import { ClientRow } from '@/components/home/ClientRow'
import { ContactCTA } from '@/components/ContactCTA'
import { Reveal } from '@/components/Reveal'
import { Seq, Sequence } from '@/components/motion/Sequence'
import { SplitLines } from '@/components/motion/SplitLines'

export default function HomePage() {
  const serviceLinks = orderedServices.map((s) => ({
    slug: s.slug,
    title: serviceTitle(s),
    kicker: s.kicker,
    // The curated licensed set — the client's final pick after seeing both
    // it and the project renders in place.
    image: disciplineImages[s.slug] ?? s.image,
  }))

  return (
    <>
      <Hero slides={fullBleedHeroSlides(heroSlides)} />

      {/* ------------------------------------------------ who we are ---
          The live site's opener, brought over at the client's request and
          set on paper: the positioning statement with the four capability
          marks as plotted chips linking into the disciplines. */}
      <Sequence className="section-sm" step={80}>
        <div className="shell grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Seq i={0} as="p" className="micro">
              {whoWeAre.label}
            </Seq>
            {/* The page <h1>: it is now the first heading on the page, and
                the axe gate requires one. Disciplines steps down to an h2. */}
            <SplitLines as="h1" className="display-page mt-3 block max-w-[16ch]">
              {whoWeAre.title}
            </SplitLines>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <Seq i={2}>
              <p className="lead measure">{whoWeAre.body}</p>
            </Seq>
            <Seq i={3} as="ul" className="mt-8 flex flex-wrap gap-1.5">
              {whoWeAre.chips.map((chip) => (
                <li key={chip.slug}>
                  <Link
                    href={`/services/${chip.slug}`}
                    prefetch={false}
                    className="chip transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {chip.label}
                  </Link>
                </li>
              ))}
            </Seq>
          </div>
        </div>
      </Sequence>

      {/* ------------------------------------------------ capabilities --- */}
      <section className="band-alt section-sm">
        <div className="shell">
          {/* The heading ran three lines at the old oversized step and left ~200px of gap
              before the schedule started. At the shared page size it holds two
              lines and the section reads as one block. */}
          <Reveal className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-[36rem]">
              <p className="micro">Disciplines</p>
              <SplitLines as="h2" className="display-lg mt-3 block max-w-[20ch]">Eight disciplines, one integrated design.</SplitLines>
            </div>
            <Link
              href="/services"
              className="micro micro-ink shrink-0 border-b pb-1 transition-colors"
              style={{ borderColor: 'var(--rule-strong)' }}
            >
              All services
            </Link>
          </Reveal>

          <CapabilityIndex services={serviceLinks} />
        </div>
      </section>

      {/* The "One practice / 47" block stood here — a computed figure and two
          paragraphs explaining it. Not present on the client's live site, and
          explanation rather than evidence. Cut. `integratedProjectCount` is
          still exported and still used by /about. */}

      {/* The "Selected work" editorial spread that stood here — the featured
          eight in staggered pairs — is gone at the client's request. The
          project index one click away is the archive; the home page carries
          the disciplines and the record instead. */}

      {/* ------------------------------------------------ track record ---
          The live site's milestones band, set on ruled columns. Plain paper:
          the disciplines band before it and the clients band after are both
          bone, and three matching bands read as one field. */}
      <section className="section-sm">
        <div className="shell">
          <Reveal className="max-w-[44rem]">
            <p className="micro">Track record</p>
            <SplitLines as="h2" className="display-lg mt-3 block max-w-[20ch]">
              {trackRecordBand.title}
            </SplitLines>
            <p className="body-lg mt-4" style={{ color: 'var(--text-secondary)' }}>
              {trackRecordBand.lead}
            </p>
          </Reveal>
          <Sequence className="mt-12 grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-4" step={70}>
            {trackRecordBand.stats.map((stat, i) => (
              <Seq i={i} key={stat.label} className="border-t pt-5" style={{ borderColor: 'var(--rule)' }}>
                <p className="stat-figure-sub numeral">{stat.value}</p>
                <p className="micro mt-3">{stat.label}</p>
              </Seq>
            ))}
          </Sequence>
        </div>
      </section>

      {/* ---------------------------------------------------- clients ---- */}
      <section className="band-alt section-sm">
        <div className="shell">
          <Reveal className="mb-12">
            <p className="micro">Clients</p>
            <h2 className="display-lg mt-3 max-w-[20ch]">{sectionLeads.clients}</h2>
          </Reveal>
          <Reveal delay={60}>
            <ClientRow clients={clients} />
          </Reveal>
        </div>
      </section>

      {/* ----------------------------------------------- why infosight ---
          A dense four-up schedule against the headline column. */}
      <Sequence className="section" step={80}>
        <div className="shell grid grid-cols-1 gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-4 lg:flex lg:flex-col">
            <Seq i={1} as="p" className="micro">
              Why Infosight
            </Seq>
            <SplitLines as="h2" className="display-lg mt-3 block max-w-[14ch]">How the work gets done.</SplitLines>

            {/* The "01 — 04" count that closed this column is gone at the
                client's request — no bracket numerals anywhere. */}
          </div>

          <div className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
            {differentiators.map((item, i) => (
              <Seq key={item.title} i={2 + i}>
                <div className="border-t pt-5" style={{ borderColor: 'var(--rule)' }}>
                  <p className="micro" style={{ color: 'var(--accent)' }}>
                    {String(i + 1).padStart(2, '0')}
                  </p>
                  <h3 className="display-sm mt-3">{item.title}</h3>
                  <p className="mt-3 text-[0.9375rem]" style={{ color: 'var(--text-secondary)' }}>
                    {item.text}
                  </p>
                </div>
              </Seq>
            ))}
          </div>
        </div>
      </Sequence>

      <ContactCTA />
    </>
  )
}
