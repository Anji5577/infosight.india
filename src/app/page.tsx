import Link from 'next/link'
import { clients } from '@content/clients'
import { heroSlides } from '@content/hero'
import { stats } from '@content/stats'
import { differentiators, sectionLeads } from '@content/site'
import {
  featuredProjects,
  fullBleedHeroSlides,
  indexedProjects,
  orderedServices,
  serviceTitle,
} from '@/lib/content'
import { Hero } from '@/components/home/Hero'
import { CapabilityIndex } from '@/components/home/CapabilityIndex'
import { StatsBand } from '@/components/home/StatsBand'
import { ClientRow } from '@/components/home/ClientRow'
import { ContactCTA } from '@/components/ContactCTA'
import { SheetRef, sheetFor } from '@/components/SheetRef'
import { ProjectCard } from '@/components/ProjectCard'
import { Reveal } from '@/components/Reveal'
import { Seq, Sequence } from '@/components/motion/Sequence'
import { SplitLines } from '@/components/motion/SplitLines'

export default function HomePage() {
  const serviceLinks = orderedServices.map((s) => ({
    slug: s.slug,
    title: serviceTitle(s),
    kicker: s.kicker,
    image: s.image,
  }))

  const bySlug = new Map(indexedProjects.map((p) => [p.slug, p]))
  const featured = featuredProjects.map((p) => bySlug.get(p.slug)!).filter(Boolean)

  return (
    <>
      <Hero slides={fullBleedHeroSlides(heroSlides)} />

      {/* The positioning section stood here: a 483-character paragraph — the
          longest prose on the site, repeated word-for-word on /about — beside a
          margin index of the same eight disciplines the section below lists in
          full. Cut at the client's request: the home page's job is to show the
          services and the work, and "who we are" is one click away in the
          header. The copy still lives on /about. */}

      {/* ------------------------------------------------ capabilities --- */}
      <section className="band-alt section-sm">
        <div className="shell">
          {/* The heading ran three lines at the old oversized step and left ~200px of gap
              before the schedule started. At the shared page size it holds two
              lines and the section reads as one block. */}
          <Reveal className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-[36rem]">
              <p className="micro">Disciplines</p>
              {/* The page <h1>. The hero no longer carries a headline, and the axe
                  gate runs `best-practice` — a page with no <h1> fails it. This is
                  real copy that was already here at the same size. */}
              <SplitLines as="h1" className="display-page mt-3 block max-w-[18ch]">Eight disciplines, one integrated design.</SplitLines>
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

      {/* ----------------------------------------------- selected work --- */}
      <section className="section">
        <div className="shell">
          <Reveal className="mb-16 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="micro">Selected work</p>
              <SplitLines as="h2" className="display-lg mt-3 block max-w-[20ch]">High courts, stadiums, resorts and towers.</SplitLines>
            </div>
          </Reveal>

          {/* Deliberately uneven: a wide lead pair, then a 3-up, then a
              full-width feature. Nothing here is a uniform card grid. */}
          {featured.length >= 8 ? (
            <div className="flex flex-col gap-y-16">
              {/* The wide card hangs from the bottom of the row rather than the
                  top. Aligned to the top it finished ~250px above its taller
                  neighbour and left an unmarked hole under its caption; hung
                  from the baseline, the offset lands above it where it reads as
                  a deliberate step rather than a gap. */}
              <div className="grid grid-cols-1 items-end gap-x-8 gap-y-14 md:grid-cols-12">
                <Reveal className="md:col-span-7">
                  <ProjectCard
                    project={featured[0]}
                    ratio="landscape"
                    sizes="(min-width: 768px) 56vw, 92vw"
                    headingLevel="h3"
                  />
                </Reveal>
                <Reveal className="md:col-span-5" delay={60}>
                  <ProjectCard project={featured[1]} ratio="portrait" sizes="(min-width: 768px) 40vw, 92vw" />
                </Reveal>
              </div>

              <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                {featured.slice(2, 5).map((project, i) => (
                  <Reveal key={project.slug} delay={i * 60}>
                    {/* Uniform row: reserve two title lines so one wrapping
                        name does not drop its own metadata 39px below its
                        neighbours'. The staggered pairs above and below
                        deliberately do not do this. */}
                    <ProjectCard project={project} ratio="portrait" reserveTitleLines={2} />
                  </Reveal>
                ))}
              </div>

              <Reveal>
                <ProjectCard project={featured[5]} ratio="wide" sizes="92vw" />
              </Reveal>

              {/* items-end, mirroring the lead pair above, instead of a
                  hand-set md:pt-24. The explicit top offset staggered the
                  images but left their captions ragged — titles landed at
                  y=7431 and y=7371, 60px apart, which reads as a misalignment
                  rather than as the 157px stagger it was meant to be. Hanging
                  both from the row's bottom edge staggers the frames and puts
                  the captions on one baseline. */}
              <div className="grid grid-cols-1 items-end gap-x-8 gap-y-14 md:grid-cols-12">
                <Reveal className="md:col-span-5">
                  <ProjectCard project={featured[6]} ratio="portrait" sizes="(min-width: 768px) 40vw, 92vw" />
                </Reveal>
                <Reveal className="md:col-span-7" delay={60}>
                  <ProjectCard project={featured[7]} ratio="landscape" sizes="(min-width: 768px) 56vw, 92vw" />
                </Reveal>
              </div>
            </div>
          ) : null}

          <Reveal className="mt-16 flex justify-start">
            <Link href="/projects" className="btn btn-ghost">
              All {indexedProjects.length} projects
            </Link>
          </Reveal>
        </div>
      </section>

      <StatsBand stats={stats} />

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
      <Sequence className="section" step={70}>
        <div className="shell grid grid-cols-1 gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-4 lg:flex lg:flex-col">
            <Seq i={1} as="p" className="micro">
              Why Infosight
            </Seq>
            <SplitLines as="h2" className="display-lg mt-3 block max-w-[14ch]">How the work gets done.</SplitLines>

            {/* The heading's ink ended at y=8558 while the four cells beside it
                ran to y=8773 — 215px of blank column, 58% of its own height.
                The count and the sheet mark drop to the foot so the two columns
                end together, the same way /services carries its 01 — 08. */}
            <Seq i={6} className="mt-10 hidden items-baseline justify-between border-t pt-3 lg:mt-auto lg:flex" style={{ borderColor: 'var(--rule)' }}>
              <span className="meta data-face">
                01 — {String(differentiators.length).padStart(2, '0')}
              </span>
              <SheetRef sheet={sheetFor('/')!} section="SEC. 04" />
            </Seq>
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
