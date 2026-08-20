import type { Metadata } from 'next'
import Link from 'next/link'
import { heroSlides } from '@content/hero'
import { portraits } from '@content/portraits'
import {
  aboutStats,
  collaborators,
  companyBackground,
  leadershipDepth,
  management,
  mission,
  offices,
  positioning,
  site,
  trackRecord,
} from '@content/site'
import { Media } from '@/components/Media'
import { orderedServices, sectorTable, serviceTitle } from '@/lib/content'
import { Reveal } from '@/components/Reveal'
import { Seq, Sequence } from '@/components/motion/Sequence'
import { SplitLines } from '@/components/motion/SplitLines'
import { ContactCTA } from '@/components/ContactCTA'
import { CoreValues } from '@/components/CoreValues'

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
  // The civic hero image carries the most weight of any asset on the site.
  const opener = heroSlides.find((s) => s.title === 'High Court, Amaravati') ?? heroSlides[0]

  return (
    <>
      {/* ----------------------------------------------------- hero ----- */}
      <section className="on-dark relative isolate flex min-h-[68svh] flex-col justify-end overflow-hidden">
        {/* Full-colour photograph. The duotone treatment that used to guarantee
            contrast here is gone, so the scrim below carries it instead — see
            .hero-scrim in globals.css for the worst-case arithmetic, and
            scripts/check-hero-contrast.mjs, which samples the real pixels
            behind this headline rather than trusting it. */}
        <div className="media-fill hero-parallax -z-20">
          <Media
            asset={opener?.image ?? null}
            alt={`${opener?.title}, ${opener?.location}`}
            sizes="100vw"
            priority
            className="h-full w-full object-cover"
          />
        </div>
        <Sequence className="scrim-body relative shell pb-14" step={80}>
          <Seq i={1} as="p" className="micro" style={{ color: 'rgb(250 250 248 / 0.78)' }}>
            The practice
          </Seq>
          <SplitLines as="h1" className="display-page mt-3 block max-w-[17ch]" style={{ color: '#fafaf8' }}>
            ELV design across eight disciplines, since 2007.
          </SplitLines>
          {opener ? (
            <Seq
              i={4}
              as="p"
              className="mt-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
            >
              <span className="micro" style={{ color: 'rgb(250 250 248 / 0.82)' }}>
                {opener.title}, {opener.location}
              </span>
              <span className="micro" style={{ color: 'rgb(250 250 248 / 0.82)' }}>
                Acoustics · Security · IT · AV · IBMS
              </span>
            </Seq>
          ) : null}
        </Sequence>
      </section>

      {/* ------------------------------------------------- founding ----- */}
      <section className="section">
        <div className="shell grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* This margin was 294 × 619px holding a single 17px eyebrow — 602px
              of unmarked blank, the largest void on the site, against
              ART-DIRECTION.md's own rule that emptiness is marked by a label or
              an index and never left blank. The home page's positioning section
              solved exactly this (405 × 404px, 404px of ink) and the fix was
              never propagated. Same treatment here: the offices, then the
              eight-discipline schedule that the paragraph beside it names in
              prose. Every row is a real service record. */}
          <div className="lg:col-span-3">
            <Reveal>
              <p className="margin-label">Since {site.founded}</p>
              {offices.map((office) => (
                <p key={office.region} className="margin-label mt-1">
                  {office.region}
                </p>
              ))}

              {/* 96px, not 40. The offices above and the discipline schedule
                  below are two unrelated groups, and 40px sat them closer
                  together than the label→value pairs inside each of them were
                  spaced apart — the exact inversion this pass exists to fix. */}
              {/* .ruled: closed at both ends. It drew a rule above each of
                  eight rows and none below the last, so the schedule ended in
                  mid-air and every rule read as an underline belonging to the
                  row above it. */}
              <ol className="ruled mt-24 hidden lg:block">
                {orderedServices.map((service, i) => (
                  <li
                    key={service.slug}
                    className="margin-label ruled-row flex items-baseline gap-3"
                  >
                    <span style={{ color: 'var(--accent)' }}>{String(i + 1).padStart(2, '0')}</span>
                    <span>{serviceTitle(service)}</span>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
          {/* col-span-7/col-start-6, matching the home positioning section
              exactly. The lead ran 851px here against 739px there, and no
              measure class closed the gap — .measure (65ch) never bound at all
              and .measure-tight (52ch) capped at 840px. The column width was
              the difference, not the measure. */}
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
          {/* The brands drift as a continuous ribbon — the same marquee the
              home page's client marks run on: edges masked so names enter and
              leave rather than clipping, paused under the pointer, and a
              static scrollable row under reduced motion. The second copy of
              the list exists only to make the loop seamless and is hidden
              from assistive technology. */}
          <Reveal delay={60} className="marquee mt-6 block py-3">
            {/* Four copies: the animation loops at -50%, so each HALF holds the
                list twice — twelve chips alone are narrower than an ultrawide
                viewport and the seam would show. */}
            <div className="marquee-track items-center">
              {[0, 1, 2, 3].map((copy) => (
                <ul
                  key={copy}
                  aria-hidden={copy > 0 || undefined}
                  className="flex min-w-max items-center gap-1.5 pr-1.5"
                >
                  {collaborators.map((name) => (
                    <li key={name}>
                      <span className="chip">{name}</span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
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

      {/* --------------------------------------------- core values ------ */}
      <section className="band-alt section-sm">
        <CoreValues />
      </section>
      <ContactCTA />
    </>
  )
}
