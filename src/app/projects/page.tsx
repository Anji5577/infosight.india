import type { Metadata } from 'next'
import { sectionLeads, site } from '@content/site'
import { Suspense } from 'react'
import { categoryFacets, countryFacets, indexedProjects, regionCountries, regionFacets } from '@/lib/content'
import { ProjectsExplorer } from '@/components/projects/ProjectsExplorer'
import { ContactCTA } from '@/components/ContactCTA'
import { Reveal } from '@/components/Reveal'

export const metadata: Metadata = {
  title: 'Projects',
  description: sectionLeads.projects,
  alternates: { canonical: '/projects' },
  openGraph: { title: `Projects — ${site.name}`, description: sectionLeads.projects, url: '/projects' },
}

/**
 * The explorer is a client component, so every field of every project is
 * serialised into the RSC payload — including 73 base64 LQIP strings, which
 * alone accounted for most of this route's ~69kB. Only the cards that can be
 * on screen before the first scroll benefit from a blur-up, so the rest ship
 * without one.
 */
const BLURRED_CARDS = 12

export default function ProjectsPage() {
  const explorerProjects = indexedProjects.map((project, i) =>
    i < BLURRED_CARDS || !project.image
      ? project
      : { ...project, image: { ...project.image, lqip: '' } },
  )

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
      { '@type': 'ListItem', position: 2, name: 'Projects', item: `${site.url}/projects` },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      {/* The editorial opener that stood here — statement headline, lead
          paragraph — is gone at the client's request. The index opens on its
          own controls; one compact row keeps the page titled and accessible. */}
      <header className="shell pt-28 pb-8 sm:pt-32">
        <Reveal>
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h1 className="display-md">Projects</h1>
            <p className="meta data-face">
              {indexedProjects.length} projects · {countryFacets.length} countries
            </p>
          </div>
        </Reveal>
      </header>

      {/* useSearchParams needs a Suspense boundary in a statically rendered
          route; the fallback holds the control rail's height so nothing jumps. */}
      <Suspense fallback={<div className="shell" style={{ minHeight: '60svh' }} />}>
        <ProjectsExplorer
          projects={explorerProjects}
          categories={categoryFacets}
          regions={regionFacets}
          countries={countryFacets}
          regionCountries={regionCountries}
        />
      </Suspense>
      <ContactCTA />
    </>
  )
}
