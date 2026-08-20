import type { Metadata } from 'next'
import Link from 'next/link'
import { clients } from '@content/clients'
import { heroSlides } from '@content/hero'
import { portraits } from '@content/portraits'
import {
  aboutStats,
  companyBackground,
  leadershipDepth,
  management,
  mission,
  offices,
  positioning,
  site,
  trackRecord,
} from '@content/site'
import { Masked } from '@/components/Masked'
import { Media } from '@/components/Media'
import { sectorTable } from '@/lib/content'
import { ClientRow } from '@/components/home/ClientRow'
import { Reveal } from '@/components/Reveal'
import { Seq, Sequence } from '@/components/motion/Sequence'
import { SplitLines } from '@/components/motion/SplitLines'
import { ContactCTA } from '@/components/ContactCTA'

export const metadata: Metadata = {
  title: 'About',
  description: leadershipDepth,
  alternates: { canonical: '/about' },
}

/**
 * Each leader's portrait, where a usable file exists, plus the focal point.
 *
 * Both sources are 890×400 landscape with the subject pushed to one side —
 * Prasad sits left, Suresh sits right — so a centred crop cut through both
 * faces. The frame is also 3:2 rather than 4:5, which is far closer to the
 * source ratio and throws away much less of the image.
 */
/**
 * Focal point per portrait. The three large sources are 893×400 landscape with
 * the subject offset to one side, so a centred crop cut through their faces.
 *
 * Vamsidhar's source is only 70×90 and is pre-upscaled to 280×360 by
 * `npm run sync`. Showing it contained made his card the odd one out
 * in a row of four; covering the frame like the others costs a ~1.4× stretch of
 * the already-upscaled file and reads as a consistent set, which matters more.
 */
const PORTRAITS: Record<string, { key: string; objectPosition: string }> = {
  'K S N Prasad': { key: 'ksn-prasad', objectPosition: '22% center' },
  'Vamsidhar Babu Komatineni': { key: 'vamsidhar', objectPosition: 'center 28%' },
  'Suresh Kumar G': { key: 'suresh-kumar-g', objectPosition: '78% center' },
  'Roshan M Thomas': { key: 'roshan-m-thomas', objectPosition: '76% center' },
}

/**
 * The management row breaks its single baseline without changing slot size.
 *
 * Four identical 300 × 200px cells on one baseline is the uniform grid the
 * design system rules out. The first attempt at fixing it widened the lead to
 * 7 columns (743px) — and that was worse: the three large sources are 893×400,
 * so covering a 743 × 495px frame upscales them ~1.24×, and every portrait
 * came back visibly soft. ART-DIRECTION.md is explicit that nothing is asked
 * to fill more width than it has pixels for, and this photography is the
 * client's and will not improve.
 *
 * So the cells stay at 3 columns, where 893×400 still downscales, and the
 * composition is broken by dropping alternate portraits a baseline instead.
 */
const MANAGEMENT_SPANS = [
  'lg:col-span-3',
  'lg:col-span-3 lg:mt-20',
  'lg:col-span-3',
  'lg:col-span-3 lg:mt-20',
]

