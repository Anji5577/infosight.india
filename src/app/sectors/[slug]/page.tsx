import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { site } from '@content/site'
import { SECTOR_SLUGS, sectorBySlug, sectors, projectAlt } from '@/lib/content'
import { Media } from '@/components/Media'
import { ProjectCard } from '@/components/ProjectCard'
import { Reveal } from '@/components/Reveal'
import { ContactCTA } from '@/components/ContactCTA'

export function generateStaticParams() {
  return Object.values(SECTOR_SLUGS).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const sector = sectorBySlug(slug)
  if (!sector) return {}

  const description = `${sector.count} ${sector.label.toLowerCase()} ${
    sector.count === 1 ? 'project' : 'projects'
  } across ${sector.countries.length} ${sector.countries.length === 1 ? 'country' : 'countries'}, covering ${sector.disciplines
    .map((d) => d.name)
    .join(', ')}.`

  return {
    title: `${sector.label} projects`,
    description,
    alternates: { canonical: `/sectors/${sector.slug}` },
    openGraph: { title: `${sector.label} — ${site.name}`, description, url: `/sectors/${sector.slug}` },
  }
}

export default async function SectorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const sector = sectorBySlug(slug)
  if (!sector) notFound()

  // The largest-scope project in the sector leads — it is the one that best
  // demonstrates the range of work delivered there.
  const lead = [...sector.projects].sort((a, b) => b.scopeTags.length - a.scopeTags.length)[0]
  const allOthers = sector.projects.filter((p) => p.slug !== lead?.slug)

  /**
   * A sector page is a door, not a second archive. Showing every project made
   * /sectors/hospitality the longest route on the site — 11,590px desktop and
   * 26,793px on a phone, against a 10,086px home page. Nine representative
   * projects, then hand off to the index, which is built for exactly this.
   */
  const SECTOR_PREVIEW = 9
  const others = allOthers.slice(0, SECTOR_PREVIEW)
  const hasMore = allOthers.length > others.length

  /**
   * A one-project sector consumed its only project as the hero and then had
   * nothing left for the grid, so `/sectors/educational-house-of-worship`
   * rendered a `<ul>` measuring 1296 × 0px directly under a heading reading
   * "Every educational & house of worship project" — a promise with nothing
   * beneath it, and the page's only subject was its own background photograph.
   * Where there are no others, the lead is the sector, so it is shown.
   */
  const shown = others.length > 0 ? others : lead ? [lead] : []
  const isSoleProject = others.length === 0 && shown.length === 1

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
      { '@type': 'ListItem', position: 2, name: 'Sectors', item: `${site.url}/sectors/${sector.slug}` },
      { '@type': 'ListItem', position: 3, name: sector.label, item: `${site.url}/sectors/${sector.slug}` },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      {/* ----------------------------------------------------- hero ----- */}
      <section className="on-dark relative isolate flex min-h-[62svh] flex-col justify-end overflow-hidden">
        {/* Full-colour photograph. The duotone treatment that used to guarantee
            contrast here is gone, so the scrim below carries it instead — see
            .hero-scrim in globals.css for the worst-case arithmetic, and
            scripts/check-hero-contrast.mjs, which samples the real pixels
            behind this headline rather than trusting it. */}
        <div className="media-fill hero-parallax -z-20">
          <Media
            asset={lead?.image ?? null}
            alt={lead ? projectAlt(lead) : sector.label}
            sizes="100vw"
            priority
            className="h-full w-full object-cover"
          />
        </div>

        <div className="scrim-body relative shell pb-14">
          <p className="meta data-face" style={{ color: 'var(--accent)' }}>
            Sector
          </p>
          <h1 className="display-page mt-3 max-w-[17ch]" style={{ color: '#fafaf8' }}>
            {sector.label}
          </h1>

          {lead ? (
            <p
              className="mt-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
            >
              <span className="meta" style={{ color: 'rgb(250 250 248 / 0.78)' }}>
                {lead.name}, {lead.countryLabel}
              </span>
              <span className="data-face text-[0.6875rem] tracking-[0.06em]" style={{ color: 'rgb(250 250 248 / 0.78)' }}>
                {lead.scope_of_work}
              </span>
            </p>
          ) : null}
        </div>
      </section>

      {/* The "at a glance" block that stood here — countries served, three
          counted figures, discipline chips and their footnote — is gone at
          the client's request: no numerals on sector pages. The projects
          themselves, each with its description, carry the section instead. */}

      {/* ---------------------------------------------------- projects -- */}
      <section className="band-alt section-sm">
        {/* A one-project sector sets the heading against the record in one
            12-column row: its only project is already the hero photograph
            directly above, so repeating the image here showed the same frame
            twice ~500px apart. Every other sector keeps the grid. */}
        <div className={isSoleProject ? 'shell grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-12' : 'shell'}>
          <Reveal
            className={
              isSoleProject
                ? 'flex flex-col gap-6 lg:col-span-4'
                : 'mb-10 flex flex-wrap items-end justify-between gap-6'
            }
          >
            <h2 className="display-lg max-w-[20ch]">
              {hasMore ? 'Selected' : 'Every'} {sector.label.toLowerCase()} project
            </h2>
            <Link
              href={`/projects?sector=${encodeURIComponent(sector.category)}`}
              prefetch={false}
              className="meta shrink-0 self-start border-b pb-1"
              style={{ borderColor: 'var(--rule-strong)', color: 'var(--text-primary)' }}
            >
              Open the full index
            </Link>
          </Reveal>

          <ul
            className={
              isSoleProject
                ? 'lg:col-span-7 lg:col-start-6'
                : 'grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3'
            }
          >
            {shown.map((project, i) => (
              <li key={project.slug}>
                <Reveal delay={(i % 3) * 60}>
                  <ProjectCard
                    project={project}
                    ratio="portrait"
                    media={!isSoleProject}
                    excerpt={project.description}
                  />
                </Reveal>
              </li>
            ))}
          </ul>

          {hasMore ? (
            <div className="mt-14 flex flex-col items-start gap-4 pt-6">
              <Link
                href={`/projects?sector=${encodeURIComponent(sector.category)}`}
                prefetch={false}
                className="btn btn-ghost"
              >
                All {sector.label.toLowerCase()} projects
              </Link>
            </div>
          ) : null}
        </div>
      </section>

      {/* ------------------------------------------------ other sectors - */}
      <nav className="section-sm" aria-label="Other sectors">
        <div className="shell">
          <p className="eyebrow mb-3">Other sectors</p>
          <ul className="grid grid-cols-1 gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {sectors
              .filter((s) => s.slug !== sector.slug)
              .map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/sectors/${s.slug}`}
                    prefetch={false}
                    className="hairline flex items-baseline justify-between border-t py-5"
                    style={{ borderColor: 'var(--rule)' }}
                  >
                    <span className="display-sm">{s.label}</span>
                    <span aria-hidden style={{ color: 'var(--text-muted)' }}>
                      <svg width="20" height="10" viewBox="0 0 20 10" fill="none">
                        <path d="M0 5h18M14 1l4 4-4 4" stroke="currentColor" strokeWidth="1.2" />
                      </svg>
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </nav>
      <ContactCTA />
    </>
  )
}
