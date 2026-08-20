import type { Metadata } from 'next'
import { careers } from '@content/careers'
import { sectionLeads, site } from '@content/site'
import { PageHeader } from '@/components/PageHeader'
import { CareersClient } from '@/components/careers/CareersClient'

export const metadata: Metadata = {
  title: 'Careers',
  description: sectionLeads.careers,
  alternates: { canonical: '/careers' },
}

export default function CareersPage() {
  // JobPosting requires a date; the API stores none, so validity is anchored
  // to the build. Re-deploying refreshes it, which matches how the client
  // actually publishes roles.
  const posted = new Date()
  const validThrough = new Date(posted.getTime() + 90 * 24 * 60 * 60 * 1000)

  const jobsLd = careers.map((role) => ({
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: role.post,
    description: role.description,
    datePosted: posted.toISOString().slice(0, 10),
    validThrough: validThrough.toISOString().slice(0, 10),
    employmentType: 'FULL_TIME',
    totalJobOpenings: role.vacancies,
    experienceRequirements: {
      '@type': 'OccupationalExperienceRequirements',
      monthsOfExperience: role.experience * 12,
    },
    hiringOrganization: { '@id': `${site.url}/#organization` },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '1402, BB1 Tower, Mazaya Business Avenue, Jumeirah Lake Towers',
        addressLocality: 'Dubai',
        addressCountry: 'AE',
      },
    },
  }))

  return (
    <>
      {jobsLd.map((ld, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      ))}

      {/* No title, at the client's request. The page's <h1> is therefore
          "Send us your work." in CareersClient — real copy already on the
          page, promoted rather than invented. A page with no <h1> is a hard
          failure of the axe best-practice gate, and a visually hidden one
          would put the visible and machine-readable headlines in
          disagreement. This is the same move the home page made when its
          hero tagline was removed. */}
      <PageHeader
        eyebrow={`${careers.length} open ${careers.length === 1 ? 'role' : 'roles'}`}
        route="/careers"
        lead={sectionLeads.careers}
      />

      <CareersClient roles={careers} />
    </>
  )
}