export default function AboutPage() {
  // Two renders furnish the opener and the founding margin. Chosen away from
  // the home hero's leading frames so the two pages do not open on the same
  // photograph.
  const aboutOpener =
    heroSlides.find((s) => s.title === 'Legislative Assembly, Amaravati') ?? heroSlides[0]
  const foundingPrint =
    heroSlides.find((s) => s.title === 'Yas w Hotel Refurbishment, Abu Dhabi') ?? heroSlides[1]

  return (
    <>
      {/* The full-bleed photographic hero stays gone, but the opener is no
          longer bare type: a project render holds the right columns beside
          the title — photography as a mounted print on the sheet, not as a
          background the text has to fight. */}
      <header className="shell pt-28 pb-10 sm:pt-32">
        <Sequence step={80}>
          <div className="grid grid-cols-1 items-end gap-x-10 gap-y-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Seq i={1} as="p" className="micro">
                The practice
              </Seq>
              <SplitLines as="h1" className="display-page mt-3 block max-w-[16ch]">
                ELV design across eight disciplines, since 2007.
              </SplitLines>
            </div>
            <div className="lg:col-span-5 lg:col-start-8">
              <Masked className="frame aspect-[4/3]">
                <Media
                  asset={aboutOpener?.image ?? null}
                  alt={aboutOpener ? `${aboutOpener.title}, ${aboutOpener.location}` : ''}
                  sizes="(min-width: 1024px) 40vw, 92vw"
                  priority
                  className="h-full w-full object-cover"
                />
              </Masked>
              {aboutOpener ? (
                <Seq i={4} as="p" className="micro mt-3">
                  {aboutOpener.title}, {aboutOpener.location}
                </Seq>
              ) : null}
            </div>
          </div>
        </Sequence>
      </header>

      {/* ------------------------------------------------- founding ----- */}
      <section className="section-sm">
        <div className="shell grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <Reveal>
              <p className="margin-label">Since {site.founded}</p>
              {/* A second print fills what was the emptiest column on the
                  site — a render, credited, never decoration pretending to
                  be evidence. */}
              <Masked className="frame mt-8 hidden aspect-[3/4] lg:block" delay={120}>
                <Media
                  asset={foundingPrint?.image ?? null}
                  alt={foundingPrint ? `${foundingPrint.title}, ${foundingPrint.location}` : ''}
                  sizes="(min-width: 1024px) 22vw, 92vw"
                  className="h-full w-full object-cover"
                />
              </Masked>
              {foundingPrint ? (
                <p className="micro mt-3 hidden lg:block">
                  {foundingPrint.title}, {foundingPrint.location}
                </p>
              ) : null}
            </Reveal>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <Reveal>
              <p className="lead measure">{positioning}</p>
            </Reveal>
            <Reveal delay={60}>
              <p className="body-lg measure mt-10" style={{ color: 'var(--text-secondary)' }}>
                {leadershipDepth}
              </p>
            </Reveal>
          </div>
        </div>

        {/* The offices, set as the proper ruled schedule the client asked for
            — the sector table's own language — instead of the loose label
            stack that ran down the margin. */}
        <div className="shell mt-14">
          <Reveal delay={120} className="scroll-x block">
            <table className="spec-table min-w-[44rem]">
              <caption className="visually-hidden">
                Offices, with address, phone and email
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="w-[14rem]">
                    Office
                  </th>
                  <th scope="col">Address</th>
                  <th scope="col" className="w-[11rem]">
                    Phone
                  </th>
                  <th scope="col" className="w-[14rem]">
                    Email
                  </th>
                </tr>
              </thead>
              <tbody>
                {offices.map((office) => (
                  <tr key={office.region}>
                    <th scope="row" className="display-sm font-normal">
                      {office.region}
                    </th>
                    <td className="meta">{office.lines.join(', ')}</td>
                    <td className="data-face text-[0.8125rem]">
                      <a href={`tel:${office.phoneHref}`} className="transition-colors hover:text-[var(--accent)]">
                        {office.phone}
                      </a>
                    </td>
                    <td className="data-face text-[0.8125rem]">
                      <a href={`mailto:${office.email}`} className="transition-colors hover:text-[var(--accent)]">
                        {office.email}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------- mission & background -----
          The live site's own About sections, brought over at the client's
          request: mission and background as two lattice plates, the four
          headline figures, and the collaborations list. Copy transcribed
          verbatim — see the block at the foot of content/site.ts. */}
      <section className="section-sm">
        <div className="shell">
          <Sequence
            className="cap-grid grid grid-cols-1 border-t border-l lg:grid-cols-2"
            step={90}
            style={{ borderColor: 'var(--rule)' }}
          >
            {[mission, companyBackground].map((block, i) => (
              <Seq
                as="div"
                i={i}
                key={block.label}
                className="border-r border-b"
                style={{ borderColor: 'var(--rule)' }}
              >
                <div className="cap-cell flex h-full flex-col p-7 lg:p-9">
                  <p className="micro" style={{ color: 'var(--accent)' }}>
                    {block.label}
                  </p>
                  <h2 className="display-md mt-5 max-w-[20ch]">{block.title}</h2>
                  {block.body.map((paragraph) => (
                    <p
                      key={paragraph.slice(0, 24)}
                      className="body-lg mt-4 max-w-[58ch]"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </Seq>
            ))}
          </Sequence>

          <Sequence className="mt-14 grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-4" step={70}>
            {aboutStats.map((stat, i) => (
              <Seq i={i} key={stat.label} className="border-t pt-5" style={{ borderColor: 'var(--rule)' }}>
                <p className="stat-figure-sub numeral">{stat.value}</p>
                <p className="micro mt-3">{stat.label}</p>
              </Seq>
            ))}
          </Sequence>

          <Reveal className="mt-16">
            <p className="eyebrow">Collaborations with world-class brands &amp; developers</p>
          </Reveal>
          {/* The client marks as a drifting ribbon — the same logo marquee
              the home page runs, at the client's request, instead of the
              text chips. The full twelve-name list stays stated in the
              track-record prose below. */}
          <Reveal delay={60} className="mt-6 block">
            <ClientRow clients={clients} />
          </Reveal>
        </div>
      </section>

      {/* --------------------------------------------- track record -----
          Previously a heading beside one short paragraph, leaving half the
          band blank. The sector table is credibility furniture: every row is
          computed from the project records, so it cannot drift from reality. */}
      <section className="band-alt section-sm">
        <div className="shell">
          <div className="mb-12 flex items-start justify-between pt-3">
            <span className="sheet-ref">Sectors</span>
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Reveal>
                <SplitLines as="h2" className="display-lg block max-w-[12ch]">Who we build for.</SplitLines>
              </Reveal>
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <Reveal delay={60}>
                <p className="body-lg measure" style={{ color: 'var(--text-secondary)' }}>
                  {trackRecord}
                </p>
              </Reveal>
            </div>
          </div>

          <Reveal delay={120}>
            <div className="scroll-x mt-14">
              <table className="spec-table min-w-[46rem]">
                <caption className="visually-hidden">
                  Sectors served, with a representative project and its scope of work
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className="w-[3rem]">
                      #
                    </th>
                    <th scope="col">Sector</th>
                    <th scope="col">Representative project</th>
                    <th scope="col">Location</th>
                    <th scope="col">Scope</th>
                  </tr>
                </thead>
                <tbody>
                  {sectorTable.map((row, i) => (
                    <tr key={row.sector}>
                      <td className="data-face text-[0.75rem]" style={{ color: 'var(--accent)' }}>
                        {String(i + 1).padStart(2, '0')}
                      </td>
                      <th scope="row" className="display-sm font-normal">
                        {row.sector}
                      </th>
                      <td className="text-[0.9375rem]">
                        <Link
                          href={`/projects/${row.project.slug}`}
                          className="border-b transition-colors hover:text-[var(--accent)]"
                          style={{ borderColor: 'var(--rule)' }}
                        >
                          {row.project.name}
                        </Link>
                      </td>
                      <td className="meta">{row.project.countryLabel}</td>
                      <td className="data-face text-[0.6875rem]" style={{ color: 'var(--text-muted)' }}>
                        {row.project.scope_of_work}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      </section>


      {/* ----------------------------------------------- management ----- */}
      <section className="section">
        <div className="shell">
          <Reveal className="mb-14">
            <p className="eyebrow">Our management</p>
            <SplitLines as="h2" className="display-lg mt-3 block max-w-[22ch]">The people accountable for the design.</SplitLines>
          </Reveal>

          {/* Not four identical cells. The row rendered as four 300 × 200px
              portraits at x=72/404/736/1068, all on one baseline — the uniform
              grid the design system rules out, and the worst possible frame for
              a set that includes one 70×90 source pre-upscaled at sync time:
              equal scale invites a direct comparison of sharpness. The
              Managing Director leads at 5 columns (a real distinction — the
              four titles are Managing Director, Managing Director — India,
              Executive Director and Principal Consultant) and the other three
              run at 3 on a dropped baseline. Varying the scale is what stops
              the eye comparing the files. */}
          <ul className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-12">
            {management.map((person, i) => {
              const config = PORTRAITS[person.name]
              const portrait = config ? portraits[config.key] : null
              return (
                <li key={person.name} className={MANAGEMENT_SPANS[i] ?? 'lg:col-span-6'}>
                  <Reveal delay={i * 60}>
                    <div className="frame aspect-[3/2]">
                      {portrait ? (
                        <Media
                          asset={portrait}
                          alt={`${person.name}, ${person.role} at ${site.legalName}`}
                          sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 92vw"
                          className="h-full w-full object-cover"
                          objectPosition={config!.objectPosition}
                        />
                      ) : (
                        /* No usable portrait exists for this leader — the only
                           file on the legacy site is 70×90px. Rather than
                           upscale it into mush or leave a gap that reads as a
                           broken image, the card becomes a deliberate ruled
                           nameplate. It is replaced the moment a photograph
                           arrives. */
                        <div
                          className="flex h-full w-full flex-col justify-between p-5"
                          style={{ backgroundColor: 'var(--surface-sunken)' }}
                        >
                          <span
                            className="data-face text-[0.625rem] tracking-[0.14em] uppercase"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            IS · Portrait pending
                          </span>
                          <span
                            className="display-md border-t pt-3"
                            style={{ borderColor: 'var(--rule-strong)', color: 'var(--text-primary)' }}
                          >
                            {person.name}
                          </span>
                        </div>
                      )}
                    </div>
                    <h3 className="display-sm mt-6">{person.name}</h3>
                    <p className="meta mt-3" style={{ color: 'var(--accent)' }}>
                      {person.role}
                    </p>
                    <p className="mt-3 text-[0.9375rem] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {person.bio}
                    </p>
                  </Reveal>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      {/* The core-values band that closed this page is gone at the client's
          request. */}
      <ContactCTA />
    </>
  )
}
