import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Fragment } from 'react'
import { site } from '@content/site'
import {
  countryLabel,
  categoryLabel,
  indexedProjects,
  moreInCategory,
  normaliseScope,
  projectAlt,
  projectBySlug,
  projects,
  regionalPeers,
  regionValueFor,
  SCOPE_TO_SERVICE,
  SECTOR_SLUGS,
  sectorFor,
  SERVICE_TITLES,
} from '@/lib/content'
import { ContactCTA } from '@/components/ContactCTA'
import { SheetRef, sheetFor } from '@/components/SheetRef'
import { Media } from '@/components/Media'
import { ProjectCard } from '@/components/ProjectCard'
import { Reveal } from '@/components/Reveal'

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const project = projectBySlug.get(slug)
  if (!project) return {}

  const description = project.description.slice(0, 180).trim()

  return {
    title: project.name,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: `${project.name} — ${site.name}`,
      description,
      url: `/projects/${project.slug}`,
      images: project.image ? [{ url: project.image.src, width: project.image.width, height: project.image.height }] : [],
    },
  }
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = projectBySlug.get(slug)
  if (!project) notFound()

  const indexed = indexedProjects.find((p) => p.slug === slug)!
  const scope = normaliseScope(project.scope_of_work)
  const related = moreInCategory(project)
  const sector = sectorFor(project)
  const peers = regionalPeers(indexed, 3, new Set(related.map((p) => p.slug)))

  const disciplineLinks = indexed.scopeTags
    .map((tag) => {
      const serviceSlug = SCOPE_TO_SERVICE[tag]
      return serviceSlug ? { tag, slug: serviceSlug, title: SERVICE_TITLES[serviceSlug] ?? tag } : null
    })
    .filter((d): d is { tag: string; slug: string; title: string } => d !== null)

  const descriptionSentences = project.description
    .split(/(?<=\.)\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
  const descriptionLead = descriptionSentences.slice(0, 2).join(' ')
  const descriptionBody = descriptionSentences.slice(2).join(' ')

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
      { '@type': 'ListItem', position: 2, name: 'Projects', item: `${site.url}/projects` },
      { '@type': 'ListItem', position: 3, name: project.name, item: `${site.url}/projects/${project.slug}` },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      {/* ----------------------------------------------------- hero ----- */}
      <section className="on-dark relative isolate flex min-h-[76svh] flex-col justify-end overflow-hidden">
        {/* Full-colour photograph. The duotone treatment that used to guarantee
            contrast here is gone, so the scrim below carries it instead — see
            .hero-scrim in globals.css for the worst-case arithmetic, and
            scripts/check-hero-contrast.mjs, which samples the real pixels
            behind this headline rather than trusting it. */}
        <div className="media-fill hero-parallax -z-20">
          <Media
            asset={project.image}
            alt={projectAlt(project)}
            sizes="100vw"
            priority
            className="h-full w-full object-cover"
          />
        </div>

        <div className="scrim-body relative shell pb-14">
          <Link href="/projects" className="meta inline-flex items-center gap-2" style={{ color: 'rgb(250 250 248 / 0.7)' }}>
            <svg width="18" height="9" viewBox="0 0 20 10" fill="none" aria-hidden>
              <path d="M20 5H2M6 1L2 5l4 4" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            All projects
          </Link>
          <h1 className="display-page mt-6 max-w-[20ch]" style={{ color: '#fafaf8' }}>
            {project.name}
          </h1>
          <p
            className="mt-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
          >
            <span className="meta" style={{ color: 'rgb(250 250 248 / 0.78)' }}>
              {countryLabel(project.country)} · {categoryLabel(project.category)}
            </span>
            <span className="data-face text-[0.6875rem] tracking-[0.06em]" style={{ color: 'rgb(250 250 248 / 0.78)' }}>
              {project.scope_of_work}
            </span>
          </p>
        </div>
      </section>

      {/* ------------------------------------------------- metadata ----- */}
      <section className="section-sm">
        <div className="shell">
          <div className="mb-12 flex items-start justify-between pt-3">
            <SheetRef sheet={sheetFor('/projects')!} section="PROJECT" />
            <span className="sheet-ref">{categoryLabel(project.category)}</span>
          </div>
        </div>
        <div className="shell grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <aside className="lg:col-span-4">
            {/* Sticky: the brief runs long, and a fixed rail leaves several
                hundred pixels of dead column beside it otherwise. */}
            <dl className="flex flex-col gap-7 lg:sticky lg:top-32">
              <div className="border-t pt-4" style={{ borderColor: 'var(--rule)' }}>
                <dt className="eyebrow">Sector</dt>
                <dd className="display-sm mt-2">{categoryLabel(project.category)}</dd>
              </div>
              <div className="border-t pt-4" style={{ borderColor: 'var(--rule)' }}>
                <dt className="eyebrow">Location</dt>
                <dd className="display-sm mt-2">{countryLabel(project.country)}</dd>
              </div>
              <div className="border-t pt-4" style={{ borderColor: 'var(--rule)' }}>
                <dt className="eyebrow">Scope of work</dt>
                {/* One plotted line, not a chip wall. These are non-interactive
                    tags: `.chip` carries a button affordance and is reserved for
                    the interactive filter controls on /projects. Rendering the
                    scope as five outlined boxes put the pattern
                    ART-DIRECTION.md removed back onto all 73 project pages.
                    Each term is its own nowrap span so the line never breaks
                    inside "IT / ICT" — same reason as ProjectCard. */}
                <dd className="micro mt-3">
                  {(scope.length ? scope : [project.scope_of_work]).map((tag, i, all) => (
                    <Fragment key={tag}>
                      <span className="whitespace-nowrap">{tag}</span>
                      {i < all.length - 1 ? <span aria-hidden> · </span> : null}
                    </Fragment>
                  ))}
                </dd>
              </div>
            </dl>
          </aside>

          <div className="lg:col-span-7 lg:col-start-6">
            <Reveal>
              <p className="eyebrow">Project brief</p>
              {/* One long API paragraph: the opening carries at lead size and
                  the remainder steps down, so it reads rather than looming. */}
              <div className="measure mt-6">
                <p className="lead">{descriptionLead}</p>
                {descriptionBody ? (
                  <p className="body-lg mt-6" style={{ color: 'var(--text-secondary)' }}>
                    {descriptionBody}
                  </p>
                ) : null}
              </div>
            </Reveal>

            {/* Every discipline on this job is a door back into the practice. */}
            {disciplineLinks.length > 0 ? (
              <Reveal delay={60}>
                <div className="mt-12 pt-4">
                  <p className="eyebrow mb-5">Disciplines on this project</p>
                  {/* gap-x is load-bearing: without it each row's trailing arrow butts
                        against the next column's numeral and reads as one run-on line. */}
                  <ul className="grid grid-cols-1 gap-x-12 sm:grid-cols-2">
                    {disciplineLinks.map(({ tag, slug, title }, i) => (
                      <li key={tag}>
                        <Link
                          href={`/services/${slug}`}
                          prefetch={false}
                          className="hairline flex items-baseline justify-between gap-4 border-b py-3.5"
                          style={{ borderColor: 'var(--rule)' }}
                        >
                          <span className="flex items-baseline gap-3">
                            <span className="data-face text-[0.6875rem]" style={{ color: 'var(--accent)' }}>
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <span className="text-[0.9375rem]">{title}</span>
                          </span>
                          <svg width="16" height="8" viewBox="0 0 20 10" fill="none" aria-hidden style={{ color: 'var(--text-muted)' }}>
                            <path d="M0 5h18M14 1l4 4-4 4" stroke="currentColor" strokeWidth="1.2" />
                          </svg>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ) : null}

            {/* Sector context — the project sits inside a body of work. */}
            {sector ? (
              <Reveal delay={120}>
                <p className="mt-10 text-[0.9375rem]" style={{ color: 'var(--text-secondary)' }}>
                  One of{' '}
                  <Link
                    href={`/sectors/${SECTOR_SLUGS[sector.category]}`}
                    prefetch={false}
                    className="border-b transition-colors hover:text-[var(--accent)]"
                    style={{ borderColor: 'var(--rule-strong)' }}
                  >
                    {sector.count} {sector.label.toLowerCase()} projects
                  </Link>{' '}
                  across {sector.countries.length}{' '}
                  {sector.countries.length === 1 ? 'country' : 'countries'}.
                </p>
              </Reveal>
            ) : null}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- related ----- */}
      {related.length > 0 ? (
        <section className="section-sm rule-top">
          <div className="shell">
            <Reveal className="mb-10 flex items-end justify-between gap-6">
              <h2 className="display-lg max-w-[20ch]">More in {categoryLabel(project.category)}</h2>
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

      {/* Regional peers — nearby work, which is what a local client asks for. */}
      {peers.length > 0 ? (
        <section className="band-alt section-sm">
          <div className="shell">
            <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
              <h2 className="display-lg max-w-[20ch]">Also in {countryLabel(project.country)}</h2>
              <Link
                href={`/projects?region=${regionValueFor(project.country) ?? ''}`}
                prefetch={false}
                className="meta shrink-0 border-b pb-1"
                style={{ borderColor: 'var(--rule-strong)', color: 'var(--text-primary)' }}
              >
                Open in the index
              </Link>
            </Reveal>
            <ul className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {peers.map((p, i) => (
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

      {/* The 73 project routes were the last ones still carrying a bespoke
          espresso closing block — 1440×318px, left-aligned, headline at 34px —
          where every other route closes on `ContactCTA` at 1440×387px, centred,
          at 120px. `ContactCTA` was extracted from the home page and rolled out
          to /about and /services/[slug]; these were simply never migrated.
          `.on-dark` is also reserved for photographic hero sections. */}
      <ContactCTA />
    </>
  )
}
