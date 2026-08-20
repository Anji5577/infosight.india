'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Facet, IndexedProject } from '@/lib/content'
import { ProjectCard } from '../ProjectCard'

type ViewMode = 'grid' | 'list'

function matches(project: IndexedProject, query: string): boolean {
  if (!query) return true
  const haystack = `${project.name} ${project.countryLabel} ${project.country} ${project.categoryLabel} ${project.scope_of_work}`.toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term))
}

export function ProjectsExplorer({
  projects,
  categories,
  regionCountries,
}: {
  projects: IndexedProject[]
  categories: Facet[]
  /** Region → the country values it covers, so one URL param filters several. */
  regionCountries: Record<string, string[]>
}) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const reduceMotion = useReducedMotion()

  const [category, setCategory] = useState<string | null>(null)
  const [region, setRegion] = useState<string | null>(null)
  const [country, setCountry] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [view, setView] = useState<ViewMode>('grid')
  /** Grid is capped until the visitor asks for the rest. */
  const [showAll, setShowAll] = useState(false)
  const hydrated = useRef(false)

  // Read shareable state once, on mount. A filtered index should survive a
  // paste into Slack and a back button.
  useEffect(() => {
    setCategory(params.get('sector'))
    setRegion(params.get('region'))
    setCountry(params.get('country'))
    const q = params.get('q') ?? ''
    setQuery(q)
    setDebounced(q)

    /* The visible Grid/Index switch was removed at the client's request, so
       the grid is the one mode a visitor sees. `?view=list` still renders the
       index sheet for anyone holding an old link. */
    const urlView = params.get('view')
    if (urlView === 'list' || urlView === 'grid') {
      setView(urlView)
    }
    hydrated.current = true
    // Intentionally mount-only: later changes are driven by the controls below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query), 120)
    return () => clearTimeout(timer)
  }, [query])

  // Mirror state into the URL without touching scroll position or history depth.
  useEffect(() => {
    if (!hydrated.current) return
    const next = new URLSearchParams()
    if (category) next.set('sector', category)
    if (region) next.set('region', region)
    if (country) next.set('country', country)
    if (debounced) next.set('q', debounced)
    if (view !== 'grid') next.set('view', view)
    const qs = next.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }, [category, region, country, debounced, view, pathname, router])

  const filtered = useMemo(() => {
    const inRegion = region ? regionCountries[region] : null
    return projects.filter(
      (p) =>
        (!category || p.category === category) &&
        (!inRegion || inRegion.includes(p.country)) &&
        (!country || p.country === country) &&
        matches(p, debounced),
    )
  }, [projects, category, region, country, debounced, regionCountries])

  const active = Boolean(category || region || country || debounced)

  /**
   * Progressive disclosure: an unbounded 73-card grid is a scroll trap. Any
   * active filter shows everything, since the visitor has already narrowed.
   */
  const GRID_CAP = 24
  const capped = !showAll && !active && view === 'grid' && filtered.length > GRID_CAP
  const visible = capped ? filtered.slice(0, GRID_CAP) : filtered

  function reset() {
    setShowAll(false)
    setCategory(null)
    setRegion(null)
    setCountry(null)
    setQuery('')
    setDebounced('')
  }

  return (
    <>
      {/* ------------------------------------------- the category rail ---
          The primary filter as a single row of plotted tabs — the same drawn
          underline as the site nav, one flick to scan on a phone. Everything
          else (search, the two location facets, the count, the view) shares
          one quiet utility rail below it. Two hairline rows replace what was
          a four-column labelled panel plus a separate control bar. */}
      <div className="shell border-y" style={{ borderColor: 'var(--rule)' }}>
        <div className="scroll-x">
          {/* Distributed across the full measure on desktop — a contents line
              that owns its row — and a one-flick scroll on a phone. */}
          <div
            className="flex min-w-max items-baseline gap-7 lg:min-w-0 lg:justify-between lg:gap-4"
            role="group"
            aria-label="Filter by sector"
          >
            {/* One shared active line slides between tabs (layoutId) instead of
                blinking off one and on at the next; the hover line still draws
                through independently. Interrupting it mid-slide is safe —
                framer replaces the in-flight transition. */}
            {[{ value: null as string | null, label: 'All' }, ...categories.map((f) => ({ value: f.value as string | null, label: f.label }))].map(
              (f) => {
                const isActive = category === f.value || (!category && f.value === null)
                return (
                  <button
                    key={f.value ?? 'all'}
                    type="button"
                    className="filter-tab"
                    data-active={isActive || undefined}
                    aria-pressed={isActive}
                    onClick={() => setCategory(f.value)}
                  >
                    {f.label}
                    {!isActive ? <span className="nav-underline" /> : null}
                    {isActive ? (
                      <motion.span
                        layoutId="category-active-line"
                        className="tab-active-line"
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
                        }
                      />
                    ) : null}
                  </button>
                )
              },
            )}
          </div>
        </div>
      </div>

      {/* The utility rail that sat here — search field, region and country
          selects — is gone at the client's request. The category rail is the
          filter; ?q=, ?region= and ?country= deep links still work for anyone
          holding one. The result count stays announced for screen readers. */}
      <p className="visually-hidden" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? 'project' : 'projects'}
        {filtered.length !== projects.length ? ` of ${projects.length}` : ''}
      </p>

      <div className="shell pt-6 pb-24">
        {filtered.length === 0 ? (
          <div className="py-16">
            <p className="lead measure" style={{ color: 'var(--text-secondary)' }}>
              No projects match {debounced ? `“${debounced}”` : 'that combination'}
              {category || region || country ? ' with those filters' : ''}.
            </p>
            <button type="button" onClick={reset} className="btn btn-ghost mt-8">
              Clear all filters
            </button>
          </div>
        ) : view === 'list' ? (
          /* The index sheet: every project scannable, not one image loaded. */
          <div className="scroll-x">
            <table className="spec-table min-w-[44rem]">
              <caption className="visually-hidden">
                All projects, with sector, location and scope of work
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="w-[3.5rem]">
                    #
                  </th>
                  <th scope="col">Project</th>
                  <th scope="col" className="w-[13rem]">
                    Sector
                  </th>
                  <th scope="col" className="w-[11rem]">
                    Location
                  </th>
                  <th scope="col" className="w-[16rem]">
                    Scope
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((project, i) => (
                  <tr key={project.slug}>
                    <td className="data-face text-[0.75rem]" style={{ color: 'var(--text-muted)' }}>
                      {String(i + 1).padStart(2, '0')}
                    </td>
                    <th scope="row" className="display-sm font-normal">
                      <Link
                        href={`/projects/${project.slug}`}
                        prefetch={false}
                        className="transition-colors hover:text-[var(--accent)]"
                      >
                        {project.name}
                      </Link>
                    </th>
                    <td className="meta">{project.categoryLabel}</td>
                    <td className="meta">{project.countryLabel}</td>
                    <td className="data-face text-[0.6875rem]" style={{ color: 'var(--text-muted)' }}>
                      {project.scope_of_work}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* A uniform portrait grid on one baseline. The index used to mix a
             landscape lead ratio with a per-sixth-card drop — editorial on the
             composed home page, but here it read as a ragged accident beside
             the ruled control rails. Uniformity is what makes 73 records scan.
             Cards cascade in on arrival, ~45ms apart. */
          <motion.ul layout={!reduceMotion} className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={!reduceMotion}>
              {visible.map((project, i) => (
                <motion.li
                  key={project.slug}
                  layout={!reduceMotion}
                  initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: {
                      duration: reduceMotion ? 0.14 : 0.5,
                      ease: [0.16, 1, 0.3, 1],
                      delay: reduceMotion ? 0 : Math.min(i, 11) * 0.045,
                    },
                  }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{
                    layout: { duration: reduceMotion ? 0 : 0.42, ease: [0.16, 1, 0.3, 1] },
                  }}
                >
                  <ProjectCard
                    project={project}
                    ratio="portrait"
                    reserveTitleLines={2}
                    priority={i === 0}
                    headingLevel="h2"
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}

        {capped ? (
          <div className="mt-14 flex flex-col items-start gap-4 pt-6">
            <button type="button" onClick={() => setShowAll(true)} className="btn btn-ghost">
              Show all projects
            </button>
          </div>
        ) : null}
      </div>
    </>
  )
}
