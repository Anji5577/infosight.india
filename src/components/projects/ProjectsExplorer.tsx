'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Facet, IndexedProject } from '@/lib/content'
import { ProjectCard } from '../ProjectCard'

type ViewMode = 'grid' | 'list'

type FilterSelectProps = {
  id: string
  label: string
  facets: Facet[]
  value: string | null
  onChange: (value: string | null) => void
  /** Count shown against the "All" option. */
  total?: number
  allLabel: string
}

/**
 * One facet as a select.
 *
 * These were rails of bordered chips — 19 of them across three groups, 218px of
 * control above the first project. The client asked for the two-dropdown panel
 * their own site uses. `appearance-none` plus the site's own chevron keeps the
 * OS control chrome out; the counts move into the option text, which is the one
 * thing a select costs — they are no longer visible until it is opened.
 */
function FilterSelect({ id, label, facets, value, onChange, total, allLabel }: FilterSelectProps) {
  return (
    <div className="relative flex min-w-0 flex-col">
      <label htmlFor={id} className="eyebrow mb-3">
        {label}
      </label>
      <select
        id={id}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value || null)}
        className="min-h-[44px] w-full appearance-none border-b bg-transparent py-2 pr-8 text-[0.9375rem] transition-[color,background-color,border-color] focus:border-b-[var(--accent)]"
        style={{ borderColor: 'var(--rule-strong)', color: 'var(--text-primary)' }}
      >
        <option value="">
          {allLabel}
          {total !== undefined ? ` (${total})` : ''}
        </option>
        {facets.map((f) => (
          <option key={f.value} value={f.value}>
            {f.label} ({f.count})
          </option>
        ))}
      </select>
      <svg
        width="11"
        height="7"
        viewBox="0 0 11 7"
        fill="none"
        aria-hidden
        className="pointer-events-none absolute right-1 bottom-4"
        style={{ color: 'var(--text-muted)' }}
      >
        <path d="M1 1l4.5 4.5L10 1" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    </div>
  )
}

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
  regions,
  countries,
  regionCountries,
}: {
  projects: IndexedProject[]
  categories: Facet[]
  regions: Facet[]
  countries: Facet[]
  /** Region → the country values it covers, so one chip filters several. */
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
  const [filtersOpen, setFiltersOpen] = useState(false)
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

    const urlView = params.get('view')
    if (urlView === 'list' || urlView === 'grid') {
      setView(urlView)
    } else {
      let stored: string | null = null
      try {
        stored = window.localStorage.getItem('infosight-projects-view')
      } catch {
        /* storage unavailable */
      }
      if (stored === 'list' || stored === 'grid') {
        setView(stored)
      } else {
        /**
         * On a phone the image grid runs to ~46,000px — about 55 screens — for
         * 73 projects. The index is 4.6× shorter and loads 6× fewer images, so
         * it is the sane default there. An explicit choice, stored or in the
         * URL, always wins over this.
         */
        setView(window.matchMedia('(max-width: 767px)').matches ? 'list' : 'grid')
      }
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

  const chooseView = useCallback((next: ViewMode) => {
    setView(next)
    try {
      window.localStorage.setItem('infosight-projects-view', next)
    } catch {
      /* non-fatal */
    }
  }, [])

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
      {/* The three facet rows plus search occupy ~700px before a single project
          appears on a phone, so they collapse behind a control there. Always
          open from `md` up, where there is room. */}
      <div className="shell md:hidden">
        <button
          type="button"
          onClick={() => setFiltersOpen((o) => !o)}
          aria-expanded={filtersOpen}
          aria-controls="project-filters"
          className="meta flex min-h-[48px] w-full items-center justify-between border-y"
          style={{ borderColor: 'var(--rule)' }}
        >
          <span>Filter &amp; search</span>
          <span className="data-face" style={{ color: 'var(--accent)' }}>
            {filtersOpen ? '—' : '+'}
          </span>
        </button>
      </div>

      <div
        id="project-filters"
        className={`shell flex-col gap-5 pt-5 pb-5 md:flex md:pt-0 ${filtersOpen ? 'flex' : 'hidden'}`}
      >
        {/* Four controls on one row, not three plus an orphan. Search sat on
            its own line under the three selects with two thirds of the width
            empty beside it, so the block read as a 3-column table with a
            stray field beneath it. On one row the four labels form a single
            head rule and the four fields a single row of cells — which is the
            sector table's head, and the reason this row is in the list of
            components that adopt it.

            As chip rails these groups ran 218px tall and pushed the first
            project card past the fold on a 900px viewport. */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-10">
          <FilterSelect
            id="filter-category"
            label="Category"
            allLabel="All Categories"
            facets={categories}
            value={category}
            onChange={setCategory}
            total={projects.length}
          />
          <FilterSelect
            id="filter-country"
            label="Country"
            allLabel="All Countries"
            facets={countries}
            value={country}
            onChange={setCountry}
          />
          <FilterSelect
            id="filter-region"
            label="Region"
            allLabel="All Regions"
            facets={regions}
            value={region}
            onChange={setRegion}
          />

        {/* Label above the control, matching the three selects. It sat beside
            the field on a 7rem margin grid, which read as a fourth, different
            kind of control. */}
        <div className="flex min-w-0 flex-col">
          <label htmlFor="project-search" className="eyebrow mb-3">
            Search
          </label>
          <div className="relative">
            <input
              id="project-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Project, country or discipline"
              className="min-h-[44px] w-full border-b bg-transparent py-2 pr-8 text-[0.9375rem] transition-[color,background-color,border-color] focus:border-b-[var(--accent)]"
              style={{ borderColor: 'var(--rule-strong)', color: 'var(--text-primary)' }}
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-0 grid h-8 w-8 -translate-y-1/2 place-items-center"
                style={{ color: 'var(--text-muted)' }}
              >
                <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden>
                  <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.3" />
                </svg>
              </button>
            ) : null}
          </div>
        </div>
        </div>
      </div>

      {/* Result count, view toggle and reset — the index's control rail. */}
      <div
        className="shell flex flex-wrap items-center justify-between gap-4 border-t py-3"
        style={{ borderColor: 'var(--rule)' }}
      >
        <p className="meta data-face" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? 'project' : 'projects'}
          {filtered.length !== projects.length ? ` of ${projects.length}` : ''}
        </p>

        <div className="flex items-center gap-5">
          {active ? (
            <button
              type="button"
              onClick={reset}
              className="meta border-b pb-0.5 transition-colors"
              style={{ borderColor: 'var(--rule-strong)', color: 'var(--text-primary)' }}
            >
              Clear all
            </button>
          ) : null}

          <div className="flex items-center gap-1" role="group" aria-label="View mode">
            {(['grid', 'list'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => chooseView(mode)}
                aria-pressed={view === mode}
                className="meta min-h-[44px] px-2 transition-colors"
                style={{ color: view === mode ? 'var(--text-primary)' : 'var(--text-muted)' }}
              >
                {mode === 'grid' ? 'Grid' : 'Index'}
              </button>
            ))}
          </div>
        </div>
      </div>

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
          <motion.ul layout={!reduceMotion} className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((project, i) => (
                <motion.li
                  key={project.slug}
                  layout={!reduceMotion}
                  initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{
                    duration: reduceMotion ? 0.14 : 0.42,
                    ease: [0.16, 1, 0.3, 1],
                    layout: { duration: reduceMotion ? 0 : 0.42, ease: [0.16, 1, 0.3, 1] },
                  }}
                  /* Every sixth card drops slightly so the grid never reads as
                     a flat row of identical tiles. */
                  className={i % 6 === 4 ? 'lg:pt-16' : undefined}
                >
                  <ProjectCard
                    project={project}
                    ratio={i % 7 === 0 ? 'landscape' : 'portrait'}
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
            <p className="meta data-face">
              Showing {visible.length} of {filtered.length}
            </p>
            <button type="button" onClick={() => setShowAll(true)} className="btn btn-ghost">
              Show all {filtered.length} projects
            </button>
          </div>
        ) : null}
      </div>
    </>
  )
}
