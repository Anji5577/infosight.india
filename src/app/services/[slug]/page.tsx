import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { site } from '@content/site'
import {
  countriesFor,
  orderedServices,
  projectCountFor,
  disciplineSpread,
  relatedProjects,
  sectorsFor,
  serviceBySlug,
  serviceHero,
  serviceTitle,
} from '@/lib/content'
import { groupCapabilities } from '@/lib/capability-groups'
import { SheetRef } from '@/components/SheetRef'
import { Media } from '@/components/Media'
import { ProjectCard } from '@/components/ProjectCard'
import { Reveal } from '@/components/Reveal'
import { ContactCTA } from '@/components/ContactCTA'

export function generateStaticParams() {
  return orderedServices.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const service = serviceBySlug.get(slug)
  if (!service) return {}

  const description = service.paragraph.slice(0, 180).trim()

  return {
    title: serviceTitle(service),
    description,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: {
      title: `${serviceTitle(service)} — ${site.name}`,
      description,
      url: `/services/${service.slug}`,
      images: service.image ? [{ url: service.image.src, width: service.image.width, height: service.image.height }] : [],
    },
  }
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const service = serviceBySlug.get(slug)
  if (!service) notFound()

  const index = orderedServices.findIndex((s) => s.slug === slug)
  const prev = orderedServices[index - 1]
  const next = orderedServices[index + 1]
  // Ten for Acoustics (44 projects, the deepest specialism), six elsewhere.
  const related = relatedProjects(slug, slug === 'acoustics' ? 9 : 6)
  const spread = disciplineSpread(slug)
  const title = serviceTitle(service)
  // Discipline heroes use project photography, never the API's stock images.
  const hero = serviceHero(slug)
  const projectCount = projectCountFor(slug)
  const sectors = sectorsFor(slug)
  const countries = countriesFor(slug)
  const groups = groupCapabilities(service.bullet_points)

  // The discipline's paragraph, split so the opening carries at lead size and
  // the remainder steps down — a 120-word block set entirely at lead size is a
  // wall, however well set.
  const sentences = service.paragraph.split(/(?<=\.)\s+/).map((sentence) => sentence.trim()).filter(Boolean)
  const leadText = sentences.slice(0, 2).join(' ')
  const bodyText = sentences.slice(2).join(' ')

  // A held note in the discipline's own words — never invented copy. Longest
  // qualifying sentence rather than a fixed index, so it is never empty when
  // the paragraph happens to be shaped differently.
  const pullQuote = sentences
    .filter((sentence) => sentence.length > 70 && sentence.length < 180)
    .sort((a, b) => b.length - a.length)[0]

  // Long capability lists get an in-page anchor; short ones do not need one.
  const showJump = service.bullet_points.length > 10

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
      { '@type': 'ListItem', position: 2, name: 'Services', item: `${site.url}/services` },
      { '@type': 'ListItem', position: 3, name: title, item: `${site.url}/services/${service.slug}` },
    ],
  }

  const serviceLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: title,
    serviceType: title,
    description: service.paragraph,
    provider: { '@id': `${site.url}/#organization` },
    areaServed: ['AE', 'SA', 'IN', 'OM', 'KW', 'QA', 'EG', 'GH', 'IQ', 'BH', 'TZ'],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceLd) }} />

      {/* ----------------------------------------------------- hero ----- */}
      <section className="on-dark relative isolate flex min-h-[62svh] flex-col justify-end overflow-hidden">
        {/* Full-colour photograph. The duotone treatment that used to guarantee
            contrast here is gone, so the scrim below carries it instead — see
            .hero-scrim in globals.css for the worst-case arithmetic, and
            scripts/check-hero-contrast.mjs, which samples the real pixels
            behind this headline rather than trusting it. */}
        <div className="media-fill -z-20">
          <Media
            asset={hero?.asset ?? service.image}
            alt={hero?.alt ?? `${title} — Infosight design consultancy`}
            sizes="100vw"
            priority
            className="h-full w-full object-cover"
          />
        </div>
        <div className="scrim-top -z-10" />

        <div className="scrim-body relative shell pb-14">
          <p className="meta data-face" style={{ color: 'var(--accent)' }}>
            {String(index + 1).padStart(2, '0')} / 08
          </p>
          <h1 className="display-page mt-4 max-w-[17ch]" style={{ color: '#fafaf8' }}>
            {title}
          </h1>

          {hero ? (
            <p
              className="mt-8 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
            >
              <span className="meta" style={{ color: 'rgb(250 250 248 / 0.78)' }}>
                {hero.credit}
              </span>
              <span
                className="data-face text-[0.6875rem] tracking-[0.06em]"
                style={{ color: 'rgb(250 250 248 / 0.78)' }}
              >
                {hero.detail}
              </span>
            </p>
          ) : null}
        </div>
      </section>

      {/* ------------------------------------------------ lead para ----- */}
      <section className="section-sm">
        <div className="shell">
          <div className="mb-12 flex items-start justify-between pt-3">
            <SheetRef sheet={3} section={`SEC. ${String(index + 1).padStart(2, '0')}`} />
            <span className="sheet-ref">{title}</span>
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <Reveal>
                <p className="eyebrow">Overview</p>
                {showJump ? (
                  <a
                    href="#capabilities"
                    className="meta mt-6 inline-block border-b pb-1"
                    style={{ borderColor: 'var(--rule-strong)', color: 'var(--text-primary)' }}
                  >
                    Jump to capabilities
                  </a>
                ) : null}
                <Reveal delay={120}>
                  {pullQuote ? (
                    <blockquote className="margin-note mt-12 hidden lg:block">
                      <p className="pull-quote">{pullQuote}</p>
                    </blockquote>
                  ) : (
                    /* No sentence of the right length to hold — the column is
                       labelled rather than left blank. */
                    <div className="margin-note mt-12 hidden lg:block">
                      <p className="sheet-ref">Discipline</p>
                      <p className="display-sm mt-2">{title}</p>
                    </div>
                  )}
                </Reveal>
              </Reveal>
            </div>

            <div className="lg:col-span-8 lg:col-start-5">
              <Reveal delay={60}>
                <p className="lead measure">{leadText}</p>
                {bodyText ? (
                  <p className="body-lg measure mt-6" style={{ color: 'var(--text-secondary)' }}>
                    {bodyText}
                  </p>
                ) : null}
              </Reveal>

              {/* At a glance — every figure computed from the project records.
                  Disciplines with no tagged projects omit those figures rather
                  than printing a zero that would read as "never delivered". */}
              <Reveal delay={120}>
                <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-4">
                  <div className="pt-4">
                    <dt className="meta">Capabilities</dt>
                    <dd className="display-lg data-face mt-2">{service.bullet_points.length}</dd>
                  </div>
                  {projectCount ? (
                    <div className="pt-4">
                      <dt className="meta">Projects</dt>
                      <dd className="display-lg data-face mt-2">{projectCount}</dd>
                    </div>
                  ) : null}
                  {countries ? (
                    <div className="pt-4">
                      <dt className="meta">Countries</dt>
                      <dd className="display-lg data-face mt-2">{countries}</dd>
                    </div>
                  ) : null}
                  {sectors ? (
                    <div className="pt-4">
                      <dt className="meta">Sectors</dt>
                      <dd className="display-lg data-face mt-2">{sectors.length}</dd>
                    </div>
                  ) : null}
                </dl>

                {/* Without this, a visitor cannot tell whether the missing
                    figures mean "no work" or "not recorded". They mean the
                    latter: project-level scope records do not track these two
                    disciplines. Stating it is more honest than a thin page. */}
                {projectCount === null ? (
                  <p className="margin-note mt-8 text-[0.875rem]" style={{ color: 'var(--text-muted)' }}>
                    Project figures are not shown for this discipline. Infosight&rsquo;s project
                    records track scope of work across Acoustics, Security, SRA, IT/ICT, AV and
                    IBMS only, so {title.toLowerCase()} has no per-project figures to report here.
                  </p>
                ) : null}
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------------------------- capabilities ----- */}
      <section id="capabilities" className="band-alt section-sm scroll-mt-28">
        <div className="shell">
          <Reveal className="mb-10 flex items-end justify-between gap-6">
            <h2 className="display-lg max-w-[16ch]">Capabilities</h2>
            <p className="meta numeral shrink-0">{service.bullet_points.length} items</p>
          </Reveal>

          <div className="flex flex-col gap-12">
            {groups.map((group, gi) => (
              <div key={group.heading || 'all'} className="grid grid-cols-1 gap-x-12 lg:grid-cols-12">
                {/* The label and its counter sit at opposite ends of the
                    column, so the margin reads as a measured extent rather
                    than as a column that ran out. Measured on
                    /services/acoustics before this: two consecutive 3+9 rows
                    whose label cells were 288×197px and 288×409px carrying
                    46px of ink each — and the taller the list beside it, the
                    larger the blank, which is the signature of a column that
                    is not composed at all. */}
                {group.heading ? (
                  <div className="lg:col-span-3 lg:flex lg:flex-col">
                    <h3 className="eyebrow">{group.heading}</h3>
                    <p
                      className="sheet-ref mt-3 block border-t pt-3 lg:mt-auto"
                      style={{ borderColor: 'var(--rule)' }}
                    >
                      {String(gi + 1).padStart(2, '0')} / {String(groups.length).padStart(2, '0')}
                    </p>
                  </div>
                ) : null}

                <ul
                  className={
                    group.heading
                      ? 'grid grid-cols-1 gap-x-12 md:grid-cols-2 lg:col-span-9'
                      : 'grid grid-cols-1 gap-x-12 md:grid-cols-2 lg:col-span-12'
                  }
                >
                  {group.items.map((point) => (
                    <li key={point} className="flex gap-4 border-b py-4" style={{ borderColor: 'var(--rule)' }}>
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 14 14"
                        fill="none"
                        className="mt-[0.45rem] shrink-0"
                        style={{ color: 'var(--accent)' }}
                        aria-hidden
                      >
                        <path d="M1 7.4L5 11.4L13 1.6" stroke="currentColor" strokeWidth="1.4" />
                      </svg>
                      <span className="text-[0.9375rem] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {point}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sector spread — where this discipline has actually been used. Omitted
          entirely for disciplines with no tagged projects. */}
      {spread.length > 0 ? (
        <section className="section-sm">
          <div className="shell grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* 405 × 374px carrying 89px of ink — 285px of blank. The row
                count drops to the foot so the two columns end together. */}
            <div className="lg:col-span-4 lg:flex lg:flex-col">
              <Reveal>
                <p className="eyebrow">Where it has been used</p>
                <h2 className="display-lg mt-4 max-w-[14ch]">Across {spread.length} sectors.</h2>
              </Reveal>
              <p
                className="margin-label mt-10 hidden border-t pt-3 lg:mt-auto lg:block"
                style={{ borderColor: 'var(--rule)' }}
              >
                01 — {String(spread.length).padStart(2, '0')}
              </p>
            </div>

            <div className="lg:col-span-7 lg:col-start-6">
              <Reveal delay={60}>
                <ul>
                  {spread.map((row, i) => {
                    const share = projectCount ? Math.round((row.count / projectCount) * 100) : 0
                    return (
                      <li key={row.slug}>
                        <Link
                          href={`/sectors/${row.slug}`}
                          prefetch={false}
                          className="hairline grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 border-t py-4"
                          style={{ borderColor: 'var(--rule)' }}
                        >
                          <span className="data-face text-[0.6875rem]" style={{ color: 'var(--accent)' }}>
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span className="display-sm">{row.sector}</span>
                          <span className="data-face text-[0.875rem]">
                            {row.count}
                            <span className="ml-2 text-[0.6875rem]" style={{ color: 'var(--text-muted)' }}>
                              {share}%
                            </span>
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                  <li className="border-t" style={{ borderColor: 'var(--rule)' }} />
                </ul>
              </Reveal>
            </div>
          </div>
        </section>
      ) : null}

      {/* -------------------------------------------------- related ----- */}
      {related.length > 0 ? (
        <section className="section-sm">
          <div className="shell">
            <Reveal className="mb-10 flex items-end justify-between gap-6">
              <h2 className="display-lg max-w-[20ch]">
                {title} in practice
                {projectCount ? (
                  <span className="data-face ml-3 align-middle text-[0.75rem] tracking-[0.08em]" style={{ color: 'var(--text-muted)' }}>
                    {projectCount} projects
                  </span>
                ) : null}
              </h2>
              <Link
                href="/projects"
                className="meta shrink-0 border-b pb-1"
                style={{ borderColor: 'var(--rule-strong)', color: 'var(--text-primary)' }}
              >
                All projects
              </Link>
            </Reveal>
            <ul className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p, i) => (
                <li key={p.slug}>
                  <Reveal delay={i * 60}>
                    <ProjectCard project={p} ratio="portrait" />
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* ------------------------------------------------ prev / next --- */}
      <nav className="rule-top" aria-label="Previous and next discipline">
        <div className="shell grid grid-cols-2">
          {prev ? (
            <Link
              href={`/services/${prev.slug}`}
              className="group border-r py-10 pr-6 sm:py-14"
              style={{ borderColor: 'var(--rule)' }}
            >
              <span className="meta">Previous</span>
              <span className="display-sm mt-2 flex items-center gap-3">
                <svg width="18" height="9" viewBox="0 0 20 10" fill="none" aria-hidden className="transition-transform duration-300 group-hover:-translate-x-1">
                  <path d="M20 5H2M6 1L2 5l4 4" stroke="currentColor" strokeWidth="1.2" />
                </svg>
                {serviceTitle(prev)}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/services/${next.slug}`} className="group py-10 pl-6 text-right sm:py-14">
              <span className="meta">Next</span>
              <span className="display-sm mt-2 flex items-center justify-end gap-3">
                {serviceTitle(next)}
                <svg width="18" height="9" viewBox="0 0 20 10" fill="none" aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                  <path d="M0 5h18M14 1l4 4-4 4" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </span>
            </Link>
          ) : (
            <span />
          )}
        </div>
      </nav>
      <ContactCTA />
    </>
  )
}
